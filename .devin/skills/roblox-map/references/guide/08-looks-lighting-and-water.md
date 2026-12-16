## THE TWO RULES THAT MATTER MOST FOR LOOKS

The prover checks whether the map WORKS; it has nothing to say about whether it
looks like a game anyone would open. Judge that from a wide screenshot before
calling a stage done.

### 1. Build from a reference image, never from imagination

Search for a reference, **download it, and actually look at it**, then build to
what it shows.

```bash
# find one, download it, then READ it - do not describe it from memory
curl -sL -o refs/cottage.jpg "<image url>"
```

Reasoning about what a cottage looks like produced a box with a lid, three times
running. One reference produced six concrete corrections in a single look: the
roof is as tall as the walls, the gable faces front, half-timbering carries the
character, windows are round and arched rather than rectangles, nothing is
plumb, and the building meets the ground on a mound. The cost is one search and
one `curl`; the alternative is several rounds of guessing. `scripts/theme.py
extract refs/*.png --name my_map` turns reference images into a palette theme.

### 2. Mesh first. Parts are the exception, not the default

**This is GATED, not advised.** `spec.py` refuses to load a spec that builds a
mesh-class kit (tree, treeline, pine, rock, boulder, scatter, cottage, house,
hut, stall, cart, mound) out of parts. Opt out per spec with
`"parts_are_deliberate": "<reason>"` - never by silence.

Why it is a gate: a shipped map had `grep -c mesh design/map.json` returning
**zero** - 75 scatter entries, 16 trees, 7 treelines and a cottage, all parts.
The prover passed all 16 checks the whole time - reachable, sealed and lit are
all things a map made entirely of boxes does perfectly. Every rule was already
written down. Being written down was not enough.

| Use a mesh for | Because |
|---|---|
| trees, bushes, rocks, boulders | organic shapes; also 1 instance instead of 5 |
| houses, stalls, carts, fences | detail that parts can only fake |
| ground mounds, lake beds | a squashed dome is not expressible as a part at all |
| anything repeated more than a few times | instance count is the performance lever |

**A worked example of why.** A wide shallow ground dome sized (60, 11, 60) was
built as a `Ball` part. A Roblox Ball takes its diameter from the **smallest** of
the three size components, so that "60-stud dome" was an 11-stud sphere. There
is no part that makes a squashed dome.

A greybox is the exception the gate allows for: boxes standing in for buildings
while the layout is proven. A placeholder must be visibly one, and it is an open
debt until a mesh replaces it.

---

## Lighting

`scripts/lighting.py` - five presets, applied as generated Luau. A theme's own
`lighting` block is layered on top.

```bash
python scripts/lighting.py --list
python scripts/lighting.py golden_hour --theme sky_citadel -o lighting.lua
```

| Preset | Use |
|---|---|
| `stylised_day` | bright cartoon outdoors, the default |
| `golden_hour` | low warm sun, long shadows - the thumbnail preset |
| `flat_cartoon` | unshaded retro. Needs `CastShadow` off on every part |
| `overcast` | neutral and unflattering, for judging form not mood |
| `moonlit` | cold night. Needs light sources IN the map or it is just dark |

**Measured the hard way:**

1. **Atmosphere does nothing without a Sky.** Roblox requires at least one
   `Sky` in Lighting for Atmosphere to affect the scene. Every preset carries one.
2. **`Lighting.Technology` cannot be set OR READ from plugin context** -
   "lacking capability RobloxScript". Everything else writes fine. Each property
   is wrapped in its own pcall and the applier reports what it could not set.
   Set Technology by hand; without `Future` the scene renders noticeably flatter.
3. **Roblox Atmosphere is far stronger than a palette suggests.** Density 0.36
   with Haze 1.7, derived from a sky colour, turned a 300-stud map into a blue
   fog bank. Outdoor presets sit at 0.08-0.15.
4. **A saturated `ColorCorrection.TintColor` multiplies the whole frame** and
   must stay near-white unless a strong grade is the actual intent.
5. **`ColorShift_Top` is ADDITIVE, not a tint.** Set to a near-white
   (255,244,224) it bleached a whole test scene pale icy blue. Working values
   are around (12,10,6) to (18,14,8).
6. **Blue ambient times blue albedo compounds.** With a blue-tinted
   OutdoorAmbient, blue-grey stone in shade rendered as saturated navy. Keep
   ambient near-neutral and let the surface colour carry the hue.
7. **Clear the place's OWN instances by CLASS, not by name.** Roblox places ship
   with their own `Sky`, `Atmosphere`, `Bloom`, `SunRays` and `DepthOfField`; an
   applier that only deletes what it named itself leaves two of each, fighting.

```lua
for _, c in ipairs(Lighting:GetChildren()) do
    if c:IsA("Sky") or c:IsA("Atmosphere") or c:IsA("PostEffect") then c:Destroy() end
end
```

Change one lighting value at a time and compare; do not hand a feedback loop a
knob you have not measured the response of. `ExposureCompensation` is the dial
worth knowing beyond the presets: a negative value with a raised `Brightness`
gives the "crispy" look developers use to kill neon glare.

`scripts/luau/ambient.lua` is installed by the builder: slow, small motion on
tagged instances. **TweenService cannot tween a Model** - only its PrimaryPart
moves; weld to the PrimaryPart or tween a CFrameValue and `PivotTo`.

---

## Round geometry and organic water

Roblox `Part.Shape` supports `Cylinder` and `Ball` at the same cost as a
`Block`, so a plaza, silo or well should never be a rectangle. Three measured
facts, and mixing any two of them causes a visible bug:

| Thing | Axis / rule |
|---|---|
| `Part.Shape = Cylinder` | axis along the part's **X**; diameter from `min(Y, Z)`. An upright cylinder needs a 90 degree roll about Z and swapped extents (the builder does this for `"shape": "cylinder"`) |
| `Part.Shape = Ball` | diameter from the **smallest** of the three components. **A squashed dome is impossible** - use a mesh |
| `Terrain:FillCylinder` | axis along the CFrame's **UP (Y)**. Do NOT rotate it |

The last two conventions disagree, and that cost two renders: rotating a
`FillCylinder` by 90 degrees to match the Part convention tipped a lake basin on
its side and pushed a grey dome up through the water. The prover treats every
shape as its bounding box, which is conservative.

A rectangular lake never reads as natural. Keep Terrain water - it has waves,
reflection, buoyancy and swimming that no part can fake - but fill it as a
**ring of overlapping cylinders around a lobed outline** (`"terrainWater": true,
"organic": true, "lobes": 7` on a part), not one `FillBlock`:

```lua
wob = 1 + 0.18*sin(a*lobes + 0.7) + 0.10*sin(a*(lobes+2) + 2.1)
```

**Fill the basin FIRST, as one piece, ending below the water.** Filling a rock
ring per lobe let each lobe's rock intrude into its neighbour's water and punch
grey slabs through the surface.

**One outline, not three copies.** `scripts/outline.py` owns the lake shape.
The builder fills it, whatever dresses the bank places props around it, and P14
checks nothing stands in it - and when each carried its own constants they
disagreed twice in one afternoon: the bank was placed at 0.43-0.49 of the pond
size while the water reached 0.51, so every rock sank; and the builder ignored
the pond's yaw while the bank applied it, so a 12 degree disagreement on a lobed
outline sank the props on one side and stripped the other bare. Derive positions
by MARCHING (`outline.bank_point`), not by arithmetic: adjacent discs bulge
outward between sampled angles, so the true edge is always further out than the
single-disc formula says.

**Flat things block props too.** Water (an invisible, non-solid marker sunk below
the ground) and paths (under a stud thick) both fail a "solid and taller than
the clearance" blocker test, so trees stood in the lake and boulders landed on a
walking route. Both are judged in PLAN now (`_overlaps_plan`, `outline.in_water`)
and checked by P14 and P15. Exempt what belongs there: `outline.FLOATS`
(lilypads) is shared by the prune and by P14, because a second copy of the list
once reported an emptied lake as passing.

---
