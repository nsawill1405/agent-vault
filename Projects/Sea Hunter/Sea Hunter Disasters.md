---
type: code-node
project: Sea Hunter
tags:
  - code-graph
  - sea-hunter
---

# Sea Hunter Disasters

Hurricane, meteor shower, tsunami, whirlpool. Three pieces each, auto loaded by id: a metadata definition, optional server behaviour hooks, optional client visuals. The scheduler picks one weighted eligible disaster every 4-8 minutes and replicates phases through `DisasterState` attributes, so the HUD banner and late joiners read the same state. Server hooks run in pcalls so a broken disaster cannot kill the scheduler.

## Links

- disaster weather piggybacks the replication of [[Sea Hunter Weather]]- any disaster can be force started from [[Sea Hunter Debug Panel]]