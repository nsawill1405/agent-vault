---
title: RuStudio Script Sync
type: memory
tags:
  - memory
  - roblox
  - script-sync
  - rustudio
---

# RuStudio Script Sync

When William says Script Sync or script syncing in RuStudio/Vault work, it means RuStudio Script Sync (RuStudio File Sync), not Roblox Studio's built-in Script Sync.

- Use RuStudio's MCP tools on the current runner: `file_sync_status`, `file_sync_diff`, `file_sync_attach`, `file_sync_configure`, `file_sync_apply`, `file_sync_detach` and `apply_project`. A plain Script Sync folder can be attached directly or files can be pushed with `apply_project`; live Team Create edits follow through RuStudio's File Sync/Team Create tools.
- Do not interpret Script Sync as Roblox Studio's right-click Sync to... feature, and do not use Studio MCP or spawn a Windows helper just for a live Studio window when the current runner has `rustudio` or `rustudio-pool` or can reach the place through RuStudio MCP.
- Verify source bytes/line counts in the place with `file_sync_status` and `file_sync_diff`; for live Team Create, check `team_create_status` and `team_create_wait` before reporting done.

## Related

- [[Roblox]]
- [[Roblox Script Sync]]
