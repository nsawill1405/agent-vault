# Files

| Path | What | When to read |
|---|---|---|
| `src/StudUI.luau` | Component kit (ModuleScript). Tokens + builders for every component | always use it; read its header comments for parameters |
| `src/StudMotion.luau` | Motion/sound/responsive (client ModuleScript) | when wiring runtime behaviour |
| `src/CheckUIIcons.luau` | 1022-icon registry (ModuleScript) | install it; don't read it — use the catalog |
| `references/icon-catalog.md` | every icon path + id, ★ = used by reference | to pick icons (search by keyword) |
| `references/design-tokens.md` | fonts, sizes, every color, button themes, rarities, surfaces, strokes, z-index | when choosing or extending colors/sizes |
| `references/components.md` | exact instance trees + geometry of every component | when building something the kit doesn't cover, or debugging a look |
| `references/layouts-and-archetypes.md` | HUD placement, DisplayOrder stack, 7 window archetypes with recipes | when composing a screen |
| `references/motion-and-sound.md` | every tween, idle loop, feedback, sound id | when adding behaviour |
| `references/icons-and-assets.md` | icon API, variant rules, custom texture ids | when placing icons / images |
| `references/checklist.md` | QA checklist, common mistakes, MCP verification loop | before you say "done" |
| `examples/01…06` | runnable builders (shop, HUD, rebirth, daily, index+tabs) + runtime controller | copy the closest one as a starting point |
| `assets/screenshots/` | 11 reference captures + 3 validation captures | to see the target |
