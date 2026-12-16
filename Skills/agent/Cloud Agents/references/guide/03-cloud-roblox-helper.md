# Cloud Roblox helpers alongside local Mac work

When you are working locally on the MacBook desktop (for example in a Roblox project checkout) and a cloud Roblox/RuStudio agent would help with parallel building, playtesting, Studio MCP work or inspection:

1. Ask William one short question before launching anything, for example: "Want me to start a cloud Roblox agent on Windows for this? Say yes and I'll launch it." Do not launch a cloud Roblox task from a local desktop workflow without his yes.
2. When he says yes or go ahead, do not ask again. Launch with `vault-cloud roblox --project <project> --title "..." "<complete self-contained prompt>"`, or add `--no-wait` if it should run alongside your local work. If the project has no entry yet, create one with `vault-cloud create-project` using a GitHub URL he wants the cloud agent to use.
3. Cloud agents cannot see uncommitted local files. If the helper needs your local changes, commit and push them on a branch first (or tell the helper to read a pushed branch/PR) and include that branch/ref in the prompt. Never include secrets or Roblox cookies in the prompt.
4. Report the cloud task id and how to follow it (`vault-cloud wait <id>`, `vault-cloud logs <id> --follow`, or the dashboard Console). A cloud `rustudio` task automatically gets a rotated Roblox account from the dashboard pool when one is available.
