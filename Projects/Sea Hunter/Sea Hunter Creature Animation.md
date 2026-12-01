---
type: code-node
project: Sea Hunter
tags:
  - code-graph
  - sea-hunter
---

# Sea Hunter Creature Animation

Server creature motion is rigid pivoting; everything fluid is client side. `CreatureSwimAnimator` removes the weld rig locally and poses every part per frame with one BulkMoveTo, driven by per-species pose modules (sway, jaw, fins, corpse poses). Corpses float, rock with the wave normal and sink after a while. The bend system sways bodies along their length and supports a vertical arc driven by vertical speed, which is how the eel's tail follows through during a breach.

## Links

- animates the rigid server motion of [[Sea Hunter Sea Creatures]]- bullseye anchors are moved inside the same BulkMoveTo by [[Sea Hunter Weak Points]]- corpse bobbing samples wave height from [[Sea Hunter Ocean]]