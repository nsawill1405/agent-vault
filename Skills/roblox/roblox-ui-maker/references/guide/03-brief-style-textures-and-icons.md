# Brief, references, style, textures and icons

## 1. Brief, references, style (required: a style reference)
- Get the brief: which screens, what they do, what data they show, PC + phone. List every state each needs.
- **A style reference image is required.** Use the one the developer gave. If none: ask once ("send a
  screenshot of the style you want; or I'll use the stud style"). If they say just go: stud preset. Most games
  are stud.
- Do the project setup in step 4 first (it creates `ui/`), then save the reference as `ui/ref.png`. Layout
  references (another game's shop) are separate from the STYLE reference.
- Read it from inside `ui/` (STYLE.md section 2): `python3 $SK/scripts/read_reference.py ref.png` -> palette,
  outline px, texture hint, text style, density + `ref_palette.png`, `ref_zoom.png` (Read it to SEE
  studs/gloss) and a draft `style.css`. Confirm each value by eye, keep only overrides of the chosen preset.
- "Like game X" = inspired by, not a copy, unless the developer says "remake this 1:1" (then LESSONS section 7
  and `scripts/remake/`).

## 2. Textures from ui-resources.com
Stud style MUST carry a stud texture. This skill does not bundle one: download the ui-resources "Stud texture"
(tag Stud) yourself from https://ui-resources.com, convert it to a real PNG if needed, and save it as
`ui/stud.png` in your project (4x4 studs per tile, tiled at 112 px with overlay blend). For anything else
(paper, sunbursts, halftones, backgrounds) search the site first and save downloads in `ui/tex/`
(UI_RESOURCES.md: filters, `?tag=Stud`, reading lazy-loaded URLs, `file` + `sips` for WebP-named-png).
Credit creators in build.py's header.

## 3. Icons: your icon pack only
Icons come from ONE licensed vector icon pack the developer owns (one vector pack per project; never mix
packs), never emojis. Find icons by browsing or searching the pack's own folder or catalogue (e.g.
`find <pack> -iname '*coin*'`). After the step-4 setup, edit `ui/icons.json` (`{"slug": "Icon file name or
path inside the pack"}`; the example's list is a starting point) and run
`python3 $SK/scripts/copy_icons.py icons.json --pack <your icon pack>` in `ui/` (add `--prefer " Outline"` or
your pack's equivalent to take outlined variants first). Never emojis, close = text "X". Search synonyms
before calling anything missing.
