# CI

Vault CI runs only on Vault runner nodes: the Windows server, the MacBook when the **MacBook container overflow** toggle is on, and any joined Linux runner. Never add or use GitHub Actions workflows for CI, even when a repository has no `vault-ci.yaml`. If checks are needed, add `vault-ci.yaml`; if a runner is missing, tell William which machine or image is needed. See [[Vault CI]].

# Orchestration

1. Check the connection and projects first (`vault-cloud status`, `vault-cloud projects`). Pick an existing project unless William asks to create one.
2. Write a complete self-contained prompt for each cloud agent. Cloud agents already load agent-vault and know how to use helper agents and connectors; include the goal, constraints, repository context and what to report back. Never include secrets.
3. For independent pieces, launch up to a few tasks with `--no-wait`, note each task id, then wait for them with `vault-cloud wait <id>`. Keep related work in one task when it needs one workspace and session.
4. Cloud agents can spawn subagents themselves through `vault_spawn_agent`. Helpers run on the caller's machine in their own runtime/container when it fits, or in their own Linux container when they request `docker`; native helpers cannot cross machines. You can also create sibling tasks from here for parallel work.
5. Report task ids, which machine ran each task, results and any failures or approvals needed. Do not claim something succeeded unless `vault-cloud` reported `completed`.
6. Connector and Portfolio Vault writes proposed by cloud agents still need William's approval. You can list pending requests with `vault-cloud approvals`, tell him the request id and exact preview, and if he explicitly says yes, run `vault-cloud approve <request-id>`. Otherwise tell him to approve in the Vault dashboard Connectors tab. Never approve on your own initiative.

# Rules

- `/cloud` means route the work to Vault Platform cloud agents on `agent-1`, not local edits on this MacBook.
- Do not work around a failed cloud task by silently doing it locally without telling William.
- Never put the admin token, provider tokens or other secrets in prompts, files, commits or notes.
- Never print or paste secret values; secrets stay in the control plane and agents use purpose-built Vault MCP tools (Portfolio Vault, connector, web/GitHub tools).
- See [[Vault Platform Agents]] for the runtime rules inside cloud agents, [[Portfolio Vault]] for releases and [[Agent]] for direct Rex access to `agent-1`.
