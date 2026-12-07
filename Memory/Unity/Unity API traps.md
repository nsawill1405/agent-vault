---
title: Unity API traps
type: memory
updated: "2026-12-06"
tags:
  - memory
  - unity
---

# Unity API traps

Unity APIs that behave in ways agents get wrong.

- Never call `Object.GetInstanceID()`. William's Unity version rejects it with CS0619 ("Use GetEntityId instead") and the 2021 compile check does not catch it. Key by reference, or use `GetHashCode()` when a key must survive domain reloads.
- `[Shortcut]` commands do not fire while a playing, unpaused Game view has focus. Use `[MenuItem("Menu/Path _F1")]` for hotkeys that must work in Play Mode. Rebind a menu hotkey through the shortcut id `"Main Menu/" + menuPath`.
- Editor state that must survive restarts: `ScriptableSingleton<T>` with `[FilePath("UserSettings/...", Location.ProjectFolder)]`, and call `Save(true)` on change, quit and assembly reload.
- Trigger callbacks get the child `Collider`, not the root. Resolve components with `other.GetComponentInParent<T>()` and debounce per root object when it has several colliders.
- `Input.GetAxis` mouse axes already return per-frame deltas. Do not multiply them by `Time.deltaTime`.
- To mute game audio but keep UI or helmet sounds, set `AudioListener.volume` to 0 and give the UI `AudioSource` `ignoreListenerVolume = true`.
- Metal has no geometry shaders. For a wireframe look, bake barycentric coordinates into a de-indexed mesh copy (UV3), and add 1 to the coordinate opposite a quad diagonal to hide that edge.
- Components that cache `GetComponentsInChildren<Renderer>()` in `Awake` miss renderers other components create in their own `Awake`. Look them up when needed instead of depending on Awake order.
- To bake a NavMesh from editor code, add a `NavMeshSurface`, call `BuildNavMesh()`, then save `surface.navMeshData` with `AssetDatabase.CreateAsset` or it is lost on reload. Bake before spawning moving objects, and add a `NavMeshModifier` with `ignoreFromBuild` to ceilings so their tops are not walkable.
- The default agent radius of 0.5 closes 1.3 metre doorways. Change it from code with `new SerializedObject(Unsupported.GetSerializedAssetInterfaceSingleton("NavMeshProjectSettings"))` and `m_Settings.Array.data[0].agentRadius`.
- A `NavMeshAgent` that starts off the NavMesh never gets a destination if `Start` returns early. Treat "no path" as arrived so it retries.
- `Texture2D.blackTexture` is transparent black, so an IMGUI fade drawn with it shows nothing. Tint `Texture2D.whiteTexture` black instead.
- A `Rigidbody` loot item held in the hands: make it kinematic and turn its colliders off. Count deposited loot with an overlap box each frame rather than trigger events, because disabling a collider doesn't reliably fire `OnTriggerExit`.
- Netcode for GameObjects in-scene `NetworkObject`s built from editor code have no `GlobalObjectIdHash` until the scene is saved at its path and in Build Settings. Save, call the internal `NetworkObject.OnValidate` by reflection on each, then save again. Any scene rebuild means rebuilding player builds too.
- Never `AddComponent` a `NetworkBehaviour` at runtime onto a spawned or in-scene `NetworkObject`. Behaviour lists must match on every machine at spawn, so builders add them.
- `PrefabUtility.SaveAsPrefabAsset` can drop settings made on a freshly added `NetworkTransform` (it came out server-authoritative). Set the authority on the saved asset and check it.
- An in-scene `NetworkManager` is destroyed by a networked scene reload. Mark it `DontDestroyOnLoad` and have the reloaded scene's copy destroy itself.
- On macOS, `Microphone.Start` can block the main thread while mic permission is undecided. Check `Application.HasUserAuthorization` and use `RequestUserAuthorization` before starting it.
- Test Netcode on one Mac with the editor as host plus a development build launched with `open -n App.app --args -join 127.0.0.1 -logFile ...`, and log state changes so the client log is evidence.
- A menu shown before any player camera exists needs its own camera, or the frame never clears and IMGUI smears over garbage. In URP a camera with `cullingMask = 0` does not clear; give it an empty layer instead.
- `GUI.color` tints IMGUI text as well as backgrounds, so a faint `GUI.color` for a button background also fades its label. Draw the background with `GUI.DrawTexture` and reset the colour before the text.
- Icons and teal NavMesh shapes over the editor Game view are the Gizmos toggle, not a rendering bug.
- The Unity CLI `capture game_view` includes Game view gizmos, and setting the `GameView.showGizmos` property by reflection does not stick; set the private `m_Gizmos` field instead. For a clean shot, render `Camera.main` into a RenderTexture inside `script eval` and write the PNG.
- Each `script eval` call takes about a second to compile, so anything timed (a ring 0.4 s after a sound) must tie its timestamps together in code instead of relying on `sleep` between calls.
- `Font.CreateDynamicFontFromOSFont` with a name Unity can't see (macOS `SF Mono` is hidden as `.SF NS Mono`) gives a broken font: tiny untinted text that ignores alignment. Check `Font.GetOSInstalledFontNames()` and lead with a font it lists, like Menlo.
- URP runs only the first pass for each LightMode tag in a shader, so a second `SRPDefaultUnlit` pass silently never draws. Give each pass its own tag; URP draws SRPDefaultUnlit, then UniversalForward, then UniversalForwardOnly.
- `Object.GetInstanceID()` is obsolete as an error in Unity 6.6 (CS0619). Key caches by the object itself instead.
- Never parent a highlight or outline object under the thing it highlights: code that hides "all child renderers" (stowing, sense masks) switches it off and despawning destroys it, so it works once. Draw it each frame with `Graphics.RenderMesh` at the target's `localToWorldMatrix` instead.
- Procedural first-person hands: model digits in a relaxed curl with three bones each, and assign bone weights per vertex on the low cage before subsurf. Straight two-bone fingers look flat, and weighting by position bleeds the inner thumb into the index finger. Read each finger hinge at runtime from `Cross(bone2 - bone1, bone3 - bone2)` of the curled rest joints.
- Held items in first person: move the item onto the live palm every frame (contact = face of its local bounds that looks at the palm), never pose the hand to chase a fixed hold point. Carry anything wider than about 30 cm between both palms, low, or it fills the screen.
- A screen overlay texture drawn from a square texture over 16:9 squashes horizontal detail; 1-2 px strokes in a 2048 texture are sub-pixel at 720p and vanish. Match the texture to the screen aspect and author strokes at least 3-5 px.

- Humanoid retargeting needs the imported rig to expose the bones Unity requires (at minimum feet). A pack can import as Generic while looking complete in a DCC; inspect the Avatar before planning to share clips across characters.
- Runtime NavMesh rebakes after procedural layout changes need moving players, entities and loot marked `ignoreFromBuild` with `NavMeshModifier`, plus a physics sync/frame delay before `BuildNavMesh`, or agents use stale or self-blocked geometry.

## Related

- [[Unity]]
- [[Unity compile checks]]
