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

Armour and accessories: previewing them on the real rig, fit, and William's style choices.

- Preview wearables on Roblox's own grey R15 block rig, never an invented player model (stated). No Studio session is needed: `RobloxStudio.app/Contents/Resources/content/avatar/unification/R15.rbxm` lists all 15 MeshPart ids, sizes and joints, and `https://assetdelivery.roblox.com/v1/asset/?id=<id>` returns each mesh without a login as `version 2.00`. The stock face is `content/textures/face.png`.
- Block rig measurements with feet at y = 0: limbs are 1 x 1 studs with 0.067 chamfers, the head is a 0.6 radius cylinder centred at y 4.5, and the torso is 2 x 2 x 1. A footprint with corner radius 0.15 at a 0.034 offset lands flush on those chamfers and flickers; use 0.1.
- The arms sit flush against the torso and the legs touch, so cuffs and boots must grow outwards. A chest strap that runs to the side of the torso looks plugged into the arm guard; end it behind the belt instead.
- Split a set into one mesh per R15 part, named after the part, and test it on the stock walk. Animation `507777826` downloads from the same endpoint as a KeyframeSequence, and each joint is `Part1 = Part0 * C0 * pose * C1:Inverse()`.
- Close the inside of cuffs and boots and give boots a sole. The walk lifts the feet far enough to show an open underside.
- William's armour direction: no studs, bold readable shapes, and light coverage that leaves the face, chest, hands and thighs clear so players' avatars stay the focus (stated). He liked the toadstool set: glossy red caps, sculpted gills, veined leaves and stitched leather.

## Related

- [[Roblox]]
- [[Roblox characters and camera]]
- [[Roblox meshes and rendering]]
- [[3D asset generation]]
