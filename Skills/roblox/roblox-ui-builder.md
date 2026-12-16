---
name: roblox-ui-builder
description: "Use for Roblox GUI, HUD, shop, inventory, quest or settings screens and mockups from one JSON spec, plus generated icons."
type: skill
tags:
  - skill
  - roblox
source: https://github.com/SyphoDev-yt/roblox-ai-skills
license: SyphoDev Roblox Skills free licence
---

# Roblox UI, headless

Build Roblox game UI headlessly (HUD overlays, shops, inventories, quest lists, settings) from a JSON spec, plus its generated icon set. One resolved tree emits `Page.png` (local probe), `Page.model.json` (Rojo) and `Page.lua` (`execute_luau`), so the preview cannot drift from what ships. Use for a Roblox GUI, menu, HUD, inventory, mockup or settings page, generated icons, themes, gamepad navigation, translation-ready text, or UI that looks flat, breaks on mobile or portrait, or differs between Studio and the design. Kaggle is OFF. Run commands from this skill folder (holding `SKILL.md`, `scripts/`, `examples/`, `references/`). Read `LOCAL.md` here only if it exists; otherwise pass paths you own and set Cloudflare variables only to generate icons.

## Core workflow

1. Copy `examples/coin_hud.json`: `python scripts/ui_build.py <spec> --out build`, then `python scripts/verify_ui.py <spec>`.
2. Icons: generate on Cloudflare with `scripts/gen_icons_cf.py`, cut out with `scripts/icon_cutout.py`, draw symbols with `scripts/glyphs.py`, upload with `scripts/upload_icons.py` as Image never Decal, then `scripts/gen_icon_bank.py`.
3. Pages: write a spec generator with `scripts/ui_kit.py`; build with `--png --model --luau --icons icons`.
4. Studio: paste `Page.lua` into `execute_luau`, `screen_capture` in edit mode. Drive the real controller and click every button in play before calling a screen done.
5. Fix against `verify_ui.py` text, not the mockup; run `scripts/verify_gestalt.py` and the other gates that fit.

## Rules and defaults

- Dynamic labels: use the `<unbound>` sentinel, never `--`, `0`, `...` or empty; `scripts/verify_labels.py` gates that every sentinel label is named by a controller. Hide server-state UI until the first State, with an 8 s fallback.
- Themes: `"theme": "default"` uses `references/theme.json`; copy and edit to restyle. Never hardcode text colours; use `ink`, `inkSoft`, `onDark`.
- Panels and buttons auto-expand to a depth stack; native keys `rim`, `well`, `glow`, `textShadow`, `corners`, `outlineColour`, `textStrokeColour`; patterns via `pattern`. `highlight` is off by default.
- Non-negotiables: scale not offset; touch targets 44pt minimum; keep thumbstick, jump and top-bar zones clear; one transparent frame per page; identical stroke thickness; text must fit legibly; nothing touches, centred is measured, no accidental wrapper box.
- Portrait is Roblox's default: `UIController.client.lua` locks `ScreenOrientation` to `LandscapeSensor` unless a page declares portrait or sensor. Gamepad: select the first control, trap focus, ButtonB closes the top page.

## Guide files

| File | Read when |
|---|---|
| `references/guide/01-overview-and-quick-start.md` | Start here: quick start, one-minute HUD, the three outputs. |
| `references/guide/02-one-idea-and-placeholder-rule.md` | Why one tree, and the `<unbound>` placeholder gate. |
| `references/guide/03-seven-traps.md` | Before building: token truncation, error returns, rotation clipping, chroma keys, strokes, layout limits, cloud sync. |
| `references/guide/04-workflow-icons.md` | Step 1: Cloudflare icon generation, cutouts, drawn glyphs, upload, icon bank. |
| `references/guide/05-pages-and-native-modifiers.md` | Step 2: spec elements, depth stack, native rim/well/glow/shadow/corner keys, motifs. |
| `references/guide/06-ui-art-and-into-studio.md` | Step 3 plus 2c: ViewportFrames, Studio photos, `studio_preview.py`, icon ids. |
| `references/guide/07-responsive-gamepad-settings-localization.md` | Steps 4-7: responsiveness and portrait, gamepad and touch, settings page contract, localization. |
| `references/guide/08-layout-hygiene.md` | Spacing, drawn insets, HUD restraint, centring, wrapper boxes, real clicks. |
| `references/guide/09-iterate-verify-and-gestalt.md` | Iterating on `verify_ui.py`, device checks, `verify_gestalt.py` checks. |
| `references/guide/10-non-negotiables-and-themes.md` | The full non-negotiables list and theme file keys. |
| `references/guide/11-nine-slice-frames.md` | Sliced art surfaces: `slice` block, `nineslice.py`, traps, docs. |
| `references/guide/12-references-gates-shown-labels.md` | Reference index, other verification gates, `verify_shown.py`, `verify_labels.py`. |
