### 4. Effects, sound, overlays

- **Signature moves = roblox-vfx Studio KITS you build.** Every move that matters (a beam, an
  energy orb, a slam, a summon, a domain) can be a whole kit built with the roblox-vfx skill in
  this pack: own Blender meshes and maths-made textures, its polish pass, RULE ZERO (no stand-ins),
  and its gates passed. A NEW original move goes through roblox-vfx REFERENCES FIRST (a real still
  per move, `ref_board.py`) and STORYBOARD FIRST (approved before any builder runs), and the
  caster's own move animation is part of the move. Export it with
  `node <roblox-vfx>/sim/studio_kit.js sim/effects/<e>.json <project>/kits`. A kit you already
  built for another project is reused rather than rebuilt:
  ```bash
  python <roblox-cutscene>/scripts/kits.py list --from <src>          # duration, hit times, caster anim
  python <roblox-cutscene>/scripts/kits.py add --from <src> --to <project> my_beam my_ground_slam
  python <roblox-cutscene>/scripts/kits.py check --to <project>       # every id present?
  ```
  `add` copies the kits into `<project>/kits/` and merges their uploaded asset ids; anything it
  reports MISSING is uploaded the roblox-vfx way (never invented). In the timeline:
  `sc.load_kits(kits_dir)`, then `k = sc.fxkit(t, kit, caster=H, target=R)`; `k["hits"]` are the
  kit's hits in cutscene time: put the target's `ragdoll`, the `impact` flips, `shake` and the
  signature sound there. The cutscene keeps the camera (kits spawn with `screen=false`), so frame
  the move and author its impact frames yourself. A kit with a caster plays the move's OWN body
  animation for DURATION + 0.7 s; hand the body back on a cut. Traps: `references/traps.md`,
  "roblox-vfx kits in a cutscene" and "Porting a kit move into a real place".
  - **Kits of unlit drawn frames (flipbooks):** pass `neutral_grade=True` (their colours are chosen
    exactly; the cutscene grade would shift them; fxkit warns on any kit with 100+ textures). Sprites
    that ride the body are fitted to ONE caster, so the actor must be that rig. Hundreds of frame
    textures make the engine's preload (up to 20 s with kits) and warm pass matter, and every frame
    must be uploaded as an image (`kits.py add` lists what is missing; uploading needs the user's
    go-ahead). A kit authored with its caster facing sideways fires along X: `turn=` lines it up.
  - **Dim the world, not the effect.** A kit may dim Lighting.ExposureCompensation itself (its
    `world` keys). Current roblox-vfx exports do this relative to the scene's exposure; older ones
    are made relative when you bring them in with `kits.py add`. The engine eases exposure back
    when the kit ends and puts back the place's value at cleanup. `fxkit(dim=False)` skips them for
    a scene already dark. `k["dims"]` gives their times; a kit with NO hit events has its climax at
    the darkest dim: time the target's reaction to it.
  - **A kit's own bloom plays** in place of the place's blooms for the move (`bloom=False` keeps the
    place's). White bodies plus glow under a low-threshold bloom go to mush.
  - **Stage a fight here, not in the kit.** A kit is one move. Export each move's own definition
    and stage the exchange in the timeline: wide side shots at 22-30 studs, close-ups on a fighter
    with aura and big hair at 8-12.
- **Small recipe bursts (VFXKit)**, for dust, poofs and sparks that are a layer, never the move
  itself: with roblox-vfx, `find_vfx.py` candidates per role, `audition.py` them side by side in
  the place, `curate.py` the winners with `@loop`/`@burst`, then
  `emit_luau.py --lib vfx/recipes --nocheck runtime/VFXKit.lua`. Carry the audition's printed
  scale into `sc.vfx(scale=)` (audition normalises to 7 studs: scale = target/7 * printed).
  Harvested pack recipes are a reference set (roblox-vfx RULE ZERO): fine in a private study,
  replace them with own-made effects in anything published.
- **SFX (roblox-sfx)**: spec of roles -> find -> probe -> report -> pick. Read the picked TITLES;
  the picker scores listings, not sound (it picked "ocean waves" for wind). Override bad picks in
  `sc.load_sounds(..., override={role: id})`. Budget 40-60 roles for a minute of action: every
  signature move gets its OWN sound (search by the move's name: "punch barrage", "anime aura",
  "teleport whoosh"), and generic hits/booms/collapses go through a variant cycler with pitch
  jitter so nothing repeats identically (traps 53).
- **Keep a shared sound bank.** `sc.load_bank()` loads `<roblox-cutscene>/assets/sfx/bank.json`
  (or `load_bank(path=...)`). The pack ships no bank: build yours once with roblox-sfx (same format
  as its `manifest.json`, every id probed in Studio) and grow it from project to project. Give it
  signature sounds (aura_burst, aura_hum, barrage, sword_clang, poof, teleport_zip, car_crash...)
  and the variant families `sc.sfx_var` and the impact kit use: `Scene.HITS`, `BOOMS`,
  `COLLAPSES`, `GLASS`, `RUBBLE` and `ground_slam`/`ground_slam_b` (role names in
  `scripts/cutscene/dsl.py`). With no bank the build prints a note and plays without those sounds.
- **Dust**: make `DustCloud`, `DustRing`, `HitShards` and `Poof` recipes with roblox-vfx in the
  project's `vfx/recipes` before emitting the VFXKit (Toon smoke layers only, LightEmission 0:
  emissive smoke bloomed white). `sc.dust_cloud`, `sc.slam` and `sc.contact` use them.
- **Speed lines**: `python <roblox-cutscene>/scripts/make_lines.py lines` once per project, upload
  with `upload_images.py lines lines/ids.txt --prefix <Proj>_lines_`, then `sc.load_lines("lines/ids.txt")`.
- **Destruction (physics, never tweened)**: for every building that gets hit,
  `python <roblox-cutscene>/scripts/fracture/fracture.py --kit "<folder of your building GLBs>" --assets name:N,... --out fractures`
  (Blender Voronoi, uploads one Model per asset), then run `install_fractures.lua` (BASE set) in
  Studio. In the timeline: `sc.gravity(t, 70)`, `sc.fracture(t, asset, near, at=<point ON the
  measured facade>, dir=<flight dir>, power, radius, slump=16, loosen=0.6)`, and
  `sc.physics_prop(...)` for cars, buses and signs. Test numbers in a live client first
  (traps 40-44).
