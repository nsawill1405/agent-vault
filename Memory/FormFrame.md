---
title: FormFrame
type: memory
tags:
  - memory
  - formframe
  - rust
  - cli
---

# FormFrame

Setup and smoke-test lessons for the model-generation CLI William prefers over Blender.

- On macOS, build FormFrame with `cargo build --release --offline` and install the CLI with `cargo install --path . --offline` from the repo root.
- `forma` and `retopo` `mode: "voxel"` need an external Forma CLI. The pinned Forma v0.4.4 release has no macOS asset, so clone `wrong-nebula/forma` at `2634f25098eb0bb8e44aa1da95f8e48b66496e2b` and run `cargo install --path crates/forma-cli --offline`.
- `cargo test --offline --release` passed 75 unit tests and 17 of 19 integration suites on macOS. `wave14_parallel_concurrency` fails because `tests/verify.py` uses Python `family="AF_PIPE"`, and `wave15_perf_and_scale` fails on `ctypes.WinDLL("kernel32")`; treat both as Windows-only test harness gaps.
- A good smoke test is a small `batch` job with `op: "forma"`, `op: "inspect"`, and `op: "shot"` run through `formframe batch --standalone --json job.json`. It writes the GLB, PNG, and receipts under `root_dir`.
- On Linux the same Forma commit installs with `cargo install --path crates/forma-cli`. Drive it from a script with `formframe submit --standalone --json -` and the job `{"op": "forma", "args": ["eval", "--strict", "--scene", "--out", "x.glb", "-"], "stdin": script}`, with `FORMFRAME_FORMA_BIN` set.
- Forma is Z-up and its GLB export is Y-up, so Forma +Y lands on Godot -Z. Prefix helper parts with `_` or `--scene` exports them as extra meshes.
- When copying FormFrame GLB positions straight into OBJ, Unity imports Forma `(x, y, z)` as `(-x, z, -y)`. Check an off-centre fitting against the imported vertices before placing moving parts. A symmetric housing hides the X flip.
- Forma `rot` values are degrees, and default cylinders run along Z. Rotating around Z only spins them; bend them with X or Y rotation, then inspect a render before integrating.
- Forma list comprehensions produce lists, not meshes. Use `array(count, step=(x,y,z))` for repeated slats, books, knobs or fins.
- Rebuilding every Forma model can rewrite unchanged GLBs. Commit regenerated binaries only for sources that changed, and revert the rest.

## Related

- [[Memory Index]]
- [[Workflow Preferences]]
- [[Agent tooling]]
