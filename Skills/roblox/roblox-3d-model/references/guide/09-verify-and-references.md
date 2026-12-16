## Verify before believing

```bash
"$BLENDER" --background --python scripts/verify.py
"$BLENDER" --background --python scripts/verify_texture.py
```

`verify.py` builds an 82k-triangle high-poly, runs the whole geometry stage on it,
and asserts on the outputs: the split import was detected and welded, triangle
count under budget, UVs exist, lie in range and cover enough of the texture, the
normal map is neither empty nor flat, the exported GLB re-imports at the reported
count. **19 checks.**

`verify_texture.py` uses **Suzanne**, because the test has to be able to fail: a
sphere looks the same from every side, so a view picker would score 100% while
being wrong. It renders her from a known direction as a fake concept and asks the
stage to recover that direction from silhouettes alone, then checks the colour
bake landed.

**Both suites pass as of 2026-08-24.** They fail loudly rather than exiting 0 on a
broken artifact, which they have already done twice: the flat-normal-map bug in
trap 0 was found by `verify.py` on its first run, and the left/right silhouette
ambiguity by `verify_texture.py` on its first run.

**And then look at the PNG.** The verifier checks that a normal map has variation;
it cannot tell you the seams are ugly. Code exiting 0 is not the artifact being
correct.

## References

- `references/traps.md` - every failure mode found so far, symptom first
- `references/licences.md` - the licence audit, what was read and when
- `references/example-manifest.json` - a batch manifest to copy (`--manifest`); names, studs, prompts, optional per-asset `tris`
- `scripts/export_for_studio.py` + `scripts/serve_assets.py` + `references/studio_import.lua` - the no-upload route into Studio
- `scripts/make_paint_spec.py` - measured landmarks + palette -> a first-pass spec
- `scripts/orient_sheet.py` - the head-end gate for a whole set in one image
- `scripts/render_check.py` - six views of a textured mesh, for judging by eye
- `scripts/paint_texture.py` - the painter, and `axes_probe.py` for object-space orientation
- `references/example-pig.paint.json` - a hand-tuned spec (solid colour)
- `references/example-cow.paint.json` - a GENERATED spec (patterned, patch scatter)
- `scripts/pair_sheet.py` - concept next to the mesh from both sides, the 4b eye check
- `references/playable-character.md` - HOW: a playable custom character (auto-setup, accessories, arm checks, colour styles)
- `references/kiln-route.md` - HOW: the hard-surface route with Kiln, run end to end to a Roblox-ready GLB
- `scripts/kiln_to_roblox.mjs` - Kiln GLB -> Roblox: -Z front, studs, one mesh per hex-named colour, 20k tri gate
- `references/example-rifle.kiln.js` - a worked hard-surface program
- `references/hard-surface-route.md` - WHY hard surface forks off this pipeline (its Claude Design route is superseded by Kiln)
- `references/studio-wire.lua` - insert, SurfaceAppearance, CollisionFidelity
