---
name: roblox-ui-maker
description: "Use for Roblox UI, HUD, menu, shop or popup: style reference to HTML/CSS, developer approval, then export to a Studio ScreenGui with Luau."
type: skill
tags:
  - skill
  - roblox
source: https://github.com/zriptic/roclicks-skills
license: MIT
---

# Roblox UI maker

Design and build Roblox game UI end to end. Every screen is designed in HTML/CSS first, checked and approved by the developer, then exported and built as a real ScreenGui in Studio. Use it for any Roblox UI, GUI, HUD, menu, shop, popup, screen, panel, frame, button, toast, billboard, tutorial card, crate or RNG reel, or icon request; when the user mentions ui-resources, stud style, HTML UI or importing UI into Studio; or when they give feedback on a UI's look.

`SK` (written `$SK` in commands) means this skill folder. It holds `scripts/`, `styles/`, `templates/`, the top-level guides and `references/guide/`.

**Read `LESSONS.md` first.** It holds every rule learned so far and wins over anything below. Write new feedback there (see `REVIEW_LOOP.md`).

**Licences first.** Icons come from one licensed vector icon pack the developer owns, never mixed packs or emojis; this skill ships no icons or textures. Check the pack licence before sending anything to an image model. Textures are downloaded from ui-resources.com, and stud style must carry the ui-resources stud texture saved as `ui/stud.png`. Credit texture creators.

## Core workflow
1. **Brief, style, assets.** Get the brief and list every state per screen. A style reference image is required: use the developer's, or ask once and default to the stud preset. Read it into tokens with `scripts/read_reference.py`. Download textures and copy icons with `scripts/copy_icons.py`.
2. **Build in HTML/CSS.** Set up `ui/` from `templates/examples/`, edit `build.py` only (never the generated HTML), and cover every state, the phone layout and runtime elements.
3. **Stop for approval.** Show `style.html` and the first screen, then the rest. No Roblox work before an explicit yes. Write each correction into `LESSONS.md` as a general rule.
4. **Import after approval.** Export with `scripts/export.mjs`, generate Luau with `scripts/gen.py`, check offline with `scripts/mock.py` and `mockshot.mjs`, upload art through `scripts/ledger.py` (at most 20 per batch), then bundle with `scripts/bundle.py` and import the `.rbxmx` into ServerStorage. Never use `set_script_source`.
5. **Verify, then iterate.** Run `VERIFY.md` in order, including `PropertySweep.atSizes`, `check_copies.py` and `luau-analyze --mode=nonstrict`. Later feedback follows the same loop and exports only changed screens.

## Never
Emojis or a second icon pack; AI-generated icons; icon-pack files sent to any model when the licence forbids AI use; text baked into images; importing before approval; editing `Data_*.luau` by hand; `set_script_source`; demo values while the real game client runs; auto-claimed rewards; a line or marker drawn over a prize; game-specific ids or names inside this skill folder.

## Guide map
| Guide | Read when |
|---|---|
| `references/guide/01-principles-and-loop.md` | First: licences, the loop, LESSONS |
| `references/guide/02-files-and-tools.md` | File inventory and the tools you need |
| `references/guide/03-brief-style-textures-and-icons.md` | Steps 1-3: brief, style reference, textures, icons |
| `references/guide/04-build-html.md` | Step 4: `ui/` setup, `build.py`, export markers |
| `references/guide/05-developer-review.md` | Step 5: showing screens and getting approval |
| `references/guide/06-import-into-roblox.md` | Step 6: export, uploads, Studio build, wiring |
| `references/guide/07-verify-in-studio.md` | Step 7: Studio verification |
| `references/guide/08-iterate-and-never.md` | Step 8: recuts and the full never list |

Top-level files (`LESSONS.md`, `STYLE.md`, `PATTERNS.md`, `PIPELINE.md`, `REVIEW_LOOP.md`, `VERIFY.md`, `ROBLOX_FACTS.md`, `UI_RESOURCES.md`) sit in this skill folder alongside `styles/`, `templates/`, `scripts/` and `references/guide/`.
