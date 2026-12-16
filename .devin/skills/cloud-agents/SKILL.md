---
name: cloud-agents
description: "Use for /cloud or work on the Windows server: launch and orchestrate Vault Platform cloud agents on agent-1."
triggers:
  - user
  - model
allowed-tools:
  - read
  - edit
  - grep
  - glob
  - exec
---
# Cloud Agents

Local OpenCode on the MacBook is the orchestrator. Cloud agents run on the Windows laptop (`agent-1`) inside Vault Platform: the control plane schedules Linux Docker containers there, and every container runs OpenCode with the agent-vault snapshot, Vault MCP tools and connectors.

Use this skill when William types `/cloud`, says to work on the server or cloud, or asks for work that should run on `agent-1` instead of this Mac.

## Quick start

1. Check the connection and projects: `vault-cloud status` then `vault-cloud projects`. Pick an existing project unless William asks to create one.
2. Write a complete self-contained prompt: goal, constraints, repository context, branch/ref if the agent cannot see local uncommitted files, and what to report back. Never include secrets, cookies or the admin token.
3. Launch: `vault-cloud run --project <name-or-id> --title "short title" "<prompt>"` (waits and prints final text) or add `--no-wait` and note the task id. For Roblox/RuStudio work use `vault-cloud roblox ...`.
4. Track with `vault-cloud wait <task-id>`, `vault-cloud logs <task-id>` or `vault-cloud show <task-id>`. Report task ids, which machine ran each task, results and any failure or approval needed. Only claim success when `vault-cloud` reported `completed`.
5. Connector and Portfolio Vault writes need William's approval. List pending requests with `vault-cloud approvals`; approve a specific request id only after William explicitly says yes to it.

## Rules to keep in the router

- `/cloud` means route the work to Vault Platform cloud agents on `agent-1`, not local edits on this MacBook. If a cloud task fails, do not silently do the work locally.
- Before starting a cloud Roblox helper from a local Mac workflow, ask William one short yes/no question. With yes, launch immediately.
- Never put tokens, cookies or secrets in prompts, files, commits or notes.
- Use `--capabilities native` only for work that really needs the Mac native sandbox. `roblox` uses the RuStudio pool when available.
- See [[Vault Platform Agents]] for runtime rules inside cloud agents, [[Portfolio Vault]] for releases and [[Agent]] for direct Rex access to `agent-1`.

## Guide map

| File | Read when |
| --- | --- |
| `references/guide/01-connection-and-commands.md` | Connection details, full `vault-cloud` command list, flags, exit codes and output. |
| `references/guide/02-projects-and-rustudio.md` | Creating projects, repository URL rules, RuStudio headless pool behaviour and reservations. |
| `references/guide/03-cloud-roblox-helper.md` | Running a cloud Roblox/RuStudio agent alongside local Mac work. |
| `references/guide/04-ci-orchestration-rules.md` | CI routing, orchestration steps, helper spawning and hard rules. |
