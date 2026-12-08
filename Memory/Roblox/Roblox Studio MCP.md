---
title: Roblox Studio MCP
type: memory
updated: "2026-12-04"
tags:
  - memory
  - roblox
  - mcp
---

# Roblox Studio MCP

Limits of the Roblox Studio MCP server.

- `Lighting.Technology` cannot be read from the MCP command thread. It needs `RobloxScript` capability.
- `save_place` cannot save a place that was never saved. It returns `NeedsUserAction` until William does one File > Save.
- In a Rojo project, anything built in Studio through MCP lives only in the place file and is lost on the next `rojo build`. Build geometry in code under `src/`, and use MCP for playtests, screenshots and place-level fixes such as deleting the template Baseplate.
- Studio drops to about 15 fps when its window is unfocused, so frame rates measured in an MCP playtest mislead. Hide the scene and measure again before blaming code.
- `screen_capture` needs a `capture_id`. Passing `camera_position` and `look_at_position` also works during a playtest.
- Long generated commands can fail halfway and leave partial geometry. Rebuild generated folders from scratch instead of patching, and check console output and a screenshot before reporting.
- New `.luau` files in a script-synced Fragua project can briefly come back as only the 284-byte Fragua import block. After creating one, wait for script sync, write the full body, and verify byte or line counts before depending on it.
- After a multi-file script-sync refactor, compare Studio module counts with disk and check for suspiciously short `Source` lengths in Edit mode. A clean playtest only proves the modules exercised in that run synced correctly.
- `user_keyboard_input` is unreliable for hotkey verification. In one playtest a probe saw nothing, and in another it reached `UserInputService.InputBegan` with `gameProcessed = true`. Verify hotkey logic by calling the effect directly, such as `Humanoid:EquipTool` or firing the same remote, and ask William to press the key.
- On macOS, real key events through `osascript` (`key down`/`key up` after activating Roblox Studio) can verify playtest hotkeys end-to-end when MCP input is stuck at `gameProcessed = true`. This measured normal movement and combat input with `gameProcessed = false`.
- When several new files are written at once in a script-synced Fragua project, sync can clear different files on each pass. Write, wait about 25 seconds, check line counts on disk, and rewrite any that came back as the header. Repeat until every file holds, then compare `#Source` in Studio with `wc -c`.
- `screen_capture` does not render BillboardGuis, even ones parented to a part. Preview billboard UI by cloning its children into a temporary ScreenGui.
- `execute_luau` runs in a separate Luau VM: `shared`, module state and per-frame clocks driven by game scripts are not shared. Measure game state through attributes that the real module writes.
- `script_read` cannot resolve an instance name containing a dot, such as `ServerStorage/AGENTS.md`. Use `execute_luau` with `FindFirstChild("AGENTS.md")` to read it, and assign `module.Source` through `execute_luau` when there is no script-sync folder to edit it directly.
- In a Studio-only project, `multi_edit` can create and write scripts directly when their parent folders already exist. The first edit needs `old_string` as an empty string; omitting it fails inside the MCP tool with `invalid argument #2 to 'find'`.
- Edit-mode `execute_luau` caches required ModuleScripts across calls, so a builder module edited on disk keeps running its old code. Load the fresh source with `loadstring(module.Source)` when iterating on builders.
- Instances created or moved with `datamodel_type` `Client` or `Server` exist only in that playtest copy. Persistent NPCs, anchors and template deletions must be made in `Edit` and then verified again after stopping the playtest.
- When several agents share one Studio, guard play and stop with an atomic lock (`mkdir /tmp/<name>_lock`), keep the hold short, and always release it. Waits that time out cause stray playtests.
- When script sync reverts new files to the plugin header, keep master copies outside the repo and re-copy until line counts hold on disk and in Studio. Compare by dumping every script's line count from Studio in one execute_luau call, then diffing locally.

- In utility-driven NPC demos, avoid large per-hit hunger relief that lets predators disengage after one bite. Use small bite relief, a larger kill bonus, and keep hunt commitment after the first bite or they abandon nearly dead prey.

## Related

- [[Roblox]]
