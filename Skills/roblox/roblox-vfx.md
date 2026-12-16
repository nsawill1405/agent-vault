---
name: roblox-vfx
description: "Use for Roblox VFX: anime moves, slashes, beams, impacts, auras, ultimates, fire or sparks built headlessly, or harvesting VFX packs."
type: skill
tags:
  - skill
  - roblox
source: https://github.com/SyphoDev-yt/roblox-ai-skills
license: SyphoDev Roblox Skills free licence
---

# Roblox VFX, headless

Build Roblox VFX to a pro standard headlessly: anime moves, slashes, beams, impacts, auras, ultimates, summons. Effects are definitions judged frame by frame in a browser simulator of Roblox's VFX instances (`sim/`), with generated textures and Blender meshes for anything the effect IS, a polish pass, pre-recording gates, a hit system that makes targets react like bodies, then a Studio kit. Free Creator Store packs you own (or `.rbxl`/`.rbxm` files) also harvest into a searchable library of portable JSON recipes emitted as a `VFXKit` module; no harvested effects ship. Use for a Roblox particle effect, explosion, aura, hit effect, fire, smoke, sparks, magic or anime move, a reusable VFX library, or a ParticleEmitter that is invisible, never stops or looks unlike its pack.

## Core workflow

**Author (default, best results):** references, storyboard, sim build, judge, export. **Harvest (prototypes):** take packs into your account, harvest, classify, curate, emit.

1. First run once: build textures and meshes per `references/guide/01-overview-and-first-run.md`; Python needs numpy, scipy, Pillow.
2. **REFERENCES FIRST:** one real still per move in `work/ref/` and `refs.json` with `match` lines, gated by `python scripts/ref_board.py <project>/work/refs.json`; never build a move that fails it. For original effects, **STORYBOARD FIRST**: one motif, beat table, panels, approved.
3. Build the effect as `sim/effects/build_*.py`; judge one numbered strip plus `metrics()`, run `scripts/critic_gate.py`, export `node sim/studio_kit.js effects/<e>.json <out>`.
4. Pass the gate before recording: `sim/tools/sa_parent_check.py`, Lune `build_check.luau`/`compile_check.luau`, `phys_audit.js`, `seq_check.py` (both under `sim/tools/`), a looked-at snap sheet and a quick warm. Deliver a reference-vs-ours sheet via `scripts/ref_board.py --sheet`.

Run commands from this skill folder. Read `LOCAL.md` here only if it exists (your library, tools, credentials); otherwise pass `--lib` or set `ROBLOX_VFX_LIB` to a folder outside this skill, the sink defaults to port 48752, and use `blender` on PATH or a full path.

## Rules and defaults

- **RULE ZERO: no shortcuts, ever.** Weapons, creatures, props and craters are real; every visible element is the thing itself, never a stand-in. All shipped assets are skill-generated.
- Gates never prove the look; judge by eye beside the reference, and send the reference-vs-ours sheet with the result.
- Particle Size is half the drawn width; SurfaceAppearance emissive never blooms (use Neon or LightEmission); preload templates and SurfaceAppearance maps by id.
- **Harvester rule:** retrieve, do not generate. Harvest with `execute_luau` and `scripts/luau/harvest.lua`'s property walk, never the MCP property reader. Judge on light and dark surfaces.
- Never draw four or three curled arms around a centre (swastika risk). Traced studies and harvested packs are reference only, never shipped.

## Guide files

| File | Read when |
|---|---|
| `references/guide/01-overview-and-first-run.md` | Start here: two routes, first-run build. |
| `references/guide/02-references-and-storyboard-first.md` | Reference gate, matching, storyboards. |
| `references/guide/03-construction-rules-and-hit-system.md` | Construction rules, polish, pre-recording gate, HitSystem. |
| `references/guide/04-studio-calibration-and-traps.md` | Studio calibration and measured traps. |
| `references/guide/05-pro-packs-and-rule-zero.md` | Pro-pack numbers, brightness calibration, RULE ZERO. |
| `references/guide/06-sim-and-router.md` | Sim core, check loop, upstream file router. |
| `references/guide/07-high-quality-authoring-route.md` | The six-step authoring route. |
| `references/guide/08-harvester-route-and-idea.md` | Harvester order, layout, entry points, idea. |
| `references/guide/09-fifteen-traps-and-element-kinds.md` | Fifteen traps, element kinds table. |
| `references/guide/10-compositions-scale-verify.md` | Compositions, scale, verify loop. |
| `references/guide/11-files-and-harvesting.md` | File index, harvesting, grouping failures. |
| `references/guide/12-troubleshooting-previewing-classifying.md` | MCP timeouts, preview, classify, search. |
| `references/guide/13-using-recipe-format-performance.md` | VFXKit in game, multiplayer, recipes, performance. |
