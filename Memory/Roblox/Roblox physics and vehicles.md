---
title: Roblox physics and vehicles
type: memory
tags:
  - memory
  - roblox
  - physics
---

# Roblox physics and vehicles

Physics assemblies, collision solving, support checks, and vehicle control traps.

- Invisible helper volumes with CanQuery on (e.g. boat water filters) block character ground raycasts. Use `RaycastParams.RespectCanCollide = true` for footing checks.
- Sweep-based collision escape rules must require not-worsening, not improvement. Requiring every step to improve deadlocks reversing vehicles against shallow slopes, because lateral grinding holds constant overlap.
- Never use a vehicle's whole-model bounding box as its collision shape: masts, bowsprits and cargo inflate it studs beyond the hull. Measure a hull-only footprint once per model from collidable parts below the waterline and score against that.
- A "standing on X" detector whose rays use an Include filter of only X cannot tell X from the ground beside it, because the rays are blind to everything else. Verify support with one world-visible ray at the character centre: if land is the first hit inside the standing gap, X is not the support no matter what the filtered rays see.
- Never write positions to unanchored physics assemblies every frame: direct pivot writes fight the solver (measured 42/89 frame direction flips); write velocities instead and let physics integrate
- Exact velocity control needs gravity neutralised: a world-space VectorForce at the centre of mass with force = AssemblyMass × workspace.Gravity; once-per-frame velocity writes alone cannot cancel substep gravity in both position and velocity
- When a custom kinematic collision solver coexists with real physics assemblies, keep their ownership disjoint (solver for static world, physics for dynamic bodies) or they double-handle contacts and deadlock
- Humanoid on a CFrame-driven deck: a TwoAttachment AlignOrientation on the root (here Responsiveness 220, MaxTorque 250000) stopped the walk solver completely. Full MoveDirection, real floor contact and state Running, yet zero displacement. Drop the torque while there is walk intent and restore it when idle.

- Hand grips on floppy custom rigs need rigid two-attachment `AlignPosition`. A springy grip can leave the arm stretched a stud or more from the target; rigid mode measured near-zero error without tearing the rest of the ragdoll loose.
- Rigid hand grips must apply at the centre of mass (`AlignPosition.ApplyAtCenterOfMass = true`). Do not use `PlatformStand` to stabilise floppy humanoid rigs whose limbs barely collide: the humanoid ground solver is often the only thing holding the body up, so the character can fall through the floor. Centre-of-mass rigid grips measured stable without it; attachment-point grips were the jitter source (6.19 studs of settled hand travel and 24 vertical velocity flips before the fix).
- Independent simultaneous inputs need independent rate limits. A per-player grab cooldown drops the second hand when both grab keys are pressed together; key cooldowns by hand or action instead.

- Never use fixed `ApplyImpulse` magnitudes on tiny loose limbs in floppy custom rigs. A 190 impulse made a sub-gram hand launch the whole character over 500 studs upward; scale impulses by `part.AssemblyMass` and put knockback on the root instead.
- Test throw impulses on constrained rigs by sampling position over several frames, not velocity once. Contacts and joint constraints can absorb small impulses and make the first velocity reading misleading.
- `ApplyImpulse` does not update `AssemblyLinearVelocity` synchronously; measured velocity stays at the old value until the next physics step. Hit-stop or knockback code that records velocity must wait a frame before capturing it, or it captures the pre-impulse velocity and erases the launch.
- Do not fire an automatic throw impulse whenever a player grab is released. In floppy physics games it reads as random flinging; make throwing a separate explicit move with its own input and validation.
- `BasePart.CollisionFidelity` cannot be written from live game scripts (`PluginOrOpenCloud` capability). Set it in Edit or use templates that already have the right collision instead.
- On a client-owned physics car, changing wheel `Motor6D.C0`, `CFrame` or even `Transform` every frame makes the solver jolt the whole assembly (vertical hops and roll spikes). Keep the physical wheels rigid and animate anchored local clones instead.
- For direct `AssemblyLinearVelocity` driving, set `CanCollide=false` locally on the car, make every non-chassis part (including the seated character) `Massless=true` locally so the chassis is the only mass and centre of mass, and cancel gravity with a `VectorForce` attached at that centre using `ApplyAtCenterOfMass=false`; `ApplyAtCenterOfMass=true` applied off-centre and lifted/rolled the car. Restore flags on exit. If the car feels like it rotates around its centre, scrub lateral speed toward the rear-axle tangent (-rearAxleDistance * yawRate) instead of zero and keep base lateral grip high (lower grip only while drifting); the rear axle then tracks behind the front and rear slip angle drops sharply. Cap yaw on a speed curve rather than one flat max (a bicycle-model target saturates a flat cap at every speed), subtract the planned yaw increment from the rotation error before applying residual correction, and update local wheel clones and the driver pose on render steps after physics but before the default camera (not in `Stepped`), or they render one frame behind the car. Exact per-step vertical correction `(targetY - startY)/dt` prevents 0.1-0.25-stud chassis hops on flat empty ground that a 0.1-gain height correction let through from solver impulses; put per-car speed/handling/audio profiles in data keyed by model name and publish the driven car's own max speed so HUD, FOV and audio scale together.
- Resolve `Baseplate` bounds every frame in client driving scripts: the baseplate can still be unreplicating at client start, and caching a fallback size clamps cars to the wrong edge.
- Locking a seated character: never disable `SeatWeld` or anchor character parts during the sit transition (the car stays pinched at the sit kick, roll ~0.4-0.5 deg); wait one physics step after `SeatPart` appears, disable character-to-car welds, wait two more steps, then anchor, and restore on exit. In Studio Play Solo native seat contact can also pin Chassis pitch/roll from `AssemblyAngularVelocity`; feed camera, lights and character pose from published suspension signals instead.

## Related

- [[Roblox]]
- [[Roblox]]
