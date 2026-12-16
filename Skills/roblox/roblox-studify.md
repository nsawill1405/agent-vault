---
name: roblox-studify
description: "Use for stud-style Roblox maps, buildings and props: studded plastic, pastel palette, tree, hill and water recipes, no gaps or z-fighting."
type: skill
tags:
  - skill
  - roblox
source: https://github.com/zriptic/roclicks-skills
license: MIT
---

# Stud-style Roblox building

Build Roblox maps, buildings, props and scenery in the modern stud-style look: bright Plastic bricks with studs on every face, chunky silhouettes and lots of small detail. Use it for stud, studded, brick, chunky or retro builds, for any request to build something without a named style, and for recreating a reference image as a stud-style build. Skip it for flat low-poly, SmoothPlastic or realistic PBR builds the user explicitly asks for.

The written rules say what to do. The reference dataset (142 images at https://roclicks.gg/assets#stud-references) shows what done looks like. Open 3-6 gallery images that match the job before building, and read `references/style-notes.md` (it supersedes older rules) plus `references/INDEX.md`. When a rule and an image disagree on look and feel, the image wins; flag structural contradictions to the user.

## Core workflow
1. **Survey the place first** with `execute_luau`: the MaterialService variant roster, ground height, existing geometry. Never guess coordinates.
2. **Maps get a blockout pass**: named placeholder volumes in one `Blockout` model, screenshot, hand to the developer, wait for their edits, then re-survey.
3. **Build** with one Luau script or `execute_luau`: anchored parts under one named root Model, nested Models per section and prop, `ChangeHistoryService:SetWaypoint` for undo.
4. **Run the mandatory QA and polish pass**: screenshots from several angles plus player height, the coplanar sweep, gap and clipping checks, then the detail pass. Fix and recapture until clean.
5. **Remakes and reference images**: run forensics first (crop, sample colours, count studs) and diff the result against the reference until the differences list is empty.

## Rules to know first
- `Plastic` on every part. Studs on all faces via MaterialService variants (`Universal`, `StudsNoGrid`, `Weld`, `Studs`) by role, or SurfaceTypes where missing. Neon is a thin accent only, never a body.
- 0.1-stud grid, 15 degree rotations, a 5-stud character as the ruler. Rectilinear parts only: no MeshParts or ball foliage, stepped roofs.
- No gaps and no clipping between separate things. Seams bury by overlap plus a 0.0001 offset on touching parts, checked on every axis. Never inset a part to stop z-fighting.
- Colours come from the references: high-key pastel, 5-8 colours per zone including an accent.
- Detail on everything, but functional tycoon pieces (buttons, pads, conveyors) stay simple.

## Guide map
| Guide | Read when |
|---|---|
| `references/guide/01-orientation-and-references.md` | First: references, style basics |
| `references/guide/02-materials-and-surfaces.md` | Materials, stud patterns, neon, exceptions |
| `references/guide/03-grid-and-rotation.md` | Grid, rotations, placement checks |
| `references/guide/04-scale-and-proportion.md` | Door, furniture, prop sizes |
| `references/guide/05-shape-language.md` | Massing, roofs, unions, part classes |
| `references/guide/06-fit-and-depth.md` | Gaps, seams, doors, glass, relief |
| `references/guide/07-color.md` | Palette, flowers, windows, water tint |
| `references/guide/08-blockout-checkpoint.md` | Map blockout handover |
| `references/guide/09-construction-buildings-and-trees.md` | Houses, stepped roofs, trees |
| `references/guide/10-construction-joins-and-clipping.md` | Clipping, joins, cables, curves |
| `references/guide/11-construction-scenery-and-props.md` | Grass, rocks, hills, fences, towers |
| `references/guide/12-construction-altitude-and-water.md` | Map elevation, rivers, waterfalls |
| `references/guide/13-construction-site-logic-and-planning.md` | Roads, parking, zone maps |
| `references/guide/14-construction-facades-paths-and-detail.md` | Facades, paths, detail pass |
| `references/guide/15-quality-bar-and-scene-craft.md` | Quality bar, scene craft, small props |
| `references/guide/16-scripting-pattern.md` | brick() Luau pattern, Models |
| `references/guide/17-reference-forensics.md` | Remaking a specific build, self-diff |
| `references/guide/18-converting-a-reference-image.md` | Any image as a stud-style build |
| `references/guide/19-building-via-studio-mcp.md` | Studio MCP survey, build, QA loop |
