## 9-slice frames: one small image, every size

When a surface is ART (a glass card, a frame with an inner edge light, a painted
button) rather than the drawn depth stack, ship it as a 9-slice: one small source
that `ScaleType = Slice` stretches to any size while its corners stay intact.

```json
"slice": {"image": "frame_glass", "center": [22, 22, 24, 24], "scale": 1.0}
```

- Goes on an `icon` (the image itself is sliced) or a `panel`/`button` (the FACE is
  the sliced image; no shadow, gradient or stroke is drawn, in the PNG or the model,
  because the art carries them). Children, caption, motion and `opens` work as usual.
- `image` is an icon name (found in `--icons`, id from `--icon-map`, `IconName`
  attribute like any icon) or a `.png` path relative to the spec.
- `center` IS `Rect.new(x0, y0, x1, y1)`: the centre region's min and max corners
  in SOURCE pixels. Not insets. A 40px source with 19px corners is `[19, 19, 21, 21]`.
- `scale` is `SliceScale`. The node's `colour` is the `ImageColor3` tint (default
  white, the art untouched) and `alpha` its `ImageTransparency`.
- Emitted as `ScaleType` `"Slice"` + `SliceCenter` `{"Rect": [[x0, y0], [x1, y1]]}`
  + `SliceScale` in the .model.json (Rojo 7.4.1 builds it to a `Rect2D`), and
  `Enum.ScaleType.Slice`, `Rect.new(...)` in the Luau builder (ran clean under
  Lune's Roblox library). The PNG draws it with `ui_build.nine_slice()`.

**Make the source with `scripts/nineslice.py`, not an image model.** It draws WHITE
(tintable) frames with known insets and prints the `slice` block to paste:

```bash
python scripts/nineslice.py gen --style panel     --radius 14 --border 3 --out icons/frame_panel.png
python scripts/nineslice.py gen --style edgelight --radius 16 --border 3 --light 2 --out icons/frame_edgelight.png
python scripts/nineslice.py gen --style glass     --radius 18 --border 2 --out icons/frame_glass.png
python scripts/nineslice.py check icons/frame_glass.png --center 22 22 24 24 --element 300 200
python scripts/nineslice.py selftest
```

Each corner cell is radius + border + line + 2px of antialiasing, transparent pixels
are white at alpha 0 (no dark fringe when sampled), and the generator refuses to
write a source its own strip check fails. Upload them with the icons.
`references/nineslice-example.json` builds a panel and a button from these at two
sizes each.

**Two traps, both from a creator's build:**

1. **A DARK STRIP DOWN ONE SIDE.** The slice line sat inside the rounded corner or
   the border, so an edge or centre cell held a column of border pixels. Stretching
   does not blur a column, it WIDENS it into a band the length of the panel. Nothing
   in an edge cell may vary along the axis it stretches on, and nothing in the
   centre may vary at all. Keep the art flat and put a gradient in a `UIGradient`.
2. **FRAMES SIZED TO THE PICTURE.** An image model hands back 1024px art and the
   panel gets sized to fit it. Slicing turns that round: the art is tiny and the
   LAYOUT decides the size. And an element smaller than its two corners x
   `SliceScale` cannot be drawn: Roblox crops slices rather than squashing them.

`verify_ui.py` gates all of it on every sliced node: `slice_bounds` (centre outside
the source), `slice_center` (zero or negative centre, the insets-not-Rect mistake),
`slice_small` (element under its corners) and `slice_strip` (a cell that varies
along its stretch axis by more than 8/255, premultiplied). `--self-test` sabotages
each one, and checks that a correct sliced panel trips none.

**What the docs say (read 2026-12-01).** Roblox Creator Docs, "9-slice design"
(create.roblox.com/docs/ui/9-slice): corners are not scaled, top/bottom edges scale
horizontally, left/right edges vertically, the centre both ways; the Studio editor's
offsets "are different from the UI object's SliceCenter property values". ImageLabel
reference: `SliceCenter` is a `Rect` that "sets the slice boundaries"; `SliceScale`
"Scales the 9-slice edges by the specified ratio", default 1.0; `ImageColor3` white
means no colourisation; `ScaleType.Slice` is enum value 1. Rojo v7 property docs:
`Rect` has no implicit form, only `{"Rect": [[minX, minY], [maxX, maxY]]}`.

**What the docs do NOT say, so treat as unverified until a Studio render:** that
`SliceCenter` is in source pixels as min/max corners (it comes from a 2015 DevForum
tutorial, 48px image with 6px borders = `Rect(6, 6, 42, 42)`, and one later post
claims the top-left pixel is (1, 1), which would shift it by one); what an element
smaller than BOTH corners looks like (the renderer keeps each corner's outer part,
a guess, and `slice_small` fails it so it never ships); and which part of a
cropped edge is kept. The crop itself is from a reply speaking for Roblox on the
DevForum thread "Why does 9-slicing look like this?" (2022-11-28): Slice "doesn't
squash any of the 9 image sections ... it crops instead". With uniform strips the
last two cannot show, which is one more reason for the strip rule.
