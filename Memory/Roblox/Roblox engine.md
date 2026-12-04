---
title: Roblox engine
type: memory
updated: "2026-12-03"
tags:
  - memory
  - roblox
---

# Roblox engine

Roblox engine traps.

- `SetNetworkOwner` fails while the root part is anchored. Unanchor first.

- Never give players network ownership of vehicles that have their own kinematic sim. The owner's client physics becomes a second truth: rider contact noise, friction and wave rocking fold back into the sim, walking pushes the boat, and every coupling fix spawns another one. For slow vehicles the architecture that works is server-authoritative kinematic sim plus client input prediction: client input integrates locally into a module the local follow sim reads (never `shared` globals; check the writer exists), the server owns the replicated input attributes, and clients reconcile toward server state. Input feel stays snappy because boats accelerate slowly, and riders physically cannot couple into the truth.
- `ReplicatedFirst` scripts can run before `ReplicatedStorage` children replicate. Use `WaitForChild` before requiring shared modules there.
- `Terrain:GetOccupancyRegion()` does not exist and `Enum.PartType.Cone` does not exist.
- `CreateMeshPartAsync(Content.fromObject(editableMesh))` links the live EditableMesh. Destroying the editable makes the MeshPart invisible.
- To bake an EditableMesh, call `AssetService:CreateDataModelContentAsync`, check for `Enum.CreateContentResult.Success`, then pass the content to `CreateMeshPartAsync`. That content is still session-only. Meshes that must survive a save need `CreateAssetAsync` uploads or geometry rebuilt from data.
- `UnionAsync` unions of segmented road pieces stay visibly faceted.
- EditableMesh fails in published games until Allow Mesh / Image APIs is on (Studio Experience Settings > Security, or the dashboard's Configure > Settings).
- `AssetService:CreateEditableMesh()` returns nil when the client's editable memory budget is used up. Check for nil.
- EditableMesh faces render from the side where vertices go counterclockwise. For an upward-facing grid at (x = column, z = row), add `(v[r][c], v[r+1][c], v[r][c+1])` and `(v[r][c+1], v[r+1][c], v[r+1][c+1])`.
- Animate EditableMesh vertices with one `mesh:BatchSetValues(vertexIds, positions)` call per frame, not a `SetPosition` per vertex. It also takes normal ids with `Vector3` values and colour ids with `Color3` values, so give each vertex its own `AddNormal` and `AddColor` id, bind them with `SetFaceNormals` and `SetFaceColors`, and update all three per frame.
- With StreamingEnabled, a client that pivots a server model (sway, bob) can grab the pivot before the parts arrive. `GetPivot()` then returns the origin and `PivotTo` drags the parts there. Make such models `ModelStreamingMode.Atomic` and wait for `PrimaryPart` before reading the pivot.
- Translucent water over a stepped seabed shows every step edge as a hard line. Use one sloped `WedgePart` instead.
- Check Luau types before Studio with `luau-lsp analyze --definitions=@roblox=globalTypes.d.luau --sourcemap=sourcemap.json src`. Make the sourcemap with `rojo sourcemap`; in script-sync folders without rojo, a hand-written JSON sourcemap that maps each disk file to its `game/...` ModuleScript path is enough. Download the definitions from luau-lsp's `scripts/globalTypes.d.luau`.
- Parallel actors cannot mutate instances. For part-heavy visual systems, measure main-thread update time before enabling workers; packing SharedTables and applying part properties can cost as much as the math being offloaded.
- Large SharedTable batch jobs should use contiguous numeric keys rather than generated string keys; string keys can erase the benefit of parallel work.
- For R6 Motor6D aim offsets, positive rightward yaw is a negative rotation around `RootJoint` C0 Z, positive upward pitch is a negative rotation around `Neck` C0 X, positive upward pitch is a positive rotation around `Right Shoulder` C0 Z, and a forward left-arm brace uses negative rotation around `Left Shoulder` C0 Z. These signs were verified against stock R6 C0 axes in Studio.
- BillboardGui defaults to `ZIndexBehavior.Global`, unlike new ScreenGuis set to Sibling. A billboard built from layered frames must set Sibling, or higher-ZIndex parents hide their child text.
- To find z-fighting in a model of axis-aligned parts, compare every pair for same-facing faces on the same plane with overlapping area. That scan caught overlaps that screenshots missed.
- A UIStroke with LineJoinMode Miter on a fully rounded UICorner frame draws square corners. Use Round for circles.
- If the client and the server both SetAttribute the same replicated value, it ping-pongs. Keep the client's predicted copy in a local module and let only the server write the attribute.
- `CFrame.Angles` uses single precision, so spin angles built from large clocks like `Workspace:GetServerTimeNow()` freeze. Drive client spins from `os.clock()` or a wrapped phase.
- A despawn rule based on the nearest player's distance must skip players who are respawning, or every entity vanishes whenever someone dies.
- Point attack goals past the target, not at it, so the attacker's mouth or hitbox actually reaches the player.
- UIListLayout sorted by Name puts "Item10" before "Item2". Set `SortOrder = LayoutOrder` and give each item a LayoutOrder.
- Invisible helper volumes with CanQuery on (e.g. boat water filters) block character ground raycasts. Use `RaycastParams.RespectCanCollide = true` for footing checks.
- R6 rigs have HipHeight 0. Measure feet from the character bounding box, not HipHeight.
- The stock poppercam cannot be defeated by part properties: its raycasts use `RespectCanCollide = true`, and `canOcclude` only skips parts past 0.25 total transparency (including `LocalTransparencyModifier`) or parts in the subject's own assembly. Collidable opaque parts always occlude.
- The poppercam zoom clamp is instant (hard clamp, not a spring), so any occlusion reaction that waits for a hit has already lost. Post-process the camera after render priority `Camera` instead, the same pattern as a custom clamp.
- The stock `ZoomController` spring goal is the player's zoom intent and never takes occlusion damage; only the spring position gets clamped per frame. Zoom input reaches it through `ZoomController.SetZoomParameters` on the shared module table, so wrapping that table entry tracks intent exactly.
- `ZoomController.ReleaseSpring` snaps the zoom spring to its goal. Call it when a custom camera override ends, or the clamped spring zooms back out slowly.
- When restoring camera distance after a popper override, use `-LookVector` for the direction. Deriving it from the clamped camera position amplifies noise by the restore distance, and testing camera distance alone cannot catch it because the correction always writes the target distance; measure per-frame position movement instead.
- Sweep-based collision escape rules must require not-worsening, not improvement. Requiring every step to improve deadlocks reversing vehicles against shallow slopes, because lateral grinding holds constant overlap.
- Row-major scanline tiling is never orientation-neutral: depth is always freer than width at any scan position, so deep rectangles fit more often, and each deep placement fragments horizontal contiguity in rows below, starving wide placements further. The cascade is self-reinforcing, so even a small geometric bias ends up visually one-directional. Fix by picking orientation first (with a compensating percent for the scan bias) and offering small filler tiles per orientation for the slivers; measured against a Python replica of the scan before touching the real code.
- Hash-driven procedural placement that keys only on local cell coordinates repeats identically in every chunk. Mix the chunk seed into the hash or the whole world tiles the same pattern.
- A scattergun's theoretical damage (pellets times per-pellet damage) is never its real damage: ring pellets land cone-angle-times-distance studs off centre, so against torso targets only a couple connect even at close range, and flat armor applies per pellet. Tune pellet damage and cone so most of the ring lands inside a torso at the intended range, then check against the single-shot weapon it must beat.
- For cooldown UI driven by variable-length cooldowns, stamp the clock end time on the tool per use instead of a fixed duration lookup: the value always changes so the change signal always fires, and the UI computes the remaining time itself.
- Never use a vehicle's whole-model bounding box as its collision shape: masts, bowsprits and cargo inflate it studs beyond the hull. Measure a hull-only footprint once per model from collidable parts below the waterline and score against that.
- A "standing on X" detector whose rays use an Include filter of only X cannot tell X from the ground beside it, because the rays are blind to everything else. Verify support with one world-visible ray at the character centre: if land is the first hit inside the standing gap, X is not the support no matter what the filtered rays see.
- Never gate impact sounds with a voice pool: per-name cooldowns swallow same-frame hits (six of seven scattergun pellets go silent) and maxInstance caps choke sustained fire because voices stay busy for the audio length. Fire-and-forget instead: clone a fresh Sound per play into a throwaway attachment, destroy it on `Ended` with a generous backup timer (`Ended` never fires for sounds that fail to load), keep only distance culling and a high global clone cap as runaway protection.
- Roblox evicts audio data within a second or two of the last sound instance for that asset being destroyed, even if it was once preloaded. First plays of a cold asset start about 0.3s late (measured); replays inside the eviction window start in 0.02s. Keep permanent never-played Sound instances parented in the datamodel per asset to pin audio in memory, and start warming at module load, not first use.
- Damage popups that must combine multi-projectile hits need a server-stamped shot group id in the damage payload, merged per group plus target. Time-window merging chains across independent hits and reads as the weapon's damage changing.
- When several independent sources can drive one client motion, key each force by its source and sum the unexpired contributions; one shared force slot lets the newest source erase the others.
- Replicate concurrent instanced effects as per-instance state objects with a run id, not as attributes on one shared singleton folder; clients need to reconcile each instance independently and detect same-id restarts. Set every attribute before parenting so clients never sample half-written state, and cache attribute snapshots outside hot per-point sampling loops.
- Sync server-owned oscillating surfaces (waves, sway) to clients by replicating the server's integrated phase clock a few times a second and easing the client's own integrated value onto it, snapping only the first measurement. Do not latency-compensate: entity positions replicate with the same lag, so the lagged clock is the one that lines up with what rides the surface.
- A replicated phase clock only holds while both sides integrate at the same rate, so rate mutations (weather intensity, time scale) must run on the server through the same blending pipeline and smoothing rate as the client, or the clock chases the drift forever.
- Weather or zone effects that change a shared wave/terrain field must be positional scalars inside the sampler, not mutations of global config: crossing a zone border otherwise visibly changes the whole world. Multiply beside existing positional scales, cache per static position, invalidate caches with a content version that only bumps when zone values actually change. Phase and time-scale can never be positional, they tear the surface at borders.
- Endpoint-only hit sampling at a low think rate misses fast targets: at 10 Hz a charging attacker crosses a small target zone in one to three ticks and mostly samples empty air. Sweep the attacker's mouth segment across the tick instead, and test it in the target's reference frame (subtract the target's motion over the same interval) or fast targets sweep backwards through the mouth and score phantom hits.
- Pursuit AI against moving targets needs three pieces together, none sufficient alone: a constant-velocity intercept lead on the aim point (clamped, or distant fast targets get absurd lead), swept hit detection, and speed matching (pursuit speed at least target speed times a small factor plus a flat margin, capped as a multiple of base speed so creatures stay slow against slow targets). Pure pursuit at fixed speed can never catch a target nearly as fast as the pursuer, even in a tail chase.
- To unit-test Roblox Luau modules outside Studio with lune, do not rely on `luau.load` environment injection (unreliable) or `require` inside `luau.load` chunks (unsupported). Generate shimmed copies of the real modules on disk with the game/Vector3/Random shims textually prepended, then require those copies from real harness files; the real module code runs unmodified. Remember load-time Roblox globals (`Random.new` at module scope) must exist in the shim before the module loads.

## Related

- [[Roblox]]
- never write positions to unanchored physics assemblies every frame: direct pivot writes fight the solver (measured 42/89 frame direction flips); write velocities instead and let physics integrate
- exact velocity control needs gravity neutralised: a world-space VectorForce at the centre of mass with force = AssemblyMass × workspace.Gravity; once-per-frame velocity writes alone cannot cancel substep gravity in both position and velocity
- Workspace.StreamingTargetRadius cannot be read from server scripts (PluginOrOpenCloud capability); mirror the radius in a constant instead
- when a custom kinematic collision solver coexists with real physics assemblies, keep their ownership disjoint (solver for static world, physics for dynamic bodies) or they double-handle contacts and deadlock

- Snapshot interpolation playback clock: never re-derive server time per publish (`newest.serverTime + (now - newest.arrivalTime)`). Per-packet detection jitter jumps the playback position back and forth on every publish, constant speed noise. Filter the server-vs-local clock offset slowly (alpha ~0.05 per snapshot) and advance playback by monotonic local time. (observed, Sea Hunter v730)
- Collision resolution must never teleport replicated state. An instant multi-stud jump in the truth reads as a hard snap on every client no matter how good the interpolation is. Shove with velocity in the escape direction instead; the sweep permits the move because it improves the overlap. (observed, Sea Hunter v730)
- `Model:PivotTo` keeps the offsets the parts hold right now. When a client re-poses a replicated model every frame, one server frame of part updates can land across several client frames, and PivotTo then bakes the half-applied pose in. Write each part at a cached rest offset instead, taken only from a frame where replication moved both that part and the primary part. (observed, Sea Hunter 2026-12)
