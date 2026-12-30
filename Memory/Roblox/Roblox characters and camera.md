---
title: Roblox characters and camera
type: memory
tags:
  - memory
  - roblox
  - characters
  - camera
---

# Roblox characters and camera

Rig measurements, character edge cases, poppercam behaviour, and camera repair traps.

- Modern R15 player rigs can carry every joint as an `AnimationConstraint` instead of a `Motor6D`: `C0` is read-only (`Unable to assign property C0. Property is read only`) and the Animator writes `Transform` each frame. To add a procedural rotation such as an upper-torso camera aim, rotate the joint's `Attachment0.CFrame` around its pivot in the anchor part's axes (`CFrame.new(base.Position) * R * base.Rotation`, where `base` is the attachment's starting CFrame) and restore `base` to reset. Animations keep applying on top through `Transform`; writing `Transform` from `BindToRenderStep` is overwritten and has no effect.
- For R6 Motor6D aim offsets, positive rightward yaw is a negative rotation around `RootJoint` C0 Z, positive upward pitch is a negative rotation around `Neck` C0 X, positive upward pitch is a positive rotation around `Right Shoulder` C0 Z, and a forward left-arm brace uses negative rotation around `Left Shoulder` C0 Z. These signs were verified against stock R6 C0 axes in Studio.
- A despawn rule based on the nearest player's distance must skip players who are respawning, or every entity vanishes whenever someone dies.
- R6 rigs have HipHeight 0. Measure feet from the character bounding box, not HipHeight.
- The stock poppercam cannot be defeated by part properties: its raycasts use `RespectCanCollide = true`, and `canOcclude` only skips parts past 0.25 total transparency (including `LocalTransparencyModifier`) or parts in the subject's own assembly. Collidable opaque parts always occlude.
- The poppercam zoom clamp is instant (hard clamp, not a spring), so any occlusion reaction that waits for a hit has already lost. Post-process the camera after render priority `Camera` instead, the same pattern as a custom clamp.
- The stock `ZoomController` spring goal is the player's zoom intent and never takes occlusion damage; only the spring position gets clamped per frame. Zoom input reaches it through `ZoomController.SetZoomParameters` on the shared module table, so wrapping that table entry tracks intent exactly.
- `ZoomController.ReleaseSpring` snaps the zoom spring to its goal. Call it when a custom camera override ends, or the clamped spring zooms back out slowly.
- When restoring camera distance after a popper override, use `-LookVector` for the direction. Deriving it from the clamped camera position amplifies noise by the restore distance, and testing camera distance alone cannot catch it because the correction always writes the target distance; measure per-frame position movement instead.
- When a player dies, `HumanoidRootPart` stays in `Workspace` until respawn, so proximity camera-shake/dread controllers that only check for `HumanoidRootPart` keep shaking the death camera. Guard both the controller and `CameraFx` on `Humanoid.Health <= 0` / `Humanoid.Died` and immediately clear sustain and shake channels on death.

- R15 `KeyframeSequenceProvider:RegisterKeyframeSequence(seq)` works from a client LocalScript at runtime and returns a bare `rbxtemp://kfs/N` id that `Animator:LoadAnimation` loads at its authored length. To mask stock `Animate`, key every joint from `HumanoidRootPart` down with `Weight = 1` at `Action4`. Session ids die on Stop, so publishing needs a real uploaded asset id.
- A clip `Pose.CFrame` rotation is `Rz(rz) * Ry(ry) * Rx(rx)` in the joint's own frame, with `p` translation applied before the rotation (`CFrame.new(p) * rot`). On the modern R15 rig the Root joint carries the pelvis rotation and translation; the foot mesh sits 0.073 studs below the ankle pivot with toes at z=-0.46 (character faces -Z).
- If a physical `Animate` script is disabled in a Play test, setting `Humanoid.HipHeight` still moves the root relative to the world; with the custom crouch clip at `Action4` the feet follow only if the clip was authored for the same hip drop (`Crouching.HIP_HEIGHT_DROP`, 0.55 studs).
- An `InputAction` built in `Movement.new` from the character runtime is recreated on respawn: temporary Play-mode key bindings for testing must be re-added after a death.

- A custom skinned NPC that also has a `Humanoid` must keep its `Animator` under the `Humanoid`. An `Animator` under an `AnimationController` leaves every `AnimationTrack` at weight 0 and the rig stays in its rest pose. Create the tracks only after the model is parented to `workspace`; tracks created while the model is unparented stay at `Length = 0` when a later clip is played, while the first clip can still work. Keep the locomotion loops playing as a base layer and play actions as higher-priority one-shots; stopping the base leaves rest-pose gaps between actions. Keep a skinned MeshPart hitbox unanchored (welded to an anchored root) while alive: `WeaponEffects` only keeps impacts attached to an unanchored hit part, so anchoring it leaves bullet marks floating in world space when the body moves, fades or ragdolls.
- A `KeyframeSequence` for a custom skinned rig uses the same nested `Pose` tree as an R15 rig (`HumanoidRootPart` with `Weight = 0`, bones down to the fingers with `Weight = 1`). The pose CFrame for each bone is `C * D * C^-1`, where `D = restLocal^-1 * animLocal` is the glTF/FBX local delta in studs and `C = worldRestRoblox^-1 * modelMapping * worldRestSource` maps the source bone-local axes to the Roblox bone-local axes at rest. Include the imported root offset in the mapping or `C` keeps a bogus translation.
- Custom skinned clips upload through Open Cloud as `assetType: "Animation"` with content type `model/x-rbxm`, from a top-level `KeyframeSequence` `.rbxmx` (`Keyframe` children with `Time`, one nested `Pose` tree per key). `get_permissions` may keep reporting `upload_directories: []` after the user adds the folder, so retry the path once it is approved; animation uploads still come back with normal asset IDs for `Animation.AnimationId`.
- A physics ragdoll for a custom skinned NPC can use invisible proxy boxes linked by `BallSocketConstraint`s and pose the client mesh from the replicated proxies on `RenderStepped` (server bone transforms don't replicate). Socket limits are degrees (`UpperAngle`, `TwistLowerAngle`, `TwistUpperAngle`), twist is off by default, and the attachments' X axis must point down the child limb or the joint only limits sideways swing; keep hip and knee cones tight or the corpse folds into a ball. To slow the fall without touching `Workspace.Gravity`, give every proxy its own `VectorForce` lift of `part.Mass * Gravity * (1 - scale)` at its centre; one lift at the pelvis becomes an unstable torque once the joints bend. Kick it off its feet from the centre of mass (`AssemblyAngularVelocity` for backward pitch plus `AssemblyLinearVelocity` away and slightly up): slow feet-pivot topples read as a scripted animation, and loose hips let the pelvis land propped up on folded legs.
- To hide bullet holes on entity hits while keeping impact sparks, skip the `Mark` burst in the shared effect copy when the hit part belongs to a non-player `Humanoid`; verify by temporarily stretching `Mark`'s lifetime and checking the body stays clean while a ground hit keeps its mark.
- Roblox drops a looping `AnimationTrack` once its weight reaches 0, and a later `AdjustWeight` does nothing; keep a standby base loop just above zero (0.001) and crossfade weights between base loops so transitions never restart or fall to rest pose. Reset `TimePosition = 0` before replaying a one-shot overlay, and retrigger hit reactions by restarting the highest-priority track on every hit with no cooldown or state gate. Turn NPCs toward targets by stepping yaw at a capped turn rate and scaling walk speed by cos(remaining turn), not by `PivotTo(CFrame.lookAt(...))` every frame, which snaps.
For headshots and the red crosshair the same rig has no `Head` BasePart: pass the hit position into `Headshot.isHead` and test it against the `Head` Bone's `TransformedWorldCFrame`; preload the NPC's animation ids and model with `ContentProvider:PreloadAsync` when the client boots so first use is not late.

## Related

- [[Roblox procedural animation]]
- [[Roblox]]
- [[Roblox]]
