## Construction rules for every effect

1. **Every element is the real thing** (RULE ZERO below). Weapons, creatures and props are meshes, and a slam
   leaves a real crater with debris.
2. **A beam or projectile comes out of a source shape:** a ball or burst at the hands, wider than the beam on
   release, that stays while it fires. An effect that "just starts with a line" reads as cheap.
3. **Born from a point, never straight:** every flame, splash, slash, burst, beam and trail is born from a point or
   a thin tip (its first visible frame at most 20 % of its peak width), swells in a curve and ends in tapered
   points. No Beam with Width0 == Width1. Audit every layer's silhouette at its FIRST visible frames, not only at
   its peak.
4. **Masses end in pieces and nothing holds still:** a mass breaks into flecks, wisps, droplets or embers that move
   and shrink (a whole-layer fade is for glows only); flipbooks step on 2s, Beams scroll, rings spin.
5. **Saturated colour, never a pale mix.** A pale core blooms to white. For a darkness move, make the world pale and
   let the darkness be the black, with no additive glow on the black.
6. **Ultimates get the anime set-piece layer:** impact frames, an FOV punch, focus lines, letterbox and camera cuts
   (sim actions `fov`, `overlay`, `bloom`, below).
7. **The target reacts like a body** (next section). A hit on a body that floats upright reads as broken. Effects
   ON a character are locked to a body part and read from the game camera: `references/character_effects.md`.
8. **The camera frames the whole action.** Check the first and last frame of every cut, keep end close-ups at 4-5
   studs, and never put the lens inside the caster. Review takes of a move use ONE fixed normal game camera (over
   the shoulder, behind the player, looking at the target), one take per move; a second angle is a separate,
   labelled, fixed take. A rotating camera makes a move hard to judge. Put this in every brief for an agent that
   records.
9. **An accepted look stays.** Do not restyle an effect the user has accepted from your own notes. If you think it
   is weak, show a side by side and ask first; fix only what is flagged; keep every pass revertible, with backups
   on disk. Before the FIRST showing, fix everything you can name.

**The polish pass.** `sim/effects/fxpolish.py` `polish(d)` runs Studio-measured fixes: `domes()` turns an energy
dome into a ForceField shell round a Neon core, `craters()` gives rims the arena stone, `auras()` moves aura
emitters onto the Part, `ghosts()` keeps afterimages at least 0.6 transparent, `smoke()` makes lingering smoke
smaller and see-through. The sim draws a big ForceField as a white blob, so for sim renders run
`smoke(ghosts(auras(craters(d))))` without `domes()`.

**The gate before a recording.** Every check must pass. These are technical checks: passing them never proves the
look, which is judged by eye beside the reference (a build can pass every gate and still look terrible).

| Check | Pass |
|---|---|
| `python sim/tools/sa_parent_check.py` | 0 SurfaceAppearances off a MeshPart |
| `lune run sim/tools/lune/build_check.luau <kits/*.luau>` (run from a folder whose `aftman.toml` or `rokit.toml` lists Lune; see LOCAL.md if you keep one) | every kit OK |
| `lune run sim/tools/lune/compile_check.luau <scripts>` | every script OK |
| `node sim/tools/phys_audit.js [prefix]` | no gap, sink, hover or STILL DOWN line |
| `python sim/tools/seq_check.py sim/effects/<name>.json` | every NumberSequence / ColorSequence starts at 0, ends at 1 and never goes backwards; one bad sequence makes `buildTemplate` throw in Studio |
| A sim snap of every move at its beats (`sim/snap.js`, or `sim/tools/headless_strip.py` with no browser window), tiled into one sheet per character | looked at once |
| A QUICK warm before the real take: every template MeshPart and one `Emit(1)` per emitter texture drawn for 8 frames behind a title card (`references/warm_kit.luau`) | without it, fresh MeshPart + SurfaceAppearance pairs show "being generated". NOT a full hidden play-through: 13 s of black reads to a viewer as a broken black screen |
| A kit with world dims (`{"do": "world"}`) | its ExposureCompensation tweens read `(h.exposureBase or 0) + x` behind the `h.dim` / `h.screen` gate (`grep "ExposureCompensation = -" kit.luau` finds nothing). A kit exported before that fix dims every player's world in game mode and can leave it dark: re-export it with `sim/studio_kit.js` |
| The take itself | 0 "being generated"; 0 effect or caster touches on the target; get-up lowest point at least -0.05; worst frame about 40 ms |

## A target that reacts like a body (measured in Studio)

The proven module is `references/HitSystem.luau`. It drives a knock with a thrown, tumbling R6 body,
and every rule below fixed a defect seen in Studio:
- **Going limp takes three steps:** `PlatformStand = true`, then `ChangeState(Enum.HumanoidStateType.Physics)`,
  then `EvaluateStateMachine = false`. Disabling the state machine alone leaves the Humanoid balancing the
  body. That was the "pushed, then stands upright in the air" bug.
- **A lift VectorForce must include the HumanoidRootPart.** It is 2.8 of an R6's 12.6 mass, so without it
  every throw falls short.
- **Use collision groups.** Every effect part goes in an FX group: the kit folder, its `_Actors` model
  (hooked with DescendantAdded and workspace.ChildAdded) and the caster. The target goes in a target
  group, and the two groups do not collide. Kit debris was sapping the launch speed, and the caster's
  limbs were bumping the body.
- **A body resting upright is toppled.** It counts as resting below 2 studs/s for 0.25 s, or when upright
  (UpVector.Y > 0.35) below 5 studs/s for 0.4 s. An upright body gets a push plus an AngularVelocity at
  6 rad/s for 0.4 s, with a fallback get-up 1.2 s later.
- **The get-up is planted on the floor.** Raycast the floor (the arena first, then the terrain). Build
  the body's boxes from RootJoint and every Motor6D (C0 * C1:Inverse(), half Part1.Size). On every frame
  of the 0.5 s Quad Out rise, put the root where the lowest corner sits on the floor. Place the first
  frame at once, so there is no one-frame pop.
- **A stagger slide never takes the root below floor + 3.**
- **A ragdoll must be the last hit:** a later flinch re-anchors the body.
- **Between moves:** the director calls `HitSystem.recover(target)` and waits for `isStanding` (2 s cap),
  so the body gets up on screen, then holds max(0.3, 0.8 - elapsed) s before the next move.
- **The sim models the same body:** `w.foe` with modes stand, fly, down and getup. `phys_audit.js`
  checks it.
