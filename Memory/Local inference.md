---
title: Local inference
type: memory
updated: "2026-12-04"
tags:
  - memory
  - mlx
  - macos
  - splash
  - qwen
---

# Local inference

Lessons from running local models on William's M4 Pro with 24 GB. William prefers MLX over `llama.cpp` on Apple Silicon (stated).

- A generic DFlash2 drafter paired with a ternary 2-bit model made decoding slower, from 22.9 to 15.6 tok/s. Ternary QAT drops draft acceptance, and stock 2-bit `quantized_matmul` re-reads the weights per verified row. Use the model's own bundled MTP head instead.
- For `prism-ml/Ternary-Bonsai-2.5-27B-mlx-2bit` on `mlx_vlm.server`, the fast setup was compiled Hadamard rotations, a 2-bit `simdgroup_matrix` verify kernel for 4 to 16 rows, the bundled `mtp/mtp-v2-head.safetensors`, `block_size = 2`, `prefer_requested_block_size = False` and `MLX_VLM_DRAFT_BLOCK_SIZE = 5`. That reached 25 to 35 tok/s in about 8 GiB.
- Tensors loaded on the main thread before `uvicorn.run` crash the first request with `There is no Stream(cpu, 0) in current thread`. Load them and call `mx.eval` inside the model loader on the worker thread.
- Set `APC_ENABLED=1` before importing `mlx_vlm.server.app` to turn on prefix caching across chat turns.
- OrcaBonsai 2.5 27B is controlled by `~/Library/LaunchAgents/com.williamnorth.orcabonsai-25-27b.plist` with `RunAtLoad` and `KeepAlive`; killing the Python process alone makes launchd restart it. Use `launchctl bootout gui/$(id -u)/com.williamnorth.orcabonsai-25-27b`, and use `launchctl disable` to keep it off across logins.
- Ollama's macOS background login item is `com.ollama.ollama`. `launchctl disable gui/$(id -u)/com.ollama.ollama` matches the Login Items switch and can be checked with `launchctl print-disabled gui/$(id -u)`.
- Qwen4-35B-A3B counts as about 57B params for memory: 35B main weights, a 20B PLE n-gram table (lookup-only rows at layer 2) and a 2B MTP. No quant fits in this Mac's 24 GB (the smallest GGUF, UD-IQ1_S, is 21 GB and MLX 3-bit is 25 GB), and mlx-lm does not stream experts from the SSD, so on this Mac it is GGUF only, partially resident, however small the quant. Serve it with Splash 1.7.6 or newer: `--expert-memory` and `--ple-memory` default to auto, which stream both from the SSD. The PLE table streams almost free because access is a frequency-skewed row lookup; the routed experts are the real per-token cost.
- Splash pairs Qwen4-35B-A3B with `RadixArk/Qwen4-35B-A3B-Dflash2` on its own, acceptance about 4.1 to 4.7 tokens a cycle greedy, ahead of the model's bundled MTP. That is a target-trained draft, so the generic-drafter failure with the ternary Bonsai does not apply.
- Verified 24 GB Mac numbers for Qwen4-35B-A3B (M6 mini, Splash 1.7.6, DFlash2 on): UD-Q4_K_M streamed 46 tok/s decode, 42 at 124K context, prefill about 1,283 tok/s at 124K; UD-IQ2_M mostly resident 121 tok/s. The M4 Pro has 1.6x the M6's memory bandwidth but the same SSD speed, so expect better where the quant is mostly resident and about the same where streaming-bound.
- Qwen4-35B-A3B UD-Q4_K_M and the RadixArk draft sit in the standard HF cache already. Run: `splash serve --model unsloth/Qwen4-35B-A3B-GGUF:UD-Q4_K_M --port 8200 --persistent-cache`. Boot out the other model servers first (flint, orcabonsai and the rest): they already pressure the 24 GB, and Splash plans its expert store smaller when memory is short.
- Concurrent lanes on an SSD-streamed MoE barely scale throughput: measured 46 to 61 tok/s aggregate at 4 lanes (1.33x), against 1.7-2.3x for in-RAM models, because SSD bandwidth is shared and each lane routes to different experts. Splash `/status` reports how many lanes the memory plan actually holds as `memory_plan.budget.concurrent_requests` (1 on this Mac as first configured); `--language-only` frees the 0.9 GB vision tower, and closing heavy apps before startup gives the planner room for more lanes.

## Related

- [[Memory Index]]
