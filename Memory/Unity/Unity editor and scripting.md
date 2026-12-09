---
title: Unity editor and scripting
type: memory
tags:
  - memory
  - unity
  - editor
---

# Unity editor and scripting

Editor scripting, shortcuts, state, input, component lifetime, and command-line traps.

- Never call `Object.GetInstanceID()`. Unity 6.6 rejects it as obsolete with CS0619, and the 2021 compile check does not catch it. Key caches by object reference, or use `GetHashCode()` only when a key must survive domain reloads.
- `[Shortcut]` commands do not fire while a playing, unpaused Game view has focus. Use `[MenuItem("Menu/Path _F1")]` for hotkeys that must work in Play Mode. Rebind a menu hotkey through the shortcut id `"Main Menu/" + menuPath`.
- Editor state that must survive restarts: `ScriptableSingleton<T>` with `[FilePath("UserSettings/...", Location.ProjectFolder)]`, and call `Save(true)` on change, quit and assembly reload.
- `Input.GetAxis` mouse axes already return per-frame deltas. Do not multiply them by `Time.deltaTime`.
- Components that cache `GetComponentsInChildren<Renderer>()` in `Awake` miss renderers other components create in their own `Awake`. Look them up when needed instead of depending on Awake order.
- On macOS, `Microphone.Start` can block the main thread while mic permission is undecided. Check `Application.HasUserAuthorization` and use `RequestUserAuthorization` before starting it.
- Each `script eval` call takes about a second to compile, so anything timed (a ring 0.4 s after a sound) must tie its timestamps together in code instead of relying on `sleep` between calls.
- Polyhaven FBX imports come in with root `localScale` 100, Blender Z-up `localRotation` `(-90, 0, 0)`, and meshes centred on the pivot. Wrap each FBX in a unit-scale parent, never overwrite the FBX's imported `localRotation` or `localScale` (multiply scale instead), fit any `BoxCollider` on the unit-scale wrapper, and bottom-align by lowest renderer bounds (see `PolyhavenPlacer` in senses).

- `command editor invoke_menu` can run with the previously compiled assembly when scripts changed on disk but the editor never refocused. Run `unity recompile .` first and wait for it before invoking build menu items, or scenes build from stale code.

- In Unity 6, `FindFirstObjectByType` and sorted `FindObjectsByType` are obsolete warnings; use `FindAnyObjectByType` and the unsorted `FindObjectsByType<T>()` overload.
- A batchmode play-mode smoke test must exit through `EditorApplication.Exit(code)` from runtime code; `-quit` can leave before asynchronous `EnterPlaymode` runs.

## Related

- [[Unity API traps]]
- [[Unity]]

## Senses endless procedural generation lessons

- owner-simulated rigidbodies (LootItem) cannot be server-teleported while dynamic: they tunnel through fresh floor or snap back. zero velocity, raycast-seat, then set `isKinematic = true` once placed; the normal pickup/release path re-enables physics. park pooled physics items on an invisible slab or they free-fall forever.
- runtime endless geometry: generate deterministically on every client from one networked seed - nothing structural needs replicating. per-segment `NavMeshSurface` baked at runtime plus `NavMeshLink` at each doorway bridges tiles; call `UpdateLink()` on all links after every bake or they never bind to tiles that appear later.
- NavMeshAgents spawned before their navmesh exists never bind; a 1s `NavMesh.SamplePosition` + `Warp` rebinder fixes it.
- scene objects used as visual clutter templates can be parked underground and `Instantiate`d at runtime; only networked state (loot, hide spots, entities) needs pre-spawned scene network objects.

## endless branching graph lessons

- navmesh stairs: tread rise must stay strictly under the agent step height. steps equal to it (0.3 rise with 0.3 step height) bake as disconnected islands and cross-level paths fail with PathInvalid/PathPartial. 0.25 rise over 12 steps works.
- deterministic branching layouts: breadth-first expansion in a fixed order from one seed gives identical graphs on every client without replicating any structure. never gate expansion by player distance with a queue break - a shallow far node at the queue front deadlocks deeper expansion. expand data freely (it is cheap) and gate only geometry.
- runtime-placed loot must wait for the geometry it sits in: stocking nodes as the layout expands (before rooms exist near players) leaves items floating in air.
- double walls at generation boundaries (static shell wall plus generated node wall in the same plane) are fine if the openings align, but the doorway becomes a tunnel - keep widths matched.

- full-screen overlay shaders drawn through `GUI.DrawTexture` get gamma-lifted twice (once into the RenderTexture, once on the GUI draw), so near-black frame colours like 0.015 bloom into fog grey. pure black survives every conversion; author frame/edge elements either as true black or bright enough that the lift does not matter. scratch/glass effects need finite segments (clamp the along-line coordinate) or they render as wires across the whole screen
