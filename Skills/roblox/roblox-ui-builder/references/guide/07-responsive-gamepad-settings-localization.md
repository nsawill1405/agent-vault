### 4. Responsiveness

Pages are authored at a **reference resolution in offset** - which is how the
guides build, and what keeps a design predictable - and mapped to the player's
viewport by **one `UIScale` on the CanvasFrame**, driven by
`references/UIController.client.lua` from `ViewportSize`.

There is deliberately **no floor** on that scale. A floor of 0.60 was tried and
was the wrong lever: it made the page render at 768x432 on a 640x360 phone, so it
stopped FITTING, which is worse than being small.

Touch targets are protected at the source instead. 44pt on a 640x360 phone means
**88px at a 1280x720 reference**, so `ui_kit.TOUCH_H` is 88 and every interactive
control is sized from it. That is what "mobile first" actually costs, and it is
why the shop TILE is the button rather than a small pill inside it.

`verify_ui.py` evaluates every page at real viewports, applies the scale, and fails
anything under the minimum with the exact px it needs. Run it before believing a page
works anywhere but your monitor. Which viewports depends on the spec's `"orientation"`:

| orientation | devices |
|---|---|
| `landscape` (default) | 640x360, 896x414, 1024x768, 1920x1080 |
| `portrait` | 360x640, 414x896, 768x1024 |
| `sensor` | all seven |

**PORTRAIT IS ROBLOX'S DEFAULT, NOT AN EDGE CASE.** `StarterGui.ScreenOrientation`
defaults to `Sensor` (StarterGui reference, read 2026-12-02), so a phone held upright
shows the game in portrait unless the game locks it. A 1280x720 landscape page on a
360x640 phone scales to 0.28: every 88px button is 25pt. Measured 2026-12-02 with
`--orientation sensor` over 128 specs from 15 projects: **72 of the 78 that pass today
fail in portrait** (`text_fit` 71, `touch_target` 45). So `UIController.client.lua` now
LOCKS `PlayerGui.ScreenOrientation` to `LandscapeSensor` unless some page declares
`"orientation": "portrait"` or `"sensor"` (emitted as the ScreenGui attribute
`Orientation`), which keeps the checker's assumption true on the device. A page that
really allows portrait must be authored for it (a portrait `resolution` such as
`[720, 1280]`, or its own portrait spec) and declare it.

### 5. Gamepad and console

Every page must be usable with a controller alone, and `UIController.client.lua` does the
work from attributes (rules from gamedev-skills `game-ui-ux` / `input-systems`, Apache-2.0,
mapped onto the GuiService API):

- **A page that opens with a gamepad as the last input selects its first control**
  (`GuiService:Select` on the page's CanvasFrame, lowest `SelectionOrder`), and is never left
  with nothing selected: if `SelectedObject` drops to nil while a page is open, it re-selects.
- **Focus is trapped in the open page** (`SelectionGroup` + `SelectionBehavior*` = `Stop`), so
  the D-pad cannot wander onto the HUD underneath.
- **ButtonB closes the top page**, bound at high priority only while a page is open (so B
  stays free for the game), alongside Escape.
- **A HUD button reaches its page from the controller** with `"gamepad": "ButtonY"` in the
  spec (emitted as `GamepadKey`). A HUD button without one is a page a console player can
  never open. Two buttons claiming one key warn.
- **Explicit neighbours** where the engine's geometric guess is wrong:
  `"next": {"down": "BuyButton", "right": "CloseButton"}` (emitted as `NextDown` etc., resolved
  by element NAME within the page). A typo warns rather than failing silently.
- **Gaining selection plays the hover motion**, so the focused control is visible.

- **When the selected button hides, the engine hands the selection to the NEAREST selectable
  button anywhere on screen, HUD included** (measured in Studio: after a menu's main button hid,
  the selection sat on a HUD button, where it would swallow A and the D-pad in play; a page opened
  over the menu came up on the grid cell nearest the old button). So: when a page comes to the top,
  always select ITS first control (do not keep a selection just because it is inside the page), and
  with no page open set `SelectedObject = nil`. Gameplay pad bindings should stand down only while
  the selection is inside an open page.
- **Touch buttons never live in the scaled design canvas.** Placed at "right edge - 628" in a
  1280 x 720 canvas, a 2 x 6 block of buttons landed in the MIDDLE of a phone screen beside the
  crosshair, at 35 pt a button, with the ammo panel over the jump spot. Put them in their own ScreenGui
  and lay them out in screen points from its AbsoluteSize, around Roblox's jump button (70 pt at
  w-95, h-90 when the short side is 500 or less, else 120 pt at w-180, h-160): fire above-left of jump,
  the frequent actions ringing it, 44 pt minimum. Reuse HUD pieces as tap targets (an ability bar that
  already shows cooldowns) instead of duplicating them, and keep the layout in a pure module with an
  overlap spec over real phone and tablet sizes. Also: Android can report KeyboardEnabled and mouse
  input, so start a touch screen in touch hints and switch only on a real key press.

Selection works on buttons only (`TextButton`/`ImageButton` are `Selectable`; labels and
frames are not). Use steppers, not drag sliders: a drag slider cannot be operated with a
D-pad. **Untested on a real controller in Studio** (2026-12-02): the code passes luau-lsp
strict, selene and stylua, but the open-select-trap-back loop has not been played with a pad.

### 6. The settings page

```bash
python scripts/settings_page.py --out specs/settings.json        # two columns, six rows
python scripts/ui_build.py specs/settings.json --out mockups --icons icons --png --model --luau
python scripts/verify_ui.py specs/settings.json --icons icons     # gates itself pseudo-localised
```

Camera shake, reduce flashing, text size | music, sound effects, menu sounds, as steppers and
a toggle (`ui_kit.setting_stepper` / `setting_toggle` / `settings_page` to change the rows).
Install `references/SettingsController.client.lua` beside `UIController` (as
`.client.luau` in a Rojo tree, which is what `verify_labels.py` scans). **The contract other
code reads is Player attributes**, never the page:

| attribute | type | meaning |
|---|---|---|
| `SettingShake` | number 0..1 | camera shake multiplier, 0 = off (the upstream `roblox-code` skill's Juice reads it) |
| `SettingReducedFlash` | bool | no full-screen flashes, partial flicker (Juice, and any lighting system you use) |
| `SettingTextScale` | number 1..1.3 | multiplies every `UITextSizeConstraint.MaxTextSize` |
| `SettingMusic`, `SettingSFX`, `SettingUI` (+ `SettingAmbience`, `SettingVoice`) | number 0..1 | passed to roblox-sfx's `Sfx.setVolume(group, v)` when an `Sfx` module is in ReplicatedStorage |

`ReducedFlash` (the older name some lighting and weather systems read) is mirrored from
`SettingReducedFlash`. First-run defaults come from the player's Roblox settings
(`GuiService.ReducedMotionEnabled` turns shake off and reduced flash on;
`PreferredTextSize` sets the text scale) and the Sfx mix. Persisting is the game's job: if
`ReplicatedStorage.SaveSettings` is a RemoteEvent, changes are sent to it (debounced 2 s); the
server saves them and restores the same attributes on join. A settings page with rows 100 tall
fails `drawn_inset`; these rows are 128 for exactly that reason.

### 7. Localization

Read `references/localization.md` before a page goes to translation: what Roblox's automatic
translation captures and what it cannot, what must never be translated (`"noLocalize": true`
emits `AutoLocalize = false`), keys with parameters instead of string concatenation, RTL and
emoji. Gate with `verify_ui.py --pseudo-loc` (+40% length, accented glyphs; failures are
`loc_fit`), or `"pseudoLoc": true` on a spec. Over 128 specs, 45 of the 78 that pass today
fail at +40%, nearly all on the 11pt floor, so it is opt-in for old pages.

---
