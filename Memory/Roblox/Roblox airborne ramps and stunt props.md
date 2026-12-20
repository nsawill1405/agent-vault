---
title: Roblox airborne ramps and stunt props
type: memory
tags:
  - memory
  - roblox
  - vehicles
---

# Roblox airborne ramps and stunt props

Client-driven cars that bounce, tumble or nose-dive off ramps, loops and whoops.

- Cars that bug out, bounce or nose-dive off ramps: three causes stack up. (1) A flight-attitude target of `atan2(vy, airSpeed)` clamped to +-0.35 rad swings the nose to -20 deg on descent, which reads as the front diving at the ground; cap nose-down to about 0.10 rad (nose-up 0.26) and scale the flight-path angle (x0.6) at ~3.2/s response. (2) Landing short into a landing ramp's high face used to hit the rigid chassis/tires against the ramp slab or support box in the physics engine, which bounced the car up and pitched it 20+ deg; the footprint solver skipped the part because the airborne height floor still held the takeoff ground height. In flight measure the floor from the lowest actual wheel bottom (Chassis CFrame * (rightOffset, hubLocalY - radius, -forwardOffset)) minus a 0.5-stud clearance, treat a surface under a wheel at or below that wheel's bottom as drivable ground, and treat a clamped face above the wheel bottoms as a solid footprint obstacle (expand by ~0.5 studs and ease any overlap out at ~36 studs/s). (3) Never let the driven car's rigid parts collide with stunt props in the engine: put StuntPark-style parts in their own `StuntGround` group with `DrivenCar` vs `StuntGround` = false, and give ground raycasts a query-only `GroundRay` group that collides only with `Ground` and `StuntGround` (DrivenCar keeps engine contact only with the flat Baseplate). Engine contacts on whoops, curved loop slabs or late-detected ramp faces were the source of the velocity spikes, 140 deg rolls and tumbling.
- A grounded footprint check for sloped ground parts must project each sample vertically onto the slab's top plane (solve local Y = topLocalY for world Y), not convert a fixed world Y into part space; the fixed-Y conversion slides samples along a tilted slab and misreads its edges. Keep the climb margin (about 2.2 studs) for grounded approaches and the strict wheel-bottom test only while airborne.
- For spiral loops, exit-ramp support pillars belong on the outer side of the exit direction (`sideX, sideZ = hEnd.Z, -hEnd.X`). The opposite sign puts three pillars per loop inside the track, where the car's footprint or tires hit them mid-loop and the car tumbles; moving them outside fixed the loop drive. A 50-stud-radius loop also cannot be held at full throttle with speed-sensitive yaw limits (~1.2 rad/s gives R ~ 70 at 85+ studs/s), so expect the driver to feather throttle/steer.

## Related

- [[Roblox vehicle camera and air visuals]]
- [[Roblox driving controller tuning]]
- [[Roblox physics and vehicles]]
