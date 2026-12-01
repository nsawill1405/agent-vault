---
type: code-node
project: Sea Hunter
tags:
  - code-graph
  - sea-hunter
---

# Sea Hunter Sea Creatures

Shark, dolphin, crab and eel. Server side, `CreatureBrain` ticks a state machine per creature at 10 Hz while `CreatureMotion` pivots the model on Heartbeat; behaviour modules per species hold the hunting logic. All tuning lives in `CreatureConfig` - populations, speeds, damage, ranges. Sharks and dolphins keep about 18 studs off island shores. The eel is the boss: phases at 66% and 33% health, breaches through boats, bites hard enough to sink an unattended small boat in about 25 seconds.

## Links

- creatures are built on top of [[Sea Hunter Entity System]]- server motion is rigid, clients smooth and pose it in [[Sea Hunter Creature Animation]]- styled spawns gain speed, damage or health buffs in the brain of [[Sea Hunter Rare Entity Styles]]- wave heights for swimming come from [[Sea Hunter Ocean]]- shore avoidance reads the island field of [[Sea Hunter Islands]]