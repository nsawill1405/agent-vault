## Fallback ladder

The default for every model is the Blender build in the routing table near the top. This ladder covers the
optional routes.

| Tier | Route | When |
|---|---|---|
| B | **Headless Blender build** (creature route, bpy component build, bpy foliage) | **The default for every model** |
| T3 | Kiln program -> `kiln_to_roblox.mjs` -> Studio Import 3D | Optional, if you prefer code-authored GLBs |
| T2 | The generative pipeline, stage 3 on the HF Space | Optional, for a sculpted generated look; one or two meshes a day on free ZeroGPU |
| T1 | Studio MCP `generate_mesh` (Cube 3D) | Space down, quota gone, or the clock beat you (needs Studio) |
| T0 | Primitive parts assembled in code | Always works, never impressive |
| T0+ | `scripts/primitive_fallback.py`: primitives joined, voxel-remeshed into ONE closed mesh, decimated, UV'd, painted, published like a T2 asset | Space quota gone / Hi3DGen unavailable. Measured 2026-10-08: 17 cute, readable toy creatures and props in ~20 min. Write one recipe per asset in its `design()` (four worked recipes ship) |

Decide which tier you will drop to before you start a long batch. Deciding mid-run wastes the run.

**Kaggle is OFF (2026-10-19, see the notice at the top).** Do not repin or rerun
the Kaggle kernel; `kaggle_run.py` stops on purpose.

**After publishing, install the templates:** `scripts/install_templates.py`
emits one Luau that `GetObjects`-loads each Model in EDIT mode, sets TextureID,
parks the MeshParts under a ReplicatedStorage folder and returns each inner meshId.
Manifest keys: `install_templates.py` reads `modelId` + `textureImageId` (or
`textureId`); `mesh_bank.py` reads `model_id` + `image_id` (+ `mesh_id`). Both
now accept either spelling (2026-11-09).
`scripts/portrait_render.py` renders the UI portrait of the finished mesh.
