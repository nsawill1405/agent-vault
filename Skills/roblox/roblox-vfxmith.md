---
name: roblox-vfxmith
description: "Use for Roblox VFX: make pro layered effects, replicate or match a reference, find 1,900+ reference effects, study packs, get feedback."
type: skill
tags:
  - skill
  - roblox
source: https://github.com/Frxctured/roblox-vfxmith
license: MIT
---

# Roblox VFX with vfxmith

vfxmith is a VFX kit and a library of about 1,900 open-source Roblox effects with layer-by-layer reference cards, for building effects the way professional VFX artists do through Roblox Studio MCP. The kit is thin and optional: you author the effect in code, capture moments, judge the frames by eye and rework until it reads well.

The skill folder is the directory that holds this `SKILL.md` next to `kit/`, `catalog/` and `library/`. Run every command from there using relative paths, for example `python3 -I kit/scripts/compose.py "<description>"`.

## Route by request

| Request | Read |
|---|---|
| Make, build, remake or improve an effect ("frost nova", "purple aura") | `references/guide/02-make.md` |
| Copy, match or replicate a reference (frame sheet, video, stills or description) | `references/guide/03-replicate.md`. Experimental: a rough copy, not a match; costs several normal runs; it warns first |
| Find how pros layer similar effects ("how do pros make a shockwave ring") | `references/guide/04-find.md` (`compose.py`, read-only) |
| Study or clean a downloaded pack, or ask "is this pack safe" | `references/guide/05-study-pack.md` |
| The user gives feedback or rates an effect | `references/guide/06-feedback.md` |
| Overview of the upstream router | `references/guide/01-router.md` |

## Core loop and rules

1. Read `START.md` first (one page). The kit is thin and optional: use what helps, change it or ignore it.
2. Drive the whole effect from one effect clock so any moment can be frozen exactly. Judge captured frames by eye and keep reworking until it looks great.
3. Never open an untrusted `.rbxm`, `.rbxmx` or `.rbxl` pack in Studio, and never press Play in one, before reading `SECURITY.md` and following the study-pack workflow (`rbxdump.py`, `vfx_catalog.py`, then `rbxpatch.py` or `rbxcut.py`). Never copy a script out of a pack.
4. Only replicate an effect, or lift textures from it, when the user owns it or may copy it. Otherwise use it only as a guide and draw your own.
5. Some packs ship VFX Forge's emit module under the VFX-DL licence. Keep `LICENSES/VFX-DL.txt` with anything you ship it in, use it only in Roblox games, and never load it in a plugin, tool or test harness.

## What is bundled

| Path | What it is |
|---|---|
| `START.md` | One-page kit guide |
| `kit/stage.luau` | Effect clock with exact freeze, driven sprites and a posable R15 dummy |
| `kit/maketex.py` | Draws PNG textures in code and installs them into Studio |
| `kit/scripts/compose.py` | Searches the pro layer tables by description |
| `kit/scripts/get_pack.py` | Optional runtime download of the 462 MB cleaned pack |
| `catalog/` | All catalogued effects and textures (`effects.csv`, traits, compose index) |
| `library/` | About 1,200 reference cards (`cards/`), search index (`index.jsonl`) and house examples (`house/`) |
| `PACK.md`, `SECURITY.md`, `THIRD_PARTY.md` | Pack contents, the security review and third-party terms |

The upstream `gallery/` and `archive/` folders are not bundled here. Use `library/` cards and `catalog/` data instead.
