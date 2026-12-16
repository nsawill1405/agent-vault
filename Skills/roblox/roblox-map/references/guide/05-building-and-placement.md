## Building it in Studio

**The runbook is a file.** `scripts/build_map.py <spec> [--out folder]
[--serve] [--asset-ids ids.json]` runs prove -> plan -> terrain in order, writes
`report.json`, `plan.png` and `terrain/`, and stops on a FAIL. With `--serve` it
starts `serve_map.py` and prints the bootstrap and the loaders. Then, through
`execute_luau`:

1. **The bootstrap** (`scripts/luau/build.lua` with the port filled in): parts,
   meshes, spawns, the kill plane, folders; removes the place's template
   SpawnLocation and Baseplate. On a terrain map it leaves the voxels alone.
2. **`/build_terrain.lua`**, **`/horizon_ocean.lua`**, **`/tide.lua`** for a
   terrain map: background tasks, poll their attributes.
3. **Prove the spawn in a playtest.** `scripts/luau/spawn_probe.server.lua` as
   a ServerScriptService Script, start a playtest, read the `SPAWN_PROBE ok|FAIL`
   lines (floor material, humanoid state, drop), stop. An edit-mode check can say
   the spawn is on dry, flat, reachable ground and a player can still fall
   through the world: a new place's template SpawnLocation at (0, 0.5, 0) sat 85
   studs inside an island's ground with every terrain check green, and it was
   the only spawn after the whole map was built. **A playtest does not start
   while the PC is locked or on remote control**: start_playtest reported
   running and the output log had no play session at all.
4. **Verify the place** (below), then **look** at it.

Two transports, chosen by size:

| | Use | Why |
|---|---|---|
| `emit.py --lua` | small maps | paste into `execute_luau`; the map appears in the session you are driving |
| `emit.py --rbxmx` | large maps | Insert from File. Asking Studio to run 20,000 `Instance.new` calls parsed out of a multi-megabyte string takes minutes and can hang the plugin thread; the XML goes through Studio's native deserialiser |
| `serve_map.py` | terrain, meshes, anything big | the geometry goes over HTTP as JSON and the builder fetches it; HttpService works from plugin context |

`scripts/blockout.py --map design/map.json --out src/workspace/Map` is the
smallest playable placeholder for a game's `layout` block (plots on a ring, or a
tower-defense trail with `start` and `goal` markers): plain anchored Parts,
deliberately ugly, written as an `.rbxmx` under the Rojo-synced folder so the
core loop can be PLAYED before any art exists. A placeholder must be visibly one.
`scripts/blockout_islands.py --map design/map.json --out src/workspace/Map.rbxmx
--manifest work/map/blockout_manifest.json` is the third shape: a shared plaza
and N rectangular player plots on a ring, each turned to face the plaza, each
with the same named anchors (`layout.plaza_radius`, `plots`, `plot_size`,
`ring_radius`, `floorY`). It exits 1, writing nothing, if two plots overlap or a
plot reaches into the plaza; `--selftest` plants those defects and fails unless
every one is caught. Run `rojo build` after any emitter: it is the only thing
that parses the XML. Set `floorY` above 0 (y=0 is the editor grid, below).

**Blockout labels ship disabled.** The emitters label parts with `BlockoutLabel`
BillboardGuis that default to `Enabled = true`. They are for greybox review only:
one map shipped 198 of them floating in the world. The last step of any
dressing pass is to sweep `workspace`, set every `BlockoutLabel.Enabled = false`
and count the enabled ones left (must be 0). Any label added later comes back
enabled, so sweep again after each pass.

**Screenshots for a human:** `capture_receiver.py` + `luau/capture_views.lua`.
When you are away from the PC (remote control), the MCP capture only reaches the
agent and desktop grabs fail unless Studio is foreground. Run the receiver in
the background, emit the tour with `capture_receiver.py --emit-lua views.json`,
run it through execute_luau, poll `workspace:GetAttribute("CaptureTour")`, then
look at the PNGs. Camera, capture and pixel read live in one script, so frames
cannot come back one view late. A capture can also hand back a STALE frame;
`luau/sample_view.lua` proves freshness with a 6-bit witness of neon cubes and
reads rendered colours at world points as numbers.

---

## Placement verification

Three checks, and they answer different questions. Only the third can catch a
prop in the wrong place.

| Check | Question |
|---|---|
| `prove.py` | is the SPEC playable? |
| `luau/verify_build.lua` | is the PLACE well formed - anchored, foldered, spawns grounded, no default-grey parts, collidable meshes colliding? |
| **`luau/verify_placement.lua`** | **does the place match the spec, instance by instance?** |

`verify_placement.lua` re-fetches the payload the map was built from and diffs
every instance against it, reporting missing, misplaced, floating and clipping
props. Set `PORT` to the `serve_map.py` port. `luau/verify_ground.lua` checks
that nothing - part or terrain voxel - sits on y=0. **Verify after every build.**
Target is `MISPLACED=0, worstDelta=0.000`.

**Meshes are why placement verification exists.** A Part is placed by CFrame and
is either right or obviously wrong. A Model is placed by its PIVOT, and:

> **A Model's pivot is its bounding-box centre ONLY while it has no
> PrimaryPart.** Set one and the pivot silently becomes that part's centre, so
> every placement shifts by however far that part sits from the middle.

Setting `PrimaryPart` on the cached assets put **all 176 mesh props out by up to
16 studs**, with nothing erroring and every part correct. A wide screenshot did
not show it. The fix is to never trust the pivot: orient the model, read
`GetBoundingBox()`, then translate the measured difference.

```lua
inst:PivotTo(CFrame.Angles(0, math.rad(yaw), 0))
local cf, size = inst:GetBoundingBox()
inst:PivotTo(inst:GetPivot() + (target - cf.Position))
```

The same run also caught four market stalls floating 12.8 studs over the plaza -
a height carried over from a different map's spec - and seven props clipping
into other props, which `_prune_scatter_collisions` in `spec.py` now removes at
resolve time.

### Measure in world space

`Model:GetBoundingBox()` returns the box **in the model's own frame**. Rotating
a model does not change the `size` it reports. Auditing a boundary ring with it
"proved" that every east and west segment had a 21-stud gap between it and its
neighbour, and that the ring was unrotated. Both were false: in world space the
segments measure 17.7 x 43.0, correctly turned, and overlap by 4 studs.

To audit a placement you must build the **world AABB** from part corners:

```lua
for _, d in ipairs(model:GetDescendants()) do
    if d:IsA("BasePart") then
        for _, sx in ipairs({-0.5, 0.5}) do  -- and sy, sz
            local w = d.CFrame:PointToWorldSpace(Vector3.new(
                d.Size.X * sx, d.Size.Y * sy, d.Size.Z * sz))
```

A wrong measurement is worse than no measurement: it sends you rewriting code
that was already correct. **And beware bucketing by proximity.** Classifying
segments into sides with `math.abs(c.Z + 226) < 40` puts the corner segments of
the east side into the north bucket, which makes one side look short and another
look long. If a per-side statistic looks lopsided, suspect the classifier first.

**A fix script moves ONE asset, never its container.** "The child of a top
folder" is one prop in one zone and a 256-stud chunk of hundreds of props in
another, and a ground fix written that way moved whole chunks. Resolve bottom up
(the mesh, then its own Model only if it is small), dry-run a descendant count
first, and move removals to a tagged `ServerStorage` folder instead of
`Destroy`, so a wrong fix can be undone.

---
