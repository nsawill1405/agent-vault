---
title: Retopo and normal baking
type: memory
tags:
  - memory
  - 3d
  - retopo
  - baking
---

# Retopo and normal baking

Tested lessons from retopologising and rebaking the Mossguard, Moonmoth and Sporeshot game assets.

- Retopo dense generated art as closed shells: weld the source, split loose shells, thicken open shells with a thin Solidify wall, cap the holes, decimate each shell to its triangle budget, then join per body part. Voxel remesh and QuadriFlow broke on the thin leaves, feathers and petals.
- Tested shell thickness is 0.03 studs for the two armour sets and 0.02 for the shotgun; capping after Solidify left zero boundary edges on every part. Thickness turns single-sided leaves and feathers into closed solids that survive export.
- Gate retopo output on closed components, not just triangle count: assert zero boundary edges, non-manifold edges, bowtie vertices, collapsed, zero-area and tiny triangles, and duplicate faces, then run gltf-validator. Mossguard, Moonmoth and Sporeshot passed with 205, 275 and 90 closed components.
- Unwrap decimated shells with xatlas before baking normals. Blender's generated UVs left dark, blurry normal-map artifacts on the retopo meshes; xatlas charts baked cleanly.
- The xatlas Python wheel installs for the system Python (`python3 -m pip install --target pylibs xatlas`), not Blender's bundled 3.11. Run it as a separate script and hand it the low mesh as JSON with positions, normals, indices and pivots.
- Call xatlas `add_mesh` once per MeshPart in an atlas group so parts stay separate meshes, and set `PackOptions.resolution` and `padding` in pixels. It reported 77 to 86% utilization on these atlases while independent triangle UV area was 39 to 55%.
- Export MikkTSpace `TANGENT` attributes computed with meshoptimizer `addTangents` while UVs are V-up, then flip V for glTF `TEXCOORD_0`. Bake the normal map with the same tangent frame, using bitangent `cross(N, T) * T.w`.
- Compute each map's downsample from its own target size (`colorSize / normalSize`), not from a shared base constant. When Sporeshot's colour map was raised to 2048, the old factor silently shipped 512 px normal maps on all three assets.
- Read embedded texture dimensions back from the finished GLB. Bake logs print UV fill and triangle counts, not map sizes, so a wrong downsample passes the log unnoticed.
- Roblox `SurfaceAppearance` wants separate greyscale roughness and metalness maps and a greyscale `EmissiveMaskContent` mask with `EmissiveTint` and `EmissiveStrength`. Keep packed ORM and RGB emissive in the GLB, and write split per-atlas greyscale PNGs for Roblox; `SurfaceAppearance` has no AO input, so ship AO as a utility map or multiply it into colour.
- Spend colour resolution on engraved detail (2048 colour for the gun) before raising normal-map size. The 1024 normal map carried the relief at half the linear resolution.
- Small headless Three.js shots of the baked GLB catch dark UV patches and seam errors before the slower path-traced posters.

## Related

- [[Memory Index]]
- [[3D asset generation]]
- [[Game asset generation]]
