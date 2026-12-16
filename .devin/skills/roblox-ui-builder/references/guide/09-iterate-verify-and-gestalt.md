## Iterate on `verify_ui.py`, not on the mockup

The mockup PNG is for a human and for sign-off. It is not the iteration loop:
an image is re-sent on every later tool call in the same context, so re-opening
it after each tweak is the most expensive way to ask a question the checker
already answers in text. `verify_ui.py` names the element, the number and the
rule it broke. **Fix against the text, then look at the PNG once, when the page
is done.**

This is not a licence to skip the look. The checker cannot see colour weight, or
whether a screen reads at a glance - and it is drawn from the same resolved tree as
the layout, so it agrees with the layout by construction. One honest look at the
end, at the reference resolution.

**Then on real devices, in Studio.** `verify_ui.py` checks a fixed set of sizes
headlessly and knows nothing of notches, safe areas or real touch. Once the page is
installed, load Roblox's `rbx-device-simulator-lua` skill (`get_roblox_skill`) and run the
page on a phone in portrait and landscape, a tablet and a console layout. A safe-area or
orientation fault shows up there and nowhere else. Which Roblox skill to use when: the upstream `roblox-code` skill's
`references/roblox-official-skills.md` (not bundled in this vault).

## `verify_gestalt.py` - does the page GROUP the way it is meant to?

Run it beside `verify_ui.py` on every page set:

```bash
python scripts/verify_gestalt.py specs/*.json            # warnings, exit 0
python scripts/verify_gestalt.py specs/*.json --strict   # warnings fail
python scripts/verify_gestalt.py specs/shop.json --self-test
```

`verify_ui` asks "will it break on a phone". This asks whether a player will see the
groups, the buttons and the one thing to press the way you meant. Each check measures
the resolved tree (source: Wagemans et al. 2012 on Gestalt grouping):

| Check | Principle | Warns when |
|---|---|---|
| `g_proximity` | proximity | groups held together ONLY by distance (transparent frames, not cards) sit closer than 1.5x their own inner spacing |
| `g_caption` | proximity | a short caption sits between two icons/buttons at equal distance, or a section title in a list is as close to the block above as to its own |
| `g_similarity` | similarity | same-job buttons (buy, claim, close, decline) differ in colour, corner or height; buttons in one row/stack differ in shape |
| `g_colour` | similarity (meaning) | a close/decline button is green, or a buy/confirm button is red |
| `g_region` | common region | two purchase buttons share one surface (two offers read as one) |
| `g_header` | common region | a dialog window has no header band |
| `g_scrim` | figure-ground | a dialog (>=20% of the screen) has no full-screen dim behind it, inside it or beside it |
| `g_contrast` | figure-ground | text on a surface is under 3:1 contrast with no text stroke |
| `g_align` | continuity | two visible peers miss sharing an edge or centre line by 1-6px |
| `g_focal` | salience (not strictly Gestalt) | the two strongest actions in a dialog carry equal weight, so it has no focal point |

They are **warnings**. A deliberate break is recorded on the node, like `overhang`:
`"gestaltOk": ["region"]` for x1/x3/x10 tiers of one product, `["scrim"]` when a
BlurEffect does the dimming in code, `["similarity"]` for a "NEW!" tag. Role comes from
the last word of the name and short captions, or set `"role": "buy"` explicitly.
Paintable buttons skip the colour checks (code recolours them).

First sweep (83 specs across 8 games, after tuning out false alarms): 37 warnings.
Confirmed real by eye: green values on cream with no stroke in a leaderboard (1.8:1),
section titles in a shop as close to the row above as to their own row, 2px left-edge
misses between card titles and text. Limits: Gestalt predicts grouping, not fun or
conversion; the 1.5x proximity ratio is a rule of thumb, not a researched number.
