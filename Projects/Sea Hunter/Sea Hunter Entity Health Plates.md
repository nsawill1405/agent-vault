---
type: code-node
project: Sea Hunter
tags:
  - code-graph
  - sea-hunter
---

# Sea Hunter Entity Health Plates

Brick styled overhead plates with heart rows, plus a highlight outline. A plate shows when you are close (scaled by creature size), when you damaged the entity in the last 30 seconds, or while it targets you. Plates anchor to invisible client parts that chase the server root, because adorning straight to the network stepped root jittered against the smooth client animation. Styled entities recolor plate text and highlight by rarity tier: Shiny blue, Dark purple, Gold gold, Rainbow cycling.

## Links

- health values come from the replicated attributes of [[Sea Hunter Entity System]]- rarity colouring keys off the style attribute of [[Sea Hunter Rare Entity Styles]]- visibility rules are shared with [[Sea Hunter Weak Points]]