---
title: 3D asset generation
type: memory
tags:
  - memory
  - 3d
  - generation
---

# 3D asset generation

Tested lessons for local and API-generated 3D assets.

- Treat generated 3D meshes as potentially disjoint assemblies, not single connected bodies. TRELLIS outputs can contain hundreds of real components; cleanup that drops components by a proportional face-count threshold can remove horns, limbs and surface pieces.
- Reduce dense generated meshes before UV unwrapping or texture baking. Hunyuan's raw output can approach 300k faces and TRELLIS image-large about 586k; xatlas-style parametrization is the bottleneck long before diffusion is.
- On a 15-16 GB NVIDIA card, run Hunyuan3D and TRELLIS sequentially rather than keeping model families resident. Tested T4 peaks were 9.66 GiB for Hunyuan painting after mesh reduction and 10.5 GiB for TRELLIS generation plus simplified extraction.
- Validate generated GLBs visually, not just by parsing them. A mesh can export correctly while component cleanup or texture rebaking has removed important detail.
- Do not run background removal twice. Reference images that already contain alpha can lose thin wings, tails and dark outlines if passed through u2net again.
- Prefer adapter-native UVs and textures when TRELLIS or Hunyuan already returns them. Re-unwrapping fragmented generated meshes and transferring color by closest point can smear black or wing texture across unrelated surfaces.
- For hand-painted stylised props built in code, paint the light into the texture (facet tint, a light-to-dark fade down each facet, ambient occlusion, bright lines on outside corners) and show it unlit with `MeshBasicMaterial` and `toneMapped: false`.
- Bake ambient occlusion headlessly with `texturecraft-cli batch script.json --no-prefs`: run `bake.settings`, `bake.run`, then `file.exportTextures` with a preset object whose channel is `["L", {"Baked": {"map": "AmbientOcclusion", "component": 0}}]`. `ao.maxDistance` is a share of the bounding box, and 0.1 suited a long gun. Mirrored halves that share UVs bake fine despite the overlap warning.
- Give each quad one averaged normal and paint it as one facet. Shading a slightly twisted quad per triangle paints its diagonal as a visible crease.
- Project artwork onto bent parts from the side instead of drawing it on the unrolled UV strip. The strip shears shapes at every bend.
- three.js `Raycaster` also hits objects with `visible = false`, and lines up to 1 unit away. Filter picks to `Mesh`, or hidden wireframes steal them.
- For code-built props, give every parametric surface its own UV chart and write each material as a GLSL function that runs once per texel during the bake. Detail stays sharp and there is no unwrapping step.
- Long fragment-heavy WebGL passes in headless Chrome make macOS reset the GPU (`CONTEXT_LOST_WEBGL`, then blank textures). Draw them in scissor tiles and call `gl.finish()` between passes.
- `three-gpu-pathtracer` 0.0.31 is WebGPU only. It runs in headless Chrome with `--use-angle=metal --enable-unsafe-webgpu`, and an M4 Pro traces about 15 to 20 million samples a second.
- The glTF validator's `MESH_PRIMITIVE_GENERATED_TANGENT_SPACE` warning goes away with `generateTangents` from `meshoptimizer/tangents` and the `Compatible` flag. Run it while V still points up, before flipping V for glTF.
- Round a bevelled plate's corners by more than its bevel (1.35 times worked), or the inner edge folds over itself at every corner.
- A wrap built from the same curve as the part under it shares a surface with it wherever the wrap thins out. Shrink the inner part under the wrap; nudging the outer one only moves the overlap.
- An additive glow on a canvas with alpha changes the alpha too. Use custom blending with `ZeroFactor` for source alpha and `OneFactor` for destination alpha.
- For turntable pictures in a chat page, average 64 jittered realtime frames instead of path tracing. 276 pictures took 20 s, while one path traced poster took 11 to 15 s.
- Painters that measure along a loft must use the unrolled profile length the loft lays flat (sum of ring-to-ring distances), not the x extent; on a flared muzzle ring the two differ by about 11%. Export those measurements from the component that builds the geometry so paint and shape cannot drift.

## Related

- [[Memory Index]]
- [[Blockbench]]
- [[Game asset generation]]
- [[Local 3D Generation]]
- [[Retopo and normal baking]]
- [[Roblox avatar wearables]]
