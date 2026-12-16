## Measured in Roblox Studio (2026-10-27): the sim is calibrated to these

The sim was compared against real Studio frames for three hard effects (a water-dragon spell, a
phoenix dive, Crimson Detonation) and fixed until it predicted Studio. Trust these over any earlier note:

- **ParticleEmitter Size = HALF the drawn width** (Size 4 draws 8 studs). The sim
  draws 2 x Size; builders author the width they want to SEE and
  `effects/roblox_units.py` halves Size on write (`sizeConvention: "roblox"`). A
  builder that writes JSON itself must call `to_roblox_units()`.
- **SurfaceAppearance emissive saturates and never blooms**: white-hot comes from
  Neon or LightEmission particles, never from mesh emissive. Emission colour is
  surface colour x EmissiveTint. Unlit surfaces go much darker at night, so give
  night smoke more emissive.
- **PointLights light surfaces in Roblox, not in the sim** (unless the stage uses
  `"lighting": "future"`, below): fade them out, or they paint bands on nearby meshes.
- **No solid-core texture on a huge plane** (it becomes a solid disc): `glow_falloff`.
- **Preload every template at join**, not right before play.
- **Mesh upload route: OBJ -> FBX turns meshes 180 deg about Y.** Open Cloud rejects
  .obj, and the obvious Blender conversion (import -Z forward / Y up, export -Z / Y)
  lands OBJ -Z on Roblox +Z, so every mesh came in backwards (the phoenix flew
  tail-first; the dragon led horns-first). Use `sim/mesh/obj_to_fbx.py` (or
  `scripts/offline/obj2fbx.py` for a batch), which adds a half turn before export.
  Symmetric meshes hide this, so check orientation with an asymmetric one (red block
  at -Z, blue at +Z).
- **To verify a change in Studio**, export the same JSON as a kit (`sim/studio_kit.js`), capture Studio
  at the same times, and lay the frames side by side: old sim | sim | Studio.

## Studio and sim traps learned building effects

Silent failures: each looked fine in one place and broke in another.

**Building a large set of anime-style moves:**
- **A CFrame tween turns the SHORT way round** (sim slerp = TweenService), so a
  260 deg spin turns -100 deg and a 720 deg spin does not turn at all. Spin with
  `{"do":"spin", target, axis:"X|Y|Z", rate:deg/s, time}`; it layers over a tween
  or path on the same part. `fxmore.circle()` uses it.
- **Preload SurfaceAppearance maps BY ID.** `PreloadAsync` on the instance did not
  fetch the ColorMap: a crater plane drew as a solid tinted square until the map
  streamed in. The kit's `M.preload` asks for every map by id. Never preload a
  MeshId as a STRING: PreloadAsync fetches a bare id string as an image and logs
  "Asset type does not match"; the MeshPart in the list loads its own mesh.
- **A fresh upload can say "Asset content representation is being generated" for
  30+ min, and Studio keeps that failure for the session.** Generation seems to
  start on the first request. Often a second Play a few minutes later is fine; if
  not, save, restart the window, run again.
- **Additive white stacks to a blown-out disc on a BIG orb** (a 5-stud spinning orb, a
  16-stud spirit orb). Size the core glow down, colour the swirls (no white start),
  and use a non-Neon body under a spinning textured shell.
- **A thin textured crescent band vanishes;** a wave wants a real crescent mesh
  (`crescent_wall` in `sim/mesh/make_meshes.py`, `wave_blade` in `make_props.py`).
- **Frame strips must preload meshes**: a mesh was fetched only when its part first
  showed, asynchronously, so a synchronous strip never drew a NEW mesh. `index.html`
  fetches every MeshId on load. `app.ready()` returns a Promise: await it.
- **Fit the camera to the WHOLE action**: half the sim fixes were framing (caster
  cropped at the edge, a blade poking into the lens, a camera inside a domain
  sphere). Check the first and last frame of every camera cut.
- **Luau allows 200 locals per function**: a kit with ~200 instances (a part-built shrine, a giant
  spirit armour) failed to compile. `studio_kit.js` keeps template instances in a table (`I[n]`).
- **An emitter under an Attachment ignores its Shape**: a Box aura or an Inward sphere of motes all
  spawn at ONE point (an aura's flames were born inside the caster's torso; a "storm" of cut sprites
  became starbursts). Shaped emitters go straight under the Part.
- **Impact frames** (anime white/black flash with silhouettes): screen overlays plus Highlights on caster and
  target. A Highlight on a mesh does NOT fill seen from inside it, and Highlights switch a frame before a
  part shows. A two-tone silhouette impact frame on an extreme close-up draws one giant blob: on a
  close-up use solid colour frames. Measured: impact frames in 4 of 4 ultimates and 0 of 9 ordinary moves.
- Sim/kit actions for the set-piece layer: `{"do":"fov", by, i, o}` (FOV punch), `{"do":"overlay", kind:"lines"|"bars"}`
  (ScreenGui focus lines / letterbox), `{"do":"bloom"}`; Highlight Adornee "Foe" = the target (h.target);
  shake + FOV go through one camera driver that removes last frame's offset (an earlier shake drifted).
- Anchored ropes (tendrils, whips) are NOT path+lag (that slides like a serpent): pin the root and
  animate the rope's points as their own paths.
- Two stacked greyscale CCs inverted chroma in the sim (saturation summed past -1); clamped now.
- **A camera CUT during a running camera tween is lost in Roblox** (the tween keeps writing CFrame until it
  ends; the sim cancelled it): kits cancel the running camera tween on every camera event.
- Frame review: `sim/snap.js` (`eval(await (await fetch('snap.js')).text()); await snap(file, name, times)`).
- `{"do":"timescale"}` sets every emitter's TimeScale; 0 = time stop, live particles hang, and particles
  Emit()ted while frozen are born frozen, so a frozen FLARE hangs as a white blob: emit only sparks/bursts
  in stopped time, or `clear` the flare. Also `{"do":"target","hide"}`; actor `model` = another rig or
  `"@target"` (a copy of the real target, joints driven, real clothes); key `move` (Motor6D.Transform with
  a translation: limbs float off their joints), `scale` (Model:ScaleTo per frame, re-read C0/C1/Size
  after), `fade` (LocalTransparencyModifier).
- `Enum.EasingStyle["Constant"]` errors in Roblox: the kit's easeV treats Constant as a step key and falls
  back on unknown styles.
- Close-ups must allow for the rig's props: a hat or a 6.8-stud cloak fills a 3-stud close-up; keep end
  shots at 4-5 studs and look away from the sun. Sim-snap every opener: a 2-3 stud close-up at
  FORM/CHANT/POINT puts the lens inside the caster.
- Linger smoke from a slam at the target drifts over end close-ups: cut `linger` on non-ultimates.
- A DARK aura must not glow: an additive glow layer over black flames reads as red candy floss. Give a dark
  aura LightEmission 0, so the envelope is a non-additive black haze.
- A Neon core inside an energy dome must take the dome's most SATURATED colour. A pale mix blooms to white
  on every dome; `"noCore": True` drops it for a black dome or a self-lit body.
- The sim renders untextured ForceField material as additive white glare whatever its colour. Judge
  ForceField domes in Studio only. In Studio a ForceField dome shows its colour only when the colour is
  SATURATED: a pale tint draws as clear glass with a white rim, dark crimson reads as a real shell.
- A Ball part's inside is culled. For a sky you stand inside, use a mesh sphere in Neon: self-lit, so the
  inside faces read even though their normals point away.
- A world gone dark makes a darkness move unreadable. Make the WORLD pale and colourless and let the
  darkness be the black.
- A split-the-sky shot needs a DENSE cloud deck (~100 puffs, 9-15 studs). Thirty scattered puffs read as
  nothing torn.
- A Neon mesh carrying a soft-glow SurfaceAppearance reads as a blob. A plain Neon mesh shows its silhouette.
- A `path` step rebuilds the part's rotation from its travel direction every frame and keeps only its
  `offset`: a tilt set on the starting CFrame is thrown away. Put the tilt in `offset` (a shuriken volley
  flew edge-on, a dark sliver, until it was).
- Streak particles on a SPINNING part come out as vertical "rain" sticks in Studio. Put the streak on a
  Trail on a separate carrier part that rides the same path without spinning.
- A creature summon in Neon with a big flame emitter on it reads as a yellow cloud. Plain Neon, a small
  emitter, and a REAL mesh of that creature (a dog mesh standing in for a fox read as a blob; a modelled
  fox with tall ears read at once).
- A SurfaceAppearance can only be parented to a MeshPart: on a plain Part Studio refuses the whole kit.
  Use a MeshPart (a cube mesh) for a textured slab. The Lune build_check catches it (it stubs
  CreateMeshPartAsync), and so does `sim/tools/sa_parent_check.py`.
- A SurfaceAppearance texture can draw untextured (pale) for ~1 s the first time its part shows, even after
  a warm play. Draw the part from t=0 somewhere hidden (under the floor) so the texture is in before its beat.

Character moves (caster animation) in the sim and `studio_kit.js`: `def.rig` keys
drive the real caster's Motor6Ds; `def.actors` = runtime clones of the caster (shadow
clones); key `stretch: {RightArm: k | [k, width]}` lengthens/thickens a limb with
the joint end held (exact in Lune); `{"do":"ghost", parts, keep}` = afterimages of
chosen parts; a Highlight with Adornee "Dummy" wraps the caster; `{"do":"face"}`
calls `h.setFace`; `{"do":"hit", damage, knock, reaction, stun, time, ultimate}` goes
to the game's hit system (knock = a deterministic displacement, so effects can be
placed where the target WILL be). Kit opts for a real game: `{game = true}` keeps the
caster's root under the game's physics and drives joints on Stepped (on a live character the
Animator rewrites Motor6D.Transform after RenderStepped, so poses written there never showed);
`{screen = false}` drops the screen-space pieces so a move someone else throws never grades or
blanks this player's screen.

**Showing effects without Studio (an MP4 rendered from the sim):**
- **`TL.flash()` writes Brightness back to 0** on the grade it flashes. If the scene darkens with a grade tween
  (a storm), every flash undoes the darkness: give flashes their own `grade() | {"name": "Flash"}`.
- **A mesh's Size scales its bounding box**, so parts modelled in one shared space (a body, its jaw, its leg)
  stay aligned only if each is placed with `place(origin, centre * K)` and sized `box_of(mesh, K)`.
- **Ragdoll bodies in the sim:** three meshes per body (stand, panic, flail), swapped by Transparency. Fly the
  flail along a `path` with `spin` (deterministic, so the landing spot is known). On landing, lay it flat, emit
  dizzy stars, then swap back to the stand mesh at the landing point (a get-up).
- **Check every camera position against the scene's buildings** before stripping. Four of six first cuts had
  the lens inside a house or a roof filling the frame. A wide set (a 232-stud wave) needs the side camera
  outside its width.
- **A ground plane at y=0.03 z-fights the sim's own floor** at distance (the grass blinked in chunks). Put it at
  y=0.2 and decals at 0.3+.
- **Video:** `app.captureFrame(t, 1920, 1080, q)` POSTed to `/save` runs about 3-4 frames/s with the tab fronted,
  much slower in a background tab. A `javascript_tool` call that awaits longer than about 45 s times out while the
  script runs on: start the loop un-awaited in the page (progress in a window variable), wait on the frame count
  from a background shell loop, then `ffmpeg -framerate 60 -i <name>_%05d.jpg` per effect plus title cards,
  concatenated with `-c copy`. A long render can crash the tab (it did at frame 5,343 of 5,808), so wait on a loop
  that flags a stall, and resume from the last frame. Retry each frame's POST: a single failed fetch killed the
  first render. `/save` takes a data URL string (a raw PNG body crashed the handler). A job started right after
  `location.reload()` runs before `app` exists: reload, then start the job in a separate call.
- **Run ffmpeg from Python with `-nostdin`, `stdin=DEVNULL` and `capture_output=True`**: with inherited handles in
  a background shell it crashed. On Windows also pass `creationflags=0x08000000` (CREATE_NO_WINDOW) to every
  console program a script starts (ffmpeg, ffprobe, powershell), or each one pops a console window on the desktop.
  Tell subagents this in their brief.
- **A small creature mesh does not scale to a giant boss.** Its 1024 texture bake went scabby and blurry at 30x.
  Build a jointed block version of the design instead, posed by forward kinematics with CFrame tweens, so
  joints can't fight a `swing`.

**Putting effects in a real game:**
- **Build for the camera the game really starts on.** Effects judged at zoom 165 in a game that opens at 90 put a
  58-stud dragon above the frame. Either keep tall things inside the frustum or ease the camera out for the effect,
  then give the view back.
- **A kit source past 200,000 characters will not install BY SCRIPT** (an `execute_luau` / install script assigning
  `.Source`). Rojo sync has no such cap: a 686k kit synced, required, built its template and played. The real budget
  is cast cost, ~10 ms per 1,000 timeline events, and the one-off module load. Stepped keyframes and many one-use
  carriers still add up: reuse one carrier for every same-look part.
- **Cel smoke at the sim's default colour reads as black blobs from above.** Keep it above about 0.45 grey, at 0.3
  transparency, with low LightInfluence, and cut rates hard. Smoke over a pit or a beam hides the effect.
- **Emissive on a textured sheet blows out to a pale wash.** A lava sheet wants 0.5-0.8, with thin cracks: a noise
  band picks far more of the map than it looks like it should.
- **Judge the real game with Studio focused and not minimised.** Unfocused it drops to a crawl and stills repeat;
  minimised, desktop screen capture fails. Hide tutorial cards during a capture, and aim drops at the middle of town,
  not at the crowd. If you must not bring Studio to the front, verify with in-Play `screen_capture` and data, and say
  so when a capture is blank.
- **Porting a kit move into a real place** (unique SimPath names, the tween/set race, R15 to R6 caster rebuild,
  fitting body sprites to the real caster, joining the place's own cutscene system): roblox-cutscene
  `references/traps.md`, "Porting a kit move into a real place", if you have that skill.

**One move studied closely, sim then Studio:**
- **Never hand over something you are still qualifying.** If your own report says "not there yet", it isn't ready
  to show. Set measurable targets first and say which ones pass.
- **Sim before Studio, gated.** Touch Studio only once the sim passes; once the sim is approved, port it straight
  in. Don't half-port while the sim is still moving.
- **Stacked additive glow washes cel colour to white.** Keep the body flat cel colour (unlit, LightEmission 0) and
  put the glow on its OWN soft additive layer behind it, sized to the effect. Glow must be planned, not stripped
  and forgotten: without it the move "looks like good 2D animation", not 3D.
- **Darken a night shot with lighting, not a colour grade.** A grade tints every effect too; a warm close-up
  grade that kept running into the wide shot was most of one effect's colour error.
- **Light the world from the effect.** A PointLight on the caster during a release, its strength keyed per frame,
  is what makes a 2D-looking effect sit in 3D.
- **Sprites: one texture per frame, sized to the screen.** 2x2 sheets of 512 px cells stretched up read as
  "blurry". Each drawn frame gets its own texture, 256-1024 px by its on-screen size at 1080p. Draw at 2x and
  downsample. Flipbook frames SNAP in anime (no cross-fade).
- **Effects ride what moves.** Each sprite emitter sits on the part it belongs to (hands, a flying orb part, the
  impact point, the torso), drawn in front/behind with ZOffset. Turning 2D shapes into 3D meshes laid out from one
  camera looked like a flat arrangement from any other angle and lost the drawn look; rejected.
- **An explosion needs a 3D body under the drawn accents:** 3-tone fireball lobes (pale crown, orange body,
  red-brown underside) that billow and dim, flame tongues, dark smoke puffs behind, debris with fire trails, a
  ground shock ring, a crater rim. A lobe mesh is a carrier: flame flipbooks, tongues and particles ride on it and
  its surface moves, or it reads as "a regular mesh". Realism on top when asked: rising soft smoke lit by the
  blast, embers with gravity, a decaying PointLight flash, a dust ring.
- **Inner "energy line" detail inside a flame looked like a stick skeleton.** Sharp flame tips and a hot core
  read as crisp; interior lines don't.
- **Solve the camera, don't place it** (cinematic shots). Measure 2+ points per shot on the reference still (head,
  feet, horizon, a landmark), solve position, aim and FOV (a grid search, then refine). Keep a floor on camera
  height so a solved key never ends inside the caster. Memoise the solver so effect-only rebuilds take seconds. A
  floor grid in the still solves it directly: grid lines cross each image row at a steady spacing, and spacing x
  depth is constant, so a few rows give tile size, camera height and pitch. For a GAMEPLAY move, do not solve
  cameras to anime shots: frame the cuts on the real avatar so every beat is clearly visible, and show the result
  as an in-game MP4, not sheets.
- **Sim gotchas (fixed in the sim):** `captureFrame` stretched frames to the pane's portrait aspect; glow drew over
  solid meshes (Roblox doesn't); loading checks stalled with the pane hidden; flipbooks cross-faded; an instant
  position `set` didn't move a part (use per-frame tweens). Still true: after a navigation the page reloads its
  DEFAULT effect over yours (re-load and check the name); texture edits need a page reload (cache); warm textures
  before a render; retry each `/save` POST; a ground plane can swallow a ground-level sprite; backup files matching
  a glob (`*.bak.json`) get picked up by builders.

**Scenes with two fighters:**
- **Two fighters = the caster rig plus one actor, both placed in WORLD space.** Rig and actor sit at `[0,0,0]` and
  every key's root is `[x, y, z, yawDeg, pitchDeg]`. The dummy faces -Z at yaw 0. A camera at +X looking -X puts the
  +Z fighter on the left of the frame. Keep a small track per fighter that answers "where is this fighter at time
  t", and place effects from the track, never by hand.
- **Vanish and appear:** fade keys need `snap: 0`, or the frames in the middle of the fade render black. Hair and
  ink outlines are separate parts: switch them with the body.
- **Painted impact frames** (full-screen drawings for 2-3 frames) are drawn for ONE exact camera and pose. Change
  that camera and the frame must be drawn again. Overlay textures load asynchronously: capture every overlay time
  once at low resolution, wait, load the effect again, then render.
- **Cameras:** wide side shots at 22-30 studs (further and the fighters are specks); a close-up on a fighter with an
  aura and big hair at 8-12 studs (closer and hair and aura fill the frame).
- A Highlight on an actor draws in the sim.

**Sim features for cinematic layers (all opt-in; older effects render as before):**
- `DepthOfFieldEffect` (Lighting; Luau export parents it to Lighting) and `BlurEffect`; stage `"lighting": "future"`
  = per-pixel diffuse on dummy/ground/plain parts, quadratic light falloff, soft SpotLight cone edge, and
  Point/SpotLights lighting SurfaceAppearance meshes (8 brightest). CALIBRATE before trusting: DOF treats particles,
  beams and see-through meshes as writing NO depth (they take the blur of what is behind them), so near bokeh is a
  PRE-BLURRED texture, never DOF on a particle. Bokeh, lens streak, DOF and world dims are cutscene-only layers; a
  free gameplay camera keeps the ribbon, lights, droplets, foam and mist.
- Stage options: `"grid": {tile, base, line, width}` (Roblox-style baseplate), `"sky": "overcast"`, `"skyTop"` /
  `"skyBottom"`, `"dummyColor": "#hex" | {Head, Torso, ...}`, `"device": "mobile"` (previews with no Glass
  refraction). The sim renders Glass refraction and BlurEffect.
- A ForceField MeshPart WITH a TextureID draws additive texture x Color with a fresnel rim (`FF_FRAG`, CALIBRATE
  vs Studio); `"FFRim"` tunes the rim. A ring mesh's UV must run U along the ring; a tween still running past a
  later `set` overrides it; stacked glow sprites over such meshes wash them back to white.
- **A sim Highlight draws only with an Adornee** (`{"Ref": "<part name prefix>"}`). Its outline is a 1.06x
  back-face copy, so on a TRANSLUCENT part the whole part goes white. Make the part opaque and only the rim shows.
- **A sprite centred on the floor loses its bottom half to it.** Domes, crackle and spikes at an impact need a
  raised carrier. Additive white on a pale overcast stage saturates fast: plumes need Brightness ~0.4-0.6 and
  Transparency 0.4+ to keep lobes.
- **A swept ribbon = one OBJ per drawn frame** built along the real blade path, U along the sweep, V across, a curl
  at the outer edge. It reads from any camera, unlike drawings laid out from one camera. The stock poses move a
  blade tip only ~2 studs: a real sweep needs root yaw + torso yaw (225 degrees). Foam belongs at a water lip only;
  drawn over the whole curl the ribbon read white, not water.
- **Atmosphere sells a big elemental move:** a broad flat floor glow in the element's colour, dark ground mist
  rolling out and hanging at the bases (keep it dark and wide, or it piles into a white blob at the centre), a
  swirling aura round the caster, and the PointLight pooling colour through the hold. All of it must be gone
  before the next move.
