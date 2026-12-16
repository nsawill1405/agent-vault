---
name: sprite-stacking
description: "Use for fake-3D rotatable pixel art, sprite stacking, voxel-style sprites or turntables: carve 4 views, render in Canvas, Godot, Unity, Phaser."
triggers:
  - user
  - model
allowed-tools:
  - read
  - edit
  - grep
  - glob
  - exec
---
# Sprite stacking

An object is a horizontal strip of flat top-down slices, ground slice on the left, roof on the right. Draw them bottom to top, each rotated by the same angle, squashed vertically for camera pitch, and lifted 1 px per slice. One small sheet gives every angle in crisp pixels.

Never ship a stack you have not rendered and looked at. Paths below are relative to this skill's folder (the folder holding this `SKILL.md`).

## 0. Pick the path

```
What do you have?
├── Slice strip PNG or MagicaVoxel layer export ──▶ Step 3 (Render)
├── 4-view sheet (top, side, front, back) ────────▶ Step 1 gate ─▶ Step 2 (Carve)
└── A prompt or an idea ──────────────────────────▶ Step 1 ─▶ Step 2 ─▶ Step 3
```

In an existing project, read the renderer first: engine, pixel scale, how sprites are drawn and sorted, which objects turn. Fit the stack into that renderer. Never add a second canvas or render pipeline.

## Workflow and non-negotiables

1. **Sheet first.** Get four orthographic views in one 1x4 row: TOP (front points down), SIDE (front points left), FRONT, BACK, on flat white. Check orientation, matching proportions, hard edges, hidden cavities and the Lessons table before slicing. Full tiers, prompt and gate: `references/guide/01-get-sheet.md`.
2. **Carve and look.** Run `scripts/views_to_slices.py` (Pillow and NumPy). Open `check.png` and `viewer.html` before writing integration code. For articulated parts use `scripts/articulate.py` and open `rig_check.png`. Flags and model workflow: `references/guide/02-carve-and-inspect.md`.
3. **Render bottom to top with two numbers.** `spacing = 1.0` screen px and `squash = 0.75` for angled top-down; nearest filtering; symmetric rotation centres; y-sort whole stacks by their ground point; bake static stacks; outline the finished stack once, not per slice; keep smooth motion in floating-point screen pixels and snap once at the final blit. Full loop, advanced motion and the effects rules: `references/guide/03-render.md`.
4. **Done when it reads at delivery size** in the finished scene, the attachment and response hold in motion, and every check in `references/guide/04-done.md` passes.
5. **When a stack comes out wrong**, fix the cause in the slicer/runtime or add a rule to the Lessons table: `references/guide/05-lessons.md`.

## Guide map

| File | Read when |
| --- | --- |
| `references/guide/01-get-sheet.md` | Choosing a sprite tier, writing the sheet prompt, drawing four views, or running the sheet gate. |
| `references/guide/02-carve-and-inspect.md` | Running `views_to_slices.py` / `articulate.py`, checking outputs, viewers, VFX strips or rigs. |
| `references/guide/03-render.md` | Implementing the render loop, engine integration, physics-driven stacks, wheels, planets or traced motion. |
| `references/guide/04-done.md` | Before handoff, as the acceptance checklist. |
| `references/guide/05-lessons.md` | Before carving and whenever a stack looks wrong. |
| `references/engines.md` | Wiring the renderer into web Canvas, React, Godot, Unity or Phaser. |

Companion tools: `scripts/views_to_slices.py`, `scripts/articulate.py`, `scripts/vfx.py`, `scripts/runtime.js`, `scripts/viewer.html`, `scripts/rig_viewer.html`, the upstream MIT `LICENSE` and `UPSTREAM_COMMIT`.

Source: Adapted from [danielwh2/sprite-stacking](https://github.com/danielwh2/sprite-stacking) at commit `4293ace`. The exported skill folder carries the upstream MIT license, slicer, viewers, runtime and engine notes.
