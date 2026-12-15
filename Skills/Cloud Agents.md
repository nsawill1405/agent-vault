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
vault-cloud create-project <name> <repo-url> [--branch main] [--weight 1]
vault-cloud run --project <name-or-id> --title "short title" "complete self-contained prompt"
vault-cloud run --project <name-or-id> --no-wait "prompt"      # returns the task id immediately
vault-cloud roblox --project <name-or-id> --title "short title" "complete self-contained prompt"
vault-cloud wait <task-id> [--follow] [--json]
vault-cloud logs <task-id> [--follow] [--after-id N]
vault-cloud show <task-id> [--tree] [--json]
vault-cloud tasks --limit 10
vault-cloud cancel <task-id>
vault-cloud approvals [--json]
vault-cloud approve <request-id>
vault-cloud deny <request-id> [--reason "..."]
```

- `run` defaults to `--capabilities docker` (a Linux container on the Windows laptop), `--mode worktree`, and waits for completion, printing the final assistant text. It exits `0` on completed, `1` on failed or cancelled, `2` on timeout.
- `roblox` is the short form for a cloud RuStudio task. When any online runner advertises `rustudio-pool` (Windows WSL, Linux or MacBook container overflow), it submits `docker,rustudio-pool` and the agent runs in a hardened general container while RuStudio runs as an isolated headless worker on that runner host. Otherwise it falls back to `docker,rustudio` in-container. Use `--no-wait` when it should work alongside local work, or pass `--capabilities docker,rustudio` explicitly to force the legacy in-container path.
- Use `--capabilities native` only when the work really needs the Mac native sandbox; that runs on this Mac, not on the Windows server.
- `--json` returns structured task and assistant text for `run` and `wait`, and raw API data for other commands.
- `vault-cloud status` also shows whether both runners are online and lists projects. If it fails, report the connection error and what you tried; do not pretend work ran on the cloud.
- `vault-cloud approvals` lists pending connector and Portfolio Vault external writes. After William explicitly says yes to a specific request id, run `vault-cloud approve <request-id>`; only he can authorize it.

## Creating projects

A project is a named git repository URL that cloud runners clone for each task. Use `vault-cloud create-project <name> <repo-url> --branch main` or the dashboard **Projects** tab. Use a GitHub URL if the project needs cloud tasks from either machine, PR reviews, CI webhooks or cross-machine work. A local Windows bare-repo path only works on the Windows laptop. For Mac native work, the repo URL must also be mapped in the Mac runner's `approvedRepos` config.

## RuStudio headless pool

- Pooled tasks run the agent in `vault/general:pass2` and RuStudio as `rustudio --headless --no-ui` on the runner host (Windows WSL Ubuntu, Linux host binary, or Mac host binary when overflow is on). The agent reaches it through the remote `rustudio` MCP server at `/mcp/rustudio`; the control plane relays calls to the runner that owns the task.
- Pool tasks reserve the general agent container plus a worker budget (default 1024 MB / 2 CPUs, `RUSTUDIO_POOL_WORKERS=2` per runner). `vault-cloud status` shows `rustudio-pool` in a machine's capabilities; the scheduler spreads pooled tasks across runners that advertise it.
- Never try to pass worker ports, host paths, tokens or Roblox cookies in prompts. The worker gets the rotated Roblox cookie from the runner; agents use only RuStudio MCP tools. See [[Vault Platform Agents]] and the long-form doc `vault-platform/docs/rustudio-headless-pipeline.md`.

## Cloud Roblox helpers alongside local Mac work

When you are working locally on the MacBook desktop (for example in a Roblox project checkout) and a cloud Roblox/RuStudio agent would help with parallel building, playtesting, Studio MCP work or inspection:

1. Ask William one short question before launching anything, for example: "Want me to start a cloud Roblox agent on Windows for this? Say yes and I'll launch it." Do not launch a cloud Roblox task from a local desktop workflow without his yes.
2. When he says yes or go ahead, do not ask again. Launch with `vault-cloud roblox --project <project> --title "..." "<complete self-contained prompt>"`, or add `--no-wait` if it should run alongside your local work. If the project has no entry yet, create one with `vault-cloud create-project` using a GitHub URL he wants the cloud agent to use.
3. Cloud agents cannot see uncommitted local files. If the helper needs your local changes, commit and push them on a branch first (or tell the helper to read a pushed branch/PR) and include that branch/ref in the prompt. Never include secrets or Roblox cookies in the prompt.
4. Report the cloud task id and how to follow it (`vault-cloud wait <id>`, `vault-cloud logs <id> --follow`, or the dashboard Console). A cloud `rustudio` task automatically gets a rotated Roblox account from the dashboard pool when one is available.

## CI

Vault CI runs only on Vault runner nodes: the Windows server, the MacBook when the **MacBook container overflow** toggle is on, and any joined Linux runner. Never add or use GitHub Actions workflows for CI, even when a repository has no `vault-ci.yaml`. If checks are needed, add `vault-ci.yaml`; if a runner is missing, tell William which machine or image is needed. See [[Vault CI]].

## Orchestration

1. Check the connection and projects first (`vault-cloud status`, `vault-cloud projects`). Pick an existing project unless William asks to create one.
2. Write a complete self-contained prompt for each cloud agent. Cloud agents already load agent-vault and know how to use helper agents and connectors; include the goal, constraints, repository context and what to report back. Never include secrets.
3. For independent pieces, launch up to a few tasks with `--no-wait`, note each task id, then wait for them with `vault-cloud wait <id>`. Keep related work in one task when it needs one workspace and session.
4. Cloud agents can spawn subagents themselves through `vault_spawn_agent`. Helpers run on the caller's machine in their own runtime/container when it fits, or in their own Linux container when they request `docker`; native helpers cannot cross machines. You can also create sibling tasks from here for parallel work.
5. Report task ids, which machine ran each task, results and any failures or approvals needed. Do not claim something succeeded unless `vault-cloud` reported `completed`.
6. Connector and Portfolio Vault writes proposed by cloud agents still need William's approval. You can list pending requests with `vault-cloud approvals`, tell him the request id and exact preview, and if he explicitly says yes, run `vault-cloud approve <request-id>`. Otherwise tell him to approve in the Vault dashboard Connectors tab. Never approve on your own initiative.

## Rules

- `/cloud` means route the work to Vault Platform cloud agents on `agent-1`, not local edits on this MacBook.
- Do not work around a failed cloud task by silently doing it locally without telling William.
- Never put the admin token, provider tokens or other secrets in prompts, files, commits or notes.
- Never print or paste secret values; secrets stay in the control plane and agents use purpose-built Vault MCP tools (Portfolio Vault, connector, web/GitHub tools).
- See [[Vault Platform Agents]] for the runtime rules inside cloud agents, [[Portfolio Vault]] for releases and [[Agent]] for direct Rex access to `agent-1`.
