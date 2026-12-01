---
type: code-node
project: Sea Hunter
tags:
  - code-graph
  - sea-hunter
---

# Sea Hunter Entity System

Entities are anything with health that is not a player: creatures, bosses, training dummies. Definitions live in `ServerStorage/Entities/Definitions/`, one module per entity kind, and `EntityService` auto-registers them at boot. Health is server-authoritative and replicated to clients as `Health`/`MaxHealth` attributes on the model, which is what every client visual reads. Kills, respawns and phase changes all run through the service, so nothing else owns entity lifetimes.

## Links

- all damage routes through [[Sea Hunter Damage Service]]- creatures are entities with extra brain and motion layers [[Sea Hunter Sea Creatures]]- plates read the replicated health attributes of [[Sea Hunter Entity Health Plates]]- spawn time styling rolls on [[Sea Hunter Rare Entity Styles]]