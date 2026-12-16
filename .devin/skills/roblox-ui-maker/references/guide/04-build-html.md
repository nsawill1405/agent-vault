# 4. Build every screen in HTML/CSS

Set up once in the game repo (do this before steps 1-3 write anything into ui/; `cp -n` never overwrites):
```bash
mkdir -p ui && cp -rn $SK/templates/examples/. ui/ && cd ui
cp <your downloaded stud texture> stud.png && cp -r $SK/styles .     # stud texture from ui-resources.com
cp <reference> ref.png && python3 $SK/scripts/read_reference.py ref.png      # -> style.css (draft)
python3 $SK/scripts/copy_icons.py icons.json --pack <your icon pack> && python3 build.py   # -> *.html + index.html
python3 -m http.server 8870 --bind 127.0.0.1    # run_in_background; or the launch.json entry below + preview_start
```
`.claude/launch.json` in the game repo (then `mcp__Claude_Browser__preview_start {name: "ui"}`):
```json
{ "version": "0.0.1", "configurations": [
  { "name": "ui", "runtimeExecutable": "python3",
    "runtimeArgs": ["-m", "http.server", "8870", "--bind", "127.0.0.1", "--directory", "ui"], "port": 8870 } ] }
```
Edit `build.py` (it is the source of truth; never hand-edit generated .html). Rules that matter most:
- 1920x1080 stage, absolute px; shared components (`plate`, `panel`, `card`, `T`, `I`) so siblings share one
  treatment; only colours vary. Styling comes from tokens: `kit.css` (structure) -> `styles/<preset>.css`
  (`UI_STYLE=glass python3 build.py` to switch) -> `style.css` (this game). `?style=glass` previews live.
- Export markers: `grp(name, html, anchor)` = a top-level Roblox frame anchored to a screen edge; `name=` on
  every live label/icon/button; `sub(..., btn=True, opens='Shop')`; `hid=True` for exported-but-hidden states.
  PIPELINE.md section 2 has the full table.
- All states on `states.html`; phone layout (`hud_phone.html`); every runtime element (toasts, confirm, reward,
  tutorial, billboards) on `templates.html`; show pieces in context over a real game capture once one exists.
- No double quotes inside inline `style="..."`; no element named Active/Visible/Position...; use `hid`
  (opacity 0), never display:none, for things the game toggles.
- Self-check: open each page with `?check` in the browser pane (`checkOverflow()` must return no overflow and
  no broken images); render 2x headless shots (REVIEW_LOOP.md) and look at them.
