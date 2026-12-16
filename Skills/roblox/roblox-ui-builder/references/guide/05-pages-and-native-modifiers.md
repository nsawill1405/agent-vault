### 2. Pages

Write a small spec generator (a Python script that builds the dicts with
`scripts/ui_kit.py`), not five hand-edited JSON files. A typical set is five
pages: HUD, shop, inventory, quests, settings.

```bash
python scripts/ui_build.py specs/shop.json --out mockups --icons icons \
    --png --model --luau
```

Elements: `panel`, `button`, `frame`, `label`, `icon`. Containers take
`layout: {type: list|grid, ...}`, `padding` and `aspect`. Sizes and positions are
UDim2 `[sx, ox, sy, oy]` with an `anchor` - Roblox's rules, not CSS. An `icon`,
`panel` or `button` whose surface is art takes a `slice` block - see "9-slice
frames" below. Any node takes `"attrs": {Name: value}`, which lands on its top
instance as attributes in the model and the Luau builder.

Every `panel` and `button` expands to **the depth stack** automatically: a shadow
offset down in a darker, hue-shifted-toward-blue colour, a face with a top-lit
`UIGradient` at rotation -90, and a dark outer `UIStroke` of identical thickness
everywhere. That stack is the whole difference between flat and professional in
both community guides, and it is not a per-element decision.

The guides' **inset bright highlight FRAME is OFF by default**. Drawn as an
inset frame, it read as a second border with a visible gap; on cream panels it
looked like white lines drawn on everything. `highlight: true` still turns that
frame on. The flush native version is `"rim"` (below), which is what cartoony and
stud-style UI actually draws.

### 2b. Native modifiers (Roblox 2025-26): rim, well, glow, text shadow, corners

Seven spec keys, each rendered in the PNG AND emitted in the model in the same change.
All were checked in a Studio render (2026-12-03) and are byte-for-byte absent from
any spec that does not use them. The facts and sources are in `ui-recipes.md`
section 11.

| key | on | emits | use it for |
|---|---|---|---|
| `"rim": true` or `{thickness, colour, lighten}` | panel, button, frame | a second `UIStroke` "Rim", `BorderStrokePosition = Inner`, a lighter tint of the face (default +30% value, 3px) | the bright inner edge every cartoony and stud face has |
| `"well": true` or `{blur, offset, colour, alpha}` | panel, button, frame | `UIShadow` "Well", `Inset = true` (default blur 8, offset 4, black, 0.45) | slots, bars and readouts sunk into the panel |
| `"glow": true` or `{type: "elliptical"\|"radial", centre, scale}` | panel, button, frame | the face `UIGradient` with `Type = Elliptical`/`Radial`: light colour at the centre, dark at the edge | slot backgrounds lit from behind the item, spotlight cards |
| `"textShadow": true` or `{offset: [x, y], blur, colour, alpha}` | label, button caption | `UIShadow` "TextShadow", `Mode = Text` (default offset [0, 3], blur 0, black) | the hard drop shadow under titles and button text |
| `"corners": [TL, TR, BR, BL]` (px) | panel, button, frame | `UICorner.TopLeftRadius` etc. (the shadow's corners grow by the stroke) | tab headers, one-sided callouts, speech bubbles |
| `"outlineColour": "#hex"` | panel, button, frame | the element's own outer `UIStroke` colour (its solid shadow keeps the theme outline) | a window edged in its own header colour instead of black |
| `"textStrokeColour": "#hex"` | label, button caption | that text's own stroke colour (the Contextual `UIStroke`), else the theme's `textOutline` | text stroked in its surface's hue darkened (a deep purple on purple, navy on blue), as many popular games do |

**Motif patterns.** Instead of generic dots, a surface can print the game's OWN motif
faintly (a mascot head or a paw print). `patterns.py motif` makes that tile from any of
your game's icons or renders, and any `pattern_<name>.png` beside the icons works as
`{"pattern": {"name": "<name>", ...}}` in the PNG and the model:

```bash
python scripts/patterns.py motif --from <render_or_icon.png> --name mascot --out <icons dir> --scale 0.4 --turn 16
```

Upload it with the icons. Opacity 0.04-0.08 on a body, 0.06-0.10 on a card.

**Preview fix (2026-12-03).** The PNG used to squeeze every icon into a `min(w, h)` square,
which squashed non-square art (a 2.4:1 banner drew as a square) while Studio's
`ScaleType.Fit` kept its shape. It now fits keeping aspect, as Studio does. Wide or tall art
in older mockups looked smaller than it really was.

**Rojo**: 7.4.1 and 7.6.1 REFUSE a `.model.json` that uses any of these
("Unknown property UIShadow.Transparency"); measured 2026-12-03. `ui_build.py`
prints a WARNING naming the features. Use the `.lua` builder, or upgrade to Rojo
7.7.1+. That is your call: the Studio plugin must match the server.

**Glow needs value range.** If the palette's light and dark of a colour are close,
`glow` is invisible (measured on a real rebuild); keep the pair at least ~35% apart
in value.

**Unverified**: whether a `Mode = Text` shadow follows the text STROKE or only the
glyphs. The PNG assumes the stroke. The Studio render of a stroked label looked
consistent with that, but no pixel comparison was made.
