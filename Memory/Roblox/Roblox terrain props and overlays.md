---
title: Roblox terrain props and overlays
type: memory
tags:
  - memory
  - roblox
  - terrain
  - rendering
---

# Roblox terrain props and overlays

Studded terrain overlays, biome props, water studs and Studio Edit mesh-building traps.

- For William's terrain, blocky Minecraft-style columns beat smooth slopes: individual variable-width/depth nodes with flat tops, vertical cliffs only where neighbours are lower, no smoothing or LODs, and infinite streaming around the camera. Put studs on top and sides plus a grid overlay; tune Lighting with saturated ColorCorrection, Bloom and Atmosphere. Do not use Roblox's raw baseplate decal (`rbxassetid://6372755229`) for that overlay: it is a 2x2 checkerboard where half the tiles are solid white, so those tiles look fully opaque on terrain. Build a custom PNG with uniform translucent grid lines and tiled studs instead, and give studs higher alpha than grid lines. Build water per chunk for submerged nodes, never as a global plane; give a water MeshPart at least ~0.5 studs of thickness or Roblox culls the zero-height mesh. For weather timers use `os.time()` or `time()`, not `os.clock()` (CPU time barely advances across `task.wait`).
- Runtime scripts cannot write `SurfaceAppearance.ColorMap` (error: lacking Plugin capability). Create the SurfaceAppearance with its ColorMap in Studio Edit under a shared folder and clone that template at runtime. Do not stack two transparent MeshPart overlays on the same terrain faces: their transparency sort order varies per chunk and makes some chunks look opaque. Combine the textures into one overlay asset (grid plus studs in one PNG with controlled alpha) and keep only one top overlay; also recenter MeshParts on a chunk origin so sorting is stable. Also avoid `table.create(n, 0)` for 0-based rows because the trailing zero makes `#row` one too large; use `table.create(n)` or explicit dimensions.
- Bake the studs alpha into the texture itself (white RGB, peak alpha ~0.6) and reuse that single studs texture for terrain sides, props and water overlays so every stud matches. Props on `SmoothPlastic` do not show `SurfaceType.Studs`; use a Texture or a SurfaceAppearance studs overlay instead. To keep detailed blocky props cheap, merge all their boxes into one vertex-coloured base MeshPart plus one studs overlay MeshPart, cache the templates per biome/variant and clone per placement; animate only nearby clones by updating CFrame/Size in a throttled Heartbeat loop.
- Studio Edit MCP `luau` commands can hold a stale `require` cache for a ModuleScript even after script sync updates its source: a freshly edited EditableMeshBuilder appeared to return default gray MeshParts with live Object content and no SurfaceAppearance. Clone the ModuleScript (and its dependencies) into a temporary folder and require the clone to force fresh code, then destroy the temp folder.
- Water studs overlay: a flat single-plane MeshPart with `WaterStudsAppearance` renders studs over `Material.Water`, and scaling its Size + bobbing/yawing the MeshPart in the same loop as the water gives a studded shimmer. Build the overlay only from upward water faces and reuse the top-overlay UV scale so stud pitch matches terrain.

## Related

- [[Roblox meshes and rendering]]
- [[Roblox]]
