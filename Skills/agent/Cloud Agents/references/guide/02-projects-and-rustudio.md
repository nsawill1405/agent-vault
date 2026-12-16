# Creating projects

A project is a named git repository URL that cloud runners clone for each task. Use `vault-cloud create-project <name> <repo-url> --branch main` or the dashboard **Projects** tab. Use a GitHub URL if the project needs cloud tasks from either machine, PR reviews, CI webhooks or cross-machine work. A local Windows bare-repo path only works on the Windows laptop. For Mac native work, the repo URL must also be mapped in the Mac runner's `approvedRepos` config.

# RuStudio headless pool

- Pooled tasks run the agent in `vault/general:pass2` and RuStudio as `rustudio --headless --no-ui` on the runner host (Windows WSL Ubuntu, Linux host binary, or Mac host binary when overflow is on). The agent reaches it through the remote `rustudio` MCP server at `/mcp/rustudio`; the control plane relays calls to the runner that owns the task.
- Pool tasks reserve the general agent container plus a worker budget (default 1024 MB / 2 CPUs, `RUSTUDIO_POOL_WORKERS=2` per runner). `vault-cloud status` shows `rustudio-pool` in a machine's capabilities; the scheduler spreads pooled tasks across runners that advertise it.
- Never try to pass worker ports, host paths, tokens or Roblox cookies in prompts. The worker gets the rotated Roblox cookie from the runner; agents use only RuStudio MCP tools. See [[Vault Platform Agents]] and the long-form doc `vault-platform/docs/rustudio-headless-pipeline.md`.
