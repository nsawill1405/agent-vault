---
name: roblox-cutscene
description: "Use when making Roblox cutscenes, cinematics, anime fight scenes, storyboards, boss intros or shot lists."
type: skill
tags:
  - skill
  - roblox
source: https://github.com/SyphoDev-yt/roblox-ai-skills
license: SyphoDev Roblox Skills free licence
---

# Roblox cutscenes

Make cinematic in-engine Roblox cutscenes: anime fights, story intros, boss reveals, transformations, character moments. Roblox is deterministic, so the approved previs **is** the cutscene: poses, camera, faces, grade, overlays and beams are pure functions of `t`, and `evaluate(t)` in edit mode shows the frame the player sees. Only simulation (VFX, sound, debris, physics, ragdolls) fires as events, judged on a recording. Read `references/traps.md` before staging.

## Core workflow

0. Intent in `design/cutscene.md`: why these characters, the value change, geography, beat table.
0b. Storyboard: shot table in `design/storyboard.md` and one sketched panel per shot, rendered with `python scripts/storyboard/render.py design/storyboard`. Run the pre-build check; wait for approval.
1. Scaffold: `python scripts/new_project.py "<projects folder>/<Name>" --name "<Title>"`.
2. Set: build ground sets with roblox-map; measure `ORIGIN` by raycast.
3. Cast: clone real rigs into `ReplicatedStorage.CutsceneActors/<Name>`; draw original faces with `scripts/faces.py`, upload with `scripts/upload_images.py`.
4. Effects and sound: roblox-vfx kits for signature moves, VFXKit bursts, roblox-sfx roles, dust, speed lines, fracture and physics props.
5. Timeline in `build/timeline.py`; `python build/timeline.py` prints the shot table and refuses gaps.
6. Install and preview: serve the project folder, run `scripts/luau/install.lua` then `preview.lua` (plus `install_kits.lua` for kits), or bundle with `scripts/make_bundle.py --upload` when Studio cannot reach localhost. Check `_G.CSF(t)` frames, `_G.CSO()`, `_G.CSA()`, `cut_audit.lua` and `facing_audit.py`.
7. Playtest, record, review: a review is a recorded video, never stills; run the review gates before sending any take.
8. Deliver: finished videos with sound via OBS, plus the storyboard-vs-ours sheet. Save the place; never publish.

Paths are relative to this skill folder (the one holding `SKILL.md`); in the guides `<roblox-cutscene>` and `<roblox-vfx>` mean this and the sibling `roblox-vfx` skill folder. Read `LOCAL.md` here only if it exists; otherwise use the defaults in the guides.

## Rules and defaults

- Film grammar: one side of the 180 line, cut on action, collocate the subject at every cut; non-whip mean jump under 0.05 screen widths.
- Anime impact is timing and compositing: holds then bursts, hit-stop, impact frames, speed lines. Ration to three or four per minute.
- Story beats read at about 1.5-3 s. Action shots run 0.25-1.8 s, establish/standoff/aftermath 2-5 s, never under 0.25 s. Slow beats are not slow motion.
- Strikes are measured to touch on the impact frame; bodies ragdoll from contact, so author the tumble when the body must stay in shot.
- After any Studio work, set `workspace.CurrentCamera.CameraType` to `Fixed`.

## Guide files

| File | Read when |
|---|---|
| `references/guide/01-overview-architecture.md` | Start here: previs-is-the-cutscene architecture, edit versus simulation. |
| `references/guide/02-quality-bar.md` | What "anime level" means: story, film grammar, collocation, impact, faces, pace, sound. |
| `references/guide/03-intent-and-storyboard.md` | Steps 0 and 0b: intent, value change, beat table, shot table, panels, pre-build check, approval. |
| `references/guide/04-scaffold-set-and-cast.md` | Steps 1-3: scaffold, build the set, cast rigs, draw and upload faces. |
| `references/guide/05-effects-sound-overlays.md` | Step 4: vfx kits, exposure and bloom, VFXKit bursts, SFX, dust, speed lines, fracture. |
| `references/guide/06-timeline.md` | Step 5: the DSL, poses, readability rules, limb audit. |
| `references/guide/07-install-and-preview.md` | Step 6: serving, install scripts, bundles, audits, review gates, camera hand-back. |
| `references/guide/08-playtest-record-review.md` | Step 7: recording, review-gate probes, sheets, live probing, takes. |
| `references/guide/09-deliver.md` | Step 8: OBS recordings, cropping, loudness, storyboard-vs-ours sheet, saving. |
| `references/guide/10-references.md` | Upstream reference and script index. |
