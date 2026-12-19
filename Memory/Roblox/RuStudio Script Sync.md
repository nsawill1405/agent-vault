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

- Use RuStudio's MCP tools on the current runner: `file_sync_status`, `file_sync_diff`, `file_sync_attach`, `file_sync_configure`, `file_sync_apply`, `file_sync_detach` and `apply_project`. A plain Script Sync folder can be attached directly or files can be pushed with `apply_project`.
- Do not interpret Script Sync as Roblox Studio's right-click Sync to... feature, and do not use Studio MCP or spawn a Windows helper just for a live Studio window when the current runner has `rustudio` or `rustudio-pool` or can reach the place through RuStudio MCP.
- In a live Team Create session, edit scripts through RuStudio MCP (`set_source`, `run_luau`, `apply_project`). Use one writer per script: never edit the same script through both MCP and File Sync/disk at once. MCP `set_source` changes RuStudio's document only and does not write the file; with default `two_way=false` a later disk save or File Sync apply overwrites the MCP edit. If File Sync owns a script, edit the disk file and let File Sync sync it without concurrent MCP writes.
- In Collaborative Editing (Drafts) mode, MCP script edits stay as private drafts. Call `team_create_commit_drafts`, then verify with `team_create_wait` and `team_create_status` before reporting done. In Live Scripting mode they sync automatically, but still wait and verify.
- One RuStudio window holds one File Sync attachment, and separate windows or agents on the same live place have no cross-window lock. Split scripts between agents or serialize edits; do not run overlapping sync writers on the same script.
- Verify source bytes/line counts in the place with `file_sync_status` and `file_sync_diff`; for live Team Create, check `team_create_status` and `team_create_wait` before reporting done.

## Related

- [[Roblox]]
- [[Roblox Script Sync]]
