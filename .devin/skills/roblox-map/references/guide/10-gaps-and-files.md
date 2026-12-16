## Known gaps

- **Dressing is not part of this skill.** It builds and proves layout; props,
  buildings, trees, materials and textures are yours to place (`mesh` parts).
- **Only `stairs` is a built-in kit.** Everything else is written as plain parts.
- **P1 grounds against parts only.** A part standing on terrain takes its y from
  the terrain output (pad heights in `terrain.json`, `height.npy`) plus the
  ~2-stud surface bias; leave `grounded` off it.
- **Rotation is yaw-only.** Roblox greybox is overwhelmingly axis-aligned or
  Y-rotated; arbitrary rotation would need a full SAT for nothing.
- **The wall-tech envelope is an over-approximation** even in the conservative
  pass, because climb budget is modelled as a height allowance rather than as
  the time-based resource it actually is. This is why MAYBE exists.
- **`ragdollRecovery` cannot be measured by `calibrate.lua`** - it belongs to
  the game's own ragdoll code. Time it by hand; P9 is directly sensitive to it.
- **Nothing here judges whether a map is fun.** By design.

## Files

| File | Role |
|---|---|
| `scripts/spec.py` | load, validate and resolve a spec into one tree; the slab-ground and mesh-first gates; built-in stairs |
| `scripts/prove.py` | P1-P9, plus the design checks (`checks_design.py`), budget (`checks_budget.py`) and terrain checks (`checks_terrain.py`) |
| `scripts/reach.py`, `geom.py`, `outline.py` | reachability envelopes, raycasts, the shared lake outline |
| `scripts/plan.py`, `preview.py` | the annotated plan PNG; a quick 3D look |
| `scripts/terrain.py` | heightfield, materials, caves, preview |
| `scripts/emit.py`, `serve_map.py`, `build_map.py` | Luau / rbxmx emitters, the HTTP server for Studio, the runbook |
| `scripts/blockout.py`, `blockout_islands.py` | playable placeholders from a game's `layout` block (plot ring or trail; plaza + player plots) |
| `scripts/theme.py`, `lighting.py` | palettes from reference images; lighting presets |
| `scripts/capture_receiver.py` | receives screenshots from `luau/capture_views.lua` |
| `scripts/verify_map.py` | prover self-test (11 sabotages) |
| `scripts/luau/build.lua` | THE builder (bootstrap) |
| `scripts/luau/build_terrain.lua`, `tide.lua`, `horizon_ocean.lua` | terrain voxels, tides, the ocean ring |
| `scripts/luau/verify_build.lua`, `verify_placement.lua`, `verify_ground.lua`, `verify_terrain.lua` | verify the place |
| `scripts/luau/spawn_probe.server.lua`, `calibrate.lua` | playtest probes |
| `scripts/luau/ambient.lua`, `install_dressing.lua`, `sample_view.lua`, `capture_views.lua` | ambient motion, edit-mode mesh install, rendered-colour sampling, screenshot tour |
