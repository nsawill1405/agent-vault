---
name: local-3d-generation
description: "Use when installing or running Hunyuan3D, TRELLIS, or MyMeshy locally on an NVIDIA GPU. Covers CUDA/PyTorch versions, extension builds, low-VRAM ordering, and tested quality traps."
triggers:
  - user
  - model
allowed-tools:
  - read
  - grep
  - glob
---
# Local 3D generation

Tested on a Tesla T4 with 15 GiB VRAM, Python 3.11 and CUDA 12.4.

## Setup

1. Check the GPU first with `nvidia-smi`. Do not upgrade or reinstall the driver.
2. Use torch 2.5.1 and torchvision 0.20.1 from the CUDA 12.4 wheel index. Pin `accelerate==1.1.1` before installing other ML packages; newer accelerate releases can pull a CPU-only or incompatible torch upgrade.
3. Build CUDA extensions with a real CUDA toolkit. The `nvidia-cuda-nvcc-cu12` wheel does not include `nvcc`; install the CUDA 12.4 runfile toolkit into `/opt/cuda-12.4` or use an existing toolkit.
4. Compile extensions with `CUDA_HOME=/opt/cuda-12.4`, `TORCH_CUDA_ARCH_LIST=7.5` on a T4, and `uv pip install --no-deps --no-build-isolation <path>`.
5. For TRELLIS on CUDA 12.4 use `spconv-cu120` and xformers. If `flash_attn` is absent, set `SPARSE_ATTN_BACKEND=xformers` and `ATTN_BACKEND=xformers` before importing `trellis`.
6. TRELLIS rendering needs `nvdiffrast`, `diffoctreerast` and mip-splatting's `diff-gaussian-rasterization` compiled locally. Its default swin attention path does not need the missing upstream `vox2seq` extension.
7. Hunyuan texturing needs `custom_rasterizer` and `mesh_processor` compiled from `Hunyuan3D-2/hy3dgen/texgen`.

## Running on 15-16 GB

1. Keep only one model family resident at a time. Unload SDXL, Hunyuan shape, Hunyuan paint and TRELLIS between stages; 15 GB can run them sequentially but not as a resident set.
2. When unloading a model inside a generation function, delete local variables that still reference it before `torch.cuda.empty_cache()`; assigning `self.model = None` is not enough.
3. Reduce Hunyuan shape output before painting. A 295k-face mesh stalled in CPU UV unwrapping; after reduction to 40k faces, painting completed in 54 seconds at a 9.66 GiB peak.
4. Extract TRELLIS GLBs with `simplify=0.95` or a similar reduction before xatlas. Unsimplified output is about 586k faces and parametrization is impractical; simplified extraction took 23 seconds and peaked at 10.5 GiB.
5. Preserve small disconnected mesh parts during cleanup. TRELLIS meshes can contain hundreds of real components, so a proportional 2% component threshold deletes horns, limbs and surface pieces.
6. Respect alpha channels in reference images. Do not run rembg again over an already-cut-out image; a second u2net pass can remove thin wings and dark outlines.
7. Preserve adapter-native UVs and textures when the adapter already returns them. Re-unwrapping and closest-point rebaking fragmented TRELLIS meshes smears texture across wings, horns and floating parts.
8. Use 512 or 1024 texture size for smoke tests. TRELLIS image-large generation itself took about 18 seconds at 12 sampling steps on the T4; a 24-step, 1024px human test completed end-to-end in about 88 seconds at a 10.8 GiB peak.

## Verification

Run direct smoke tests before testing a harness such as MyMeshy:

- Hunyuan shape-only should produce a valid GLB.
- Hunyuan paint should return UVs and an image-capable material.
- TRELLIS should return UVs and a `PBRMaterial` after `postprocessing_utils.to_glb`.
- Confirm `nvidia-smi` memory falls back near the CUDA-context baseline after each stage.
