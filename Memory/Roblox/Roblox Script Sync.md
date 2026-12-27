---
title: Roblox Script Sync
type: memory
tags:
  - memory
  - roblox
  - script-sync
---

# Roblox Script Sync

Roblox Studio's built-in Script Sync only (right-click a folder, Sync to...). When William says Script Sync or script syncing, he means [[RuStudio Script Sync]], not this built-in Studio feature.

Script Sync file timing, verification, and place-shape traps.

- New `.luau` files in a script-synced Fragua project can briefly come back as only the 284-byte Fragua import block. After creating one, wait for script sync, write the full body, and verify byte or line counts before depending on it.
- After a multi-file script-sync refactor, compare Studio module counts with disk and check for suspiciously short `Source` lengths in Edit mode. A clean playtest only proves the modules exercised in that run synced correctly.
- When several new files are written at once in a script-synced Fragua project, sync can clear different files on each pass. Write, wait about 25 seconds, check line counts on disk, and rewrite any that came back as the header. Repeat until every file holds, then compare `#Source` in Studio with `wc -c`.
- When script sync reverts new files to the plugin header, keep master copies outside the repo and re-copy until line counts hold on disk and in Studio. Compare by dumping every script's line count from Studio in one execute_luau call, then diffing locally.
- Script Sync can leave duplicate same-named folders when the place already has an empty `Shared` or `Controllers`; a root `WaitForChild` then grabs the empty copy. Use script-relative paths inside shared modules, and make loaders watch every matching root folder or search for the populated folder on the server.
- `Name.luau` next to a folder called `Name` stops the whole synced root with `Duplicate names in hierarchy`, and Studio shows a conflict dialog whose buttons MCP can't read. Delete one of the two on disk. For a module with private children use `Name/init.luau`.
- Folders with no scripts in them don't come across from disk. Create them in Studio, for example an `Assets` folder.
- Script Sync can stop following disk changes without any message. It happened after the Mac was locked overnight, and reopening the place caught it up once but it still didn't follow later edits. Compare `#Source` with the file size right before every playtest, or you test old code.

## Related

- [[Roblox]]
- [[Roblox Studio MCP]]
