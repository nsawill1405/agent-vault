---
type: code-node
project: Sea Hunter
tags:
  - code-graph
  - sea-hunter
---

# Sea Hunter Item Panel

The bottom right brick panel, originally just the ammo counter. Now it follows any equipped tool: item name up top, rarity tier in loot colour beneath (Cutlass common, Flintlock rare blue, Blunderbuss epic purple - configured in `Items/Shared/ItemInfo`). Guns additionally show the count, ball row and reload footer; blades hide the ammo rows. Sits exactly at the 300 line style limit, so new construction goes in `AmmoPanelParts`.

## Links

- tracks whichever tool is equipped from [[Sea Hunter Weapons]]- renders the progressive reload state of [[Sea Hunter Reload System]]