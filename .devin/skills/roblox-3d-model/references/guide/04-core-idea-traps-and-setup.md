## The one idea this skill is built on

**Verification is cheap at 2D and expensive at 3D.** A vision model can reliably
answer "is this a revolver, is it one object, is it facing the right way" from a
PNG. It cannot reliably answer that from a screenshot of a raw mesh. So the gate
goes at stage 2, where a bad result costs seconds and nothing else.

Everything downstream of the gate is deterministic. If the image is right and the
mesh comes back wrong, that is a seed problem, not a judgement problem: rerun.

**Never skip the gate to save time.** Skipping it moves the failure to the
expensive end, which is the difference between a thirty-second regenerate and a
dead hour.

## Read this first: six things that will bite

**0. A GLB imports as a triangle soup, and it poisons everything downstream.**
Measured while building this skill: glTF stores normals per corner, so Blender
splits every vertex on import. The test shape came in at **245,680 vertices and
welded back down to 40,962**. Nothing looks wrong, and then:

- `Decimate/Collapse` cannot collapse across disconnected faces, so it
  under-reduces while reporting success
- `Smart UV Project` gives every triangle its own island, the islands land
  sub-pixel, and the bake rasterises **nothing** - producing a valid, perfectly
  **flat** normal map

Every step exits 0. `mesh_pipeline.py` welds immediately after import (clear
custom split normals, then merge by distance) and the verifier asserts the weld
happened. If you ever write a second importer, do this first. Full account, and
the three wrong diagnoses that came before it, in `references/traps.md`.

**1. Hi3DGen returns geometry ONLY. No colour, no UVs, no texture.** Confirmed by
reading the Space's `app.py`: TRELLIS is called with `formats=["mesh"]` and is fed
the *normal* image, not the colour image. So:

- there is nothing to bake a base colour from, and a base-colour bake produces a
  flat grey PNG that looks like a bug and is not one
- `Smart UV Project` is mandatory, not optional cleanup
- **the colour has to come from somewhere else**: stage 4b paints it
  (`paint_texture.py`, the default); concept projection is the fallback

Advice to "bake base colour too if there is anything to capture" does not apply
here: there is definitively nothing. Plan the colour stage separately.

**2. The ratio is 60:1, and decimation alone cannot do it.** Hi3DGen gives about
600,000 faces. Roblox's hard cap is **20,000 triangles per MeshPart**, enforced at
upload, and the number that actually governs is **under 10,000**, because 20k is a
moderation ceiling and not a performance budget, and most of Roblox is mobile.
Collapsing 600k to 10k destroys exactly the detail that made the model good.
**Bake, do not discard**: decimate to 8-10k, then bake the 600k mesh's detail into
a tangent-space normal map and let lighting carry the geometry.

**3. The upload is `assetType: Model`, never `Mesh`.** The Assets API `Mesh` type
takes Roblox-native content only; `Model` accepts .fbx/.gltf/.glb. Getting it
backwards **presents as a permissions error**, so it burns time looking like an API
key problem. `scripts/upload_asset.py` refuses `Mesh` with that explanation.

**4. 1024 is the texture cap.** `SurfaceAppearance` maps are capped at 1024x1024
and larger source art is downscaled on upload. Bake at 1024. Baking at 2048 and
hoping costs bake time and buys nothing.

**5. In Roblox, an open edge is a hole and the front is -Z.** Roblox draws one side
of a face, so every generator asserts a closed mesh before export; a Blender -Y
front arrives as local -Z; real objects go in at 1 stud = 0.302 m; collision stays
on unless named walk-through. Each with its story: `references/traps.md` 7, 8, 26.

## Before the first run

| Variable | Needed by | Notes |
|---|---|---|
| `HF_TOKEN` | stages 1 and 3 | Raises the ZeroGPU quota above the signed-out floor and buys queue priority. Effectively required. |
| `CF_ACCOUNT_ID`, `CF_API_TOKEN` | stage 1 only | Cloudflare Workers AI. Preferred for images because it costs **no** ZeroGPU quota, leaving all of it for the mesh. |
| `ROBLOX_API_KEY` | stage 5 | Open Cloud key with Assets write. |
| `ROBLOX_USER_ID` or `ROBLOX_GROUP_ID` | stage 5 | Who the asset is created under (your own user or group id). |

`gradio_client` must be installed (`pip install gradio_client`). The Blender
commands below use `"$BLENDER"`: set the `BLENDER` environment variable to your
Blender 4.x executable (or put `blender` on PATH and use that). `batch.py` finds
Blender itself from `BLENDER`, then PATH, then the standard install folders.
Put your Blender path in `LOCAL.md` if you keep one, or export `BLENDER` in your shell.
