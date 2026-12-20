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

## Related

- [[Roblox physics and vehicles]]
- [[Roblox]]
