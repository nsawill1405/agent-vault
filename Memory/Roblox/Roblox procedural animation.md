---
title: Roblox procedural animation
type: memory
tags:
  - memory
  - roblox
  - characters
  - animation
---

# Roblox procedural animation

Engine behaviour that decides whether code-driven R15 poses, foot planting and crouching work. For walking and idling use [[Roblox movement clips]] instead, William doesn't like the procedural look. All measured in Studio on `AnimationConstraint` rigs.

- Write joint `Transform` from `RunService.PreSimulation`. The Animator has already written its pose by then, and the parts show yours after physics in the same frame.
- Don't combine `IKControl` with a hip offset written in `PreSimulation`. IK has already solved, so dropping the hips 0.5 studs dragged the foot 0.53 studs off its target. Solve the legs yourself with two bone IK.
- The delta time in `PreSimulation` is always a whole number of 1/240 second ticks, at any frame rate. A walking Humanoid only moves on every other tick, so at 75 fps it covers 2 or 4 ticks of distance in a 3 tick frame. In the air, just after a landing and on stairs it moves on every tick.
- That uneven root makes everything shake at most frame rates. The default camera follows it (5.3 studs/s of shake at a walk) and so do legs with planted feet. Hang the hips off the root by the missing distance and add the same offset to `Humanoid.CameraOffset` just before the camera runs. That took the camera to 0.3.
- Move visible things by an averaged `PreRender` delta. The raw one wanders from 12.5 to 14.5 ms on a steady 75 Hz screen.
- Writing a joint `Transform` rounds small turns by up to 0.0005 radians, and the smallest go to exactly nothing. Compare what you wrote with a tolerance of about 0.002, or your own pose looks like a playing clip and limbs twitch on rigs that never played one.
- Ease a swinging leg in leg angles (where it points and how bent the knee is), never the ankle along a line. The line snaps the knee near straight.
- Blocky R15 legs are as wide as the gap between the hips, so feet that land any closer together than the hips put one leg through the other. Turning does it too: a planted foot that stays put ends up twisted and crossed over. Turn and drag planted feet along once the body has gone too far past them, never step toward the other leg, and don't let a swinging leg lean in past its own hip. Measure it box against box. Roblox's own walk overlaps by 0.16 studs on average.
- Test poses with the player's own avatar measurements as well as the block rig. Short legs bend much further for the same hip height and show faults the block rig hides.
- A landing drops the root about 0.37 studs under standing height and pops it back within six frames. Hide it and play your own softer squash.
- Checking that feet don't slide says nothing about jitter. Measure how much each joint's speed changes from one frame to the next, on both sides of the body, on a rig with clips and one without. Roblox's own walk scores about 90 degrees/s on that at 75 fps.
- An Animator that has never played a track doesn't reset its joints, so your last pose is still on them next frame. Remember what you wrote to tell it apart from a clip.
- When a clip has taken a joint over, stop writing to it. Writing the clip's own pose back makes a still pose, like the tool hold clip, look like yours next frame and the arm flickers.
- Hand joints over to clips a limb at a time. Per joint, a clip that only moves the shoulder leaves your elbow bend on top of it.
- Lowering `Humanoid.HipHeight` on the owning client is a clean crouch. The root drops by exactly that much and the state stays `Running`.
- Setting `Humanoid.Jump = false` in `PreSimulation` doesn't cancel a jump, the character still leaps. Use `SetStateEnabled(Enum.HumanoidStateType.Jumping, false)`. Roblox's touch controls hide the jump button while it's off.
- For characters another machine simulates, `Humanoid:GetState()` lags a jump by about 6 frames on clients while `FloorMaterial` turns to `Air` within 2. Their feet also drift 0.02 to 0.07 studs a frame because the root is interpolated.
- To replace the stock walk and jump, stop tracks from `Animator.AnimationPlayed` when `track.Animation.Parent` is one of the `Animate` script's `idle`, `walk`, `run`, `jump` or `fall` values. Climbing, swimming, sitting, tools and emotes keep working. Anything timed off the run clip, such as footsteps, then needs its own trigger.
- Rays ignore parts they start inside. Start foot placement rays well above the next step up or feet go through stairs.
- `Transform` doesn't replicate, so the server sees procedurally animated characters in their rest pose. Don't do server hit checks against their limbs.

## Related

- [[Roblox]]
- [[Roblox movement clips]]
- [[Roblox characters and camera]]
- [[Roblox Studio MCP]]
