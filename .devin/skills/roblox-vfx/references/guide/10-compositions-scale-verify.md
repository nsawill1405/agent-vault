## Compositions (optional, you author them)

A recipe is one harvested effect on one part. A **composition** is a timeline over
several of YOUR recipes plus simple geometry, for effects like "orb forms in the
hand, swells, pulses, releases". The skill ships the engine, not any compositions:
you write the JSON yourself, against recipes from your own library.

```jsonc
{
  "name": "my_effect",
  "title": "My Effect",                  // on-screen button label (emit_scenes.py)
  "duration": 3.0,
  "elements": [
    {"id": "core", "kind": "recipe", "recipe": "MyRecipe",   // a file name in your library
     "anchor": "A_Hand", "scale": 0.8, "layers": ["Core", "#3"]},
    {"id": "ring", "kind": "ring", "anchor": "A_Ground", "radius": 2, "segments": 32}
  ],
  "timeline": [
    {"t": 0.0, "id": "core", "act": "enable", "on": true},
    {"t": 1.2, "id": "ring", "act": "radius", "from": 1, "to": 12, "time": 0.6}
  ],
  "camera": {"look": "A_Chest", "offset": [-12, 6, -18], "fov": 50}   // edit mode only
}
```

- **Element kinds:** `recipe`, `beam`, `chain`, `ring`, `part`, `light`, `group`,
  `bolt`, `trail`, `clone`/`model` (see the kinds table below and `engine.lua`).
- **Cue acts:** `emit`, `enable`, `show`, `hide`, `destroy`, `regen`, `warp`,
  `scale`, `radius`, `fade`, `light`, `spin`, `fly`, `spiral`, `burst`,
  `stagger`, `move`. Cues take `t`, `id`, `act`, and `time` / `from` / `to` /
  `style` (an easing name) where they animate.
- **Anchors** are a name (`A_Ground`, `A_Feet`, `A_Waist`, `A_Chest`, `A_Head`,
  `A_Air`, `A_Sky`, `A_Hand`, `A_Far`) or a literal `[x, y, z]`. In play mode a
  literal is character space: x right, y up, -z forward, from the floor point
  under the character. The edit stage (`stage.lua`) builds a dummy and the same
  anchors so what you judge in edit mode is what the runtime builds.
- **Edit-mode loop:** `compose.py my_effect.json --lib <lib> --freeze 0.45 --out
  work/s.lua`, run the payload, screenshot, then repeat at other phases.
  `stage.lua` moves the Baseplate and spawn, so run it only in a scratch place.
  `compose.py my_effect.json --self-test` proves the composition checks can
  fail.
- **Shipping:** `emit_scenes.py --lib <lib> --comps <your compositions folder>
  --out-dir work` writes a `VFXScenes` ModuleScript (compositions plus their
  de-duplicated recipes) and a `VFXDemo` LocalScript with one key and button per
  composition (the first eight get keys 1-8).
- Beware trap 18: a composition that draws its effect with Parts is generating,
  not retrieving. Use the engine's part kinds for glue, and harvested recipes
  for the visible effect.


## Scale: harvest wide, ship narrow

A real harvest is bigger than you expect. One afternoon over 13 free packs
produced **1813 recipes / 2238 layers**, all verified, with one genuine failure.

**Do not emit the whole library.** `emit_luau.py` inlines every recipe into one
ModuleScript; at this size that is a projected **4.7MB** of Luau, which is not a
thing you put in a game. The library is an *archive to search*, and `VFXKit` is
the *subset you chose*. Curate to the handful an effect actually needs, then
emit.

Expect the shape of a big harvest to be: a long tail of single-layer texture
entries, a small band of genuinely layered effects (153 of 1813 here), and a
handful of Beams. The layered ones are where the craft is; the tail is a
lookup table.

## The verify loop

Nothing offline simulates particles, so the gate is Studio itself, in **edit
mode** (no Play required, confirmed working).

**Phase-frozen capture is the technique that makes this practical.** A burst
lasts under a second, so a screenshot is a coin flip. Instead: emit, `task.wait`
the exact age you want to inspect, then set `TimeScale = 0` on every emitter.
The simulation freezes and stays frozen until you set it back to 1, so the
capture lands on the phase you asked for, every time.

```lua
for _, e in ipairs(handle.emitters) do e.TimeScale = 1; e:Clear() end
handle.emit(1.0)
task.wait(0.22)                       -- the phase you want to judge
for _, e in ipairs(handle.emitters) do e.TimeScale = 0 end
-- now screen_capture
```

Sample at least an early phase (is the flash reading), a mid phase (is the shape
right) and a late phase (does it have a tail, or does it just stop).

**The contact sheet ranks candidates. Your eye decides.** No metric in
`verify_vfx.py` judges whether an effect looks good, and none can. What it
catches is the class of defect a still cannot show you: truncated property sets,
emitters transparent for their whole life, burst layers that stream, texture
paths that render as nothing, sequences that do not span t=0..1, portability
flags that contradict the texture refs.

On harvested recipes it also raises two **warnings that are a work queue, not
defects**: layers whose emit mode was inferred rather than recorded, and layers
the source pack had parented somewhere they could not render. Both are things
only a human can settle.

```bash
python scripts/verify_vfx.py --lib DIR --quiet     # your harvested library
python scripts/verify_vfx.py work/harvested/SomePack.json   # one file
python scripts/verify_vfx.py --self-test  # prove the checks can fail (10/10, no library needed)
```

---
