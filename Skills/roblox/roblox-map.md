---
name: roblox-map
description: "Use for headless Roblox map design: greybox arenas, terrain islands, blockouts and layouts proved reachable and fair."
type: skill
tags:
  - skill
  - roblox
source: https://github.com/SyphoDev-yt/roblox-ai-skills
license: SyphoDev Roblox Skills free licence
---

# Roblox maps, headless

Build and prove Roblox maps, levels and arenas headlessly from a JSON spec: greybox decks, cover, ledges, ramps, stairs, spawns, kill planes, and smooth-voxel terrain with beaches, cliffs, roads, caves and tides. Emits an annotated plan PNG, a physics-checked report, and a Luau builder or `.rbxmx`, all from one resolved tree. Use when a map, arena, level, greybox, blockout, island or layout should be generated or checked for playability before building. It makes and proves layout only; props, buildings, trees and textures arrive as `mesh` parts or from `roblox-3d-model`.

## Core workflow

1. Copy `specs/minimal.json`; every part declares `roles`, geometry and intent.
2. Prove first: `python scripts/prove.py <spec>` (under a second, no Studio; exits 0 on PASS, 1 on WARN or FAIL, so read the RESULT line).
3. Look: `python scripts/plan.py <spec> --prove -o plan.png`.
4. Build: `python scripts/build_map.py <spec> [--out folder] [--serve]` runs prove, plan and terrain; `--serve` prints the Studio bootstrap. Small maps: `emit.py --lua`; large maps: `emit.py --rbxmx`.
5. In Studio via `execute_luau`: the bootstrap `scripts/luau/build.lua` with the port; for terrain also `/build_terrain.lua`, `/horizon_ocean.lua`, `/tide.lua`. Prove the spawn in a playtest with `scripts/luau/spawn_probe.server.lua`, verify with `verify_build.lua`, `verify_placement.lua` and `verify_ground.lua`, then look.

Run commands from this skill folder (holding `SKILL.md`, `scripts/`, `specs/`, `profiles/`, `themes/`), or pass full paths. Needs Python 3 with numpy, scipy and Pillow. Read `LOCAL.md` here only if it exists; otherwise defaults: Studio MCP runs `execute_luau`, `serve_map.py` port 8787, `ROBLOX_API_KEY` only to upload, asset ids only when placing meshes.

## Rules and defaults

- **Never use PathfindingService to judge walkability**; the edit-mode navmesh lies. Reachability comes from raycasts and the movement profile and stays tri-state: DEFINITE, MAYBE, NO.
- **Ground is terrain:** `spec.py` refuses slab ground 64+ studs a side without `"ground_is_parts": "<reason>"`; terrain checks T1-T10 gate flatness, relief, boxiness, tides, caves, coast, earthworks, cliff cover, empty land and spawn.
- **`volume.lift` exceeds one voxel (4 studs); default 8.** Nothing may sit on `y = 0`; run `scripts/luau/verify_ground.lua` after every build.
- **Boundaries are two things:** scenery plus an invisible `"barrier": true` wall. Never contain players with mesh collision.
- **Mesh first, parts are the exception**, gated in `spec.py` (`"parts_are_deliberate"` opts out). `ground_is_parts`, `parts_are_deliberate` and `open_edges` each need a written reason.

## Guide files

| File | Read when |
|---|---|
| `references/guide/01-overview-and-quick-start.md` | Start here: pipeline, quick-start commands, shipped specs, why PathfindingService lies. |
| `references/guide/02-spec-and-movement-profile.md` | Writing a spec or movement profile: parts, roles, stairs, `src` values, calibration. |
| `references/guide/03-checks.md` | What P1-P21 catch, tri-state reachability, `--res`, P21 budgets. |
| `references/guide/04-ground-is-terrain.md` | Terrain maps: landforms, T1-T10, Studio terrain facts. |
| `references/guide/05-building-and-placement.md` | Runbook, bootstrap, transports, blockouts, screenshots; verifying the built place, pivots, world AABB, fix scripts. |
| `references/guide/06-traps-and-y0.md` | The thirteen measured traps; the never-sit-on-y0 rules and voxel bands. |
| `references/guide/07-boundaries-and-meshes.md` | Bounded arenas; placing your own meshes, closed shells, bounds, collision, static scenery. |
| `references/guide/08-looks-lighting-and-water.md` | Reference-first looks, mesh-first gate, lighting presets and traps, round geometry, organic water. |
| `references/guide/09-kept-honest.md` | Adding or tuning checks, and why the pipeline lives in files. |
| `references/guide/10-gaps-and-files.md` | Known gaps and the script-by-script file index. |
