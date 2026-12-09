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
- `Sprite2D` has no `blend_mode` property in Godot 4.7. Attach a `CanvasItemMaterial` with `CanvasItemMaterial.BLEND_MODE_ADD` for additive glow, smoke, or slash sprites.
- High-resolution raster art needs `CanvasItem.TEXTURE_FILTER_LINEAR` on the sprite or container and `Image.INTERPOLATE_BILINEAR` when resizing. Nearest filtering makes detailed hand-drawn art look noisy at gameplay scale.
- AI-generated transparent PNGs often look black-backed but have useful alpha. Process with the alpha channel, normalize faint background alpha to zero, and resize with premultiplied alpha to avoid dark halos.
- A full-screen `ColorRect` shader can sample `hint_screen_texture` for a paper-grain or vignette postprocess. Put it in its own high-layer `CanvasLayer` and keep the effect subtle because it affects gameplay and UI together.
- To hear headless audio on a VM, start `pulseaudio --start --exit-idle-time=-1`, load `module-null-sink`, run Godot with `--audio-driver PulseAudio`, and record the sink monitor with `parec`.
- A left-aligned `Label3D` hangs from its left edge, not its centre, and `width` only applies with `autowrap_mode` on. Place it at the left edge of the surface it's printed on, or its text runs off the side.
- When checking a generated noise loop for a seam click, compare the seam jump with the largest step inside the loop. An absolute threshold flags hiss for its own sample-to-sample noise.
- For push-to-talk, play an `AudioStreamMicrophone` into a muted bus with an `AudioEffectCapture` from startup, not on keypress, and set `buffer_length` to about 1 s. Starting the mic on keypress loses the first words, and the 0.1 s default buffer drops audio on slow frames. Needs `audio/driver/enable_input`.
- To test mic input headless, load a PulseAudio null sink, set its `.monitor` as the default source, `paplay` a WAV into the sink and run Godot with `--audio-driver PulseAudio`. Allow 1 to 2 s of `paplay` lag before you stop recording.
- Do not force `AudioStreamMicrophone` recording or `AudioEffectCapture` use under the headless Dummy audio driver. It can crash the process with heap corruption (`corrupted size vs. prev_size in fastbins`); use the PulseAudio null-sink setup for real input tests.
- `BaseMaterial3D.orm_texture` is meant for `ORMMaterial3D`. On a `StandardMaterial3D`, assign a Poly Haven ARM texture separately to `ao_texture` red, `roughness_texture` green and `metallic_texture` blue, and set `metallic = 1.0` so the metallic map is not multiplied away.
- Very low roughness in a spatial glass shader turns interior point lights into huge crisp discs on the pane. Keep `SPECULAR` low and make `ROUGHNESS` depend on the wet streaks; screen-texture refraction can carry the wet look without the lamp reflections.

## Related

- [[Godot]]
