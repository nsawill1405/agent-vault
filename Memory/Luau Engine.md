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
