---
title: Three.js WebGPU pixel art
type: memory
tags:
  - memory
  - threejs
  - webgpu
  - pixel-art
---

# Three.js WebGPU pixel art

Tested lessons from building objects with [[Dotta Experiments]] and its TSL materials.

- The Dotta starter needs `three` 0.188 or newer. On 0.187 WebGPU rejects the shadow material ("Color target has no corresponding fragment stage output but writeMask is not zero") and every object, the included katana too, renders black.
- Keep engraved patterns as a half-float picture of distances and threshold them in the shader. Rims stay sharp at any zoom. Fill it by visiting only the samples near each line; testing every sample against every line took 1.1 s at start, visiting took 0.12 s.
- A tone that sits exactly on a palette step turns into a dot pattern when the shadow map is uneven. Raise `normalBias` before touching the tones.
- Thin lines need a least width of one pixel through `fwidth`. Do not clamp that `fwidth` for a cutting edge, or it breaks into dots at a steep angle.
- Dark metal needs a lifted base tone and a cool rim light from behind. Without them it reads well face on and becomes one black lump as soon as the object turns.
- Count something round a closed tube only with a doubled seam column (u is 0 and 1 there). Sharing the first column makes the pattern run backwards through one strip.
- Give one art style its shapes through the same exported constants as the others. Shapes modelled twice drift apart with every later fix.

## Related

- [[Memory Index]]
- [[Dotta Experiments]]
- [[Game asset generation]]
