---
title: Roblox avatar wearables
type: memory
tags:
  - memory
  - roblox
  - characters
  - 3d
---

# Roblox avatar wearables

Armour, accessories and held weapons: previewing them on the real rig, fit, and William's style choices.

- Preview wearables on Roblox's own grey R15 block rig, never an invented player model (stated). No Studio session is needed: `RobloxStudio.app/Contents/Resources/content/avatar/unification/R15.rbxm` lists all 15 MeshPart ids, sizes and joints, and `https://assetdelivery.roblox.com/v1/asset/?id=<id>` returns each mesh without a login as `version 2.00`. The stock face is `content/textures/face.png`.
- Block rig measurements with feet at y = 0: limbs are 1 x 1 studs with 0.067 chamfers, the head is a 0.6 radius cylinder centred at y 4.5, and the torso is 2 x 2 x 1. A footprint with corner radius 0.15 at a 0.034 offset lands flush on those chamfers and flickers; use 0.1.
- The arms sit flush against the torso and the legs touch, so cuffs and boots must grow outwards. A chest strap that runs to the side of the torso looks plugged into the arm guard; end it behind the belt instead.
- Split a set into one mesh per R15 part, named after the part, and test it on the stock walk. Animation `507777826` downloads from the same endpoint as a KeyframeSequence, and each joint is `Part1 = Part0 * C0 * pose * C1:Inverse()`.
- Close the inside of cuffs and boots and give boots a sole. The walk lifts the feet far enough to show an open underside.
- The block foot has square corners. A rounded boot outline lets them poke through along the inside edge, where the boot has to stay thin, so keep that edge almost straight.
- To pose a two-handed gun on the block rig, place the gun first and solve both arms with two bone IK to palm points on the grip and pump. The left hand then follows the pump and both hands ride the recoil. Block hands cannot close, so sink the palms about 0.04 studs into the gun.
- Elbow directions decide whether that hold looks right. A random search scored on wrist bend, hands square to the barrel and parts cutting into each other beat tuning by eye. Result for a 4.2 stud shotgun, with its grip measured from the UpperTorso centre: 0.88 right, 0.38 down, 1.22 forward, turned 76 degrees across the chest, muzzle 12 degrees up, wrists bent 15 degrees or less.
- To point a held gun without bending the wrist, make the Tool's `Handle` a tiny invisible part at the grip and hang the gun off it on a `Motor6D`. Each client sets that motor's `Transform` after its arms are solved. Attachments for the muzzle go on the gun, not the handle.
- A two-handed hold that reaches on both the block rig and a short armed avatar: 3.8 stud shotgun, chest turned 60 degrees off the target, grip 1 right, 0.16 up and 0.25 behind the chest centre. With the chest square the left hand can't get to the pump. Lean the chest 40% of the way when aiming up or down.
- Stop the `Animate` script's `toolnone` track while a gun is posed in code, or Roblox sticks the right arm straight out.
- While someone aims and walks, turn the body toward where they're walking as far as the waist can twist (about 55 degrees) and walk backwards when that's closer. It avoids needing a strafe walk, and legs that cross.
- Aim the visible gun at a point at least 7 studs out, but aim the bullet at exactly what's under the crosshair. Sharing one point makes shots at arm's length miss.
- William's armour direction: no studs, bold readable shapes, and light coverage that leaves the face, chest, hands and thighs clear so players' avatars stay the focus (stated). He called the toadstool set (glossy red caps, sculpted gills, veined leaves, stitched leather) and the moth set amazing, and asked for a shotgun made the same way (stated).

## Related

- [[Roblox]]
- [[Roblox characters and camera]]
- [[Roblox meshes and rendering]]
- [[3D asset generation]]
