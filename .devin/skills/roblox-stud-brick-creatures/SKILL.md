---
name: roblox-stud-brick-creatures
description: "Use for molded-stud, brick-built Roblox creatures: plan, model, colour and review toy-like theme mash-ups."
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
# Roblox stud-brick creatures

Make collectible Roblox creatures with chunky faceted toy masses, tone-on-tone square studs on structural faces, large cartoon faces, flat saturated colour blocks and one theme object fused into the silhouette. Read `references/style-sheet.md` first. It covers the seven reference models, palettes, stud dimensions, face recipes, brief templates, build order and quality gate.

## Core rules

- Use one mash-up per model: an animal body plan plus one theme that supplies a large silhouette anchor, motif family and accent colour.
- Push one or two proportions 1.5 to 2.5 times past natural size. Build 5 to 9 primary masses from boxes, wedges, tapered prisms and broad plates. No smooth spheres or realistic sculpting.
- Use one stud pitch: `height / 34`, clamped to 0.2 to 0.5 studs. Pads take the host colour. Foot 50 percent of pitch, relief 13 percent, edge margin 23 percent. Facets under two studs stay smooth.
- Keep eyes, sockets, mouths, teeth, claws, tusks, glow and inlaid motifs smooth. Motifs sit 0.04 to 0.08 stud proud and exclude studs underneath.
- Colour by role: 45 to 55 percent base, 20 to 25 percent secondary, 10 to 20 percent light, 8 to 15 percent accent, under 10 percent ink and glow. Use matte plastic, never near-black bodies or shiny gold.
- Build the face from two or three large shapes per eye and a clear brow angle. Check the eyes and mouth at 100 pixels and the outline at 64 pixels.
- Put stars, diamonds, fat spots, flowers, checker bands, spirals, lightning or cracks on landmarks. Repeat 2 to 4 times and leave 65 to 75 percent of structural area open for studs.

## Workflow

1. Read `references/style-sheet.md` and fill its concept card.
2. Sketch 2 to 3 black thumbnails at 64 pixels. Keep the clearest action line, theme anchor and hero feature.
3. Block out in studs, front at negative Z, feet at Y = 0. Fix silhouette from five views before colour.
4. Facet the masses and integrate the anchor at 20 to 30 percent of silhouette height or width. Leave main facets wide enough for two studs.
5. Block colour and build the face. Check greyscale separation, add motifs and trim, then stud structural faces. Cull hidden, buried and joint-clipping sites. Keep glow smooth.
6. Run the style sheet's quality gate. Fix failures in order: silhouette, face, colour, motifs, studs.
7. Keep named parts and pivots. For crowds, bake the stud cell into a tiling normal map in `SurfaceAppearance`; run the Z-fighting check after geometry edits.

## Build routes

- `roblox-3d-model` for headless Blender builds and the procedural painter.
- `roblox-studify` for part-based Studio builds, stud material variants and the meshlab normal-map kit.
- `roblox-studio-mcp` for placement, lighting or screenshots in Studio.
- Do not copy the reference characters. Use the sheet's rules or its three original concept seeds.
