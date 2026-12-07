---
title: Godot gameplay simulation
type: memory
tags:
  - memory
  - godot
  - gameplay
---

# Godot gameplay simulation

Gameplay state, input, physics-adjacent motion, and simulation rules.

- Do not add per-frame wobble to a value that is also smoothed with `lerpf(value, target, rate * delta)`. The wobble feeds back and grows about `1 / (rate * delta)` times. Smooth a separate variable and add the wobble on output.
- Store progress separately from position when a timed route can change shape. Calling `inverse_lerp()` on the old position with the new endpoints can skip or replay part of the route.
- For click-driven minigames, record presses in `_input()` and consume them in `_process()`. Polling `Input.is_mouse_button_pressed()` misses quick clicks. Judge each click against the state the player saw before moving anything.
- Cooldowns that should outlast a relaunch, such as "one rare event per hour of play", belong in the saved state and count down with play time. A timer in the scene restarts on every launch.
- In idle games, when a perk changes what one worker earns in the live sim, add it to the analytic income formula too, or offline pay silently ignores it.
- When the player can repurpose fixed slots (a pier spot becomes a wall), keep the slot plan as its own saved array and derive positions from it (`nth_spot(kind, k)`). Validate a loaded plan against what the save already owns, and rebuild it when it no longer fits.
- For a tether that bends around rock, use a wrapping rope (anchor, bend list, bell) on the collision polygons instead of a verlet chain. Add a bend at the vertex the swept segment hits, remove it when the winding sign flips, and keep it pure logic so it tests headless.
- A winch that shortens a free-paying spool must stop paying out while it runs. Otherwise any outward movement is paid back out each tick, and thrusting faster than the winch speed cancels it.

## Related

- [[Godot]]
