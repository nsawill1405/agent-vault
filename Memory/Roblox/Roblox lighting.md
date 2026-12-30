---
title: Roblox lighting
type: memory
tags:
  - memory
  - roblox
  - lighting
---

# Roblox lighting

Matching a place's light to a painted art style. Measured from Studio captures with `LightingStyle` set to `Soft`.

- For hand-painted textures add a `ColorGradingEffect` with `TonemapperPreset = Retro`. The default tone mapper darkens and saturates, so steel painted `#4E6585` came out as `#324F7E`. Retro gave `#425370`.
- When William sends a picture for its mood, match how it lights things and keep a normal sky. Copying the dark background behind a studio shot read as a broken black sky, and he asked for it fixed (stated).
- `Atmosphere.Haze = 10` covers the default skybox at any time of day, so an early afternoon sun can light the map under a dark sky. Hide the sun with `Sky.CelestialBodiesShown = false`. Around 2 leaves the sky blue with a soft horizon.
- `Atmosphere.Decay` colours the horizon opposite the sun and small changes swing it a long way. With the Retro tone mapper `#F2C070` gave pink, `#D9E08C` green and `#ECD88A` a neutral warm haze.
- The haze pushes its colour a long way. A neutral grey gives a strong blue sky, and the brown `#4C443D` gives charcoal. Tune it by measuring the result, not by picking the colour you want.
- `EnvironmentDiffuseScale` tints shade with the skybox even when haze hides it. Set it to 0 for neutral shade.
- `GeographicLatitude = 0` never lights walls that face north or south. Around 40 does.
- Every Studio MCP `screen_capture` is also saved as a PNG without an extension in `~/Library/Roblox/tmp-capture-storage`. Put parts in known colours in front of the camera and read the pixels back to compare settings.
- For throwaway preview scenery in Edit mode, set `Archivable = false` on its folder so it can't be saved, and destroy it when done.
- Dynamic `Clouds` under `Terrain` beat swapping the skybox when the painted palette matters. Under r2d's bright Retro lighting, cover `0.68`, density `0.30` and colour `#8E9CB2` gave shaded broken cloud, while white or density `0.34` blew out into a flat white blanket. Leave `Atmosphere.Glare` at `0.25`; dropping it to `0.12` turned the warm horizon grey.

## Related

- [[Roblox]]
- [[Roblox meshes and rendering]]
- [[Roblox Studio MCP]]
