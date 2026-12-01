---
type: code-node
project: Sea Hunter
tags:
  - code-graph
  - sea-hunter
---

# Sea Hunter Boat Carry

The system that glues a standing player to a moving boat. Deck contact rays can only see the boat, so a world visible center ray confirms the character is actually supported by the deck - piers and beaches used to false positive because the scan was blind to them and the footprint reaches 5-7 studs out. Fresh contact needs the deck within 0.6 studs of foot level; a generous 2.65 stud band keeps contact through wave bobbing once established. Leaving the helm grants a 4 second grace that bridges reacquisition, dropping the moment the player leaves boat bounds or touches water.

## Links

- carries players on the decks of [[Sea Hunter Boats]]