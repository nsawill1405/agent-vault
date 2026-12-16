## Measured on 22 open-source pro packs (2026-11-28): the offline harvest, and how pros set an effect up

22 open-source `.rbxl` / `.rbxm` packs were read OFFLINE: 2,955 emitters, 182 beams, 330 VFX meshes, 16 animations.
Full numbers and the layer vocabulary: `references/os_pack_study.md`. These are facts about other artists' files: a
reference set, never shipped or sampled (the authoring route makes every asset yours).

**Harvest files with no Studio.** A downloaded `.rbxl` / `.rbxm` needs no insert, no ownership and no MCP:

```bash
python -P scripts/offline/harvest_files.py --work <empty dir> <file.rbxl> <file.rbxm> ...
python -P scripts/offline/os_to_sim.py <work>/.../effects/<pack>/<effect>.json   # replay it in the sim
```

It writes full effect trees with timelines, library recipes whose emit counts are RECORDED (the packs carry
`EmitCount` / `EmitDelay` / `EmitDuration` attributes, so nothing is `emit-inferred`), an asset catalogue, preview
sheets and statistics. Three things made 17 of 22 files fail until fixed, all handled by the tool: zstd-compressed
chunks and the `Tags` property (the pinned Lune 0.8.9 reads neither), and `FlipbookLayout = Custom` with
`FlipbookSizeX/Y` (Lune drops the layout: 678 emitters had none). `codec.lua` carries the three flipbook
properties and `ShapePartial` too. Downloaded files are untrusted data: the tool runs nothing from them.

**What the pros do (each measured; apply to every effect in every style):**
- **Colour comes from `Brightness`, not from additive stacking.** Brightness median 10, p90 40; above 1 on 74%.
  `LightEmission` is 0 on half of all layers. Body layers: LightEmission 0, LightInfluence 0 (94%), Brightness 8-25.
  Additive accents get less: LightEmission 1 with Brightness 3-8.
- **Negative `LightEmission`** (-1 mostly, down to -10) on 10% of layers: flame edges, ground burn, halftone shade.
- **A black backing under bright strokes:** the same texture, dark, LightEmission 0, same size up to 1.25x (53 pairs).
- **Few particles, many layers.** `EmitCount` is 1 on 57% of layers and 3 or fewer on 82%. A big hit is 25-30
  layers, about 230 particles, 2 s. Each layer has its own delay (30% non-zero; p50 0.4 s).
- **Half the sprites are flipbooks** (4x4 mostly, also 4x2, 3x4, 8x8), played once over the particle's life, drawn
  hard-edged. Lifetime median 0.4 s.
- **Over half the sprites are not billboards:** VelocityParallel 31%, VelocityPerpendicular 26%; Squash animated on 34%.
- **`ZOffset` is set on 63%** of layers (range -5 to 40). Drag on 38% (median 5).
- **Meshes are Start -> End tweens** (202 pairs): a hidden `Start` part and an `End` part; one mesh goes from one to
  the other in 0.45-0.7 s (size x1.9 median, 90 degree turn median, random start rotation). Neon 68%. The shapes:
  hemisphere dome (the most used), bowl, flat annulus, cone frustum, cylinder shell, broken shard ring, spike crown.
  The timing (born small, 0.45-0.7 s growth, a turn) carries over to drawn flipbooks and tapered beams too.
- **A slash is 2-5 curved beams stacked on the same two attachments** (width 8 studs median, 20 segments, flat not
  camera-facing on 60%), with DRAWN ribbon textures, faded by scaling the transparency curve 1 -> 2.
- **Off-centre specs:** a dot drawn away from the centre of its texture + RotSpeed 250 = embers that curl.

**Licences in those files:** some are CC BY-NC (study only, nothing from them in a monetised game); one common
runtime's code may only run inside an experience (never copy it into tools or kits); most other packs carry no
licence text. Table: `references/os_pack_study.md` section 10. Read the licence of every file you harvest.

**Brightness is CALIBRATED against Studio (2026-11-28, blank Baseplate, 96-cell Brightness x LightEmission grid):**
- The engine blends particles in HDR and tone-maps the result. **Brightness 1 is DIM** (purple 0.66, 0.37, 1 displays
  about (34, 27, 80) on a dark backdrop), 5 is mid, **10 is the full saturated colour**, 25-40 is pastel-bright. It
  never clips to a flat white the way the old sim did. That is why packs sit at 10-40.
- **Negative LightEmission is real**: it removes more of what is behind the particle (on a pale backdrop a -1 layer is
  darker than the backdrop itself). LightEmission 0 / 0.5 / 1 look almost the same on a dark backdrop.
- Fit (rms 15.5 of 255 over all 96 cells): `display = T(alpha * colourLinear * Brightness * 0.637 + ...)`,
  `T(x) = 1 - exp(-x^1.314)`.
- **Use it:** put `"brightness": "studio"` in an effect's `stage`. Sprites, beams and trails then use the measured
  response and accept negative LightEmission; effects without the option render exactly as before. Author with REAL
  Studio values under it: body layers LightEmission 0 at Brightness 8-16, additive lines 4-6, soft glows 2.5, dark
  twins about 3.5 (at 1 a violet twin goes black).
- **Proven on a whole effect:** a slash authored this way played in Studio with timing equal to the sim to the frame
  and matching colour. Remaining gap: the sim still adds layers in display space, so a stack of bright layers shows
  a bigger white core than Studio does. Neon meshes are not covered by the option.
- Re-run the calibration with `scripts/offline/calib_brightness.luau` (Studio side, blank place only),
  `sim/effects/calib_brightness_studio.json` (sim side), `calib_measure.py` and `calib_fit3.py`.

**Studio test of a kit, start to finish:** `node sim/studio_kit.js` -> `python sim/tools/seq_check.py <effect.json>`
(a NumberSequence that does not end at time 1 makes Roblox throw and the whole template build fail; the sim and the
Lune checks accept it) -> `scripts/offline/obj2fbx.py`, then upload textures as Image and meshes as Model with your
own Open Cloud route (the key is read from the environment variable you name for it; record the name in `LOCAL.md` if you keep one) -> resolve each mesh MODEL
id to its MeshId with `InsertService:LoadAsset` in the place -> a kit too big to assign as `Source` by script goes in
as ModuleScripts inside one private Model (kit + ids), loaded with `LoadAsset` -> `require`, `buildTemplate` in edit
mode -> a runner LocalScript that shows a black card, then a white square in the top-left corner for 0.07 s at t = 0
-> `video_capture` in Play -> `scripts/offline/take_frames.py` (finds each take by the white square; reads frames in
order: seeking by frame index in the MP4 lands up to 0.15 s off). Fresh uploads said "Asset content representation
is being generated" on the first Play and were fine on the second, a few minutes later, with no Studio restart.

## RULE ZERO: no shortcuts, ever

**Every effect is built to the best result possible. If an effect needs a
thing, make the thing.** A spell that is a creature gets a real creature mesh;
a weapon gets a real weapon; a book gets a real book; a new look gets its own
texture. Never substitute an existing generic piece (a beam, a blob, a box, a
reused texture) because it is quicker. Shortcuts are exactly what make effects
boring. This overrides time and token budget.

The failure that set this rule: a water-dragon spell shipped as a layered water
beam with a lumpy sphere for a head, when the spell is an eastern water dragon.
It needed a Blender dragon head, a serpentine segmented body that follows the
head's path, water textures for both, and was rebuilt that way (`sim/mesh/make_dragon.py`).

The audit that followed found the same stand-in in 29 effects, so check these first: craters painted as decals and rocks as flat sprites (use `crater()` + `debris()`), props as boxes (books, swords), a named weapon style with no weapons (a three-sword style needs three swords), a lance that is only a beam, a flower spell with petals but no flowers, a punch barrage whose fists are glow sprites. Sprites are fine as a LAYER (gravel, dust, sparks) on top of the real object, never instead of it.

Every move gets its own effect that shows its idea: a leaf attack is leaves hitting the foe, a vine attack shows
vines, never a generic burst. It travels and visibly connects (not just the character moving forwards): impact on
the target's surface, a hit-stop of about 0.08 s, a flash, knockback, debris spraying away from the attacker, and
the sound, number and HP drain at the impact.

Before calling any effect done, ask of every visible element: **"is this what
the effect actually IS, or a stand-in for it?"** List each stand-in and replace
it (Blender mesh, programmatic texture, new helper, new sim feature) before
rendering. If the sim cannot show what the effect needs, extend the sim.

A VFX effect is not an asset. It is about thirty numbers per layer plus a texture
reference. That single fact decides this skill's whole architecture: effects are
**definitions you own**, and with the generated textures and meshes, so is everything they draw.

---
