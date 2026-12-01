---
type: code-node
project: Sea Hunter
tags:
  - code-graph
  - sea-hunter
---

# Sea Hunter Reload System

Reloading is progressive: rounds seat one at a time instead of the whole magazine appearing after one timer, so partial reloads are proportionally faster. Server owned - the `Ammo` attribute increments per round and the client plays a click per increment. The counter UI must treat the attribute as the only truth, because layering its own timed refill animation on top double counted everything.

## Links

- guns consume and refill through [[Sea Hunter Weapons]]- the panel renders the live ammo count of [[Sea Hunter Item Panel]]