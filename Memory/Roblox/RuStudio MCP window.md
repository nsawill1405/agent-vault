---
title: RuStudio MCP window
type: memory
updated: "2026-12-19"
tags:
  - memory
  - roblox
  - mcp
  - rustudio
---

# RuStudio MCP window

Using a local RuStudio desktop window's built-in MCP server from an agent.

- The desktop app serves streamable HTTP MCP on `http://127.0.0.1:<port>/mcp` when enabled in `~/Library/Application Support/rustudio/mcp.json`; read `port` from that file instead of hardcoding it. `GET` returns 405, so `POST` JSON-RPC (`initialize`, then `tools/list` / `tools/call`, sending the `Mcp-Session-Id` header returned by `initialize`). `require_token` was false on William's machine.
- `create_instance` and `set_source` on a live Team Create place sync immediately in Live Scripting mode; no draft commit is needed. `team_create_wait` with a short `quiet` confirms the edits were sent. Verify with `get_source` against the intended text and `get_bytecode` per script.
- `play` disconnects Team Create for the duration of the Play; `stop` returns to edit and it reconnects. Re-check `team_create_status` (`sync_failed`, `unsynced`) and that created instances persisted after stopping. Play's `output_errors` can include stale Output lines from earlier sessions, so read new lines with `read_output {since: cursor}` instead.
- `send_input` accepts only egui key names (letters such as `W` and `C`, `Space`, `F1`). Modifier names (`Shift`, `LeftShift`, `Ctrl`, `LeftControl`) are rejected. The combo form `shift+w` is accepted but does not set a Shift-driven `InputAction` state. To test a Shift or Ctrl movement module in Play, parent a temporary `InputBinding` with a letter `KeyCode` to its `InputAction` in the client DataModel, send that letter, and let Play discard the binding on stop.
- To test camera-driven behaviour in Play without moving the mouse, set `workspace.CurrentCamera.CameraType = Enum.CameraType.Scriptable` from a `run_luau` `client` chunk and set `camera.CFrame` to the desired look direction; `BindToRenderStep` callbacks at `Camera` priority + 1 keep running and read it. This also drives the viewport for `screenshot`.
- `run_luau` target `client` reads the live client DataModel: `PlayerScripts` children, `InputContext` / `InputAction` states, and `Humanoid.WalkSpeed`, `HipHeight`, `CameraOffset`. `Humanoid.WalkSpeed` changed on the client does not show on the server target in this Studio Play, but server-set `Player` attributes do replicate and are the right thing to assert on the server side.
- On a live Team Create place, never write CFrames to hundreds of welded parts in one script: the edit burst overflows the change journal, only part of it reaches the session, and undo may not restore every part. Move whole models with `Model:PivotTo` or replace a model with `insert_model` / `delete_instances`. If a burst does corrupt the window, `open_roblox_place` with `discard_changes: true` rejoins the live session and reloads its state.
- Setting `Chassis.CFrame` on an anchored welded car does not reliably carry its welded children with it: write CFrames one part at a time and siblings shift by different amounts. Use `Model:PivotTo` when moving a whole model.
- `insert_model` in a live Team Create window keeps WeldConstraint Part0/Part1 references locally, but the Team Create server copy can store them as nil; reopening or saving then persists welded models that fall apart on load. Do model replacement and `save_roblox_place {overwrite:true}` from an isolated local copy (`open_roblox_place {local_copy:true}` or a local `.rbxl`) instead, then verify a fresh local copy of the saved version has non-nil weld references.

## Related

- [[Roblox]]
- [[RuStudio Script Sync]]
- [[Roblox Studio MCP]]
