---
title: Unity HDRP
type: memory
tags:
  - memory
  - unity
  - hdrp
  - rendering
---

# Unity HDRP

High Definition Render Pipeline lighting, materials and capture traps.

- HDRP Linux players do not support OpenGLCore. Set the Linux graphics API to Vulkan before batch player builds.
- HDRP fixed exposure is an EV100 value, so larger values darken the frame. Dense fog can still black out a town at 70-150 metres even when lights work; tune `meanFreePath` and captures together.
- HDRP light intensity is physical. Set `Light.lightUnit` to the design unit (Lumen for point/spot, Lux for directional), then store the value with `LightUnitUtils.ConvertIntensity(light, value, fromUnit, LightUnitUtils.GetNativeLightUnit(light.type))`. Writing lumens straight into `Light.intensity` makes the light about 4 pi times too bright because intensity is stored in the native unit.
- HDRP Lit procedural textures tile with triplanar mapping: `_UVBase = 5` (triplanar), `_ObjectSpaceUVMapping = 0`, `_TexWorldScale`, then `HDMaterial.ValidateMaterial(material)`. Textured smoothness comes from the mask-map alpha remapped by `_SmoothnessRemapMin/Max`, not `_Smoothness`.
- For transparent HDRP Lit materials use the public `HDMaterial.SetSurfaceType(material, true)` plus `_BlendMode`, `_ZWrite` and `renderQueue = 3000`, then `HDMaterial.ValidateMaterial`. Hand-set keywords without validation render opaque.
- Scaled primitive cubes stretch their UVs with the object scale. Build box meshes whose UVs are written per dominant normal (one UV unit per metre) so triplanar-less materials stay uniform across sizes.
- When remapping imported model materials onto a procedural library, only remap materials whose `AssetDatabase.GetAssetPath` ends in the model extension (`.glb`). Scene-builder materials are `.mat` assets; remapping everything flattens the procedural library into solid fallbacks.
- HDRP batch captures need several warm `camera.Render()` calls before the screenshot or exposure and ambient probe state lag behind. Particle systems do not advance in edit mode: call `particles.Simulate(seconds, true, true)` before capturing.
- HDRP contact shadows ignore the light shadow type: the contact-shadow mask only reads `useContactShadow`, so shadowless fill lights still cast contact shadows. Opt in per light only where `LightShadows` is not None.
- Never flatten Unity primitive cylinders into thin discs with extreme non-uniform scale for HDRP ground details: they render black even under direct light. Generate flat meshes with explicit upward normals instead. Dark "water" albedos read as holes at night because they only mirror the black sky; wet patches need a base color close to the surrounding surface and moderate smoothness.
- Interior point lights inverse-square to near black within a few metres at a night-tuned fixed exposure. Cheat with a shadowless bounce light at room centre plus small practical lights (embers, lanterns) instead of raising the key light, which blows out nearby surfaces.
- Alpha-textured detail on transparent HDRP glass multiplies base colour times texture colour: dark tints erase bright detail textures. Tint near-white and let the texture carry the colour.
- glTF imports bake all mesh vertices in model space with flat root-level nodes and no pivots. Rotating a part transform swings it around the model origin. Regroup parts under runtime pivot GameObjects positioned from mesh bounds (joint estimates), reparenting with worldPositionStays, before animating.

## Related

- [[Unity rendering and UI]]
- [[Unity]]
