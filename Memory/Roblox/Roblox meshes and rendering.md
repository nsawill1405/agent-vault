---
title: Roblox meshes and rendering
type: memory
tags:
  - memory
  - roblox
  - rendering
---

# Roblox meshes and rendering

EditableMesh, mesh publishing, geometry rendering, culling, and visual performance traps.

- `Terrain:GetOccupancyRegion()` does not exist and `Enum.PartType.Cone` does not exist.
- `CreateMeshPartAsync(Content.fromObject(editableMesh))` links the live EditableMesh. Destroying the editable makes the MeshPart invisible.
- To bake an EditableMesh, call `AssetService:CreateDataModelContentAsync`, check for `Enum.CreateContentResult.Success`, then pass the content to `CreateMeshPartAsync`. That content is still session-only. Meshes that must survive a save need `CreateAssetAsync` uploads or geometry rebuilt from data.
- `UnionAsync` unions of segmented road pieces stay visibly faceted.
- EditableMesh fails in published games until Allow Mesh / Image APIs is on (Studio Experience Settings > Security, or the dashboard's Configure > Settings).
- `AssetService:CreateEditableMesh()` returns nil when the client's editable memory budget is used up. Check for nil.
- EditableMesh faces render from the side where vertices go counterclockwise. For an upward-facing grid at (x = column, z = row), add `(v[r][c], v[r+1][c], v[r][c+1])` and `(v[r][c+1], v[r+1][c], v[r+1][c+1])`.
- Animate EditableMesh vertices with one `mesh:BatchSetValues(vertexIds, positions)` call per frame, not a `SetPosition` per vertex. It also takes normal ids with `Vector3` values and colour ids with `Color3` values, so give each vertex its own `AddNormal` and `AddColor` id, bind them with `SetFaceNormals` and `SetFaceColors`, and update all three per frame.
- Translucent water over a stepped seabed shows every step edge as a hard line. Use one sloped `WedgePart` instead.
- To find z-fighting in a model of axis-aligned parts, compare every pair for same-facing faces on the same plane with overlapping area. That scan caught overlaps that screenshots missed.
- Part.Color is invisible on a single-part tool whose SpecialMesh has a TextureId. Tint it with SpecialMesh.VertexColor; tint a textured MeshPart with SurfaceAppearance.Color; set UsePartColor on unions.
- Client part-ocean culling: hiding chunks by reparenting their folders costs far more than it saves (about 128 reparents a second while the camera turns). The engine already frustum-culls, so just skip updating culled chunks. When you project chunk corners, treat a box that straddles the camera plane as visible, because dropping the corners behind the camera culls chunks that are actually on screen.
- Never call `:GetDescendants()` inside a per-tile or per-frame lookup (e.g. a 32x32 minimap terrain render calling a baked-island checker 1,024 times per movement step). Even a few thousand descendants multiplied by 1,024 creates 200+ ms CPU and GC spikes. Track streamed part counts in O(1) via `DescendantAdded`/`DescendantRemoving` and throttle checks outside the inner loop.

## Related

- [[Roblox engine]]
- [[Roblox]]
