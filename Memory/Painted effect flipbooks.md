---
title: Painted effect flipbooks
type: memory
tags:
  - memory
  - vfx
  - threejs
  - game-art
---

# Painted effect flipbooks

Tested lessons from the shooting effects for the painted shotgun and pistol: SVG drawings packed into 4 x 4 sheets and played as sprites in three.js.

- To make effects match bevelled low-poly models, build bursts from folded shards that share their edges, with one lit half, one shaded half and a bright outline. Free-standing spikes or a regular star read as clip art.
- Let one drawing cover the whole life of a burst: move every shard's root towards its own tip, so the solid shape splits and shrinks outwards. Leave out shards shorter than about five outline widths, or they stay behind as white specks.
- Draw every random number when the shot is planned and make each particle's pose a pure function of time. Pausing, rewinding, repeatable screenshots and tests then come for free.
- Give every flipbook all sixteen cells and save single pictures as separate files. Roblox plays the whole grid, so it cannot use a sheet that holds two clips.
- Check cell borders at the exported size too. A tip that was clear of its edge at 2048 touched it at 1024.
- Spread edge colours about 16 px out under the transparent pixels of exported PNGs. `sharp` leaves them black, and engines that filter before applying alpha show that as a dark outline.
- Painted models with `MeshBasicMaterial` ignore three.js lights. Add muzzle light in `onBeforeCompile` as a screen blend on the finished colour, and cap it at about half strength so pale artwork does not burn out.
- When a cloud copies the same sheet several times, flip half of the copies left to right. A small random turn alone still shows the repeat.

## In Roblox

Measured in Studio with these sheets on `ParticleEmitter`s.

- `Size` draws twice as big as the number, and `Drag` halves the speed that many times a second.
- `VelocityParallel` puts the right side of the picture in front. `VelocityPerpendicular` needs `EmissionDirection` Back or it comes out mirrored, and shows nothing when it points exactly up or down. Neither shows at `Speed` 0, but 0.01 is enough.
- Turn `FlipbookBlendFrames` off for drawings with an outline. It shows two frames at once.
- `PreloadAsync` isn't enough for the first shot. A picture only turns sharp after it has been on screen, so hold each one in front of the camera too faint to see.
- Anything lying along the barrel is only a line from behind the shooter. Face it to the camera and turn it to the angle of the shot on screen.

## Related

- [[Memory Index]]
- [[Painted model viewer]]
- [[3D asset generation]]
- [[Game asset generation]]
