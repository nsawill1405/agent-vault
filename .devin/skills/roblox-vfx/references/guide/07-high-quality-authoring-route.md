## HIGH-QUALITY VFX, every time (the authoring route)

The bar: an effect at the level of a pro showcase or an anime set-piece,
built ENTIRELY from your own assets. Harvested packs are a REFERENCE set to
learn from, never shipped or sampled. Blender meshes and maths-made textures
fill every role. Follow these steps in order; skipping one is how the first
attempts came out "not amazing".

1. **References, then a phase timeline.** Gather the stills (REFERENCES FIRST)
   and, for an original effect, the storyboard (STORYBOARD FIRST). Then write a
   phase timeline with numbers (durations, growth curve, colour hexes per phase,
   layer list with the Roblox technique for each), taking the durations and
   ratios from the category skeleton in `references/corpus/CATEGORIES.md`. Keep
   heavy work files in your research folder (`LOCAL.md` if you keep one; otherwise any folder outside the skill), never in the skill.
   Never author a big effect from imagination.
2. **Textures from the measured recipes.** `sim/tex/make_textures.py` (on the
   toolkit `sim/tex/vfxtex.py`) implements the texture rules: hard ~1 px edges
   + separate halo, 2-3 cel grey levels with a darker rim, asymmetric shapes,
   4-11 % padding, flipbooks whose COVERAGE IS SOLVED to the measured template
   (frame 0 small, peak t 0.13-0.33, erode from ~0.4, gone by ~0.85). New
   category = new function there. Magic circles: `sim/tex/magic_circles.py`
   (own rune alphabet, 4 separable layers, baked bloom).
   Never draw 4 (or 3) curled or hooked arms round a centre (a pinwheel swirl, a
   triskelion) in any texture, sigil, rune or swirl: it reads as a swastika and is a
   moderation risk. Use one spiral, concentric rings or straight wedges.
   Cel fire volumes: `sim/blender/volume_flipbook.py` (Blender, procedural).
3. **Meshes in Blender** (`sim/mesh/make_meshes.py`): U along the motion and
   tiling, V across, full 0..1 UV. Mesh textures (`mesh_*`) are laid out in
   UV space, not as radial sprites. Roblox has NO mesh UV scroll: meshes move
   by Size / CFrame / Transparency / SurfaceAppearance.Color tweens.
4. **Build the effect as a parametric builder** (`sim/effects/build_*.py`),
   every number from step 1, scaled from one size parameter (R). Layer roles:
   flash, core, body, secondary strokes, ground, residue, screen grade. Big
   moves get the camera, a 1-frame flash, a held whiteout and a cooling
   ColorCorrection; ordinary moves do not (measured: 4/4 ultimates, 0/9 moves).
   Add the effect to `sim/effects/index.json` so the workbench lists it.
5. **Judge in the sim** with ONE numbered strip at the phase times plus
   `metrics()` (flash frames by luma, peak timing). Fix, re-strip. Only then:
6. **Studio:** `node sim/studio_kit.js effects/<e>.json <out>` writes a Studio
   KIT (`<e>.luau` + `<e>.assets.json`), not the plain `toLuau()` module: a game
   script may not write MeshPart.MeshId or SurfaceAppearance.ColorMap, so the kit
   is `buildTemplate(assets, parent)` (EDIT mode, plugin/command bar: meshes via
   CreateMeshPartAsync, textures set, every property write pcall'd and reported in
   `M.PROP_FAILS`) + `spawn(origin, template)` / `play(h)` (RUNTIME LocalScript:
   clones, applies the origin to every part CFrame, moves grades into Lighting and
   removes them after). Upload textures as Image and meshes as Model (FBX from
   `sim/mesh/obj_to_fbx.py`, never the raw .obj; the Open Cloud key is read from
   the environment variable you name for it, recorded in `LOCAL.md` if you keep one), then insert each model once to
   read its inner MeshId (the kit needs the MESH id).
   Before Studio, run the gate (*Construction rules*): `seq_check.py`, then Lune
   `compile_check.luau` + `build_check.luau` against Roblox reflection.

Self-review before showing anything: every layer born from a point and tapered;
peak in the first ~25 % of life; layers die at different times; flash 1-4 frames, hard
off; dark copy under every bright stroke; white at the peak, colour at the
rims; one dominant hue + a desaturated accent; residue outlives the event;
greyscale check still reads; nothing symmetric; no linear fades.

First full proof: `effects/explosion_crimson.json` (builder
`build_explosion.py`), a 14.5 s sky-circle detonation on the measured
anime-explosion skeleton, all own assets.

---
