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
- `CreateMeshPartAsync(Content.fromObject(editableMesh))` links the live EditableMesh. Destroying the editable makes the MeshPart invisible, and a server-created MeshPart with live object Content does not replicate its mesh to clients (clients get a placeholder). Bake it with `AssetService:CreateDataModelContentAsync(Content.fromObject(mesh))`, check for `Enum.CreateContentResult.Success`, pass the opaque content to `CreateMeshPartAsync`, then destroy the EditableMesh. Opaque DataModel content replicates and outlives the mesh, but is still session-only: meshes that must survive a save need `CreateAssetAsync` uploads or geometry rebuilt from data.
- The client EditableMesh budget is tight: keeping live EditableMeshes for 8 terrain chunks (4 LOD0 + 4 LOD1) made `CreateEditableMesh()` return nil. Bake every chunk with `CreateDataModelContentAsync`, create the MeshPart from opaque content, and destroy the EditableMesh immediately; 30+ client chunks then load without issue. Keep direct linked meshes for only a few small local objects.
- At server runtime, `MeshPart.RenderFidelity` cannot be written (lacking `PluginOrOpenCloud` capability) and collision properties are not runtime-manipulable. Pass `CollisionFidelity` and `RenderFidelity` in the `CreateMeshPartAsync` options table instead. In Edit mode, writing `CollisionFidelity` before the MeshPart is parented is silently ignored.
- `CreateMeshPartAsync` MeshParts default to Medium stone grey, which multiplies vertex colours. Set `MeshPart.Color = Color3.new(1, 1, 1)` to see authored EditableMesh colours accurately.
- `CreateDataModelContentAsync` and `CreateMeshPartAsync` both yield. Call them from `Start` or an async thread, never from a non-yielding `Init`.
- `UnionAsync` unions of segmented road pieces stay visibly faceted.
- EditableMesh fails in published games until Allow Mesh / Image APIs is on (Studio Experience Settings > Security, or the dashboard's Configure > Settings).
- `AssetService:CreateEditableMesh()` returns nil when the client's editable memory budget is used up. Check for nil.
- EditableMesh faces render from the side where vertices go counterclockwise. For an upward-facing grid at (x = column, z = row), add `(v[r][c], v[r+1][c], v[r][c+1])` and `(v[r][c+1], v[r+1][c], v[r+1][c+1])`.
- Animate EditableMesh vertices with one `mesh:BatchSetValues(vertexIds, positions)` call per frame, not a `SetPosition` per vertex. It also takes normal ids with `Vector3` values and colour ids with `Color3` values, so give each vertex its own `AddNormal` and `AddColor` id, bind them with `SetFaceNormals` and `SetFaceColors`, and update all three per frame.
- Translucent water over a stepped seabed shows every step edge as a hard line. Use one sloped `WedgePart` instead.
- Run [[Roblox Z Fighting]] after geometry edits. Same-facing coplanar rectangles can flicker even on rotated or non-queryable trim. Opposite faces meeting at a seam are fine.
- Part.Color is invisible on a single-part tool whose SpecialMesh has a TextureId. Tint it with SpecialMesh.VertexColor; tint a textured MeshPart with SurfaceAppearance.Color; set UsePartColor on unions.
- Client part-ocean culling: hiding chunks by reparenting their folders costs far more than it saves (about 128 reparents a second while the camera turns). The engine already frustum-culls, so just skip updating culled chunks. When you project chunk corners, treat a box that straddles the camera plane as visible, because dropping the corners behind the camera culls chunks that are actually on screen.
- Never call `:GetDescendants()` inside a per-tile or per-frame lookup (e.g. a 32x32 minimap terrain render calling a baked-island checker 1,024 times per movement step). Even a few thousand descendants multiplied by 1,024 creates 200+ ms CPU and GC spikes. Track streamed part counts in O(1) via `DescendantAdded`/`DescendantRemoving` and throttle checks outside the inner loop.
- For variable-width terrain nodes, swap sizes in pairs that sum to a constant. The map stays centred and every chunk edge lands at the same world coordinate across LOD levels, so meshes meet cleanly without remapping bounds per chunk.
- To hide LOD seams between terrain chunks, hang short vertical skirt quads below internal chunk edges using the local top colour. Matching-LOD neighbours bury the skirts; mismatched neighbours show a coloured step instead of a sky-coloured crack.
- For William's terrain, blocky Minecraft-style columns beat smooth slopes: individual variable-width/depth nodes with flat tops, vertical cliffs only where neighbours are lower, no smoothing or LODs, and infinite streaming around the camera. Put studs on top and sides, plus the Roblox baseplate grid (`rbxassetid://6372755229`) as a semi-transparent top overlay; tune Lighting with saturated ColorCorrection, Bloom and Atmosphere. Build water per chunk for submerged nodes, never as a global plane; give a water MeshPart at least ~0.5 studs of thickness or Roblox culls the zero-height mesh. For weather timers use `os.time()` or `time()`, not `os.clock()` (CPU time barely advances across `task.wait`).
- Runtime scripts cannot write `SurfaceAppearance.ColorMap` (error: lacking Plugin capability). Create the SurfaceAppearance with its ColorMap in Studio Edit under a shared folder and clone that template at runtime. Do not stack two transparent MeshPart overlays on the same terrain faces: their transparency sort order varies per chunk and makes some chunks look opaque. Combine the textures into one overlay asset (grid plus studs in one PNG with controlled alpha) and keep only one top overlay; also recenter MeshParts on a chunk origin so sorting is stable. Also avoid `table.create(n, 0)` for 0-based rows because the trailing zero makes `#row` one too large; use `table.create(n)` or explicit dimensions.

## Related

- [[Roblox]]
- [[Roblox]]
