## The sim: build and judge effects outside Studio

`sim/` is a browser simulator of Roblox's VFX instances with Roblox's own
property names and value types: ParticleEmitter (every property, flipbooks,
all four orientations, shapes, drag, squash, ZOffset, LightEmission blend),
Beam (Bezier from attachment +X/-X, segments, texture modes, scroll), Trail,
Part/MeshPart (Neon, ForceField, Glass, TextureID), PointLight/SpotLight, Highlight,
ColorCorrectionEffect, BloomEffect, DepthOfFieldEffect, BlurEffect, plus a timeline (emit / set / tween with
Roblox easing / enable / shake). Deterministic: seek(t) replays at 1/60 s, so
frame N always looks the same.

| Path | What |
|---|---|
| `sim/vfxsim.js` | simulation core, no DOM (runs under node), plus `toLuau()` exporter and `fromRecipe()` importer |
| `sim/vfxrender.js` | three.js r128 renderer, bloom + colour-correction post, `metrics()` (luma / sat / >250 fraction) |
| `sim/index.html` | the workbench page (inspector, timeline, JSON, Luau tabs); lists `sim/effects/index.json` |
| `sim/effects/*.json` | effect definitions (recipe codec values, CFrame = [x,y,z,rxDeg,ryDeg,rzDeg]); yours go here too |
| `sim/effects/build_*.py` | parametric builders, one per effect; three worked examples ship |
| `sim/studio_kit.js` | exports an effect as a Studio kit (below) |
| `sim/tex/make_textures.py` | the base textures, generated from maths (white + alpha so Color tints them) |
| `sim/mesh/make_meshes.py` | Blender VFX meshes (U along motion, V across), OBJ shared by sim and Roblox upload |
| `sim/serve.py` | local server; `POST /save?name=x.png` writes a strip to `sim/out/` |
| `sim/tools/headless_strip.py` | the same strip + metrics from headless Chromium (Playwright), with no browser window |

**Cheap check loop:** `python sim/serve.py`, open it in a browser you can drive,
then one JavaScript call: `await app.ready(); const s = await
app.strip([3,4,6,8,12].map(f=>f/60)); await fetch('/save?name=s.png',
{method:'POST', body:s.png})` and read ONE strip image plus `s.metrics`.
Judge timing on numbers first (flash frames, luma peak), the image once.
With no browser to drive: `python sim/tools/headless_strip.py sim/effects/<x>.json --times 0.05,0.1,0.2,0.4,0.8 --out <dir>`.

**Behaviour marked CALIBRATE in the code is inferred, not measured:** Drag
(halvings per second), Squash exponent, Disc ShapePartial meaning, flipbook
frame order, beam texture v side, VelocityPerpendicular in-plane axes, bloom
threshold scale. Calibrate each against Studio once (same JSON through
`toLuau`, phase-frozen capture, compare) before trusting fine detail.

## Router: which file to read for which job

| Job | Read |
|---|---|
| BEFORE building any effect, in any style | REFERENCES FIRST at the top of this file: a real still per move in `work/ref/`, a `refs.json`, the gate `python scripts/ref_board.py refs.json`; the same tool with `--sheet` makes the reference-vs-ours sheet that goes out with the result |
| The construction rules, the pre-recording gate, a target that must react to hits | *Construction rules for every effect* and *A target that reacts like a body* at the top of this file; `sim/effects/fxpolish.py`; `sim/tools/`; `references/HitSystem.luau` |
| Any effect ON a character (fist fire, auras, smears and afterimages, fire from a hit, summoned human-like figures, the caster's rig) | `references/character_effects.md` |
| An original effect (our own move, no single source to copy) | 2-3 real stills for the shape language first (REFERENCES FIRST), the storyboard (STORYBOARD FIRST), then `references/DESIGN.md` (brief -> skeleton -> style family -> beat -> build -> critic loop) |
| Timing/structure for a category (slash, beam, impact, explosion, orb, aura, ultimate, elemental, projectile, dash, pickup) | `references/corpus/CATEGORIES.md` and the measured numbers in `references/corpus/STATS.md` |
| The memorable moment | `references/BEATS.md` |
| Checking a built effect | `python scripts/critic_gate.py sim/effects/<x>.json [--metrics m.json]` + the blind review in DESIGN.md |
| Worked examples of a full build | `sim/effects/build_explosion.py` (a 14.5 s sky-circle detonation), `build_eclipse_rend.py` (a no-reference slash), `build_riptide_lance.py` (a no-reference beam, uses prop meshes) |
| Effects WITH character animation | `sim/effects/fxlib.py` (R6 `POSES`, `key()`, blocks); `"rig"` block in the effect JSON, parts with `"Follow": "RightHand"` ride the body (emitters auto `LockedToPart`), `{"do": "ghost"}` afterimages |
| Magic spells, swords, more fighting moves | `sim/effects/fxmore.py` (spinning layered `circle()`, `glyphs()`, `gather()`, `trail_kids()`, `sword()`, `enemy()` + `knock()`, `ring_burst`, `smoke`, `decal`) and `fxlib.rig_point()` (where a hand WILL be at a pose, for circles that must spin). Before any strip or video, render each effect once at several times and `await app.ready()`: a mesh or texture first seen mid-strip is missing from that frame |
| Picking a texture (any effect) | the generated LIBRARY, 2,000+ originals (built by *First run*): `sim/textures/lib/` = sprites (14 categories: rings, slashes, sigils, elements, impacts, specks, shards, flares, swirls, stars, cracks, smoke, shapes, masks), flipbooks (13: shockwaves, impacts, fire, smoke, lightning, slashes, water, wind, shards, specks 8x8, magic, ink, cracks; 4x4 = 16 frames unless named 8x8) and beams (16 strip families, most tile in U). Every shape comes in up to four looks with the SAME silhouette per index: `cel` (hard edge, 3 grey levels), `soft`, `glow` (core + halo, LightEmission 1 layers), `ink` (ragged brush); fire also `hot` (pre-coloured). Search: `python sim/tex/lib/find_tex.py slash glow` -> `sim:lib/...` ids; browse `textures/lib/_sheets/*.jpg`. Regenerate/extend: add a family to `tex/lib/sprites.py|flips.py|beams.py`, run `build_library.py`, then `check_library.py` (empty, edge-touching, static, never-fading, near-duplicate). Run the builder from a FILE: Windows multiprocessing cannot spawn workers from a stdin script and respawns forever |
| Anything the effect IS an object (weapon, book, creature, chain, rock, ice, flower) | `sim/mesh/make_props.py` (Blender kit: 5 rocks, crater_rim, rock_spire, rock_fist, ice_cluster, ice_block, katana, swords, spear, axe, water_spear, wave_blade, book parts, flower bloom stages + stem, fist_arm, chain_link, chain_spike, phoenix body/wings/tail, portal_ring; writes `meshes/props.json` sizes + centres) and `sim/mesh/make_dragon.py`; skins in `sim/tex/make_prop_tex.py`; place with `sim/effects/fxprops.py` (`prop()` by model origin, `held()` weapons in a hand by the grip, `crater()` and `debris()` = REAL ground destruction, never decals or sprite rocks alone). Solid or crystalline pieces (ice, crystal, gems, shards) read best faceted and irregular (a fat main shard + side shards + broken stubs, flat-shaded), never one smooth spike, and break physically: a crack beat, then chunks thrown with `toss` that lie on the floor and melt (shrink + fade, staggered), never a one-frame vanish |
| Moving objects | sim actions: `path` (Catmull-Rom by arc length; `lag` for serpents and chains, `offset`/`pivot`, `roll`, `spin`), `hinge` (jaws, wings: `axis` X/Y/Z), `toss` (unanchor with Roblox gravity, bounce, settle: debris), `swing` (rotate about a local pivot: book covers, pages, doors). All export to Luau. Hidden-tab renders: wait with a MessageChannel loop, not setTimeout (Chrome throttles timers in a hidden tab to a crawl) |
| Distortion, refraction, heat haze, screen passes | Roblox has no custom shaders. Glass refracts only on PC/console at good graphics, and particles behind glass VANISH; always give a hidden lens a non-glass fallback. The sim renders Glass and BlurEffect; `"stage": {"device": "mobile"}` previews without refraction |
| A downloaded `.rbxl` / `.rbxm` pack (harvest it, study it, replay one of its effects) | *Measured on 22 open-source pro packs* above; `scripts/offline/harvest_files.py`, `os_to_sim.py`; numbers in `references/os_pack_study.md` |
| How pros layer a hit, a slash, a mesh shockwave (settings to start from) | `references/os_pack_study.md` sections 1-6 |
