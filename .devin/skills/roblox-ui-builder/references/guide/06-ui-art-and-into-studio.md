### 2c. Your game's own models as UI art (no upload)

Shop cards, index tiles and banners read best with the game's own rendered models in
them rather than generic icons. Two routes, both general:

- **Live ViewportFrames (default).** A spec frame with `"frameClass": "ViewportFrame"`
  and `"attrs": {"ViewModel": "ReplicatedStorage.<path>", "ViewPose": "cheer", ...}`.
  Install `references/ViewportArt.client.lua` beside the UI: it clones the model, poses
  it with forward kinematics from the joints, frames it by its bounding box and can spin
  it (`ViewSpin`). The attributes are listed at the top of that file. No upload, and the
  model is always the current one. A `previewOnly` child (a photo) stands in for the 3D
  content in the PNG mockup.
- **Photos, for what a ViewportFrame cannot show.** A ViewportFrame renders no particles,
  beams, trails or neon bloom, so a flaming meteor or an aura needs a photo:
  - `scripts/studio_photo.py plan.json --out <dir>` writes `photo_setup.luau` and
    `photo_cleanup.luau` (the plan format is in the script's docstring).
  - Run the setup in Studio (ask before touching a place), then `screen_capture` each
    subject at the camera the setup returns, ONE AT A TIME (parallel captures time out).
    Then run the cleanup.
  - `scripts/photo_cutout.py <capture> --out art.png` keys the green backdrop and adds a
    sticker outline; `--halo` adds a heat glow, `--silhouette` + `--mark ?` makes a locked
    or mystery version.
  - A plan's `dressLuau` runs your own dress code on the clone before posing. Welded
    accessories follow their body part.

**Show a page in Studio with no upload:** `scripts/studio_preview.py page <spec> --icons <dir> --tag <x>`
copies the art into every running Studio version's content folder and packs the builder into a
transport PNG; it prints the loader for `execute_luau`. `studio_preview.py run <script.luau> --tag <y>`
runs any long Luau the same way (for example `references/ViewportArt.client.lua` in edit mode, which
builds the frames in StarterGui). Capture, then Destroy the ScreenGui, re-enable any HUD you hid, and
run `studio_preview.py clean --tag <x>`.

### 3. Into Studio

Paste `Page.lua` into `execute_luau`, then `screen_capture` (official Studio MCP names;
`inspect_instance` reads a property back, `upload_image` / `store_image` put a PNG on
Roblox, `search_asset` finds one). A `ScreenGui` under `StarterGui` renders live in the
viewport, so the UI is checkable in EDIT mode with no playtest: drive the real controller
into it and screenshot. Clear the injected instances afterwards so the saved place carries
no drift.

Icons still need real asset IDs. `to_instances` emits
`rbxassetid://ICON_<NAME>` placeholders - upload with `roblox-3d-model`'s
`upload_asset.py` as **assetType Image, never Decal** (a Decal wraps an image and
has a different id; assigning it renders nothing, with no error), then
substitute.

---
