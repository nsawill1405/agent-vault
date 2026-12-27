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
- `Atmosphere.Haze = 10` covers the default skybox at any time of day, so an early afternoon sun can light the map under a dark sky. Hide the sun with `Sky.CelestialBodiesShown = false`.
- The haze pushes its colour a long way. A neutral grey gives a strong blue sky, and the brown `#4C443D` gives charcoal. Tune it by measuring the result, not by picking the colour you want.
- `EnvironmentDiffuseScale` tints shade with the skybox even when haze hides it. Set it to 0 for neutral shade.
- `GeographicLatitude = 0` never lights walls that face north or south. Around 40 does.
- Every Studio MCP `screen_capture` is also saved as a PNG without an extension in `~/Library/Roblox/tmp-capture-storage`. Put parts in known colours in front of the camera and read the pixels back to compare settings.
- For throwaway preview scenery in Edit mode, set `Archivable = false` on its folder so it can't be saved, and destroy it when done.

## Related

- [[Roblox]]
- [[Roblox meshes and rendering]]
- [[Roblox Studio MCP]]
