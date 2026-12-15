---
title: OpenCode
type: memory
updated: "2026-12-15"
tags:
  - memory
  - agents
---

# OpenCode

- OpenCode loads skills from `~/.config/opencode/skills`, `~/.claude/skills` and `~/.agents/skills` (later sources win), plus every folder in the top-level `skills` array of `~/.config/opencode/opencode.json`. Register `~/Downloads/agent-vault/.devin/skills` there so vault skills load and override an older copy with the same ID.
- `instructions` in `~/.config/opencode/opencode.json` loads `agent-vault/AGENTS.md` and `William/*.md` into every session, and `~/.config/opencode/AGENTS.md` names the vault location. OpenCode does not run the Devin plugin or `hooks.json`, so vault pulls and `sync_vault.py push` are manual in OpenCode sessions.
- OpenCode has no Obsidian MCP server configured. Read and edit vault notes as plain files at `~/Downloads/agent-vault`.
- OpenCode v2 custom providers use top-level `providers` (not `provider`): `package: "@opencode/ai/providers/openai-compatible"`, `settings.baseURL`, `env` naming the API-key variable. MCP servers live under `mcp.servers`; a local stdio server is `{ type: "local", command: [...] }` with optional per-phase `timeout` values.
- OpenCode Go model `opencode-go/deepseek-v4.1-flash` is named "DeepSeek V4.1 Flash 1214". Its OpenAI-compatible base URL is `https://opencode.ai/inference/go/openai/v1`; requests need `Authorization: Bearer <access>`, `x-opencode-org-id` and `x-opencode-session`. Account credentials move with `opencode auth export` / `import`, and refresh with `POST https://opencode.ai/console/auth/device/token` using `grant_type=refresh_token` and `client_id=opencode-cli`.
- Local OpenCode agents on the MacBook reach the Windows laptop through `~/.local/bin/rex` and `vault-cloud` (`~/.local/bin/vault-cloud` -> `~/Downloads/agent-vault/tools/vault_cloud.py`), both symlinked into `~/.local/bin` so shell tools find them. `vault-cloud` reads the admin token itself and auto-repairs the Rex forward on `127.0.0.1:8788`; never print the token.
- Global OpenCode slash commands live in `~/.config/opencode/commands/<name>.md` (docs use plural `commands/`); `/cloud` there loads the vault `cloud-agents` skill and tells the local agent to orchestrate Vault Platform cloud tasks on `agent-1` with `vault-cloud` instead of doing the work locally. OpenCode reloads commands and skills live.

- The dashboard account switcher can leave a temporary `Switch Test` credential active if a test is interrupted. Check `opencodeAccounts` in `GET /api/dashboard/state`, reactivate the real account with `POST /api/dashboard/opencode-accounts/<account-id>/activate`, wait for every runner to report the new sync version, then verify with `opencode auth export --standalone` and a tiny `opencode-go/deepseek-v4.1-flash#max` run.
- `provider.no-route` for `opencode/deepseek-v4.1-flash` does not prove the OpenCode account is broken on William's Mac. The working DeepSeek route is `opencode-go/deepseek-v4.1-flash#max`; test that exact provider and variant before reconnecting accounts.

## Related

- [[Agent tooling]]
