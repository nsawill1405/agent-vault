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
- Rigid hand grips must apply at the centre of mass (`AlignPosition.ApplyAtCenterOfMass = true`). If `PlatformStand` is used to stop humanoid-solver jitter, read movement from the player control module and turn it off whenever move input is held; always-on PlatformStand blocks walking and dragging. Applying the grip at a tiny hand attachment point makes the solver fight torque; measured jitter dropped from 6.19 studs of settled hand travel and 24 vertical velocity flips to 0.14 studs and 5 tiny flips.

- Never use fixed `ApplyImpulse` magnitudes on tiny loose limbs in floppy custom rigs. A 190 impulse made a sub-gram hand launch the whole character over 500 studs upward; scale impulses by `part.AssemblyMass` and put knockback on the root instead.
- Test throw impulses on constrained rigs by sampling position over several frames, not velocity once. Contacts and joint constraints can absorb small impulses and make the first velocity reading misleading.

## Related

- [[Roblox engine]]
- [[Roblox]]
