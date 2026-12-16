# Roblox UI, headless

> **Local settings (optional).** If a `LOCAL.md` exists in this skill folder, read it first: it
> records your icons project folder (where generated icons, `icons.json` and mockups live; any
> folder you own, ideally not cloud-synced), the names of the environment variables holding
> Cloudflare and Open Cloud credentials, and your Studio MCP server name. If it does not exist,
> skip it and use the defaults documented in this skill: icon generation needs `CF_ACCOUNT_ID`
> and `CF_API_TOKEN` (Account > Workers AI > Read) set in your shell, and only when you generate
> icons; `upload_icons.py` needs `ROBLOX_API_KEY` plus `ROBLOX_USER_ID` or `ROBLOX_GROUP_ID`
> only to upload; the Studio MCP is whichever connected server runs `execute_luau` and
> `screen_capture`. Pass `--out` and `--icons` paths you own. `LOCAL.md` is yours and is never
> shared.

> **KAGGLE IS OFF (2026-10-19). Do not use it for any stage.** Its terms only allow
> personal, non-commercial, ML/data-science use, and running these skills' GPU
> stages there got the author's account banned for "resource abuse". Never make a
> second Kaggle account either. See the notice at the top of `roblox-3d-model`
> for the routes to use instead.

## Quick start: your first HUD in one minute

`examples/coin_hud.json` is a complete, passing spec (a coin counter, top-left).
Copy it next to your game, change it, and build:

```bash
python scripts/ui_build.py examples/coin_hud.json --out build    # PNG + .model.json + Luau
python scripts/verify_ui.py examples/coin_hud.json               # layout, text fit, touch sizes
```

- `"theme": "default"` uses `references/theme.json`. To restyle, copy that file
  next to your spec, edit it, and set `"theme": "mytheme.json"` (see Themes below).
- A label your code fills in at runtime ships as `"<unbound>"` and lists its
  longest real values in `"samples"`, which is what the text-fit check measures.
- Icons need an icons folder passed with `--icons`; leave them out until you have one.

Two halves that meet in the middle: **procedural structure** (about 80% of what
reads as modern Roblox UI needs no image at all) and a **generated icon set** for
the part that does.

Design numbers live in `references/ui-recipes.md`, measured from Roblox staff
posts and four community guides. Read it before inventing a value.

---
