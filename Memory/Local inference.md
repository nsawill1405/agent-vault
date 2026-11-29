---
title: Local inference
type: memory
updated: "2026-11-29"
tags:
  - memory
  - mlx
  - macos
---

# Local inference

Lessons from running local models on William's M4 Pro with 24 GB. William prefers MLX over `llama.cpp` on Apple Silicon (stated).

- A generic DFlash2 drafter paired with a ternary 2-bit model made decoding slower, from 22.9 to 15.6 tok/s. Ternary QAT drops draft acceptance, and stock 2-bit `quantized_matmul` re-reads the weights per verified row. Use the model's own bundled MTP head instead.
- For `prism-ml/Ternary-Bonsai-2.5-27B-mlx-2bit` on `mlx_vlm.server`, the fast setup was compiled Hadamard rotations, a 2-bit `simdgroup_matrix` verify kernel for 4 to 16 rows, the bundled `mtp/mtp-v2-head.safetensors`, `block_size = 2`, `prefer_requested_block_size = False` and `MLX_VLM_DRAFT_BLOCK_SIZE = 5`. That reached 25 to 35 tok/s in about 8 GiB.
- Tensors loaded on the main thread before `uvicorn.run` crash the first request with `There is no Stream(cpu, 0) in current thread`. Load them and call `mx.eval` inside the model loader on the worker thread.
- Set `APC_ENABLED=1` before importing `mlx_vlm.server.app` to turn on prefix caching across chat turns.
- OrcaBonsai 2.5 27B is controlled by `~/Library/LaunchAgents/com.williamnorth.orcabonsai-25-27b.plist` with `RunAtLoad` and `KeepAlive`; killing the Python process alone makes launchd restart it. Use `launchctl bootout gui/$(id -u)/com.williamnorth.orcabonsai-25-27b`, and use `launchctl disable` to keep it off across logins.
- Ollama's macOS background login item is `com.ollama.ollama`. `launchctl disable gui/$(id -u)/com.ollama.ollama` matches the Login Items switch and can be checked with `launchctl print-disabled gui/$(id -u)`.

## Related

- [[Memory Index]]
