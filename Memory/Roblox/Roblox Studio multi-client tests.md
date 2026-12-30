---
title: Roblox Studio multi-client tests
type: memory
updated: "2026-12-30"
tags:
  - memory
  - roblox
  - mcp
---

# Roblox Studio multi-client tests

Testing multiplayer flows and Input Actions through Roblox Studio MCP.

- To reach the live service instances, inject a temporary `Script` into `ServerScriptService` in the Server DataModel; it shares the running server's module cache. It disappears when the playtest stops, so it never touches the place.
- A `Bool` `InputAction` with a `KeyCode` binding does not fire `Pressed` from MCP `user_keyboard_input`, even though `UserInputService:IsKeyDown` and `InputBegan` see the key. The same action does fire through its `UIButton` binding when `user_mouse_input` holds the bound button. Send `instance_path` on both `mouseButtonDown` and `mouseButtonUp`; a bare `mouseButtonUp` in a later call fails without coordinates.
- Multi-client tests: `game:GetService('StudioTestService'):ExecuteMultiplayerTestAsync(n, args)` can be started from Edit `execute_luau`. The spawned server and client Studios show `responsive: false` and null names in `list_roblox_studios`, but `get_studio_state` and `execute_luau` still work with their ids. End the test with `StudioTestService:EndTest()` from a test server Studio's Server DataModel.
- A test server can end a player's session from the client DataModel with `StudioTestService:LeaveTest()` after `CanLeaveTest()` is true; use that to test disconnect and solo fallback flows.

## Related

- [[Roblox Studio MCP]]
