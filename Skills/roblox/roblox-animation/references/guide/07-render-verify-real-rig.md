### 3. Render and verify

```bash
blender --background <rig>.blend --enable-autoexec --python scripts/anim_render.py -- spec.json out/
ffmpeg -start_number 0 -i "out/side_%03d.png" -vf "scale=240:-1,tile=6x6" sheet.png
```

The camera frames itself on the **whole animation's** bounds and solves its distance
from the field of view, so nothing leaves frame; `margin` (default 1.10) is the only
knob. Render **at least two angles** - a right-leg kick is invisible from the left.

**Then judge the sheet against the REFERENCE, not against itself.** Open the
`_intent` sentence from step 2a and check the sheet frame by frame against it:
is the head up, is the blade leading, does the shaft cross in front of the body.
A contact sheet only ever proves that the render matches the spec. It cannot tell
you the spec was right, and every stage downstream will treat it as ground truth
- so this is the last point in the pipeline where a wrong pose is cheap to fix.
If the sheet and the reference disagree, the reference wins and the spec changes.

### 4. Check a GIF yourself, then check the clip on the REAL rig

The Blender GIF below is for YOUR check. What counts as proof is the clip playing on
Roblox's actual rig in Studio (see "R15 vs R6"): a Blender render is a replica's
picture, never the deliverable. When you record a review take of your clip, use ONE
fixed camera for the whole move, in a game the normal player camera (behind and over
the shoulder, looking at the target); one take per move, long enough to see the move
and its result; a second angle is a separate, labelled, fixed take; never orbit or cut
mid-move, because a moving camera makes the move impossible to judge. Write that into
every brief for an agent that records review takes.

```bash
ffmpeg -framerate 30 -start_number 0 -i "out/side_%03d.png" -framerate 30 -start_number 0 -i "out/tq_%03d.png" -filter_complex "[0]scale=420:-1[a];[1]scale=420:-1[b];[a][b]hstack=2,split[s0][s1];[s0]palettegen=stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3" -loop 0 anim.gif
```

**Read the sheet ONCE, at the size you need and no larger.** A contact sheet is
the most expensive object in this pipeline: an image is re-sent on every later
tool call in the same context, so a full-resolution sheet read early costs
hundreds of thousands of tokens by the end of a run. Tile it down, crop to the
limb in question when that is the question, and do not re-open it to re-check
something you could have measured. Where a check can be a NUMBER - does the
weapon leave the hand, does it pass through a limb, what angle does it sit at -
make it a number and read one line of text instead.

Then pull frames back out of the finished GIF and look at them - motion reads
differently from stills, and encode settings fail silently:

```bash
ffmpeg -i anim.gif -vf "select='not(mod(n,2))',tile=4x3" -vsync 0 verify.png
```
