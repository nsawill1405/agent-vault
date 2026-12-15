---
title: Cloud Agents
type: skill
name: cloud-agents
description: Use when William invokes /cloud, asks to run or orchestrate work on the Windows server or cloud, or wants local OpenCode agents to delegate tasks to Vault Platform agents on agent-1.
tags:
  - skill
  - vault-platform
  - cloud
  - agents
---

# Cloud Agents

Local OpenCode on the MacBook is the orchestrator. Cloud agents run on the Windows laptop (`agent-1`) inside Vault Platform: the control plane schedules Linux Docker containers there, and every container runs OpenCode with the agent-vault snapshot, Vault MCP tools and connectors.

Use this skill when William types `/cloud`, says to work on the server or cloud, or asks for work that should run on `agent-1` instead of this Mac.

## Connection

- `vault-cloud` is on `PATH` (`~/.local/bin/vault-cloud`, source `~/Downloads/agent-vault/tools/vault_cloud.py`). It reads the admin token from `~/.config/vault-runner/admin.token` itself. Never print, echo or paste that token anywhere, and never put tokens in a task prompt.
- The control plane is reached through the local Rex forward at `http://127.0.0.1:8788`. `vault-cloud` checks the connection and recreates the Rex forward if it is missing.
- `rex` is also on `PATH` (`~/.local/bin/rex`). Use the [[Agent]] skill when you need a direct shell on `agent-1` instead of a cloud agent task.

## Commands

Run these through the shell tool:

```sh
vault-cloud status
vault-cloud projects
vault-cloud run --project <name-or-id> --title "short title" "complete self-contained prompt"
vault-cloud run --project <name-or-id> --no-wait "prompt"      # returns the task id immediately
vault-cloud wait <task-id> [--follow] [--json]
vault-cloud logs <task-id> [--follow] [--after-id N]
vault-cloud show <task-id> [--tree] [--json]
vault-cloud tasks --limit 10
vault-cloud cancel <task-id>
```

- `run` defaults to `--capabilities docker` (a Linux container on the Windows laptop), `--mode worktree`, and waits for completion, printing the final assistant text. It exits `0` on completed, `1` on failed or cancelled, `2` on timeout.
- Use `--capabilities native` only when the work really needs the Mac native sandbox; that runs on this Mac, not on the Windows server.
- `--json` returns structured task and assistant text for `run` and `wait`, and raw API data for other commands.
- `vault-cloud status` also shows whether both runners are online and lists projects. If it fails, report the connection error and what you tried; do not pretend work ran on the cloud.

## Orchestration

1. Check the connection and projects first (`vault-cloud status`, `vault-cloud projects`). Pick an existing project unless William asks to create one.
2. Write a complete self-contained prompt for each cloud agent. Cloud agents already load agent-vault and know how to use helper agents and connectors; include the goal, constraints, repository context and what to report back. Never include secrets.
3. For independent pieces, launch up to a few tasks with `--no-wait`, note each task id, then wait for them with `vault-cloud wait <id>`. Keep related work in one task when it needs one workspace and session.
4. Cloud agents can spawn subagents themselves through `vault_spawn_agent`. Helpers run on the caller's machine in their own runtime/container when it fits, or in their own Linux container when they request `docker`; native helpers cannot cross machines. You can also create sibling tasks from here for parallel work.
5. Report task ids, which machine ran each task, results and any failures or approvals needed. Do not claim something succeeded unless `vault-cloud` reported `completed`.
6. Connector writes proposed by cloud agents still need William's approval in the Vault dashboard Connectors tab. Tell him the request id and what needs approval instead of trying to approve it.

## Rules

- `/cloud` means route the work to Vault Platform cloud agents on `agent-1`, not local edits on this MacBook.
- Do not work around a failed cloud task by silently doing it locally without telling William.
- Never put the admin token, provider tokens or other secrets in prompts, files, commits or notes.
- See [[Vault Platform Agents]] for the runtime rules inside cloud agents and [[Agent]] for direct Rex access to `agent-1`.
