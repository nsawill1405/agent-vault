---
title: Roblox movement clips
type: memory
tags:
  - memory
  - roblox
  - characters
  - animation
---

# Roblox movement clips

Replacing Roblox's walk, run, idle, jump and crouch with better clips. All tested in Studio on R15.

- Use clips for getting about and keep code for what a clip can't know, such as where a gun points. A fully procedural version measured smoother than Roblox's own walk and William still hated how it looked.
- Roblox's High Fidelity Motion set has walk, run, sprint and crouch in every direction, plus jumps and landings. Staff posted two merged clips that hold all of it: `128049921002573` and `86493900273825` (devforum topic 5023799, post 44). It's a beta and they've said the ids will change, so cut your own copies.
- `AnimationClipProvider:GetAnimationClipAsync(id)` returns a `CurveAnimation` you can read with `FloatCurve:GetValueAtTime`. When cutting one, clone its `AnimationRigData` child, unwrap the Euler angles so none jumps a whole turn, and leave the `HumanoidRootPart` curves out so it plays on the spot. Cuts made this way matched the source to 0.0004 studs.
- `AssetService:CreatePlatformContentAsync(clip, Enum.AssetType.Animation, { Name = ... })` uploads from the edit mode command thread with no dialog. The clip belongs to whoever is signed in, so a group game needs its own upload.
- Scale playback by leg length or feet slide. That set fits legs 3.2 studs from hip to ankle. The block rig's are 1.93 and William's avatar's 1.37, so the same clip covers 60% and 43% of the ground.
- Start every loop as the same foot lands and drive them all from one phase, then any two can be mixed. Play them at exactly the speed the phase runs at. Letting them be 0.03 off made them drift and skip about once a second.
- If crouching also lowers `HipHeight`, add the same drop back onto the crouch clip's `LowerTorso` height or the feet go through the floor.
- The `Animate` script always has a face clip from its `mood` group playing, and it destroys a track right after stopping it, so `Stopped` never reaches you. Check `IsPlaying` to know if Roblox is still using the body.
- Clips a player plays reach the server and move their limbs there. Poses written to `Transform` don't.
- Before swapping out an animation system, list everything else it does. Taking the procedural one out also took out the camera smoothing, and only a review noticed.

## Related

- [[Roblox]]
- [[Roblox procedural animation]]
- [[Roblox characters and camera]]
