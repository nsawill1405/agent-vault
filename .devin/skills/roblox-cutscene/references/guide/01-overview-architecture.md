# Roblox cutscenes

> **Local settings:** If a `LOCAL.md` exists in this skill folder, read it first. It records your
> Python interpreter (needs Pillow, numpy and scipy), projects folder, Studio MCP server name,
> Studio window title, local server port, ffmpeg, storyboard browser, Blender and Lune paths, and
> the names of the environment variables holding Open Cloud credentials. If `LOCAL.md` does not
> exist, skip it and use the defaults documented in this skill: any Python with Pillow, numpy
> and scipy; any folder you own for projects; the local server port defaults to 8790 in the
> scripts; ffmpeg on PATH; Edge or Chrome found automatically for storyboards; the `BLENDER`,
> `LUNE_CWD`, `ROBLOX_API_KEY` and `ROBLOX_USER_ID` environment variables as described in the
> guides. `LOCAL.md` is yours and is never shared.

In this file `<roblox-cutscene>` means this skill's folder.

Roblox is deterministic, so a previs is not a guide for a generator: **it is the cutscene.** The
whole skill rests on one architecture choice that its first build proved out:

```
design/cutscene.md (story, value change, beats)
  -> design/storyboard.md + sketched panels (shot table, approved before any timeline)
  -> build/timeline.py (Python DSL, screen time)  -> runtime/CutsceneData.lua
  -> CutscenePlayer.lua (client engine) plays it: poses R6 joints via Motor6D.C0, camera from a
     shot list, faces, hair, beams, props, VFX/SFX, overlays, environment swaps
  -> verify: edit-mode frames at chosen t  +  recorded playtest sheets
```

Every state is a **pure function of t** (poses, camera, faces, grade, overlays, beams), so
`evaluate(t)` in edit mode shows exactly the frame the player will see. Only simulation (VFX,
sound, debris, and PHYSICS: collapsing buildings, tumbling cars, ragdolls) fires as events and is
judged on a recording.

The engine was built over several cutscenes (a shrine duel, a flight and space fight with a beam
struggle and a scene change to space, a city fight with physically collapsing buildings and
ragdolls, a rooftop chase with matched cuts and light-speed teleports, story scenes) and many
review rounds; each round's notes are now rules below. Read `references/traps.md` before staging;
every item in it cost a pass.
