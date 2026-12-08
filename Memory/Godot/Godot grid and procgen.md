---
title: Godot grid and procgen
type: memory
tags:
  - memory
  - godot
  - procgen
  - pathfinding
---

# Godot grid and procgen

Grid pathfinding, enemy routes, tunnels, and seeded generation traps.

- For tower-defense paths on a tile grid, mark barricades in `AStarGrid2D` as walkable with a high `set_point_weight_scale`. Enemies go round when there's another route and chew through when there isn't, with no special case.
- `AStarGrid2D.get_id_path(from, to, true)` returns a partial path when the goal is cut off, so a non-empty path doesn't prove the goal is reachable. Flood-fill from the goal to test reachability, for example before choosing enemy spawn points.
- To spread enemies over alternative routes, give each a route number. Raise the weight of earlier routes' cells (`set_point_weight_scale`), pick one cell unique to the new route as a waypoint, and restore the weights. Don't repath against the penalties every tick, or enemies flip between tunnels.
- On a 4-connected grid, a random-walk tunnel carver must fill the corner cell of each diagonal step, or the tunnel can't be walked.
- `Array.shuffle()` and `pick_random()` use the global RNG, so seeded world gen must pick with its own `RandomNumberGenerator` (`randi_range` plus `pop_at`).
- Keep gameplay drops on a separate seeded `RandomNumberGenerator` from layout and reward offers. Otherwise a variable drop roll changes every later offer even when the player makes the same seed and choices.

## Related

- [[Godot]]
