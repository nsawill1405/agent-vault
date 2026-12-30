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
- `user_keyboard_input` is unreliable for hotkey verification. In one playtest a probe saw nothing, and in another it reached `UserInputService.InputBegan` with `gameProcessed = true`. Verify hotkey logic by calling the effect directly, such as `Humanoid:EquipTool` or firing the same remote, and ask William to press the key.
- On macOS, real key events through `osascript` (`key down`/`key up` after activating Roblox Studio) can verify playtest hotkeys end-to-end when MCP input is stuck at `gameProcessed = true`. This measured normal movement and combat input with `gameProcessed = false`.
- To drive a playtest: `user_mouse_input` presses real buttons (send move, wait, down, wait, up at the button's `AbsolutePosition`, which leaves out the 58 pixel top bar that screenshots include). For key bindings, add an `InputBinding` with `Type = Scriptable` to the `InputAction` and call `binding:Fire(true)`.
- Every `user_mouse_input` call needs its own `moveTo` before a click. `instance_path` only takes GUI objects, so to click something moving in the world, keep an invisible Frame over it with `WorldToScreenPoint` and aim at that.
- To see another player's view of an action, make an NPC on the server with the same tools and attributes and send the client the same remotes. Turning your own camera round changes where your character aims. `video_capture` records sound too and stops at 30 seconds.
- `screen_capture` does not render BillboardGuis, even ones parented to a part. Preview billboard UI by cloning its children into a temporary ScreenGui.
- `execute_luau` runs in a separate Luau VM: `shared`, module state and per-frame clocks driven by game scripts are not shared. Measure game state through attributes that the real module writes.
- `script_read` cannot resolve an instance name containing a dot, such as `ServerStorage/AGENTS.md`. Use `execute_luau` with `FindFirstChild("AGENTS.md")` to read it, and assign `module.Source` through `execute_luau` when there is no script-sync folder to edit it directly.
- In a Studio-only project, `multi_edit` can create and write scripts directly when their parent folders already exist. The first edit needs `old_string` as an empty string; omitting it fails inside the MCP tool with `invalid argument #2 to 'find'`.
- Edit-mode `execute_luau` caches required ModuleScripts across calls, so a builder module edited on disk keeps running its old code. Load the fresh source with `loadstring(module.Source)` when iterating on builders.
- Instances created or moved with `datamodel_type` `Client` or `Server` exist only in that playtest copy. Persistent NPCs, anchors and template deletions must be made in `Edit` and then verified again after stopping the playtest.
- When several agents share one Studio, guard play and stop with an atomic lock (`mkdir /tmp/<name>_lock`), keep the hold short, and always release it. Waits that time out cause stray playtests.

- While the Mac's screen is locked, Studio still runs physics but draws nothing, so `PreRender` and `BindToRenderStep` never fire in a playtest. Measure from `PostSimulation` instead.
- `execute_luau` can `require` a game module and run its own copy on a dummy character. That gives access to private state, and you can replace a function in that copy to test a fix before it syncs. A required service singleton in that copy is fresh and uninitialised too (its roster is empty while the real workspace has enemies), so drive the live one through its remotes or workspace instances and read client UI state from its ScreenGuis.

## Related

- [[Roblox]]
- [[Roblox Script Sync]]
