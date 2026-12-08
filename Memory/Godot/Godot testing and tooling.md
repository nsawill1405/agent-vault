---
title: Godot testing and tooling
type: memory
tags:
  - memory
  - godot
  - testing
---

# Godot testing and tooling

Headless checks, test harnesses, and project tooling traps.

- Godot exits 0 when a script fails to parse. Grep the output of `--headless --quit-after 60` for `SCRIPT ERROR|Parse Error` instead of trusting the exit code.
- Compare progression before and after with the same simulator, clock and seeds against each worktree. A purchase may initialize a wall-clock feature and consume RNG rolls. Reset both its state and those rolls before initializing it with simulated time.
- On X11, split one virtual display into two logical monitors with `xrandr --setmonitor` to test multi-monitor placement. Read the window geometry after the window manager finishes mapping and placing it.
- Headless Godot cannot screenshot. Run under `xvfb-run` with a `--script` that loads the main scene, waits about 150 frames, then saves `get_viewport().get_texture().get_image()`.
- Without `rsvg-convert`, preview SVG art with a small Godot `--script` that calls `Image.load_svg_from_string()` and saves a PNG.
- Meters filled by fixed float steps can stop just short of 1.0 (0.3 + 7 × 0.1 = 0.9999…). Test against `1.0 - 1e-6`, not `1.0`.
- When testing weighted random tiers, compare single entries of each tier, not tier totals: four uncommon entries at weight 10 roll as often as one common at 40.
- Test files that define `static func run(t)` are modules called from `tests/run_tests.gd`. Running one with `--script` hangs because it never quits, so check which files are entry points before running them.
- A `--script` test runner whose script, or anything it preloads, fails to compile never calls `quit()`, so Godot hangs instead of failing. Wrap test runs in `timeout` in CI and locally.
- Headless `await process_frame` loops run far faster than real time, so a smoke test that waits frames for timers or creature movement sees almost nothing happen. Set `Engine.time_scale` and await `create_timer(seconds).timeout` instead.
- Running the Mono Godot build (especially windowed) can rewrite `project.godot`: it drops `gdscript/warnings/inference_on_variant` and `window/size/resizable`, adds a `[dotnet]` section and expands input events. Check `git diff project.godot` after every run. The Mono build also refuses Web exports.
- Under Godot's dummy audio driver (headless), a sound still playing at quit leaks and prints "resources still in use", which trips `^ERROR:` checks. Skip `play()` when `AudioServer.get_driver_name() == "Dummy"`.
- When parallel workers each own part of a Godot project, give each its own `git worktree` so their `.godot` import caches and `.uid` files don't collide. Commit shared new files (and their `.uid`) on the base branch before branching, or each worktree generates a different uid.
- In a `SceneTree` `--script`, nodes added to `root` from `_init` never get `_ready`, because the root isn't in the tree yet. Start tests with `process_frame.connect(_run, CONNECT_ONE_SHOT)`.
- To check that code prints no errors, subclass `Logger`, override `_log_error`, and register it with `OS.add_logger`. Remove it with `OS.remove_logger` afterwards.
- On a GPU VM where the X server started before the NVIDIA driver, Godot can still report `llvmpipe`. Run windowed visual checks with `__GLX_VENDOR_LIBRARY_NAME=nvidia`; Godot then reports `NVIDIA - Tesla T4` when the driver is bound.

## Related

- [[Godot]]
