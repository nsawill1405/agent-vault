---
type: memory
tags:
  - luau-engine
---


## editor passes (pr 57-61)
- headless captures at /private/tmp/uicap show layout chrome but no scene pixels, gpu renderer is skipped headless, so verify drags by math tests not pixels
- the vm tree has no parent pointers: use FindParent(root, node) climbs; undo/redo rebuilds the whole node tree so raw SceneNode references go stale, re-resolve by object id (ids survive serialization)
- multi-select must refuse parent+child together or the child moves twice
- zoom-to-cursor: keep rotation fixed, translate target by the lateral offset between the cursor ray and the anchored world point after zooming

## lighting pass lessons (dec 2026)

- gpu frame verification without a desktop: `RenderedFrame.RgbaPixels` renders fully offscreen. harness pattern: console app referencing LuauEngine.Rendering, `SceneSerializer.Deserialize` + `AssetDatabase` + `SceneRenderExtractor.Extract` + `SceneRenderer.Render`, write pixels as png. test scenes need `formatVersion` in the json root and guid object ids.
- metal + veldrid: two textures in one shader misbehaves badly. adding a shadow-map texture at set 2 to lit.frag made every surface render magenta, objects sampled the shadow texture instead of the white base texture, even when the shadow sample was never executed. the shader comment about veldrid.spirv numbering metal resources by first use applies to textures too, not just uniform buffers. the shadow depth pass itself renders correctly (verified by rendering it into the main framebuffer, cube silhouette visible). shadow wip lives on branch `shadow-wip`; the fix likely means restructuring so each shader reads one texture, or decoding veldrid's metal binding order exactly.
- veldrid metal crashes with a nullref inside MTLCommandList if a pipeline layout has more resource sets than are bound at draw time, even when the shader never samples the extra set. always bind every set in the layout.
- veldrid metal: framebuffers are fragile, mid-command-list framebuffer switches interact with deferred clears; splitting passes into separate submits is safer.
- `validate-stack.sh` and `dotnet test` both need `DOTNET_ROLL_FORWARD=Major` on this machine (net8 target, newer runtime installed).
- undo/redo rebuilds the whole scene node tree: cached SceneNode references go stale, object ids survive. re-resolve after every undo in tests and tools.

- metal + veldrid, multi-texture shaders, root cause proven: veldrid binds textures cumulatively in set order (GetTextureBase sums per-layout texture counts), but spirv-cross numbers metal texture slots by first appearance in the spirv module, and helper function bodies sit ahead of main there. a texture first sampled inside a helper function gets slot 0 even when it lives in a later set. fix: define the helper after main (prototype above), so the first-appearance order matches set order. verify by dumping the msl: Veldrid.SPIRV's SpirvCompilation.CompileVertexFragment(bytes, bytes, CrossCompileTarget.MSL) prints the exact texture index attributes, no guessing needed.
- shadow mapping shipped: sun ortho depth pass into a 2048 r32 depth texture, pcf 3x3 + slope-scaled bias in lit.frag. depth-only framebuffers and depth-texture sampling work fine on metal once bindings are right; earlier failures were all the ordering bug. never trust a debug conclusion drawn while two independent bugs are active.

## Custom shaders and post-processing (PR #66)

- author shaders are fragment bodies with a `shader_main` entry; the engine assembles them into the full shader. the assembly MUST keep the shadow helper prototyped before main and defined after it -- spirv-cross numbers metal texture slots by first appearance in the spirv module, and function bodies emit ahead of main, so any helper-defined texture grabs slot 0 and inverts everything. this ordering is now load-bearing for all author shaders, not just the engine lit shader.
- post chain design: scene renders into a RenderTarget|Sampled color texture, fullscreen triangle passes (-1,-1 / 3,-1 / -1,3) ping-pong through same-format targets, composite writes the final texture, and the readback copy follows whatever texture holds the finished frame. passes are simple-main-only shaders so binding order stays trivially correct.
- veldrid metal needs the color texture created with TextureUsage.Sampled up front -- usage flags cannot change after creation, so RenderTargets allocates it sampleable from birth.
- fullscreen uv: ndc y points up but texture v points down, so uv.y = 0.5 - ndc.y * 0.5. getting this wrong flips the whole frame upside down with no error.
- separable gaussian bloom weights: center 0.227027, +/-1.3846 texels at 0.316216, +/-3.2308 at 0.070270 -- samples between texels so linear filtering does half the work.
- the editor's component inspector is driven by ComponentFieldCatalog (explicit per-component field lists) plus a coverage test that counts describable components by reflection -- adding a component means: catalog fields, SceneComponent.Describe entry, serializer arms, and bumping DescribableComponentCount in the test.
- dotnet test needs DOTNET_ROLL_FORWARD=Major on this machine (net8.0 testhost, newer runtime only).

## Roblox Studio UI overhaul (PR #67)

- Avalonia FluentTheme renders `:disabled` buttons with a bright grey background that looks more highlighted than enabled dark buttons; explicitly style `Button:disabled` and `Button:disabled /template/ ContentPresenter#PART_ContentPresenter` to transparent + low opacity (0.34).
- Avoid `BrushTransition` animations on base `Button` styles in the editor: when `TogglePlayCommand` flips `CanEditScene`, mass disabling of buttons triggers a 100ms animation storm during headless `Dispatcher.UIThread.RunJobs()`, letting the 16ms `playTimer` tick and clear `MouseDelta`/`WasReleased` in `ViewportPlayInputUiTests`.
- Headless UI test contracts to preserve when editing views: `EditorWindowUiTests` requires `InspectorPanel` `TextBox[0]` = Name and `TextBox[1]` = PositionX, plus `BottomDock` as the single `TabControl` in `MainWindow` (use Buttons for ribbon tabs); `ViewportCameraUiTests` requires `SceneCameraButton` inside `ViewportPanel`; `EditorSteamUiTests` requires named Steam `MenuItem`s in `EditorMenuBar`.

## Viewport camera, orientation gizmo, and transform gizmos (PR #68-#69)

- Never compute incremental gizmo drag deltas by re-projecting the mouse ray against the object's live moving center or rotating local basis: moving the object shifts the axis parameter origin and rotating the object rotates the ring basis `(u, v)`, causing frame-to-frame snap-back oscillation. Always freeze `dragStartCenter`, `dragStartAxis`, `(dragStartU, dragStartV)`, `dragStartAxisLength`, and `TransformDragSnapshot`s at pointer press and apply total offset from start.
- Scale gizmo drags must normalize cursor travel by the visual handle world length (`1 + totalDelta / dragStartAxisLength`) rather than compounding multiplicative deltas every frame, so dragging out and back returns cleanly to the exact starting scale at any camera zoom.
- Desktop continuous rendering uses `TopLevel.RequestAnimationFrame` (gated on `IClassicDesktopStyleApplicationLifetime`) so headless tests remain deterministic and instantaneous while desktop gets VSync-synced smooth camera damping and live rolling FPS/ms even when idle.

## Asset browser, Add Component, external IDE launch, and Luau IntelliSense (PR #70-#71)

- Launching VS Code, Cursor, Windsurf, or other Electron IDEs from a process started inside an Electron IDE shell silently fails when `ELECTRON_RUN_AS_NODE=1` and `VSCODE_*` environment variables are inherited: Electron boots in headless Node mode and exits with code 0 without opening a window. Always strip `ELECTRON_*` and `VSCODE_*` from `ProcessStartInfo.Environment` before spawning external IDEs or `/usr/bin/open`.
- In `luau-lsp` 1.70+, `luau-lsp.types.definitionFiles` is a JSON object mapping package names to `.d.luau` paths (`{ "@luau-engine": ".luau-engine/luau-engine.d.luau" }`), `luau-lsp.types.documentationFiles` is an array of `.docs.json` paths using `@luau-engine/global/<ns>.<fn>` keys, and non-Roblox engines must set `luau-lsp.platform.type = "standard"`, `luau-lsp.types.roblox = false`, and `luau-lsp.sourcemap.enabled = false`. Use `nonstrict` in default `.luaurc` so untyped `self` fields in game scripts do not produce false errors while API calls still get full autocomplete and parameter type checking.

## ScreenGui tools and viewport QoL (PR #73)

- `ScreenGuiLayout` in `LuauEngine.Rendering` is the single source of truth for resolving `ScreenGuiComponent` and `GuiElementComponent` rects in framebuffer pixels; the GPU overlay builder, the editor's 2D drag/resize gizmos, and runtime Luau `ui.is_hovered` / `ui.is_clicked` all call it so edit-mode bounds and play-mode hitboxes match pixel-for-pixel.
- Adding a new serialized component touches: `SceneSerializer`, `SceneValidator`, `SceneComponent.Describe`, `ComponentCatalog`, `ComponentFieldCatalog`, `ComponentFieldCatalogTests.DescribableComponentCount` (now 23, with every `ComponentFieldKind` covered), `InspectorTestScene`, and MCP `ComponentView` (`[JsonDerivedType]`), `ComponentTypeNames`, and `SceneViewBuilder`.
- In headless viewport tests, the top-left overlay pill (`SceneCameraButton`, `Gizmos`, `UI`) sits at `(12, 10)`, so marquee drags starting at `(20, 20)` hit that pill instead of the viewport canvas; start marquee gestures below `y = 60`.

## Input remapping, tilemaps, and sprite animation

- Sprite atlas rows are authored top-to-bottom, while Metal texture v runs bottom-to-top. Convert animation and tilemap source rectangles with `v = 1 - ((top + frameHeight) / textureHeight)` or the first row appears at the bottom of the sheet.
- Tilemap painting must convert the pointer ray into tilemap-local space with the inverse object world matrix before dividing by cell size. World-space hit coordinates make rotated or scaled maps paint the wrong cells.
- Keep runtime animation state out of serialized scene ownership: `ActiveClip`, `ActiveClipTime`, `ActiveFrame`, and `RuntimePlaying` are `JsonIgnore`, initialized by `SpriteAnimationSystem`, and excluded from the inspector field coverage test. Serialized `InitialClip` remains the edit-time starting point.
- Looping clip playback should wrap `ActiveClipTime` by the clip duration, not only modulo the computed frame index. Leaving time unbounded loses floating-point precision in long play sessions.
- `ComponentFieldCatalog` coverage intentionally excludes tilemap cell arrays because resizing and row-major cell data need invariants the generic text inspector cannot maintain.
- Sprite animation state machines must evaluate transitions even when the active non-looping clip has stopped; otherwise the reserved `finished` parameter can never move the animator into the next state. `SpriteAnimationSystem` therefore evaluates transitions before the playing check.
- Expose one-shot sounds to Luau as opaque increasing script handles mapped to generationed `SoundHandle` values. Returning raw voice slots lets a stale script handle control a recycled voice.
- Input release APIs need the same fixed-step edge treatment as press APIs: use `WasReleasedSinceLastFixedStep` during `fixed_update`, or taps between fixed steps are invisible to gameplay scripts.


## Editor UI input, icons, and settings

- ScreenGui inverse layout needs a real `ComputeReferencePosition` inverse of `ComputeRect`; ad hoc axis fixes only work for top-left anchors. Apply it to the whole desired rect during resize so the opposite edge stays fixed for center and right/bottom anchors.
- Persist editor-only preferences separately from project assets. Load them only when the desktop editor asks for them, or headless tests stop being deterministic.
- `System.Text.Json` deserialization does not use serializer options unless they are passed explicitly; passing them only to serialization makes camelCase preference files silently reset to defaults.
- Geometry converters need Avalonia facts in headless tests because `Geometry.Parse` requires the platform render service, even when the test only checks that icons exist.
