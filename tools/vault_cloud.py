#!/usr/bin/env python3
"""Small command-line client for Vault Platform cloud agents.

Talks to the private control plane on the Windows laptop through the local Rex
forward. The admin token is read from ~/.config/vault-runner/admin.token or
VAULT_ADMIN_TOKEN and is never printed.
"""

import argparse
import json
import os
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime
from pathlib import Path

TOOLS_DIR = Path(__file__).resolve().parent
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))
from vault_cloud_helpers import (
    collect_pending_approvals,
    command_approvals,
    command_create_project,
    command_decision,
    command_machines,
    command_projects,
    describe_task,
)

DEFAULT_BASE_URL = "http://127.0.0.1:8788"
DEFAULT_PROJECT_LABEL = "project"
TOKEN_PATH = Path.home() / ".config" / "vault-runner" / "admin.token"
REX_CANDIDATES = [
    "rex",
    "/Applications/Rex.app/Contents/Helpers/Rex Server.rex/Contents/MacOS/rex",
]
TERMINAL_STATUSES = {"completed", "failed", "cancelled"}
POLL_INTERVAL_SECONDS = 1.5
EVENT_PAGE_LIMIT = 2000


class VaultError(Exception):
    """A readable failure from the Vault Platform client or API."""

def token_path():
    return TOKEN_PATH

def read_admin_token():
    env_token = os.environ.get("VAULT_ADMIN_TOKEN", "").strip()
    if env_token:
        return env_token
    path = token_path()
    if not path.is_file():
        raise VaultError("Admin token not found. Expected " + str(path) + " or VAULT_ADMIN_TOKEN.")
    token = path.read_text(encoding="utf-8").strip()
    if not token:
        raise VaultError("Admin token file is empty: " + str(path))
    return token

def find_rex():
    which = shutil.which("rex")
    if which:
        return which
    for candidate in REX_CANDIDATES:
        if candidate == "rex":
            continue
        if Path(candidate).is_file():
            return candidate
    return None


class VaultClient:
    def __init__(self, base_url, token):
        self.base_url = base_url.rstrip("/")
        self.token = token
        self.auto_forward = True

    def request(self, method, path, body=None, timeout=30):
        url = self.base_url + path
        headers = {"Accept": "application/json", "Authorization": "Bearer " + self.token}
        data = None
        if body is not None:
            headers["Content-Type"] = "application/json"
            data = json.dumps(body).encode("utf-8")
        request = urllib.request.Request(url, data=data, headers=headers, method=method)
        try:
            with urllib.request.urlopen(request, timeout=timeout) as response:
                raw = response.read().decode("utf-8")
        except urllib.error.HTTPError as error:
            raw = error.read().decode("utf-8", errors="replace")
            message = raw
            try:
                parsed = json.loads(raw)
                if isinstance(parsed, dict) and isinstance(parsed.get("error"), dict):
                    message = str(parsed["error"].get("message", raw))
            except json.JSONDecodeError:
                message = raw
            raise VaultError("HTTP " + str(error.code) + " on " + path + ": " + message[:400]) from error
        except urllib.error.URLError as error:
            raise VaultError("Cannot reach Vault Platform at " + self.base_url + ": " + str(error.reason)) from error
        if not raw.strip():
            return None
        try:
            return json.loads(raw)
        except json.JSONDecodeError as error:
            raise VaultError("Vault Platform returned invalid JSON for " + path) from error

    def gateway_status(self):
        return self.request("GET", "/api/gateway/status")

    def list_projects(self):
        return self.request("GET", "/api/projects").get("projects", [])

    def list_machines(self):
        return self.request("GET", "/api/machines").get("machines", [])

    def list_tasks(self):
        return self.request("GET", "/api/tasks").get("tasks", [])

    def create_task(self, payload):
        return self.request("POST", "/api/tasks", payload)

    def get_task(self, task_id):
        return self.request("GET", "/api/tasks/" + task_id).get("task")

    def get_events(self, task_id, after_id):
        result = self.request("GET", "/api/tasks/" + task_id + "/events?afterId=" + str(after_id))
        return result.get("events", [])

    def get_tree(self, task_id):
        return self.request("GET", "/api/tasks/" + task_id + "/tree").get("tasks", [])

    def cancel_task(self, task_id):
        return self.request("POST", "/api/tasks/" + task_id + "/cancel", {}).get("task")

    def create_project(self, name, repo_url, branch="main", weight=1):
        return self.request(
            "POST",
            "/api/projects",
            {"name": name, "repoUrl": repo_url, "defaultBranch": branch, "weight": weight},
        ).get("project")

    def connectors_state(self):
        return self.request("GET", "/api/dashboard/connectors")

    def portfolio_vault_state(self):
        return self.request("GET", "/api/dashboard/portfolio-vault")

    def approve_connector_action(self, request_id):
        return self.request(
            "POST",
            "/api/dashboard/connectors/actions/" + request_id + "/approve",
            {},
        )

    def deny_connector_action(self, request_id, reason):
        return self.request(
            "POST",
            "/api/dashboard/connectors/actions/" + request_id + "/deny",
            {"reason": reason},
        )

    def approve_portfolio_action(self, request_id):
        return self.request(
            "POST",
            "/api/dashboard/portfolio-vault/actions/" + request_id + "/approve",
            {},
        )

    def deny_portfolio_action(self, request_id, reason):
        return self.request(
            "POST",
            "/api/dashboard/portfolio-vault/actions/" + request_id + "/deny",
            {"reason": reason},
        )

def check_connection(client):
    client.gateway_status()

def forward_is_active():
    rex = find_rex()
    if rex is None:
        return False
    result = subprocess.run(
        [rex, "-S", "agent-1", "forward", "ls"],
        capture_output=True,
        text=True,
        timeout=15,
        check=False,
    )
    if result.returncode != 0:
        return False
    for line in result.stdout.splitlines():
        if "active" in line and "127.0.0.1:8788" in line:
            return True
    return False

def start_forward():
    rex = find_rex()
    if rex is None:
        raise VaultError(
            "Cannot reach the control plane and rex is not installed. "
            "Check the Rex forward: launchctl kickstart -k gui/$(id -u)/co.nsawill.vault.rex-forward"
        )
    if forward_is_active():
        return
    log_path = Path.home() / "Library" / "Application Support" / "VaultRunner" / "logs" / "rex-cloud-forward.log"
    if log_path.parent.is_dir():
        log_file = log_path.open("ab")
    else:
        log_file = subprocess.DEVNULL
    try:
        subprocess.Popen(
            [rex, "-S", "agent-1", "forward", "new", "-s", "main", "-L", "127.0.0.1:8788:127.0.0.1:8788"],
            stdin=subprocess.DEVNULL,
            stdout=log_file,
            stderr=log_file,
            start_new_session=True,
        )
    finally:
        if log_file is not subprocess.DEVNULL:
            log_file.close()


def ensure_connection(client, auto_forward=True):
    try:
        check_connection(client)
        return
    except VaultError as first_error:
        if not auto_forward or client.base_url != DEFAULT_BASE_URL:
            raise first_error
        last_error = first_error
    start_forward()
    deadline = time.time() + 8
    while time.time() < deadline:
        time.sleep(0.6)
        try:
            check_connection(client)
            return
        except (VaultError, RuntimeError) as error:
            last_error = error
    raise VaultError(
        str(last_error)
        + " — check the Rex forward to agent-1 (launchctl kickstart -k gui/$(id -u)/co.nsawill.vault.rex-forward)."
    )


def parse_capabilities(raw):
    capabilities = []
    for entry in raw.split(","):
        capability = entry.strip()
        if capability and capability not in capabilities:
            capabilities.append(capability)
    if not capabilities:
        raise VaultError("At least one capability is required.")
    return capabilities


def resolve_project(projects, selector):
    if not projects:
        raise VaultError("No projects exist on Vault Platform yet.")
    wanted = (selector or "").strip()
    if not wanted:
        if len(projects) == 1:
            return projects[0]
        names = ", ".join(project["name"] for project in projects)
        raise VaultError("Multiple projects exist. Pass --project with one of: " + names)
    lowered = wanted.lower()
    for project in projects:
        if project["id"] == wanted:
            return project
        if project["name"].lower() == lowered:
            return project
    prefix_matches = []
    substring_matches = []
    for project in projects:
        if len(wanted) >= 4 and project["id"].lower().startswith(lowered):
            prefix_matches.append(project)
        if lowered in project["name"].lower():
            substring_matches.append(project)
    if len(prefix_matches) == 1:
        return prefix_matches[0]
    if len(substring_matches) == 1:
        return substring_matches[0]
    if len(prefix_matches) > 1 or len(substring_matches) > 1:
        raise VaultError("Project selector is ambiguous: " + wanted)
    names = ", ".join(project["name"] for project in projects)
    raise VaultError("Project not found: " + wanted + ". Available: " + names)


def format_time(value):
    if not value:
        return ""
    try:
        parsed = datetime.fromisoformat(str(value).replace("Z", "+00:00"))
    except ValueError:
        return str(value)
    return parsed.astimezone().strftime("%H:%M:%S")


def format_event(event):
    payload = event.get("payload", {})
    event_type = str(event.get("type", ""))
    if event_type == "user.message":
        detail = str(payload.get("text", ""))
    elif event_type == "agent.text":
        detail = str(payload.get("text", ""))
    elif event_type == "agent.reasoning":
        detail = "thinking: " + str(payload.get("text", ""))[:200]
    elif event_type == "agent.tool_use":
        title = payload.get("title") or payload.get("tool") or "tool"
        detail = "tool " + str(payload.get("tool", "")) + ": " + str(title)
    elif event_type in {"agent.stderr", "agent.stdout"}:
        detail = str(payload.get("line", ""))
    elif event_type == "task.failed":
        detail = str(payload.get("error") or payload.get("stage") or "failed")
    elif event_type == "task.completed":
        detail = "completed"
    elif event_type == "task.started":
        detail = "started " + str(payload.get("profile", ""))
    else:
        detail = str(payload.get("summary") or payload.get("error") or "")
    compact = " ".join(detail.split())
    if len(compact) > 500:
        compact = compact[:497] + "..."
    stamp = format_time(event.get("createdAt"))
    if event_type == "user.message":
        return "[" + stamp + "] > " + compact
    return "[" + stamp + "] " + event_type + " " + compact


def assistant_text(events, attempt=None):
    parts = []
    for event in events:
        if attempt is not None and event.get("attempt") != attempt:
            continue
        if event.get("type") == "agent.text":
            parts.append(str(event.get("payload", {}).get("text", "")))
    return "".join(parts)


def wait_for_task(client, task_id, timeout, follow=False, as_json=False):
    started = time.time()
    deadline = started + timeout
    last_status = None
    after_id = 0
    last_task = None
    while True:
        task = client.get_task(task_id)
        if task is None:
            raise VaultError("Task not found: " + task_id)
        last_task = task
        status = task.get("status", "")
        if status != last_status:
            if not as_json:
                print("status: " + status + " (attempt " + str(task.get("attempt", 0)) + ")", file=sys.stderr)
            last_status = status
        if follow and not as_json:
            events = client.get_events(task_id, after_id)
            for event in events:
                print(format_event(event), file=sys.stderr)
            if events:
                after_id = events[-1]["id"]
        if status in TERMINAL_STATUSES:
            events = client.get_events(task_id, 0)
            attempt = task.get("attempt")
            text = assistant_text(events, attempt).strip()
            if as_json:
                print(json.dumps({"task": task, "assistantText": text}, indent=2))
            else:
                if text:
                    print(text)
                if status != "completed":
                    error = task.get("errorDetail") or task.get("failureReason") or status
                    print("task " + task_id + " " + status + ": " + str(error), file=sys.stderr)
            return 0 if status == "completed" else 1
        if time.time() >= deadline:
            if as_json:
                print(json.dumps({"task": last_task, "timeout": True}, indent=2))
            else:
                print("Timed out waiting for task " + task_id + " (still " + status + ").", file=sys.stderr)
            return 2
        time.sleep(POLL_INTERVAL_SECONDS)


def print_stream(client, task_id, follow, after_id, as_json, timeout):
    if as_json and not follow:
        events = client.get_events(task_id, after_id)
        print(json.dumps({"events": events}, indent=2))
        return 0
    started = time.time()
    while True:
        events = client.get_events(task_id, after_id)
        for event in events:
            print(format_event(event))
            after_id = event["id"]
        if not follow:
            return 0
        task = client.get_task(task_id)
        if task is None:
            raise VaultError("Task not found: " + task_id)
        if task.get("status") in TERMINAL_STATUSES:
            remaining = client.get_events(task_id, after_id)
            for event in remaining:
                print(format_event(event))
            return 0 if task.get("status") == "completed" else 1
        if time.time() - started > timeout:
            print("Stopped following after " + str(timeout) + "s.", file=sys.stderr)
            return 2
        time.sleep(POLL_INTERVAL_SECONDS)


def command_status(client):
    ensure_connection(client, auto_forward=client.auto_forward)
    machines = client.list_machines()
    projects = client.list_projects()
    tasks = client.list_tasks()
    gateway = client.gateway_status()
    active = 0
    queued = 0
    for task in tasks:
        if task.get("status") == "running":
            active += 1
        if task.get("status") == "queued":
            queued += 1
    print("Vault Platform: reachable at " + client.base_url)
    gateway_line = (
        "Gateway: " + str(gateway.get("active", 0))
        + " active / " + str(gateway.get("configuredLimit", 0))
        + " limit, model " + str(gateway.get("model", ""))
    )
    print(gateway_line)
    print("Projects: " + str(len(projects)) + " · tasks running " + str(active) + ", queued " + str(queued))
    print("Machines:")
    for machine in machines:
        caps = ",".join(machine.get("capabilities", []))
        print(
            "  " + str(machine.get("name", ""))
            + " [" + str(machine.get("platform", "")) + "] "
            + str(machine.get("status", ""))
            + " runner=" + str(machine.get("runnerVersion", ""))
            + " maxTasks=" + str(machine.get("maxTasks", ""))
            + " caps=" + caps
        )
    print("Projects:")
    for project in projects:
        print("  " + project["id"] + "  " + project["name"] + "  " + project.get("repoUrl", ""))


def command_tasks(client, limit, as_json):
    ensure_connection(client, auto_forward=client.auto_forward)
    tasks = client.list_tasks()
    recent = list(reversed(tasks))[:limit]
    if as_json:
        print(json.dumps({"tasks": recent}, indent=2))
        return
    if not recent:
        print("No tasks.")
        return
    projects = {project["id"]: project["name"] for project in client.list_projects()}
    for task in recent:
        print(describe_task(task, projects))


def command_run(client, args):
    ensure_connection(client, auto_forward=client.auto_forward)
    project = resolve_project(client.list_projects(), args.project)
    capabilities = parse_capabilities(args.capabilities)
    prompt = " ".join(args.prompt).strip()
    if not prompt:
        raise VaultError("A prompt is required.")
    payload = {
        "projectId": project["id"],
        "prompt": prompt,
        "requiredCapabilities": capabilities,
        "executionMode": args.mode,
        "priority": args.priority,
    }
    if args.title:
        payload["title"] = args.title
    created = client.create_task(payload)
    task = created["task"]
    if args.json and args.no_wait:
        print(json.dumps({"task": task}, indent=2))
        return 0
    if not args.json:
        print(
            "task " + task["id"] + " queued · project " + project["name"]
            + " · capabilities " + ",".join(capabilities)
            + " · mode " + args.mode
        )
    if args.no_wait:
        return 0
    return wait_for_task(client, task["id"], args.timeout, follow=args.follow, as_json=args.json)


def command_wait(client, args):
    ensure_connection(client, auto_forward=client.auto_forward)
    return wait_for_task(client, args.task_id, args.timeout, follow=args.follow, as_json=args.json)


def command_logs(client, args):
    ensure_connection(client, auto_forward=client.auto_forward)
    return print_stream(client, args.task_id, args.follow, args.after_id, args.json, args.timeout)


def command_cancel(client, args):
    ensure_connection(client, auto_forward=client.auto_forward)
    task = client.cancel_task(args.task_id)
    print("Cancelled " + args.task_id + " (status: " + str(task.get("status", "")) + ")")


def command_show(client, args):
    ensure_connection(client, auto_forward=client.auto_forward)
    task = client.get_task(args.task_id)
    if task is None:
        raise VaultError("Task not found: " + args.task_id)
    events = client.get_events(args.task_id, 0)
    text = assistant_text(events, task.get("attempt")).strip()
    if args.json:
        print(json.dumps({"task": task, "assistantText": text}, indent=2))
        return
    print("Task: " + task["id"])
    print("Title: " + str(task.get("title") or ""))
    print("Status: " + str(task.get("status", "")) + " (attempt " + str(task.get("attempt", 0)) + ")")
    print("Project: " + str(task.get("projectId", "")))
    print("Machine: " + str(task.get("machineId") or "unassigned"))
    print("Branch: " + str(task.get("branch") or ""))
    print("Capabilities: " + ",".join(task.get("requiredCapabilities", [])))
    print("Parent: " + str(task.get("parentTaskId") or ""))
    print("Created: " + str(task.get("createdAt", "")))
    print("Started: " + str(task.get("startedAt") or ""))
    print("Finished: " + str(task.get("finishedAt") or ""))
    if task.get("summary"):
        print("Summary: " + str(task["summary"]))
    if task.get("errorDetail"):
        print("Error: " + str(task["errorDetail"]))
    print("Prompt: " + str(task.get("prompt", "")))
    if text:
        print("")
        print("Assistant text:")
        print(text)
    if args.tree:
        print("")
        print("Tree:")
        for node in client.get_tree(args.task_id):
            print("  " + describe_task(node))


def build_parser():
    parser = argparse.ArgumentParser(
        prog="vault-cloud",
        description="Run and orchestrate Vault Platform cloud agents on the Windows server.",
    )
    parser.add_argument(
        "--base-url",
        default=os.environ.get("VAULT_BASE_URL", DEFAULT_BASE_URL),
        help="Control plane URL (default: local Rex forward)",
    )
    parser.add_argument("--no-auto-forward", action="store_true", help="Do not try to recreate the local Rex forward")
    sub = parser.add_subparsers(dest="command", required=True)

    sub.add_parser("status", help="Check control plane, machines, projects and gateway")
    sub.add_parser("projects", help="List projects")
    sub.add_parser("machines", help="List machines as JSON")

    create_project_parser = sub.add_parser("create-project", help="Register a git repository as a project")
    create_project_parser.add_argument("name")
    create_project_parser.add_argument("repo_url")
    create_project_parser.add_argument("--branch", default="main")
    create_project_parser.add_argument("--weight", type=int, default=1)

    def add_task_args(task_parser, default_capabilities):
        task_parser.add_argument("prompt", nargs="+")
        task_parser.add_argument("--project", "-p", help="Project name, id or unique prefix")
        task_parser.add_argument("--title", "-t", help="Short task title")
        task_parser.add_argument(
            "--capabilities",
            "-c",
            default=default_capabilities,
            help=(
                "Comma separated capabilities (default: "
                + (
                    "docker,rustudio for roblox"
                    if default_capabilities == "docker,rustudio"
                    else "docker = Linux container on Windows"
                )
                + ")"
            ),
        )
        task_parser.add_argument("--mode", choices=["worktree", "direct"], default="worktree")
        task_parser.add_argument("--priority", type=int, default=0)
        task_parser.add_argument("--no-wait", action="store_true")
        task_parser.add_argument("--follow", action="store_true", help="Stream harness events to stderr while waiting")
        task_parser.add_argument("--timeout", type=int, default=900)
        task_parser.add_argument("--json", action="store_true")

    run_parser = sub.add_parser("run", help="Queue a cloud agent task")
    add_task_args(run_parser, "docker")
    roblox_parser = sub.add_parser("roblox", help="Queue a cloud Roblox/RuStudio agent task (docker,rustudio)")
    add_task_args(roblox_parser, "docker,rustudio")

    approvals_parser = sub.add_parser("approvals", help="List pending connector and Portfolio Vault approvals")
    approvals_parser.add_argument("--json", action="store_true")
    approve_parser = sub.add_parser("approve", help="Approve a pending action request after William says yes")
    approve_parser.add_argument("request_id")
    deny_parser = sub.add_parser("deny", help="Deny a pending action request")
    deny_parser.add_argument("request_id")
    deny_parser.add_argument("--reason")

    wait_parser = sub.add_parser("wait", help="Wait for a task to finish")
    wait_parser.add_argument("task_id")
    wait_parser.add_argument("--timeout", type=int, default=900)
    wait_parser.add_argument("--follow", action="store_true")
    wait_parser.add_argument("--json", action="store_true")

    logs_parser = sub.add_parser("logs", help="Print harness events for a task")
    logs_parser.add_argument("task_id")
    logs_parser.add_argument("--follow", action="store_true")
    logs_parser.add_argument("--after-id", type=int, default=0)
    logs_parser.add_argument("--timeout", type=int, default=900)
    logs_parser.add_argument("--json", action="store_true")

    show_parser = sub.add_parser("show", help="Show task details and assistant result")
    show_parser.add_argument("task_id")
    show_parser.add_argument("--tree", action="store_true")
    show_parser.add_argument("--json", action="store_true")

    tasks_parser = sub.add_parser("tasks", help="List recent tasks")
    tasks_parser.add_argument("--limit", type=int, default=15)
    tasks_parser.add_argument("--json", action="store_true")

    cancel_parser = sub.add_parser("cancel", help="Cancel a task and its descendants")
    cancel_parser.add_argument("task_id")

    return parser


def main(argv=None):
    parser = build_parser()
    args = parser.parse_args(argv)
    try:
        token = read_admin_token()
        client = VaultClient(args.base_url, token)
        client.auto_forward = not args.no_auto_forward
        if args.command == "status":
            command_status(client)
            return 0
        if args.command == "projects":
            ensure_connection(client, auto_forward=client.auto_forward)
            command_projects(client)
            return 0
        if args.command == "create-project":
            ensure_connection(client, auto_forward=client.auto_forward)
            command_create_project(client, args)
            return 0
        if args.command == "machines":
            ensure_connection(client, auto_forward=client.auto_forward)
            command_machines(client)
            return 0
        if args.command == "tasks":
            command_tasks(client, args.limit, args.json)
            return 0
        if args.command == "run" or args.command == "roblox":
            return command_run(client, args)
        if args.command == "approvals":
            ensure_connection(client, auto_forward=client.auto_forward)
            return command_approvals(client, args)
        if args.command == "approve":
            ensure_connection(client, auto_forward=client.auto_forward)
            return command_decision(client, args, True)
        if args.command == "deny":
            ensure_connection(client, auto_forward=client.auto_forward)
            return command_decision(client, args, False)
        if args.command == "wait":
            return command_wait(client, args)
        if args.command == "logs":
            return command_logs(client, args)
        if args.command == "show":
            command_show(client, args)
            return 0
        if args.command == "cancel":
            command_cancel(client, args)
            return 0
        parser.error("unknown command")
        return 2
    except (VaultError, RuntimeError) as error:
        print("vault-cloud: " + str(error), file=sys.stderr)
        return 1
    except KeyboardInterrupt:
        return 130


if __name__ == "__main__":
    sys.exit(main())
