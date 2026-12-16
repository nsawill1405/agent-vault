# Roblox maps, headless

> **Local settings (optional).** If a `LOCAL.md` exists in this skill folder, read it first: it
> records the Python interpreter that has `numpy`, `scipy` and `Pillow`, your Studio MCP server
> name, the map work folder for `build_map.py --out`, an optional asset ids file, an optional
> `serve_map.py` port, and the name of the environment variable holding your Open Cloud key.
> If it does not exist, skip it and use the defaults documented in this skill: any Python 3 with
> `numpy`, `scipy` and `Pillow`; any connected Roblox Studio MCP that runs `execute_luau`;
> `serve_map.py` defaults to port 8787; pass `--asset-ids` or a spec's `assetIdsFile` only once a
> map places meshes; `ROBLOX_API_KEY` is only needed to upload meshes. `LOCAL.md` is yours and is
> never shared.

A map is not a pile of parts. It is a **playable volume**, and the only
questions worth automating about it have right answers: can you get there, can
you get back, can you see across it, how long do you fall.

```
map.json
  -> resolve to ONE tree
       |-> plan.png     annotated top-down + elevation, drawn from the tree
       |-> prove        P checks (parts) + T checks (terrain), from raycasts and the movement profile
       |-> terrain/     heightfield, material map, preview (terrain maps)
       |-> build.lua    execute_luau, small maps
       |-> map.rbxmx    Insert from File, large maps
       |-> serve_map    HTTP payload for scripts/luau/build.lua (parts, meshes, terrain, tide)
  -> Studio -> verify the PLACE -> playtest the spawn -> look
```

The plan, the report and every builder come from the same resolved tree. The
preview cannot disagree with what ships.

**Scope.** This skill makes and proves the layout: greybox parts, terrain,
spawns, boundaries, lighting presets. It does not make props, buildings, trees
or textures. Place your own models in the spec as parts that carry a `mesh`
name (see "Meshes: placing your own"), or generate them with the separate
`roblox-3d-model` skill. Greybox is the stage the prover is for: prove the
layout first, then dress it.

Needs Python 3 with `numpy`, `scipy` and `Pillow`. The Studio steps use the
Roblox Studio MCP (`execute_luau`).

---

## Quick start

```bash
python scripts/prove.py minimal                         # START HERE: the smallest valid spec, copy it for your own
python scripts/prove.py sky_citadel                     # check a spec: under a second, no Studio
python scripts/plan.py  sky_citadel --prove -o plan.png # look at it
python scripts/build_map.py meadow_island               # prove + plan + terrain, into work/MeadowIsland/
python scripts/build_map.py sky_citadel --serve         # ...then serve it to Studio and print the bootstrap
python scripts/emit.py  duel_arena --lua build.lua      # small map, paste into execute_luau
python scripts/emit.py  duel_arena --rbxmx Arena.rbxmx  # large map, Insert from File
python scripts/verify_map.py                            # self-test: sabotage a map, the prover must catch it
python scripts/checks_terrain.py --selftest             # self-test the terrain checks
```

A spec is found by path, or by name in `specs/`. The shipped specs:

| Spec | What it shows |
|---|---|
| `specs/minimal.json` | the smallest valid spec: two decks and a jumpable gap. WARNs only on P11 (empty space), which is expected for a test map. Copy this to start |
| `specs/sky_citadel.json` | a greybox sky arena: floating islands, a raised plaza, stair bridges, towers. PASSes |
| `specs/meadow_island.json` | a TERRAIN map: island, beaches, terraces, mesa, a graded road to a flattened pad, a swim-only islet. WARNs on T8 (no cliff panels on the steep rim, since this free version ships no dressing) |
| `specs/duel_arena.json` | a wall-running knockback arena on a custom movement profile. FAILs P9 on purpose (read its FIX line); it is the `verify_map.py` baseline |

`prove.py` exits 0 on PASS and 1 on WARN or FAIL, so read the RESULT line, not
the exit code. Prove first. It runs in under a second with no Studio, so there is no reason to
build a map you have not checked.

---

## The one thing to understand first

**Do not use PathfindingService to decide whether a map is walkable.**

Measured against a live Studio edit session:

| Probe | Result |
|---|---|
| 1.5-stud step | `Success`, 39 waypoints |
| 3.0-stud step | `Success`, 39 waypoints |
| **12-stud unclimbable wall** | **`Success`, 39 waypoints** |
| empty void, nothing to stand on | `NoPath` |
| solid wall across the route | `NoPath` |
| **wide-open doorway** | **`NoPath`** |

The edit-mode navmesh lags geometry edits by more than two seconds and does not
reliably rebuild, so it will tell you a wall is walkable and a corridor is not.
A confident pass on an unclimbable wall is precisely the failure this skill
exists to prevent. Reachability is therefore computed here from raycasts and the
movement profile. Raycasting in edit mode is exact and was verified the same
session (`HIT Ground y=0.00`).

---
