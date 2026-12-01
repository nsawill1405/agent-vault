---
type: code-node
project: Sea Hunter
tags:
  - code-graph
  - sea-hunter
---

# Sea Hunter Rare Entity Styles

About 1.5 percent of entity spawns roll one of four styled variants - Shiny, Rainbow, Gold, Dark - reusing the seagull variant art: tint, highlight, sparkles, sometimes a light. Styles are not just looks. Rainbow runs 35 percent faster, Dark hits 50 percent harder, Gold gets 60 percent more health, Shiny gets a smaller bit of both. The buffs are stamped when the brain registers the creature, reading the `EntityStyle` attribute set at spawn.

## Links

- the style roll happens inside entity spawning in [[Sea Hunter Entity System]]- speed and damage buffs are applied by the brain of [[Sea Hunter Sea Creatures]]- styled entities get rarity coloured plates and highlights from [[Sea Hunter Entity Health Plates]]- the ForceStyles toggle makes every spawn styled for hunting them [[Sea Hunter Debug Panel]]