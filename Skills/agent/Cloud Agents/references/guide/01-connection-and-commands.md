# Connection

- `vault-cloud` is on `PATH` (`~/.local/bin/vault-cloud`, source `~/Downloads/agent-vault/tools/vault_cloud.py`). It reads the admin token from `~/.config/vault-runner/admin.token` itself. Never print, echo or paste that token anywhere, and never put tokens in a task prompt.
- The control plane is reached through the local Rex forward at `http://127.0.0.1:8788`. `vault-cloud` checks the connection and recreates the Rex forward if it is missing.
- `rex` is also on `PATH` (`~/.local/bin/rex`). Use the [[Agent]] skill when you need a direct shell on `agent-1` instead of a cloud agent task.

# Commands

Run these through the shell tool:

```sh
vault-cloud status
vault-cloud projects
vault-cloud create-project <name> <repo-url> [--branch main] [--weight 1]
vault-cloud run --project <name-or-id> --title "short title" "complete self-contained prompt"
vault-cloud run --project <name-or-id> --no-wait "prompt"      # returns the task id immediately
vault-cloud roblox --project <name-or-id> --title "short title" "complete self-contained prompt"
vault-cloud roblox --project <name-or-id> --personal-account "make this under William's personal main account"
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
- `roblox` is the short form for a cloud RuStudio task. When any online runner advertises `rustudio-pool` (Windows WSL, Linux or MacBook container overflow), it submits `docker,rustudio-pool` and the agent runs in a hardened general container while RuStudio runs as an isolated headless worker on that runner host. Otherwise it falls back to `docker,rustudio` in-container. Use `--no-wait` when it should work alongside local work, or pass `--capabilities docker,rustudio` explicitly to force the legacy in-container path. Add `--personal-account` on a RuStudio task to set `robloxAccountMode=personal` (William's personal main account); without it the task uses the rotation pool or asks for approval inside the task. Include the chosen work mode (live Team Create or isolated copy + GitHub PR) and invite choice in the task prompt; PR mode must end with a real GitHub repository branch and pull request URL.
- Use `--capabilities native` only when the work really needs the Mac native sandbox; that runs on this Mac, not on the Windows server.
- `--json` returns structured task and assistant text for `run` and `wait`, and raw API data for other commands.
- `vault-cloud status` also shows whether both runners are online and lists projects. If it fails, report the connection error and what you tried; do not pretend work ran on the cloud.
- `vault-cloud approvals` lists pending connector and Portfolio Vault external writes. After William explicitly says yes to a specific request id, run `vault-cloud approve <request-id>`; only he can authorize it.
