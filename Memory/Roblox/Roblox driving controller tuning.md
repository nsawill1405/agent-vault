---
title: Roblox driving controller tuning
type: memory
tags:
  - memory
  - roblox
  - vehicles
---

# Roblox driving controller tuning

Client-driven car input feel, collision handoff and ground sampling lessons.

- `VehicleSeat` scales both axes to about 0.7071 when forward and steer keys are held together (W+D): renormalize that diagonal band back to ±1 or corners silently lose ~29% throttle and, with a 1.5 steering curve, ~40% wheel lock (measured 18° instead of the tuned 31° at top speed).
- Steering lag came from a three-stage exponential ramp (`SteerInputSpeed` 5.2, angle response 10, yaw response 6.0-8.2): full lock took ~0.8 s. Faster constants (12/14/20, high-speed reduction 0.3, yaw 9.5-12) plus a hybrid yaw target (bicycle model below the limit, `steerInput x yawLimit` proportional above) measured 50% lock in ~0.11 s and 97% in ~0.36 s while keeping the speed-curve yaw caps.
- Local `CanCollide=false` on a client-driven car does not stop engine contacts with anchored obstacles in Studio: the engine stopped the car ~0.2 studs short of the footprint edge, so held throttle crept and ramped ~3 Hz impact pulses. Put the driven car in a `DrivenCar` collision group that collides only with a `Ground` group holding the Baseplate (restore `Default` on exit; normalize a captured `DrivenCar` base back to `Default` or the parked car stays in it). Keep ground contact: a flat chassis tumbled into 30-60 deg roll under pure world-Y angular velocity once ground contacts were removed (roll inertia is ~10x below yaw inertia).
- Footprint collision with held throttle needs `CollisionRestitution = 0`, bisection of the blocked substep to rest on the surface (`CONTACT_REFINE_STEPS = 8`), and no rear-axle pivot lateral subtraction when blocked; otherwise the car creeps into the blocker and re-triggers impact kicks.
- Sample ground rays at the resolved pose (`outcome.x/z/heading`) using elevation relative to the mean ground under the car at sit-down (`groundBaselineY`), not wheel-geometry `restGroundY` or absolute world Y, so wheel clones match the rendered pose and raised ground does not snap the body height.

- Imported race-track fix: when a controller uses `rideHeight = startPosition.Y` and relies on engine ground contact, a track whose road top is 2 studs above the old Baseplate must have the cars raised onto it (here +2.0; the import had left chassis at 0.80-1.37 inside the road slab). Embedded cars get ejected or spin; hovering cars lose ground contact and tumble. Do not auto-drop them with one-frame height correction. that bounced and rolled instead; move them while anchored/on foot.
- Tag imported drivable track parts (Base/Road/Grass/Checker/Stripe plus Baseplate) into the `Ground` collision group and skip `Ground` parts in custom footprint obstacle queries; otherwise road slabs, stripes and ramps become solid footprint walls. On a +2 road, `collectWorldObstacles` must also measure its minimum top from `groundBaselineY + meanGroundHeight + WorldObstacleMinHeight`, not `meanGroundHeight` alone, and keep the collision band on `rideHeight + meanGroundHeight` for slopes.
- Track imports can leave MeshPart turn pieces unanchored (48 here: 16 each Fence/Grass/Road), so they fall in Play. anchor every track BasePart. Do not let an AABB footprint solver see a Fence MeshPart with a loose 192x192 bounding box, or the whole turn becomes a solid wall; keep fence MeshParts non-collidable scenery and put Road/Grass MeshParts in Ground. Wedge ramps then work: measured pitch followed an 11.3-deg ramp with roll under 1.1 deg, and a fence hit stopped dead with one kick and no pulses.
- Drift feel: grip x0.12, yaw x1.4, SlipYawStability 0.04 produced only ~12 deg slip and an 89-deg turn vs 77 deg normal, so it read as doing nothing. With grip x0.04 (LateralGripDecay 36 -> 1.44/s), steer x1.6, yaw x1.7 and SlipYawStability 0.015, a 0.95 s track drift hit 44-48 deg slip and 95-113 deg yaw; a 0.7 s drift entered at ~70 studs/s peaked at 31.6 deg slip and 64 deg heading change, then recovered straight to 106 studs/s. Holding >1 s can spin 138 deg, and W turns into braking once slip passes 90 deg.

- Rigid 4-wheel cars held on the ground by engine contacts cannot really pitch or roll: the tyres are welded to the Chassis, so writing suspension roll/pitch into `AssemblyAngularVelocity` fights the contact solver and makes the car rock/bob. A spring model that only writes `signals.suspensionPitch/Roll` into the character torso (12% follow) reads as no suspension because the visible chassis stays within ~0.1 deg of flat.
- For real visible suspension keep physics flat and animate a client-only body clone: copy the car model, strip wheel models, joints, constraints, attachments, scripts and cloned lights, anchor every part with `CanCollide/CanQuery/CanTouch = false`, set cloned Chassis as `PrimaryPart`, hide original non-wheel parts with `LocalTransparencyModifier = 1`, and each RenderStepped `PivotTo(chassis.CFrame * CFrame.new(0, bodyHeave, 0) * CFrame.Angles(bodyPitch, 0, bodyRoll))` while wheel clones stay planted on the ground. Mirror lamp `Color/Material/Transparency/Reflectance` from the hidden originals (PointLights stay on originals; cloned ones would double light), and restore hidden modifiers + destroy the clone on exit.
- Publish body suspension relative to the physical Chassis (`suspensionHeave - meanGroundHeight`, `suspensionPitch - groundPitch`, `suspensionRoll - groundRoll`): the Chassis already carries terrain slope/heave, so applying raw values double-tilts on ramps. Measured with the body clone on flat track: +1.7 deg squat under W, -4.2 deg brake dive, 7-9 deg roll in a hard turn while the real Chassis stays under 0.2 deg; a fence crash adds -0.08..+0.02 stud body heave that settles. Driver torso follows the residual signals (0.65 lean/bob) while the character root stays flat so the camera does not roll.

## Related

- [[Roblox physics and vehicles]]
- [[Roblox]]
