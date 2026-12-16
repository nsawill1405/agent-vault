# Roblox animation, headless

> **Local settings (optional).** If a `LOCAL.md` exists in this skill folder, read it first: it
> records your R15 rig `.blend` path, Blender executable, ffmpeg and Rojo on PATH, Studio MCP
> server name, and the names of the environment variables holding upload credentials. If it does
> not exist, skip it and pass paths directly on the commands below. There is no default rig path:
> any Blender file with a Rigify-style R15 rig that has `FK_*` control bones works (a free
> community R15 rig does); run `scripts/calibrate_rig.py` on it first. Blender is `blender` on
> PATH; ffmpeg is needed for contact sheets and GIFs; Rojo and the Studio MCP are only needed for
> `scripts/upload_animation.py --build` and the Studio checks.

Author animation as **data** (a JSON spec of poses over time), bake it into a real
Blender Action, render it, and **look at the result** before believing it.

The loop is: **author → render every frame → tile into a contact sheet → look →
correct → repeat.** Everything here exists because some step of that loop caught a
failure that every other check missed.

## Read this first: the trap that wastes the most time

**Most Roblox rigs ship a Blender Action holding their rest pose.** Blender
**re-evaluates that Action during render**. So if you set pose values and then
render:

- every numeric probe reports your pose applied perfectly
- every rendered frame shows the rig's default pose
- the data and the image never reconcile, and there is no error

Clearing the Action does not help either, because **that Action IS the rest pose**  - 
clear it and the limbs collapse into the torso.

**The fix: insert KEYFRAMES into that same Action**, then `frame_set()` per frame
and render. The animation then *is* the Action, nothing can overwrite it, untouched
bones hold their rest values by constant extrapolation, and you end up with a real
Action - which is what a Roblox export needs anyway. `scripts/anim_render.py`
already does this.

Full list in `references/traps.md` (49 of them; 49 is the bpy trap of reading a keyed value back from the object
after an operator). Read it before debugging anything.
