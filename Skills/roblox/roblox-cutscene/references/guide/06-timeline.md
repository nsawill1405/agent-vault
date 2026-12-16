### 5. Timeline (build/timeline.py)

Write it beat by beat against design/cutscene.md. The DSL (`scripts/cutscene/dsl.py`, docstring
at the top lists everything) gives actors, cameras, overlays, props and beams, events, env
presets, and:
- **physics**: `gravity`, `fracture`, `physics_prop`, `ragdoll(t, actor, vel)` at the contact and
  `unragdoll(t, actor)` on a later cut for a fighter who gets back up;
- **impact kit**: `slam(t, at)`, `contact(t, at)`, `dust_cloud(t, at)`, `sfx_var(t, roles)`;
- **crowds**: actor names like `"Hero#3"` reuse the Hero rig (clones);
- **continuity**: `sc.match_cuts(dur, max_deg)` once (every cut opens collocated), `sc.whip_cut(t,
  dir)` for cuts too big to collocate, `sc.nomatch(name)` for deliberate jolts;
- **powers**: `sc.flare(t, image, at=, px=)` for sparkles (light-speed teleports);
- **kits**: `sc.fxkit(t, kit, caster=, target=)` (or `at=`, `face=`, `yaw=` for an effect with no
  caster) plays a whole roblox-vfx move; it warns when the target is not where the kit's hits land;
- **pacing**: `sc.gap(at, dur)` opens time for a connective beat; `scripts/cutscene/retime.py`
  (its docstring says when) slows one passage or inserts follow-through shots.
Poses: `scripts/cutscene/poses_r6.py` (mechanics notes at its top); add new poses there, or as
dicts in the timeline, and use `mirror=True` for paired moves.

Rules that keep it readable:
- decide screen sides from the camera RightVector (looking +Z, +X is screen LEFT);
- put signature moves on the camera-side limb;
- eye close-ups through `sc.ecu` (head-local), with `sc.cam_side` set per actor;
- every shot names its size/angle/move in its name or a comment, and serves a beat;
- shots 1-1.8 s in action, 2-5 s for establish/standoff/aftermath, never under 0.25 s;
- hit-stop 0.08-0.2 s; impact frames 0.1-0.24 s, several styles for several flips, on the hits
  that matter;
- after a ragdoll its keys are ignored: aim later shots at `A(actor, ...)`, never at the spot,
  and never use a head-local ECU on a ragdoll (the head may face the ground).
- **Limbs** (review note: "thats literally not even a r15 rig"): every joint stays in human range
  (elbows/knees one way, 0-150) and no limb goes through its own head, torso or other limbs. The
  engine does not check this for you: add a limb audit to your build that refuses to write a
  failing timeline. traps.md "Limbs" has the rules and what to measure.

`python build/timeline.py` prints the shot table and refuses gaps between shots.
