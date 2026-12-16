# Files in this skill and tools you need

| File | What |
|---|---|
| `LESSONS.md` | every rule + why. Read first; write the developer's feedback into it (REVIEW_LOOP.md) |
| `STYLE.md` | reading the reference into tokens; presets; CSS token -> Roblox table |
| `UI_RESOURCES.md` | ui-resources.com: what it is, finding/downloading, the stud texture and where to put it |
| `PATTERNS.md` | HUD, shop, crate reel + odds, toasts, confirm, loading, tutorial, bubble, goal pill, lists |
| `PIPELINE.md` | HTML -> JSON -> Roblox in depth: rbx.json, export markers, mapping table, ledger, templates, copies |
| `REVIEW_LOOP.md` | how to show screens, take feedback, get approval |
| `VERIFY.md` | mock render, property sweep, edit-mode harness, playtest clicks, checklists |
| `ROBLOX_FACTS.md` | measured engine + MCP tool facts (inset, TextSize, uploads, captures) |
| `styles/` | `stud.css` (default preset), `glass.css` (dark simulator preset) |
| `templates/examples/` | a working UI project: `build.py`, `kit.css`, `icons.json`, `rbx.json` |
| `templates/luau/` | Builder, UIKit, NumberFormat, Theme, client/UI + Controller, Toasts, UpdateInPlace, PixelRows, ProgressiveReveal, NextGoal, CrateRoll, LoadingScreen, PropertySweep, WorldHitTest |
| `scripts/` | read_reference, copy_icons, cdp/export/dump, gen, ledger, assets, bundle, mock/mockshot/mockdiff, check_copies, luau_to_rbxmx; `remake/` = 1:1 measuring tools |

`SK=<this skill's folder>` below (the folder this SKILL.md is in). Tools you need: python3 with PIL + numpy,
node 22+, Google Chrome (headless renders; env `CHROME` overrides the macOS path), `luau-analyze`, a browser
pane or browser automation tool for viewing pages (in Claude Code desktop: `mcp__Claude_Browser__*`, load with
ToolSearch), a Studio MCP server that can run Luau and import .rbxmx files (this skill was written against the
community `robloxstudio` MCP) and the built-in `Roblox_Studio` MCP for `upload_image` only (ROBLOX_FACTS.md).
