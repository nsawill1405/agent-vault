---
name: roblox-3d-model
description: "Use when generating Roblox mesh props, weapons, creatures, vehicles or playable characters headlessly in Blender."
type: skill
tags:
  - skill
  - roblox
source: https://github.com/SyphoDev-yt/roblox-ai-skills
license: SyphoDev Roblox Skills free licence
---

# Roblox 3D models, headless

Generate game-ready 3D models for Roblox from text prompts, one asset or a batch. **Every model is built in headless Blender by default**: use Baku (`ba`, see [[Baku]]) when William asks for a self-made model and Baku is available, otherwise the direct bpy pipeline below. Before starting, ask whether to use Meshy (AI generation, spends credits) or self-made Baku/Three.js; if William says make it yourself or not to use Meshy, never call Meshy tools. Creatures from measured volumes against a reference picture (`references/creature-route.md`), hard-surface props, weapons, buildings, vehicles and furniture code-built in bpy from real components, foliage in bpy, all coloured by the procedural painter. Optional: Kiln for code-authored GLBs, or a generative pipeline (concept, Hi3DGen on Hugging Face, Blender weld, decimate, UV, bake). **Kaggle is OFF. Do not use it.** Use for any Roblox mesh, prop, weapon, animal, creature, vehicle or MeshPart, model sets, playable characters, triangle budgets, UVs, or uploads that fail like permissions.

## Core workflow

1. Route by shape class before any stage: creature, playable character, hard-surface, foliage, or optional generative/Kiln. Default: Blender code-built models.
2. Generative route only: concept image with `scripts/concept_image.py`; **read the PNG and gate it** on four questions; Hi3DGen via `scripts/image_to_3d.py`; `scripts/mesh_pipeline.py` decimates and bakes; paint with `scripts/paint_texture.py` (default; projection smears).
3. Into Studio with no upload: `scripts/export_for_studio.py`, `scripts/serve_assets.py`, then `references/studio_import.lua` in edit mode. Permanent: `scripts/upload_asset.py --asset-type Model` and `--asset-type Image`.
4. Batch: `python scripts/batch.py concepts|sheet|meshes|report|orient|paint|publish|studio` with `--manifest`. Run commands from this skill folder (holding `SKILL.md`, `scripts/`, `references/`), or pass full paths.

If `LOCAL.md` exists here, read it for tools and credentials; otherwise set `BLENDER` (or use `blender` on PATH), pass `--outdir`, and use environment variables only. `gradio_client` is needed for generative stages.

## Rules and defaults

- **Shape class first:** creatures use `references/creature-route.md`; playable characters `references/playable-character.md`; hard-surface props and buildings are bpy component builds; foliage is remeshed bpy primitives; hair is never generative.
- **Verification is cheap at 2D and expensive at 3D.** Never skip the concept gate.
- **Weld on import:** a GLB arrives as a triangle soup; `mesh_pipeline.py` welds first.
- **Bake, do not discard:** decimate 600k faces to 8-10k and put detail in a normal map. Roblox caps MeshParts at 20,000 tris, but the governing number is under 10,000; texture cap 1024.
- Upload `Model`, never `Mesh`; upload textures as `Image`, never `Decal` (a Decal id silently renders grey). Front is Roblox -Z; open edges are holes; 1 stud = 0.302 m.
- The painter palette comes from `--describe`; colours are pure albedo; never paint four curled arms around a centre.

## Guide files

| File | Read when |
|---|---|
| `references/guide/01-overview-and-kaggle-notice.md` | The Kaggle ban, pipeline diagram, what the skill makes. |
| `references/guide/02-status-and-texture-lesson.md` | What works, how stage 4b was fixed, measured assets. |
| `references/guide/03-shape-class-routes.md` | Routing by shape class; why generative is optional and wrong for hard surface. |
| `references/guide/04-core-idea-traps-and-setup.md` | The 2D-gate idea, six traps, environment variables before first run. |
| `references/guide/05-stages-1-to-4-concept-to-blender.md` | Stages 1-4: concept prompt and gate, Hi3DGen, decimate, unwrap, bake. |
| `references/guide/06-stage-4b-colour-painter.md` | Stage 4b: painting with `paint_texture.py`, projection fallback. |
| `references/guide/07-stages-5-6-upload-and-studio.md` | Stage 5b upload and traps; stages 5-6 no-upload EditableMesh into Studio. |
| `references/guide/08-run-a-whole-set.md` | `batch.py`, two ids per asset, sheet and orient gates, speed, spec generator. |
| `references/guide/09-verify-and-references.md` | `verify.py`, `verify_texture.py` and the upstream reference list. |
| `references/guide/10-fallback-ladder.md` | Tiers B to T0+ when a route is unavailable. |
| `references/guide/11-more-tools-and-quadrupeds.md` | Installers, GLB utilities, quadruped rig, gait and skinned-export chain. |
| `references/guide/12-mesh-verification-scripts.md` | Scripts that check colours, props, landmarks, profiles and measurements. |
