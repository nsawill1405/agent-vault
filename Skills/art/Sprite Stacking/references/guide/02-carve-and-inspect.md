# 2. Carve and inspect

Paths are relative to the skill folder, the directory two levels above this guide.

`scripts/views_to_slices.py` needs Python 3 with Pillow and NumPy. It removes the background (transparent or flat), strips the 1px view outlines, quantizes to one shared palette, carves the slices, and writes a check sheet and a standalone viewer.

```bash
python3 scripts/views_to_slices.py views.png slices.png \
  --slices 36 --shade 0.2 --preview check.png --html viewer.html
```

| Flag | Default | When to change it |
| --- | --- | --- |
| `--slices N` | auto (36 if the SIDE view is taller than 64 px, else native) | 15-20 chunky, 32-48 hi-bit, native height for drawn sheets, `0` keeps the sheet's raw pixels |
| `--order` | `auto` | `auto` picks TOP and SIDE by matching proportions (TOP length = SIDE length, TOP width = FRONT width, SIDE height = FRONT height); reading order wins ties. `reading` forces TOP, SIDE, FRONT, BACK |
| `--round` | off | Towers, balloons, pots, bottles: clips each slice to the ellipse its SIDE and FRONT spans describe. Leave off for fins, wings and boxes |
| `--bevel N` | `0` | `1`-`2` chamfers harsh 3-axis outer box corners after visual-hull carving without eroding flat walls or thin 1-2 px antennas/fins |
| `--side-nose` | `left` | `right` if the SIDE view faces right |
| `--top-nose` | `auto` | Auto reads car cabins. Pass `down` for anything that is not a vehicle, and `up` or `down` if it flips a car |
| `--shade` | `0.2` | 0.12-0.15 for richly shaded views, 0.25 for flat ones, 0 for none |
| `--colours` | `24` | 32-48 for detailed liveries, `0` to keep every colour |
| `--bg-tol` | `28` | Raise a little if JPEG noise leaves a fringe |
| `--dark-thresh` | `70` | `0` to keep outlines on very dark silhouettes |
| `--normals PATH` | *(none)* | Save a matching smoothed 3D normal-map slice strip PNG for real-time directional lighting & specular glints |
| `--emissive PATH` | *(none)* | Save an auto-detected luminous accent mask strip PNG (headlights, taillights, screens, lamps) |

For **articulated multi-part subjects** (opening doors, lifting hoods, folding wings with child weapon pods, 3-segment legs, rotating turrets, spinning wheels), build each moving sub-assembly with `scripts/articulate.py` (`VoxelVolume`, `export_part`, `write_rig_manifest`) and render every part into one shared depth-buffered 1x art-pixel pass using exact local hinge pivots `(px, py, pz)` before tracing the single outer 1px outline. Never interleave separate 2D draws of overlapping hinged parts without a depth buffer. Pass `parent="parent_name"`, `limits=(min_deg, max_deg)`, and `initial_angle=...` on child parts so multi-joint chains (`pod -> wing -> fuselage`, `tarsus -> tibia -> femur -> body`) compose recursively in `rig.json` and `rig_viewer.html`.

`VoxelVolume` includes vectorized sculpting primitives and a per-voxel material channel (`MAT_MATTE`, `MAT_SATIN`, `MAT_CHROME`, `MAT_GLASS` → optional `{name}_materials.png` packing ID, roughness, and metallic): use `loft` (streamlined fuselages, hulls, tree trunks, hollow interiors), `tapered_limb` (banded spider legs, gun barrels, branches with joint bulbs), `ellipsoid` (organic abdomens, canopies, radomes), `mirror_x` (guaranteed bilateral symmetry), `rrect_prism` (rounded shells, hollow bezels, curved tapers), `foliage_tuft` (organic moss/ivy/canopy clumps), `engrave` (vents, speaker grilles, panel seams), `apply_patina` (smooth weathering without noise blocks), `bevel_edges` (outer corner chamfers), and `compute_cavity_ao` (subtle recessed-crevice darkening). For razor-sharp screens, watch dials, floating cards, or fine logos that must never crack under 3D tilt, attach crisp 2D planes via `export_decal()` (inverse-mapped into the shared `zBuf`; see `references/engines.md`). Before animating any rig, run:

```bash
python3 scripts/articulate.py rig.json --check --atlas --preview rig_check.png --html rig_viewer.html
```

`--check` audits strip dimensions, parent-child DAG cycles, floating hinge pivots (`> 2.5` voxels from self or parent), 1px blinking runs, ground-contact `Z`, and accidental rest-pose overlaps. `--atlas` packs all parts vertically into 1–4 shared `atlas_*.png` sheets (`rig.json["atlas"]`) so browsers and `rig_viewer.html` load an entire multi-part rig in a handful of decodes. `--preview` renders a watertight multi-axis inverse-mapped check sheet (`3/4 (+32°)`, `Side`, `Top`, `3/4 (212°)`, `Posed + Pivots`, `Slice Spread`, `Exploded`, and `1:1 Delivery Light/Dark`). Open `rig_check.png` and look at it before coding motion. For explosions, muzzle stars, tire smoke, ground-effect dust, fire, shockwaves, or water ripples that match the pixel grid, generate crisp binary-alpha 1px-outlined strips with `python3 scripts/vfx.py --out vfx/ --preview vfx_check.png` and depth-test them into `zBuf` via `blitVfxFrame()` in `scripts/runtime.js`. `rig_viewer.html` renders the rig with the same watertight multi-axis inverse-mapped rasterizer, recursive parent-child transforms, `limits`-bounded hinge sliders, live `Slices` spread (`1.0x–2.6x`), decals, explode, Studio/Midnight toggle, and Record 360°.

Open `check.png` and look at it right after carving: all four extracted views, an 8-angle 360° seam sweep, 1:1 light/dark delivery-size readability tiles, and the exploded view. Do this before writing any integration code. `viewer.html` opens in a browser with Turntable, **Scene** (Living Diorama: Neon Street / Meadow Island with procedural stacked props + multi-PNG prop drops), Slice scan, Exploded, and **Play** modes (Drive through infinite Street/Meadow/Grid worlds, Wind, Shatter), live Time of Day (Day → Sunset → Night with auto-emissive glow and projected 3D shadows), **Weather** (Rain with wavy wet reflections & ripples, Snow with `normZ` snow-cap accumulation), 16-direction PNG export, and one-click **Record 360°** WebM turntable capture.

Because `viewer.html` is a single self-contained file with all slices inlined, if the user asks for a shareable link, confirm the file first (never upload unprompted) and publish it to any static host they prefer (GitHub Pages, Cloudflare Pages, Netlify Drop, or `deed.page`).
