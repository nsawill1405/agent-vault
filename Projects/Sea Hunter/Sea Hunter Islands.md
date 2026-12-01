---
type: code-node
project: Sea Hunter
tags:
  - code-graph
  - sea-hunter
---

# Sea Hunter Islands

Endless procedural islands from a shared pure function, so server and client agree without replication. The server rolls a random seed every boot and replicates it through the `IslandSeed` attribute, so every server gets a different ocean - layout debugging should record the seed. The server streams real collidable island parts near players and boats; clients render their own detail.

## Links

- shallow water calming reads the island field of [[Sea Hunter Ocean]]- shore avoidance measures distance to [[Sea Hunter Sea Creatures]]