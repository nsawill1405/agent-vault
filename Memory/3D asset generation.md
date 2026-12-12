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

## Related

- [[Memory Index]]
- [[Game asset generation]]
- [[Local 3D Generation]]
