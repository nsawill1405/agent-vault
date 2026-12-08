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
- Polyhaven FBX imports come in with root `localScale` 100 and meshes centred on the pivot, so props render ~1% size or sink half their height. Multiply the imported scale, never overwrite it, and seat props by their lowest renderer bounds, not `localPosition` (see `PolyhavenPropMap.BottomAlign` in senses).

## Related

- [[Unity API traps]]
- [[Unity]]
