## Non-negotiables

- **Scale, not Offset**, for size and position. The exception is
  `UIStroke.Thickness`, which genuinely has no scale.
- **Touch targets 44pt minimum.** Action buttons 70x70 on small screens.
- **Keep the thumbstick zone (bottom left), the jump zone (bottom right) and the
  36px top bar clear.** Put a hotbar bottom-CENTRE for exactly this reason.
- **One frame per page**, transparent, so a scripter toggles one `.Visible`.
- **`UIAspectRatioConstraint` inside grid cells**, or tiles distort.
- **Stroke thickness identical across the screen.** Mixed weights is the single
  clearest tell of beginner or generated UI.
- **Text must fit its box at a legible size**, checked by `text_fit`. Do not
  "solve" a long string by shrinking the label; widen the box or shorten the text.
- **Never hardcode a text colour.** Use `ink`, `inkSoft`, `onDark` from the theme.
  A test on a dark theme produced perfect layout with invisible item
  names because one component had a light-panel brown baked in.
- **Green price buttons, with the currency icon on them.** A convention, not a
  preference.
- **Nothing touches, everything that says it is centred is centred, and no frame
  draws a box round its child.** See "Layout hygiene" above - three checks, all
  enforced.

---

## Themes: writing your own theme file

A spec's `"theme"` is either an inline object or a path to a JSON file, resolved
relative to the spec. `references/theme.json` is the default and the template to
copy. Every value in it is read by the renderer and the emitter from the one
file, so changing it restyles the PNG and the `.model.json` together.

| Key | Meaning |
|---|---|
| `stroke` | Outer `UIStroke` thickness on panels and buttons (default theme: 5) |
| `textStroke` | Default text stroke (4); override per label, 0 for small dark text |
| `corner` | Corner radius as a scale (0.2) |
| `shadowOffset` | Pixels the depth-stack shadow sits below the face (7) |
| `outline` | Hex colour of every stroke |
| `textOutline` | Hex colour of TEXT strokes, when it should differ from `outline` (a gold-ruled panel with dark text strokes) |
| `backdrop` | Preview-only ground: one hex, or two hexes for a vertical gradient |
| `backdropImage` | Optional preview-only screenshot of your game world to judge the UI over; never emitted |
| `palette` | Named colours (`panel`, `gold`, `green`, `ink`, `onDark`, ...). Elements refer to them by name; never hardcode a text colour |
| `font`, `fontStyle` | `FredokaOne` (default, bundled), `BuilderSans`, `SourceSans`, `Merriweather`, `Montserrat`, and Roblox's own faces when Studio is installed. Only bundled or Studio fonts preview exactly; the others fall back to a system font in the PNG and Studio is truth |
| `flat` | `true` emits solid fills instead of the top-lit gradient |
| `highlight` | `true` turns the inset highlight on theme-wide |
| `motion` | Hover, press and open-style numbers, emitted as attributes and played by `references/UIController.client.lua` |

Panels take `alpha` for translucency.

**Surfaces carry a PATTERN layer, not just a gradient.** `scripts/patterns.py` draws
sheen, stripes, dots, clouds and grain (plus `motif` tiles from your own art, above); any
panel/button/frame takes `"pattern": {name, colour, opacity, tile, fade}`. Leaving it out
is why a UI built from shapes alone reads flat. Upload `pattern_*.png` with the icons. A
patterned surface moves its children into a `Content` frame so a layout never grabs the
pattern.

**Motion is data too.** A theme's `"motion"` block (hover scale/rotate/time/style,
press scale/time, page open style) is emitted as attributes and played by
`references/UIController.client.lua`. Many games open menus INSTANTLY and put the
motion on buttons and content. The PNG cannot prove motion - playtest it.
