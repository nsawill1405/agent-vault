---
title: Roblox vehicle camera and air visuals
type: memory
tags:
  - memory
  - roblox
  - vehicles
  - camera
---

# Roblox vehicle camera and air visuals

Client-driven car presentation traps: camera anchoring, airborne wheel handoff, and spawn geometry.

- Never re-seat the vehicle camera rigidly onto the suspension-sprung visual body clone. Its underdamped heave/pitch/roll springs (1.6-2.0 Hz, damping 0.34-0.42, driven by smoothed acceleration) then rock the whole view around the chassis. Re-seat onto a spring-free anchor instead, as a pure world-Y shift of the physical seat frame: grounded `rideHeight + displayMeanGroundHeight - chassis.Y`, airborne `airBaseOffset`. The camera then keeps Roblox's own yaw/pitch springs and zero roll, and the suspension springs stay on the mesh. Do not cancel the physical chassis tilt in world space: with the default VehicleCamera's yaw spring lagging during turns, removing physical pitch produced about 1.2 deg of camera roll in Play; the pure vertical shift measured 0.000 deg roll with the body rolling 2.86 deg. Restore only the FOV on exit, since restoring a saved CFrame snaps the camera back to the last driving pose.
- Airborne wheel clones must not swap from `displayGroundY + radius` to `chassis.Y + springHeave + baseLocal.Y` with yaw only while the body clone pitches up to 0.35 rad. Blend each wheel from its last planted pose (`lastGroundY`) into `bodyCFrame * baseLocal * steer * spin` at 14/s, carry `airBaseOffset = (rideHeight + displayMeanGroundHeight) - startY` into flight and damp it to zero at 7/s, and keep the smoothed display slope at launch so body, camera and wheels have no launch or landing step.
- Check spawn geometry against the footprint solver. All six parked cars overlapped the start-line `SpeedTrack.Fence`, so reversing was refused and motion slid along the fence. Ignore obstacles that already overlap the footprint on the first query of a drive until the footprint first clears them; they become solid again afterwards.
- Plain centre-ray ground probes fall through narrow gaps in ground meshes. The 2-stud strip under the start-line fence left Harbor's rear wheels hitting the track base 1 stud lower (baseline 1.5, 4.8 deg nose-up, then a +0.5 stud step on moving off). Probe the tyre contact patch in a second pass: only when a wheel's centre hit is more than 0.5 studs below the highest wheel hit at that pose, cast 8 ring rays at 0.9 * radius (worst-case reach toward the gap normal is reach * cos(22.5 deg)) and adopt the highest ring hit that is above centre + 0.5 and no higher than reference + 0.5. That bridges a 2-stud gap for every wheel radius without lifting a wheel beside a kerb or ramp, and without ramps sampling ahead of the wheel. Cache the footprint with each start-overlap obstacle and prune every query regardless of the query box, or a fast exit can leave a stale ignore that lets the car drive back through. On landing, carry any leftover air base offset into displayMeanGroundHeight and per-wheel displayGroundY so it damps out instead of stepping.
- Never place an anchored seated character away from the physical seat to style the pose. Moving its HumanoidRootPart with `PivotTo` to an offset (such as a steering-wheel alignment shift of 0.05-0.31 studs) drags an unanchored driven car toward that offset every physics step: a steady drift of about 23 studs/s per stud of offset (Countach 7.7 studs/s, Harbor 5.6, Kite 0 with a zero offset), with the controller still reporting zero speed, and it continues even with SeatWeld disabled or destroyed, with all workspace joints disabled, or with the character unanchored. Keep HumanoidRootPart at the physical seat's natural sit pose and carry the visual placement (body-clone seat frame plus the offset) on the Root joint's Transform instead; the visible pose is identical and the drift disappears.
- Mark every seated occupant's character massless on the driving client, not only the driver; a massive passenger shifts the assembly centre of mass away from the Chassis and makes the per-frame velocity writes pull the car.

## Related

- [[Roblox driving controller tuning]]
- [[Roblox physics and vehicles]]
- [[Roblox characters and camera]]
