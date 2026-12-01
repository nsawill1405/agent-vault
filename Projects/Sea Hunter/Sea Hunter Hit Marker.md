---
type: code-node
project: Sea Hunter
tags:
  - code-graph
  - sea-hunter
---

# Sea Hunter Hit Marker

The crosshair flash the player sees when a hit lands. `Hud/Crosshair` listens for the `EntityDamaged` remote and flashes red when the hit was a weak point, white otherwise. It is purely a listener - nothing weapon-side knows it exists, which is why every weapon and creature hit gets the same feedback for free.

## Links

- hit events arrive from the EntityDamaged remote fired by [[Sea Hunter Damage Service]]- most hits it confirms are shots at [[Sea Hunter Sea Creatures]]- weak point hits flash red through the payload from [[Sea Hunter Weak Points]]