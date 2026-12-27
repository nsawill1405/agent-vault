---
title: Painted model viewer
type: memory
updated: "2026-12-27"
tags:
  - memory
  - threejs
  - web
---

# Painted model viewer

Lessons from the single-file three.js viewer for the painted shotgun and pistol.

- A headless photo booth that takes many shots in one page must reuse one `WebGLRenderer`: Chrome allows about 16 live WebGL contexts and `dispose()` alone does not release them. Dispose each shot's geometries, materials and textures in a `finally`.
- When a picker swaps an asynchronously loaded model, swap only after the load reports the requested paint is applied and is still wanted. A superseded load that resolves early otherwise swaps in an invisible model and the page goes blank while the newer paint decodes.
- Detect double taps by distance as well as time; two quick taps on different parts of the model are not a double tap.
- Give a no-WebGL picture fallback its own accessible label instead of promising zoom keys it does not handle.
- T3 Code's `html_preview` and `html_render` refuse pages over 25 MiB. AVIF at quality 47 halved the pre-rendered pictures compared with WebP at 78, with no visible loss.
- Centre a deep scene by its projected edges from the angle it is mostly seen from. Centring its bounding box leaves it lopsided in perspective.
- `GLTFLoader` wraps a model in an extra group, so `scene.children` misses meshes that code adds next to its parts. Use `traverse`, and break the fix once to see the new test fail.

## Related

- [[Memory Index]]
- [[3D asset generation]]
- [[Three.js WebGPU pixel art]]
- [[Painted effect flipbooks]]
