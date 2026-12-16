## Mesh verification scripts

| Script | Answers |
|---|---|
| `check_colours.py` | Does the colour map's ACTUAL pixels match the spec hexes? This is the gate for the linear/sRGB trap - a paint pass once shipped every map at half brightness, asking `#969BA0` and writing `#4E545A`, with no metric noticing. Sample the file, never trust the lighting |
| `check_prop.py` | What fraction of a built prop's VISIBLE surface is the thing you meant it to be |
| `landmarks.py` | Dump a mesh's landmarks with the head end STATED, not inferred |
| `zprofile.py` | Per-height slice - how wide is the mesh at each point along its length. Print the whole profile BEFORE writing a rule about its shape; three verifier rewrites came from picking an extreme instead of a landmark |
| `finish_creature.py` | Centre a creature on its own mass, export, and MEASURE the result |
| `measure_set.py` | Every `<asset>/out/low.glb` of a batch against its brief in one table: over budget, span off, open edges |
| `compare_sheet.py` | Two colour maps on the same mesh, same views and light, for a before/after |
