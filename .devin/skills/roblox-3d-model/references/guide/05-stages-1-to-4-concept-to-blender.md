## Stage by stage

### 1-2. Concept image, then verify

```bash
python scripts/concept_image.py --prompt "a weathered brass steampunk revolver" --out work/concept.png
python scripts/concept_image.py --preset creature --prompt "a Holstein dairy cow" --out cow.png
```

Default backend is **FLUX.1-schnell on the official HuggingFace Space**, which
needs no credentials and is Apache-2.0, so its output is clean for a commercial
game. Two measured things decide this stage:

- **Pollinations' anonymous tier now serves only `sana`.** `/models` returns
  exactly `["sana"]`, and asking for `flux` silently gets the small model with no
  error. That is why an early batch of sixteen came back malformed. It is the
  fallback of last resort now, not the default.
- **Anonymous FLUX is queue-limited.** First request 12s, the very next one
  refused with "No GPU was available after 60s". The backend retries with
  backoff; `HF_TOKEN` (free account) buys priority, and the old
  Kaggle image route is OFF (see the notice at the top).

The `--preset creature` framing is not cosmetic, and **a prettier picture can
make a worse mesh**. Hi3DGen reads an estimated *normal map*, not colour, so flat
vector-style art carries almost no shading to infer geometry from. The creature
preset asks for a shaded 3D toy render precisely to give the estimator gradients,
and pins the two failures that wasted a whole batch: all legs planted (the duck
and goose each generated standing on one leg) and no ground plane or scenery (the
pig generated on grass under a pink sky).

**Put the framing clauses at the FRONT of the prompt.** A CLIP encoder (SD, SDXL, FLUX's CLIP branch) keeps 77
tokens and silently drops the rest, negative prompt included; a 161-token prompt lost "one object, plain
background" and every image came back a scene (`references/traps.md` 27).

**For a creature, design before prompting:** decide what it is for in the game, give it one readable silhouette
(head first, a big mass against a small one), and describe the body shape in the prompt (an early cow came back
with horse proportions because nothing told the model otherwise).

**Then read the PNG yourself and answer four questions:**

1. Is it the object that was asked for?
2. Is it **one** object, with nothing else in frame?
3. Is the **whole** object visible, uncropped?
4. Is the background plain and separable from the subject?

Any "no" means regenerate with a corrected prompt or a new seed. This costs
seconds. Do not proceed on a "close enough".

### 3. Image to 3D on Hi3DGen

Hosted, not local: Hi3DGen needs a 16GB NVIDIA GPU, and without one (for example a card with
less VRAM, or no CUDA) local generation is impossible rather than merely slow. Kaggle is
OFF (see the notice at the top), so that leaves the Space:

**Kaggle: OFF. Do not use it.** See the notice at the top. `kaggle_run.py` now
stops with that message instead of running.

**The HuggingFace Space (the only stage-3 route now).** `python scripts/image_to_3d.py --image
work/concept.png --out work/high.glb`, one asset per call; for a batch, write
`<outdir>/<asset>/high.glb`. Free ZeroGPU is **300 GPU-seconds per
day** against a generation of minutes, which is one or two meshes. Fine for a
few hero assets, not for a set of sixteen (use Kiln or T0+ for the rest).

Expect a GLB of roughly 600k faces and tens of MB. It also saves the
normal-bridge image the model produced internally, which is the best diagnostic
when a mesh comes back wrong: if the bridge is wrong, the concept was the
problem and no reseed will fix it.

### 4. Blender: decimate, unwrap, bake

One command, runs headless, no live connection:

```bash
"$BLENDER" --background \
  --python scripts/mesh_pipeline.py -- \
  --input work/high.glb --outdir work/out --target-tris 9000 --texture-size 1024 \
  --decimate-mode collapse --target-studs 4.0
```

It writes `low.glb`, `normal.png` and `report.json` with the real triangle counts.

- **`--decimate-mode` matters.** `collapse` for organic shapes, `planar` for hard
  surface. On a gun or a crate, `collapse` rounds off exactly the edges that should
  stay crisp.
- **The UV unwrap is the weak link**, not the decimation, and the dial is
  `--uv-margin`. It is charged **per island** and a generated mesh has many, so a
  margin that looks small eats the texture. Measured on the test shape at 1024px:
  margin 0.02 used **29%** of the UV square, 0.003 used **49%**, 0.001 used 51%.
  Default is 0.003. Raise it only if islands visibly bleed into each other; lower
  it and you gain almost nothing. `report.json` carries `uv_coverage`, and under
  0.25 means the padding is the problem, not the decimation.
- **The cage matters.** Too small and the bake misses geometry (black patches), too
  large and it picks up the wrong surface (smeared detail). `--cage-extrusion`
  auto-scales from the model size; only override it if the bake is visibly wrong.
