---
type: code-node
project: Sea Hunter
tags:
  - code-graph
  - sea-hunter
---

# Sea Hunter Weapons

Flintlock, blunderbuss and cutlass. Shared modules in `ReplicatedStorage/Items/Shared` cover ammo, sounds, targeting and hit prediction; per-weapon server controllers validate and apply shots. The flintlock pierces up to several parts per shot, the blunderbuss fires pellet spreads. Both stamp a per-shot feedback group into damage calls so merged numbers read per target. Weapon audio pins every asset in permanent warm sound instances - preload then destroy loses the cache within seconds and the first shots of a cylinder lagged 0.3 seconds behind the click.

## Links

- server controllers apply hits through [[Sea Hunter Damage Service]]- shot groups control merging in [[Sea Hunter Damage Popups]]- gun ammo is owned by [[Sea Hunter Reload System]]- equipped tools are displayed by [[Sea Hunter Item Panel]]