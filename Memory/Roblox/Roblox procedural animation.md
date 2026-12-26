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

Engine behaviour that decides whether code-driven R15 poses, foot planting and crouching work. All measured in Studio on `AnimationConstraint` rigs.

- Write joint `Transform` from `RunService.PreSimulation`. The Animator has already written its pose by then, and the parts show yours after physics in the same frame.
- Don't combine `IKControl` with a hip offset written in `PreSimulation`. IK has already solved, so dropping the hips 0.5 studs dragged the foot 0.53 studs off its target. Solve the legs yourself with two bone IK.
- The delta time in `PreSimulation` is always a whole number of 1/240 second ticks, at any frame rate. A Humanoid only moves on every other tick, so at 75 fps it covers 2 or 4 ticks of distance in a 3 tick frame. Carry the odd tick over when predicting where the root will be, or planted feet slide.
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
- [[Roblox characters and camera]]
- [[Roblox Studio MCP]]
