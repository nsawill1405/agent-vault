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

- Use one mash-up per model: an animal body plan plus one theme that supplies a large silhouette anchor, motif family and accent colour. Every new model gets a new animal and a new colour scheme; never reuse the previous creature's body plan or palette.
- Push one or two proportions 1.5 to 2.5 times past natural size, but respect the animal's real length-to-height ratio. Build 5 to 9 primary masses from boxes, wedges, tapered prisms and broad plates. No smooth spheres or realistic sculpting. Long animals such as an alligator need a long snout, a visible multi-bend tail and a length near three times their height.
- Use one stud pitch: `height / 34`, clamped to 0.2 to 0.5 studs. Apply the real classic Roblox Studio studs texture from `studs.dds` as a tinted tile at one UV cell per stud. Put studs on every structural side: whole-cell grids on axis-aligned faces and continuous triplanar UVs on chamfers, corners, prisms, fins, caps and fused surfaces, or, on the Cinderback route, planar per-facet UVs in model units at one pitch (about ten studs across the snout) with facets under 0.58 cells sent to the flat field. Do not model studs as geometry and do not leave faces blank. Keep smooth exceptions untextured. Rule 4a has the extraction, crop and tint levels.
- Same-colour parts must read as one mesh. Route A: boolean-union per material, re-project triplanar UVs and bake crease-weighted normals around 64 degrees so 54.7-degree chamfers blend softly while 90-degree edges stay crisp (rule 3a). Route B: the Cinderback finish, where hard-normal lofts, horns and flat-sided blades keep their authored facets and planar UVs, then merge by material at load with mirrored winding corrected (rule 3b). Root every tooth, fang, claw, spike and bolt inside its host; never delete the bevels to hide seams.
- When a showcase reference ships its source, port its kit and finish rather than approximating it. Cinderback's `shape`, `rings`, `loft`, `horn`, `patch`, `loftZ` and `bladeX` helpers, per-facet stud UVs, warm key plus cool fill and rim, 20-tap depth AO, 12-tap ink contour and FOV 29 camera are the tested route for hero creatures. Rule 3b covers the kit, plate layering, eye turrets, jaw layers, framing and turntable fit.
- Prevent z-fighting in the generated mesh itself, for every creature. Every generator ends with `assembleCheckedCreature()`: run `assertGeometry()` on the authored pieces before fusion and again on the single merged mesh before render or export. Never use `polygonOffset`, depth tricks, relaxed tolerances or random vertex nudge; fix the construction that produced the overlap. Each creature keeps a `scripts/test-geometry.mjs` (`npm run test:geometry`). Rule 3c has the pipeline, tolerances, fixes and raycast debugging.
- Keep eyes, sockets, mouths, tongues, tooth rows, glow and inlaid motifs smooth; teeth can share a smooth ivory such as `fff2d2/s` while claws and large surfaces stay studded. Eyes are always black and white: white sclera, black pupils and ink sockets, never tinted or glowing. Motifs sit 0.04 to 0.08 stud proud and exclude studs underneath.
- Colour by role: 45 to 55 percent base, 20 to 25 percent secondary, 10 to 20 percent light, 8 to 15 percent accent, under 10 percent ink and glow. Use matte plastic, never near-black bodies or shiny gold. Keep glow off the eyes.
- Build the face from two or three large shapes per eye and a clear brow angle. Check the eyes and mouth at 100 pixels and the outline at 64 pixels. For an open jaw, keep the dark interior box inside the jaw and snout volumes and seat the lower teeth on the jaw rim so both rows read.
- Put stars, diamonds, fat spots, flowers, checker bands, spirals, lightning or cracks on landmarks. Repeat 2 to 4 times and leave 65 to 75 percent of structural area open for studs.

## Workflow

1. Read `references/style-sheet.md` and fill its concept card.
2. Sketch 2 to 3 black thumbnails at 64 pixels. Keep the clearest action line, theme anchor and hero feature.
3. Block out in studs, front at negative Z, feet at Y = 0. Fix silhouette from five views before colour.
4. Facet the masses and integrate the anchor at 20 to 30 percent of silhouette height or width. Leave main facets wide enough for two studs.
5. Block colour and build the face with black-and-white eyes. Check greyscale separation, add motifs and trim.
6. Run the stud pass. Cinderback route: planar per-facet UVs in model units at one pitch, flat field for tiny facets, smooth eyes, mouth, tongue and glow markings. Part-built route: whole stud cells on axis-aligned faces and triplanar UVs on chamfers, prisms, fins, caps and fused surfaces.
7. Fuse, guard and finish. Route A: boolean-union each material group, re-project triplanar UVs, bake crease normals around 64 degrees and merge into one multi-material mesh. Route B: assemble through `assembleCheckedCreature()` so the geometry guard passes on the source pieces and on the merged mesh, keeping hard normals, UVs and mirrored winding, then render through the depth AO and ink composite. Check that same-colour overlaps show no outlines, no stray planks or floating bevel bars appear, and the bevels catch light.
8. Run the style sheet's quality gate. Fix failures in order: silhouette, face, connectivity, colour, motifs, studs. Inspect a studs-off thumbnail, then all views with studs on, and run `test:geometry`, `test:fusion`, lint, build and smoke.
9. Keep named parts and pivots. For crowds, bake the stud cell into a tiling normal map in `SurfaceAppearance`; run the Z-fighting check after geometry edits. Frame the longest axis in every view, check portrait phones, and while the turntable runs pull the camera back with orbit azimuth and keep the target offset aligned to the current screen-right so profile angles never cross captions or clip the tail.

## Build routes

- `roblox-3d-model` for headless Blender builds and the procedural painter.
- `roblox-studify` for part-based Studio builds, stud material variants and the meshlab normal-map kit.
- `roblox-studio-mcp` for placement, lighting or screenshots in Studio.
- Do not copy the reference characters. Use the sheet's rules or its three original concept seeds.
