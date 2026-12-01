---
type: code-node
project: Sea Hunter
tags:
  - code-graph
  - sea-hunter
---

# Sea Hunter Boats

Each player gets one boat of every type, spawned around workspace templates. The server never moves boat parts - it simulates state and publishes attributes, while clients run the smooth motion and reconcile toward server state. Boats have hull health; creature bites and rams tear chunks out through `BoatRamHook`. Wave heights come from the shared sampler so server physics and client visuals agree.

## Links

- buoyancy samples the wave field of [[Sea Hunter Ocean]]- standing aboard is tracked by [[Sea Hunter Boat Carry]]- sharks ram and the eel breaches through [[Sea Hunter Sea Creatures]]