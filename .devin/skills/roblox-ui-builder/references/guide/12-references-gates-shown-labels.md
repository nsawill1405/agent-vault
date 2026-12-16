## References

- `references/ui-recipes.md` - the measured numbers, the depth stack, page
  composition, Roblox's 2025-26 UI features, and the sources
- `references/icons.example.json` - an example icon manifest showing the prompt
  budget and the shared style anchor
- `references/theme.json` - the default theme, the template for your own
- `references/fonts/` - Fredoka and Fredoka One, used by the renderer. These font
  files are licensed under the SIL Open Font License (OFL) and may be redistributed.
- `references/nineslice-example.json` - a sliced panel and button at two sizes
  each, from `scripts/nineslice.py` sources
- `references/UIController.client.lua` - pages, motion, gamepad focus/back, orientation lock
- `references/SettingsController.client.lua` - settings to Player attributes;
  `references/settings-example.json` is the page `scripts/settings_page.py` emits
- `references/localization.md` - automatic translation, what never to translate, RTL,
  emoji, the `--pseudo-loc` gate
- `references/ViewportArt.client.lua` - builds ViewportFrames from your game's own models at runtime
- `scripts/studio_photo.py`, `scripts/photo_cutout.py` - photograph your game's own models in Studio and cut them out
- `scripts/studio_preview.py` - show a page in Studio with local art and no upload; run any long Luau via a PNG
- `scripts/badges.py` - drawn type badges and a cycle wheel
- `scripts/ascii_sprites.py` - check and preview ASCII pixel sprites kept in a Luau data module

## The other gates

Each one exists because a defect passed every gate before it. Run the ones that fit
your project; each prints its usage with `--help`.

| Script | Catches |
|---|---|
| `verify_text_strokes.py --ui src/ui` | a text outline in Border mode (a dark box round the label in play) |
| `verify_text_gradient.py <files>.model.json` | a `UIGradient` directly on a text object (it multiplies the text colour, often to near-black) |
| `verify_text_fill.py specs/*.json` | tiny text in a big panel |
| `verify_screen_stack.py specs/*.json` | two ScreenGuis on screen together that overlap |
| `verify_name_contract.py --gui src/StarterGui --contract <name_contract.json>` | a name the client binds to that the shipped screens do not carry |
| `verify_template_children.py --ui src/ui --require ...` | a child the code looks up inside a cloned template that is not there |
| `verify_icon_wiring.py --gui src/StarterGui --bank <UiIcons.luau>` | an ImageLabel that will never get a picture |

## `verify_shown.py` - the never-shown gate

```bash
python scripts/verify_shown.py --ui src/StarterGui --client src/client
```

Everything that ships `Visible = false` must have code that shows it. On one finished game
the cooldowns and every toast and hint shipped hidden. The code wrote their text and size on
time, so `verify_labels` passed and probes read correct numbers while the player saw nothing.
Showing a child does nothing if its panel is hidden, so the panel needs the write. After any
screen is wired, read the real thing in play by walking `.Visible` up the parents, not by
reading the text. `--allow` lists what stays hidden on purpose.

## `verify_labels.py` - the dead-label gate

```bash
python scripts/verify_labels.py --ui src/ui --client src/client
```

Every label carrying the placeholder sentinel must be named by some controller,
or the build fails. This is the gate for the placeholder rule at the top of this
file, and it is proven to fail: rename one binding and it goes red.

It understands two shapes of reference - the literal (`"AmmoCount"`) and one
ASSEMBLED from a row index (`` `BankRow{i}` .. "Name" ``), because a first
version understood only the literal and reported ten WORKING labels as dead.
`--sentinel` overrides the default `<unbound>`; whatever you choose, it must be a
string the live code can never produce.
