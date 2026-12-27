---
title: Roblox gameplay and AI
type: memory
tags:
  - memory
  - roblox
  - gameplay
  - ai
---

# Roblox gameplay and AI

Combat scoring, pursuit, hit sweeps, procedural placement, and tiling traps.

- Point attack goals past the target, not at it, so the attacker's mouth or hitbox actually reaches the player.
- Row-major scanline tiling is never orientation-neutral: depth is always freer than width at any scan position, so deep rectangles fit more often, and each deep placement fragments horizontal contiguity in rows below, starving wide placements further. The cascade is self-reinforcing, so even a small geometric bias ends up visually one-directional. Fix by picking orientation first (with a compensating percent for the scan bias) and offering small filler tiles per orientation for the slivers; measured against a Python replica of the scan before touching the real code.
- Hash-driven procedural placement that keys only on local cell coordinates repeats identically in every chunk. Mix the chunk seed into the hash or the whole world tiles the same pattern.
- A scattergun's theoretical damage (pellets times per-pellet damage) is never its real damage: ring pellets land cone-angle-times-distance studs off centre, so against torso targets only a couple connect even at close range, and flat armor applies per pellet. Tune pellet damage and cone so most of the ring lands inside a torso at the intended range, then check against the single-shot weapon it must beat.
- Endpoint-only hit sampling at a low think rate misses fast targets: at 10 Hz a charging attacker crosses a small target zone in one to three ticks and mostly samples empty air. Sweep the attacker's mouth segment across the tick instead, and test it in the target's reference frame (subtract the target's motion over the same interval) or fast targets sweep backwards through the mouth and score phantom hits.
- Pursuit AI against moving targets needs three pieces together, none sufficient alone: a constant-velocity intercept lead on the aim point (clamped, or distant fast targets get absurd lead), swept hit detection, and speed matching (pursuit speed at least target speed times a small factor plus a flat margin, capped as a multiple of base speed so creatures stay slow against slow targets). Pure pursuit at fixed speed can never catch a target nearly as fast as the pursuer, even in a tail chase.

- Melee pursuit against slower prey should switch from chase to a held attack ring or orbit once inside effective range. Continuing to MoveTo the target root makes the hunter catch up, stop, catch up again, and read as jitter.
- When stacking scattered props with downward raycasts, sample the disk with `sqrt(random) * radius`. Plain `random * radius` is centre-biased and stacked an 80-rock test pile into a narrow tower.
- A shrinking filled-disk pile mask still feeds the centre at every height, even with correct `sqrt(random)` disk sampling. Build layered disks with positions spread across each layer, and keep small horizontal centre separation between vertically stacked rocks or the pile reads as a central tower.

- For player-dragged physical loads (a rope-towed food item, a pulled cart), a `RopeConstraint` beats per-frame `ApplyImpulse` steering: impulses either lag behind or fling the item, while the rope makes cooperative pulling and tug-of-war emerge from plain physics with no extra code.
- In utility-driven NPC demos, avoid large per-hit hunger relief that lets predators disengage after one bite. Use small bite relief, a larger kill bonus, and keep hunt commitment after the first bite or they abandon nearly dead prey.

## Related

- [[Roblox]]
- [[Roblox]]
