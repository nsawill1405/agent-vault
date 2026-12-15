#!/usr/bin/env python3
"""Approval and task-description helpers for vault_cloud.py."""

import json
from datetime import datetime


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


def describe_task(task, project_names=None):
    title = task.get("title") or task.get("prompt", "")[:60]
    machine = task.get("machineId") or "unassigned"
    if project_names and task.get("projectId") in project_names:
        project = project_names[task["projectId"]]
    else:
        project = task.get("projectId", "")[:8]
    short_id = str(task.get("id", ""))[:8]
    return short_id + "  " + str(task.get("status", "")) + "  " + project + "  " + machine + "  " + str(title)


def resolve_roblox_capabilities(client, capabilities, command):
    if command != "roblox" or capabilities != ["docker", "rustudio"]:
        return capabilities
    for machine in client.list_machines():
        machine_capabilities = machine.get("capabilities", [])
        is_pool_ready = machine.get("status") == "online" and "rustudio-pool" in machine_capabilities
        if is_pool_ready and "docker" in machine_capabilities:
            return ["docker", "rustudio-pool"]
    return capabilities


def collect_pending_approvals(client):
    pending = []
    connectors = client.connectors_state()
    for action in connectors.get("actionRequests", []):
        if action.get("status") == "pending_approval":
            pending.append(
                {
                    "kind": "connector",
                    "id": action.get("id"),
                    "actionType": action.get("actionType"),
                    "provider": action.get("provider"),
                    "taskId": action.get("taskId"),
                    "createdAt": action.get("createdAt"),
                    "preview": action.get("preview"),
                }
            )
    vault = client.portfolio_vault_state()
    for action in vault.get("actionRequests", []):
        if action.get("status") == "pending_approval":
            pending.append(
                {
                    "kind": "portfolio_vault",
                    "id": action.get("id"),
                    "actionType": action.get("actionType"),
                    "taskId": action.get("taskId"),
                    "createdAt": action.get("createdAt"),
                    "preview": action.get("preview"),
                }
            )
    return pending


def command_approvals(client, args):
    pending = collect_pending_approvals(client)
    if args.json:
        print(json.dumps({"pending": pending}, indent=2))
        return 0
    if not pending:
        print("No pending approvals.")
        return 0
    for item in pending:
        preview = json.dumps(item.get("preview") or {}, separators=(",", ":"))
        if len(preview) > 240:
            preview = preview[:237] + "..."
        print(
            item["kind"] + "  " + str(item["id"]) + "  " + str(item.get("actionType"))
            + "  task=" + str(item.get("taskId") or "-")
            + "  " + preview
        )
    return 0


def command_decision(client, args, approve):
    pending = collect_pending_approvals(client)
    match = None
    for item in pending:
        if str(item.get("id")) == args.request_id:
            match = item
            break
    if match is None:
        raise RuntimeError("No pending approval with id " + args.request_id)
    reason = getattr(args, "reason", None) or ("approved via local chat" if approve else "denied via local chat")
    if match["kind"] == "connector":
        if approve:
            result = client.approve_connector_action(args.request_id)
        else:
            result = client.deny_connector_action(args.request_id, reason)
    else:
        if approve:
            result = client.approve_portfolio_action(args.request_id)
        else:
            result = client.deny_portfolio_action(args.request_id, reason)
    request = result.get("request", result)
    print(
        ("Approved " if approve else "Denied ") + match["kind"] + " request " + args.request_id
        + " (" + str(match.get("actionType")) + ") · status " + str(request.get("status", ""))
    )
    return 0


def command_projects(client):
    projects = client.list_projects()
    if not projects:
        print("No projects.")
        return
    for project in projects:
        print(project["id"] + "  " + project["name"] + "  " + project.get("repoUrl", ""))


def command_machines(client):
    print(json.dumps({"machines": client.list_machines()}, indent=2))


def command_create_project(client, args):
    project = client.create_project(args.name, args.repo_url, args.branch, args.weight)
    if not project:
        raise RuntimeError("Control plane did not return the created project.")
    print("Project created: " + project["id"] + "  " + project["name"] + "  " + project.get("repoUrl", ""))
