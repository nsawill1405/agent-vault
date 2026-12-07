---
title: Godot rendering and audio
type: memory
tags:
  - memory
  - godot
  - rendering
  - audio
---

# Godot rendering and audio

2D rendering, lighting, sound, and event-driven presentation traps.

- A `CanvasModulate` darkens everything on its canvas layer, so night lighting with `PointLight2D` needs the HUD on its own `CanvasLayer`. Use `light_mask` bits so the lantern lights only nearby layers.
- A `PointLight2D` lamp washes out daylight scenes. Scale its `energy` with the same depth factor that darkens the `CanvasModulate`, so it's 0 at the surface.
- Godot reads a WAV's `smpl` loop point on import, and treats the loop end as the first sample past the loop. Write the frame count, not the last sample index.
- To let sound, effects and UI react to gameplay without touching it, add a static event hub (`static var` holding a RefCounted with one `happened(event, at, data)` signal, event names as constants) and reset it when a run starts. It works with preload-only scripts, unlike an autoload.
- A negative `z_index` on a sprite can put it behind an opaque world drawn by another default-z node. Keep local effects at `z_index = 0` or positive and use child order for layering.

## Related

- [[Godot]]
