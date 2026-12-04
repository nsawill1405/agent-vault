---
title: Godot
type: memory
updated: "2026-12-04"
tags:
  - memory
  - godot
---

# Godot

Lessons from Godot 4 GDScript projects.

- Godot exits 0 when a script fails to parse. Grep the output of `--headless --quit-after 60` for `SCRIPT ERROR|Parse Error` instead of trusting the exit code.
- With warnings as errors, `var x := ui.some_method()` fails when the callee is untyped. Write the type: `var x: bool = ui.some_method()`.
- A helper object that takes its owner in `new()` must type the owner as `Node` when the owner is a `CanvasLayer`. `Control` is rejected.
- `Dictionary.duplicate()` preserves key and value types. Use an untyped dictionary literal to test malformed values from decoded saves.
- When splitting a big script with a Python script, check the line count before committing. A bad slice can repeat the file thousands of times. Restore with `git checkout <file>` and redo it.
- For click-through overlays, poll the mouse each frame and set `WINDOW_FLAG_MOUSE_PASSTHROUGH` to `not over_any_interactive_rect`. Include rectangles from `get_viewport().get_embedded_subwindows()` so an open `OptionButton` menu stays clickable beyond its parent panel.
- Cap `content_scale_factor` at `usable_height / view_height`. Otherwise high zoom on a high-DPI screen pushes the top of a bottom-anchored window off screen.
- Resize a scaled root window through `get_window().size`. On Godot 4.7 with X11, `DisplayServer.window_set_size()` changed the native bounds while the viewport still rendered at its previous size.
- A wrapping `Label` in a container collapses to zero width. Set `custom_minimum_size.x` to the smaller of the text width and the space available.
- Compare progression before and after with the same simulator, clock and seeds against each worktree. A purchase may initialize a wall-clock feature and consume RNG rolls. Reset both its state and those rolls before initializing it with simulated time.
- On X11, split one virtual display into two logical monitors with `xrandr --setmonitor` to test multi-monitor placement. Read the window geometry after the window manager finishes mapping and placing it.
- Rebuilding a container's children with only `queue_free()` leaves the old rows in the tree until the end of the frame, so `reset_size()` still counts them. Call `remove_child(child)` before `queue_free()`.
- When a node-entry listener connects button signals, check `pressed.is_connected(callback)` before connecting. Reparenting can trigger the listener again while the first connection is still active.
- To tell when a list panel needs rebuilding, keep a `duplicate(true)` of the data it last drew and compare it to the live data. Comparing child counts loops forever while freed rows are still in the tree.
- A focused `Button` takes Tab for focus cycling before `_unhandled_input` sees it. Read a Tab-bound action in `_input`, or set `focus_mode = FOCUS_NONE` on mouse-only buttons.
- When a button jumps within a `ScrollContainer` with `follow_focus` enabled, move focus to the destination too. Give the destination heading `FOCUS_CLICK` and call `grab_focus()` so Tab starts there without adding the heading to the normal Tab order.
- SVG UI art imported at `svg/scale=2.0` stays sharp on high-DPI screens. Divide the texture size by the same scale for layout, and set it in every new `.import` file.
- Headless Godot cannot screenshot. Run under `xvfb-run` with a `--script` that loads the main scene, waits about 150 frames, then saves `get_viewport().get_texture().get_image()`.
- To reveal the desktop in a transparent Godot window, stop drawing the background across the exposed area. Drawing a lower foreground shape over it leaves the old pixels above the shape.
- A `CanvasModulate` darkens everything on its canvas layer, so night lighting with `PointLight2D` needs the HUD on its own `CanvasLayer`. Use `light_mask` bits so the lantern lights only nearby layers.
- Without `rsvg-convert`, preview SVG art with a small Godot `--script` that calls `Image.load_svg_from_string()` and saves a PNG.
- Do not add per-frame wobble to a value that is also smoothed with `lerpf(value, target, rate * delta)`. The wobble feeds back and grows about `1 / (rate * delta)` times. Smooth a separate variable and add the wobble on output.
- Store progress separately from position when a timed route can change shape. Calling `inverse_lerp()` on the old position with the new endpoints can skip or replay part of the route.
- Run every GDScript suite listed in CI after changing a shared script signature. Starting the project or running the main suite can miss calls in standalone test scripts.
- Godot gives no warning when `theme_type_variation` names a type the theme does not define, and the control can render with no visible text. Check each variation string against the theme's type names.
- For click-driven minigames, record presses in `_input()` and consume them in `_process()`. Polling `Input.is_mouse_button_pressed()` misses quick clicks. Judge each click against the state the player saw before moving anything.
- Meters filled by fixed float steps can stop just short of 1.0 (0.3 + 7 × 0.1 = 0.9999…). Test against `1.0 - 1e-6`, not `1.0`.
- An autowrapped `Label` only gets its real height after one layout pass, so a new wrapped panel shows at the wrong size for one frame. Keep it at `modulate.a = 0.0` for its first tick; `reset_size()` does not fix it.
- Cooldowns that should outlast a relaunch, such as "one rare event per hour of play", belong in the saved state and count down with play time. A timer in the scene restarts on every launch.
- In idle games, when a perk changes what one worker earns in the live sim, add it to the analytic income formula too, or offline pay silently ignores it.
- Size a popup panel from the space it has (`Vector2(min(want_w, view_w - margin), toolbar_top - top_margin)`) and put long lists in a `ScrollContainer` with that height, so the panel fills the frame instead of growing off screen.
- When testing weighted random tiers, compare single entries of each tier, not tier totals: four uncommon entries at weight 10 roll as often as one common at 40.
- Test files that define `static func run(t)` are modules called from `tests/run_tests.gd`. Running one with `--script` hangs because it never quits, so check which files are entry points before running them.
- A script method named `_set`, `_get` or `_notification` overrides the engine's virtual and fails to parse with "signature doesn't match the parent". Give UI callbacks a specific name such as `_set_spot`.
- When the player can repurpose fixed slots (a pier spot becomes a wall), keep the slot plan as its own saved array and derive positions from it (`nth_spot(kind, k)`). Validate a loaded plan against what the save already owns, and rebuild it when it no longer fits.
- `draw_string()` ignores `HORIZONTAL_ALIGNMENT_RIGHT` or `CENTER` when width is -1, so the text starts at the given point and runs off screen. Measure it with `font.get_string_size()` and offset the position yourself.
- A negative width in `draw_texture_rect()` flips the texture within the original bounds. Keep the rectangle's position at its left edge when flipping.
- For a tether that bends around rock, use a wrapping rope (anchor, bend list, bell) on the collision polygons instead of a verlet chain. Add a bend at the vertex the swept segment hits, remove it when the winding sign flips, and keep it pure logic so it tests headless.
- A winch that shortens a free-paying spool must stop paying out while it runs. Otherwise any outward movement is paid back out each tick, and thrusting faster than the winch speed cancels it.
- Headless `await process_frame` loops run far faster than real time, so a smoke test that waits frames for timers or creature movement sees almost nothing happen. Set `Engine.time_scale` and await `create_timer(seconds).timeout` instead.
- For tower-defense paths on a tile grid, mark barricades in `AStarGrid2D` as walkable with a high `set_point_weight_scale`. Enemies go round when there's another route and chew through when there isn't, with no special case.
- A `PointLight2D` lamp washes out daylight scenes. Scale its `energy` with the same depth factor that darkens the `CanvasModulate`, so it's 0 at the surface.
- `AStarGrid2D.get_id_path(from, to, true)` returns a partial path when the goal is cut off, so a non-empty path doesn't prove the goal is reachable. Flood-fill from the goal to test reachability, for example before choosing enemy spawn points.
- To spread enemies over alternative routes, give each a route number. Raise the weight of earlier routes' cells (`set_point_weight_scale`), pick one cell unique to the new route as a waypoint, and restore the weights. Don't repath against the penalties every tick, or enemies flip between tunnels.
- On a 4-connected grid, a random-walk tunnel carver must fill the corner cell of each diagonal step, or the tunnel can't be walked.
- `Array.shuffle()` and `pick_random()` use the global RNG, so seeded world gen must pick with its own `RandomNumberGenerator` (`randi_range` plus `pop_at`).
- Running the Mono Godot build (especially windowed) can rewrite `project.godot`: it drops `gdscript/warnings/inference_on_variant` and `window/size/resizable`, adds a `[dotnet]` section and expands input events. Check `git diff project.godot` after every run. The Mono build also refuses Web exports.
- Under Godot's dummy audio driver (headless), a sound still playing at quit leaks and prints "resources still in use", which trips `^ERROR:` checks. Skip `play()` when `AudioServer.get_driver_name() == "Dummy"`.
- Godot reads a WAV's `smpl` loop point on import, and treats the loop end as the first sample past the loop. Write the frame count, not the last sample index.
- To let sound, effects and UI react to gameplay without touching it, add a static event hub (`static var` holding a RefCounted with one `happened(event, at, data)` signal, event names as constants) and reset it when a run starts. It works with preload-only scripts, unlike an autoload.
- When parallel workers each own part of a Godot project, give each its own `git worktree` so their `.godot` import caches and `.uid` files don't collide. Commit shared new files (and their `.uid`) on the base branch before branching, or each worktree generates a different uid.
- GDScript subclasses inherit constants, so redeclaring a parent constant in the child is a parse error. Preload shared constants only in the parent or use them through the parent type.
- On a GPU VM where the X server started before the NVIDIA driver, Godot can still report `llvmpipe`. Run windowed visual checks with `__GLX_VENDOR_LIBRARY_NAME=nvidia`; Godot then reports `NVIDIA - Tesla T4` when the driver is bound.
- A negative `z_index` on a sprite can put it behind an opaque world drawn by another default-z node. Keep local effects at `z_index = 0` or positive and use child order for layering.
