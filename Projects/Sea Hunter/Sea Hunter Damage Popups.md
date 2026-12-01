---
type: code-node
project: Sea Hunter
tags:
  - code-graph
  - sea-hunter
---

# Sea Hunter Damage Popups

`Hud/DamageNumbers` pools floating damage numbers in world space. Every hit gets its own popup with one deliberate exception: pellets or pierce hits carrying the same shot feedback group merge into a running total per target, so one scattergun blast or one flintlock pierce reads as a single number per creature instead of a spray. Style escalation matters - a weak point or kill inside a merged group repaints the whole popup to the stronger style. Boats and player damage arrive through replicated-value watchers, not the remote.

## Links

- popup payloads arrive from the EntityDamaged remote fired by [[Sea Hunter Damage Service]]- both gun controllers stamp a per-shot feedback group so their hits merge in [[Sea Hunter Weapons]]