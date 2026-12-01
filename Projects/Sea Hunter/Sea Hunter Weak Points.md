---
type: code-node
project: Sea Hunter
tags:
  - code-graph
  - sea-hunter
---

# Sea Hunter Weak Points

Weak points are named parts on creature models (head, gills, eyes) carrying multiplier attributes that damage math reads. Client side, `Creatures/WeakPointIcons` draws pixel art bullseye targets over them, pulsing gently and flashing yellow when hit. Icons show within 80 studs, but stay visible at any range while the creature targets you or for thirty seconds after you land a hit - the same visibility rule the health plates follow.

## Links

- multipliers are applied during hit resolution in [[Sea Hunter Damage Service]]- weak hits turn the crosshair red through [[Sea Hunter Hit Marker]]- visibility rules match those of [[Sea Hunter Entity Health Plates]]- icons are anchored per frame by the animator in [[Sea Hunter Creature Animation]]