#!/usr/bin/env python3
"""Approval and task-description helpers for vault_cloud.py."""

import json


def describe_task(task, project_names=None):
    title = task.get("title") or task.get("prompt", "")[:60]
    machine = task.get("machineId") or "unassigned"
    if project_names and task.get("projectId") in project_names:
        project = project_names[task["projectId"]]
    else:
        project = task.get("projectId", "")[:8]
    short_id = str(task.get("id", ""))[:8]
    return short_id + "  " + str(task.get("status", "")) + "  " + project + "  " + machine + "  " + str(title)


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
    ensure_connection(client, auto_forward=client.auto_forward)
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
    ensure_connection(client, auto_forward=client.auto_forward)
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
    ensure_connection(client, auto_forward=client.auto_forward)
    projects = client.list_projects()
    if not projects:
        print("No projects.")
        return
    for project in projects:
        print(project["id"] + "  " + project["name"] + "  " + project.get("repoUrl", ""))


def command_machines(client):
    ensure_connection(client, auto_forward=client.auto_forward)
    print(json.dumps({"machines": client.list_machines()}, indent=2))


def command_logs(client, args):
    ensure_connection(client, auto_forward=client.auto_forward)
    return print_stream(client, args.task_id, args.follow, args.after_id, args.json, args.timeout)


def command_cancel(client, args):
    ensure_connection(client, auto_forward=client.auto_forward)
    task = client.cancel_task(args.task_id)
    print("Cancelled " + args.task_id + " (status: " + str(task.get("status", "")) + ")")


def command_create_project(client, args):
    ensure_connection(client, auto_forward=client.auto_forward)
    project = client.create_project(args.name, args.repo_url, args.branch, args.weight)
    if not project:
        raise VaultError("Control plane did not return the created project.")
    print("Project created: " + project["id"] + "  " + project["name"] + "  " + project.get("repoUrl", ""))
