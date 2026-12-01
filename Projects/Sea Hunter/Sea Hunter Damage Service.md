---
type: code-node
project: Sea Hunter
tags:
  - code-graph
  - sea-hunter
---

# Sea Hunter Damage Service

`ServerStorage/Combat/DamageService` validates every weapon hit server side: range checks, armor, weak point multipliers, kill handling. After applying damage it fires the `EntityDamaged` remote to the attacker with the amount, position, weak point label and a feedback group id. Explosion and disaster damage lives in `ServerStorage/Combat/AreaDamage`, split out to keep the service under the 300 line style limit.

## Links

- the EntityDamaged remote feeds [[Sea Hunter Hit Marker]]- the EntityDamaged remote feeds [[Sea Hunter Damage Popups]]- applies damage to [[Sea Hunter Entity System]]- weak point multipliers are read from part attributes by [[Sea Hunter Weak Points]]- weapon server controllers call into [[Sea Hunter Weapons]]