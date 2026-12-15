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
- OpenCode v2 custom providers use top-level `providers` (not `provider`) only when the config has no legacy `provider` key: `package: "@opencode/ai/providers/openai-compatible"`, `settings.baseURL`, `settings.apiKey`, `env` naming the API-key variable. If a legacy `provider` object already exists, add the custom provider under `provider.<id>` with `npm: "@ai-sdk/openai-compatible"`, `options.baseURL`, `options.apiKey` and `models`; OpenCode ignores `providers` whenever legacy `provider` is present. Top-level `model: "<provider>/<model>"` selects the local default. MCP servers live under `mcp.servers`; a local stdio server is `{ type: "local", command: [...] }` with optional per-phase `timeout` values.
- OpenCode Go usage is `GET https://opencode.ai/inference/go/v1/usage` with `Authorization: Bearer <oauth access>` and `Accept: application/json`; it returns `rolling` (5-hour), `weekly` and `monthly` meters with `status`, `percent` and `resetsAt`. Cloudflare rejects generic Python/urllib user agents with HTTP 403 error 1010; send `User-Agent: curl/8.7.1` (or a browser UA). The OAuth token works directly without an extra workspace header.
- Architect Inference is OpenAI-compatible at `https://router.inference.ai.exchange/v1` (chat completions `.../v1/chat/completions`) with an API key starting `sk-architect-`. Its `DeepSeek V4.1 Flash 1214` model name is `deepseek-v4.1-flash-1214`; the response includes `usage` and `exchange.charge.total_usd` (or `usage.cost`) for the settled job. Local OpenCode config uses the provider id `architect` and `model: "architect/deepseek-v4.1-flash-1214"`.
- Architect receipt analytics: `GET https://router.inference.ai.exchange/v1/exchange/receipts?limit=100` with a `read`/`spend` key returns `{ receipts, next_cursor }`; the endpoint is not in the public OpenAPI list but exists (401 without a key). Receipts carry `job_id`, `created_at`, `outcome`, `requested_model`, `provider_slug`, `buyer_charge_usd`, and either `meters` or an `exchange` block with `charge.total_usd`/`usage`/`timing`. The dashboard's Architect analytics only covers those newest 100 receipts; Vault Platform still records its own gateway Architect requests/tokens/cost from `inference_requests` so traffic through Vault is visible before any key is added.
- OpenCode Go model `opencode-go/deepseek-v4.1-flash` is named "DeepSeek V4.1 Flash 1214". Its OpenAI-compatible base URL is `https://opencode.ai/inference/go/openai/v1`; requests need `Authorization: Bearer <access>`, `x-opencode-org-id` and `x-opencode-session`. Account credentials move with `opencode auth export` / `import`, and refresh with `POST https://opencode.ai/console/auth/device/token` using `grant_type=refresh_token` and `client_id=opencode-cli`.
- Local OpenCode agents on the MacBook reach the Windows laptop through `~/.local/bin/rex` and `vault-cloud` (`~/.local/bin/vault-cloud` -> `~/Downloads/agent-vault/tools/vault_cloud.py`), both symlinked into `~/.local/bin` so shell tools find them. `vault-cloud` reads the admin token itself and auto-repairs the Rex forward on `127.0.0.1:8788`; never print the token.
- Global OpenCode slash commands live in `~/.config/opencode/commands/<name>.md` (docs use plural `commands/`); `/cloud` there loads the vault `cloud-agents` skill and tells the local agent to orchestrate Vault Platform cloud tasks on `agent-1` with `vault-cloud` instead of doing the work locally. OpenCode reloads commands and skills live.

- The dashboard account switcher can leave a temporary `Switch Test` credential active if a test is interrupted. Check `opencodeAccounts` in `GET /api/dashboard/state`, reactivate the real account with `POST /api/dashboard/opencode-accounts/<account-id>/activate`, wait for every runner to report the new sync version, then verify with `opencode auth export --standalone` and a tiny `opencode-go/deepseek-v4.1-flash#max` run.
- `provider.no-route` for `opencode/deepseek-v4.1-flash` does not prove the OpenCode account is broken on William's Mac. The working DeepSeek route is `opencode-go/deepseek-v4.1-flash#max`; test that exact provider and variant before reconnecting accounts.
- Vault Platform dashboard does not embed OpenCode. William uses OpenCode locally through Rex instead; do not reintroduce dashboard chats, the chat proxy on port 8789, the second Rex/Tailscale chat tunnel (8444), or the ChatRuntimeWorker. The `chat_runtimes` table remains empty so older backups still restore.
- Exclude `is_terminal=true` tasks from dashboard task counts, metrics and maintenance-deferral queries; legacy terminal task routes remain for compatibility but have no dashboard console UI.
- OpenCode custom-provider context auto-compaction needs both `compaction: { auto: true, keep: { tokens: 15000 }, buffer: "15%" }` and a model `limit: { context: 1000000, output: 32768 }`; without a context limit, OpenCode will not preflight auto-compact a custom `vault` provider model. Every runner task config and local Architect provider sync should set both.
- Vault Platform output speed is decode tok/s: completed gateway rows with `completion_tokens / (finished_at - first_token_at)`; do not include queue or TTFT time. Runner heartbeats carry `host` telemetry (host/runner uptime seconds, CPU count/load, total/free memory, hostname/OS) stored on `machines` (migration v16) and shown on Machines cards as readable duration plus exact seconds.

## Related

- [[Agent tooling]]
