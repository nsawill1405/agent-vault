---
name: roblox-animation
description: "Use when making Roblox character animations headlessly: R15 or R6 punches, emotes, idles, walks, runs, deaths or tool actions."
type: skill
tags:
  - skill
  - roblox
source: https://github.com/SyphoDev-yt/roblox-ai-skills
license: SyphoDev Roblox Skills free licence
---

# Roblox animation, headless

Author Roblox character animations (R15 or R6) as data: a JSON pose spec baked into a real Blender Action, rendered, and looked at before believing it. Loop: **author, render every frame, tile a contact sheet, look, correct, repeat.** Use for punches, swings, emotes, idles, walks, runs, deaths, tool actions, reference poses, R6 guards, crouches and M1 combos, smear frames, GLB clip reconstruction, or when a rig poses right in script but renders wrong or limbs pop.

## Core workflow

1. Calibrate an unused rig: `blender --background <rig>.blend --enable-autoexec --python scripts/calibrate_rig.py`, then `scripts/sweep_control.py`.
2. Author `spec.json`. With a prop in hand, first research how that weapon class is really carried and write `_intent` into the spec.
3. Render with `scripts/anim_render.py -- spec.json out/`, tile frames into a contact sheet, judge against the reference.
4. Inspect frames pulled from the finished GIF, then check the clip on Roblox's real R15 or R6 rig in Studio.
5. Export: `python scripts/to_roblox.py kick.json punch.json > build.lua`, run it via `execute_luau` (creates `ReplicatedStorage.CustomAnims`, verifies durations). Optional `scripts/rbx_axis_check.py`. Bind keys with `references/studio-binder.lua`.

Run commands from this skill folder (holding `SKILL.md`, `scripts/`, `references/`), or pass full paths. If `LOCAL.md` exists here, read it for your rig `.blend`, Blender, Studio MCP and credential variables; otherwise pass paths directly. No default rig path; a free community R15 rig works.

## Rules and defaults

- **Biggest time trap:** most rigs ship an Action holding their rest pose, and Blender re-evaluates it during render. Insert KEYFRAMES into that Action; `scripts/anim_render.py` does.
- **Author in FK, not IK.** Most rigs ship IK: set `ARM_IK_FK.L/R` and `LEG_IK_FK.L/R` to `0.0` and key them. Measured: FK X negative swings forward, Z positive swings to the character's right, 1:1 in degrees, same both sides.
- **30 FPS**; combat moves **0.3-0.7 s**; five poses (idle, anticipation, contact, follow-through, recovery); ease per segment (`"in"` into a strike, `"out"` to settle); exaggerate; plain grey (`"plain": true`).
- Never trust exit 0. Look at frames every pass, judge against a reference side-by-side, inspect the finished GIF, never relax a tolerance.
- Prefer R15; an R6 project stays R6. Animate, check and show on Roblox's actual rig, never a replica.
- A clip at `Idle` priority or above masks default `Animate` locomotion on the joints it poses: author at `Core`, omit the legs, or author locomotion too.

## Guide files

| File | Read when |
|---|---|
| `references/guide/01-overview-loop-and-action-trap.md` | The render-look loop and rest-pose Action trap. |
| `references/guide/02-author-in-fk.md` | Why FK, IK/FK switches, measured axes, calibration. |
| `references/guide/03-style-and-speed.md` | Timing, poses, easing, grey renders, timings, `report`. |
| `references/guide/04-non-negotiables.md` | The five checks no pass may skip. |
| `references/guide/05-calibrate-and-author.md` | Steps 1-2: calibration, spec fields, authoring mistakes, reference matching. |
| `references/guide/06-prop-in-hand.md` | Before keying a weapon: how each class is held, `_intent`. |
| `references/guide/07-render-verify-real-rig.md` | Steps 3-4: render angles, sheets, GIF checks, review takes. |
| `references/guide/08-smear-frames.md` | Optional anime smear frames: streaks, ghosts, teeth, SmearFX, traps. |
| `references/guide/09-clip-conflicts-and-glb-clips.md` | Priority masking, GLB clips, `bone_clip.py`, playable characters, runtime playback. |
| `references/guide/10-r15-vs-r6.md` | R15 or R6, custom-mesh R6, slide mechanics, community clips, locomotion. |
| `references/guide/11-export-pipeline.md` | Into Roblox: `to_roblox`, axis check, binder, session ids, headless upload. |
| `references/guide/12-free-library-fallback.md` | Authoring not converging; free Creator Store animations. |
