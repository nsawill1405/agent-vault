---
title: Blockbench
type: memory
tags:
  - memory
  - 3d
  - blockbench
  - tooling
---

# Blockbench

Tested lessons for driving the Blockbench desktop app and exporting its models.

- Launch Blockbench 5.2.4 for automation with `--userData <scratch dir> --remote-debugging-port=<port>` and connect over CDP. Pass the project file path as the last argument; a separate userData directory gives a clean second instance.
- Do not set `replMode: true` on CDP `Runtime.evaluate` when awaiting an async IIFE. It returns `{}` before the promise settles; `awaitPromise: true` and `returnByValue: true` without `replMode` return the resolved value.
- Assign cube faces after `.init().addTo(group)`. A `faces` payload passed to `new Cube(...)` loses its `texture` values before init; set `cube.faces[face].uv` and `.texture` yourself, then call `Canvas.updateAllFaces()`.
- For a `Mesh`, `origin` is its world position, not just a rotation pivot. Build vertices around zero and set `origin` to the world center, or use absolute vertices with `origin: [0,0,0]`. Supplying absolute vertices and a world `origin` doubles the position.
- Export `.bbmodel` with `Codecs.project.compile({ editor_state: true })` after selecting edit mode and framing the model. Without `editor_state` the saved file has no camera and opens with the default 16-unit framing, which fills the viewport with a limb.
- Blockbench's stock glTF export writes `render_mode = 'emissive'` textures as ordinary base-color maps. Post-process the glTF/GLB to add `emissiveTexture`, `emissiveFactor` and `KHR_materials_emissive_strength` if the model should glow in external viewers.
- For custom-mesh Blockbench models, treat the GLB validator and a fresh Blockbench open as separate checks: the validator caught zero errors on a file that still opened on a bad camera until editor state was saved.

## Related

- [[Memory Index]]
- [[3D asset generation]]
- [[FormFrame]]
