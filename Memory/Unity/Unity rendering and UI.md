---
title: Unity rendering and UI
type: memory
tags:
  - memory
  - unity
  - rendering
  - ui
---

# Unity rendering and UI

Rendering, shaders, IMGUI, fonts, cameras, overlays, and editor visual traps.

- To mute game audio but keep UI or helmet sounds, set `AudioListener.volume` to 0 and give the UI `AudioSource` `ignoreListenerVolume = true`.
- Metal has no geometry shaders. For a wireframe look, bake barycentric coordinates into a de-indexed mesh copy (UV3), and add 1 to the coordinate opposite a quad diagonal to hide that edge.
- `Texture2D.blackTexture` is transparent black, so an IMGUI fade drawn with it shows nothing. Tint `Texture2D.whiteTexture` black instead.
- A menu shown before any player camera exists needs its own camera, or the frame never clears and IMGUI smears over garbage. In URP a camera with `cullingMask = 0` does not clear; give it an empty layer instead.
- `GUI.color` tints IMGUI text as well as backgrounds, so a faint `GUI.color` for a button background also fades its label. Draw the background with `GUI.DrawTexture` and reset the colour before the text.
- Do not rely on `GUI.depth` to layer a full-screen blackout under UI owned by another behaviour; script `OnGUI` order can still put the blackout on top. Draw the blackout first inside the same HUD `OnGUI` that draws the UI above it.
- Icons and teal NavMesh shapes over the editor Game view are the Gizmos toggle, not a rendering bug.
- The Unity CLI `capture game_view` includes Game view gizmos, and setting the `GameView.showGizmos` property by reflection does not stick; set the private `m_Gizmos` field instead. For a clean shot, render `Camera.main` into a RenderTexture inside `script eval` and write the PNG.
- `Font.CreateDynamicFontFromOSFont` with a name Unity can't see (macOS `SF Mono` is hidden as `.SF NS Mono`) gives a broken font: tiny untinted text that ignores alignment. Check `Font.GetOSInstalledFontNames()` and lead with a font it lists, like Menlo.
- URP runs only the first pass for each LightMode tag in a shader, so a second `SRPDefaultUnlit` pass silently never draws. Give each pass its own tag; URP draws SRPDefaultUnlit, then UniversalForward, then UniversalForwardOnly.
- Never parent a highlight or outline object under the thing it highlights: code that hides "all child renderers" (stowing, sense masks) switches it off and despawning destroys it, so it works once. Draw it each frame with `Graphics.RenderMesh` at the target's `localToWorldMatrix` instead.
- A screen overlay texture drawn from a square texture over 16:9 squashes horizontal detail; 1-2 px strokes in a 2048 texture are sub-pixel at 720p and vanish. Match the texture to the screen aspect and author strokes at least 3-5 px.

- URP decal projectors need `DecalRendererFeature` on the active renderer asset. The package decal shader is found as `Shader Graphs/Decal`, and its base texture property is `Base_Map` with no leading underscore.

- World particle collision costs one physics raycast per particle per frame (thousands of weather particles cost tens of fps), and once the population outgrows `particleRaycastBudget` the retest interval stretches until particles tunnel through thin colliders anyway. Bake static surface heights once and kill particles below their column height in a per-frame `GetParticles` loop instead: exact, and a handful of flops per particle. Watch for runtime-generated geometry missing from the bake, and invisible blocker colliders catching the bake raycasts.

- `VolumeProfile.Add<T>()` does not embed the component in the profile asset by itself; call `AssetDatabase.AddObjectToAsset(component, profile)` or the serialized reference becomes `fileID: 0`.


- Keep hover hit areas fixed when repainting interactive textures or moving 3D tabs. A raised button can move out from under a stationary cursor and trigger its hover sound every other frame. Test a point just inside the trailing edge before and after highlighting.

- For a leak hitting a flat pool, put both local-space particle systems at the waterline and offset only the falling system's `shape.position`. On the first `position.y <= 0`, rewind by `velocity * (position.y / velocity.y)` to place the splash and ripple together, even if the drop crossed between frames.

## Related

- [[Unity API traps]]
- [[Unity]]
