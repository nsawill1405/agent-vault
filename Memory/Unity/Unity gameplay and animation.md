---
title: Unity gameplay and animation
type: memory
tags:
  - memory
  - unity
  - gameplay
  - animation
---

# Unity gameplay and animation

Triggers, held physics objects, first-person hands, carried items, and retargeting traps.

- Trigger callbacks get the child `Collider`, not the root. Resolve components with `other.GetComponentInParent<T>()` and debounce per root object when it has several colliders.
- A `Rigidbody` loot item held in the hands: make it kinematic and turn its colliders off. Count deposited loot with an overlap box each frame rather than trigger events, because disabling a collider doesn't reliably fire `OnTriggerExit`.
- Procedural first-person hands: model digits in a relaxed curl with three bones each, and assign bone weights per vertex on the low cage before subsurf. Straight two-bone fingers look flat, and weighting by position bleeds the inner thumb into the index finger. Read each finger hinge at runtime from `Cross(bone2 - bone1, bone3 - bone2)` of the curled rest joints.
- Held items in first person: move the item onto the live palm every frame (contact = face of its local bounds that looks at the palm), never pose the hand to chase a fixed hold point. Carry anything wider than about 30 cm between both palms, low, or it fills the screen.
- Humanoid retargeting needs the imported rig to expose the bones Unity requires (at minimum feet). A pack can import as Generic while looking complete in a DCC; inspect the Avatar before planning to share clips across characters.

- When snapping props onto supports by raycast, start the rays only slightly above the visual bottom (about 0.25 m). Starting higher makes shelf items catch the next shelf board above them. If props land inside furniture, fix the authored x/z position instead of widening the probe.
- When teleporting a pooled `Rigidbody` object, set the transform and `Rigidbody.position`/`rotation` together, then call `Physics.SyncTransforms`. Placement raycasts must skip colliders under the object itself, or the object can land on its own old collider instead of the floor.

- Find humanoid bone groups with `Animator.GetBoneTransform` and `Transform.IsChildOf`, not by name substrings. In Mixamo rigs every bone path starts with `Armature`, so a `Contains("Arm")` filter matches the whole skeleton.
- A shadow-only twin of a first-person body should copy the whole IK-solved pose and differ only in bone scale (the collapsed head). Twin arms left on locomotion hang inside the visible torso and cast dark patches onto the visible body.
- A first-person player's own hand-held light should cull the shadow-only twin's layer (`Light.cullingMask`). The beam starts at hip height, so looking down puts the twin's legs in front of it, and the shadow near plane clips them into jagged slivers on the visible legs.

- When a spectator camera stays under a first-person rig, store its previous world position and rotation separately. Reading the camera transform back each frame feeds parent sway and corpse movement into the follow smoothing.
- Procedural audio loops made from random noise cannot be crossfaded into a clean loop after the fact: the wrap jump is only smeared, not removed. Build the noise periodic by construction instead - a circular noise table whose length divides the loop exactly, one-pole filtered with warmup laps - and put every sine partial on a whole number of cycles across the loop.

## Related

- [[Unity API traps]]
- [[Unity]]
