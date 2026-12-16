### 6. Install and preview frames

Serve the project folder (`python -m http.server <port> --bind 127.0.0.1`, background; one port
per project), copy `scripts/luau/install.lua` and `preview.lua` into `work/` with `NAME` (the
cutscene's display name) and `BASE` (the port) set, and run both through execute_luau. When the
timeline uses kits, also copy `scripts/luau/install_kits.lua` with `NAME` and `BASE` = the project
ROOT url and run it after install.lua (it reads `runtime/kits.json`, builds every template in edit
mode and prints missing ids / unsettable properties per kit: fix those before Play).
**When Studio cannot reach localhost** (the official Roblox_Studio MCP blocks that HTTP, seen
2026-11-08: a `GetAsync` to 127.0.0.1 fails), skip the server and both scripts:
`python <roblox-cutscene>/scripts/make_bundle.py <project> --upload` packs runtime + kits into one
PRIVATE Model on the user's own account (ask first; needs ROBLOX_API_KEY / ROBLOX_USER_ID and
Lune), then run `scripts/luau/install_bundle.lua` with NAME and BUNDLE = the printed id. Re-bundle
after every timeline or kit change. Each cutscene lives in `ReplicatedStorage.Cutscenes.<NAME>`;
the boot autoplays the latest install and shows a replay button per cutscene, so several cutscenes
share a place safely. For each key beat: `_G.CSF(t)` -> screen_capture with the returned cam/look.
**Numbers first, pictures second**: check feet heights and spacing numerically over many t (cheap),
then screenshot only the beats that matter (clash, power-up, ECUs, reversal). Run `_G.CSO()` too:
it lists every shot whose camera is blocked by scenery, and `_G.CSA()`: every shot where an ACTOR
crowds the lens or stands between it and the subject (idle characters wait wherever their last key
left them). Call `_G.CSF(t)` right before each capture (the audits leave the rig at their last
sample). Then:
- `scripts/luau/cut_audit.lua` (copy to `work/`, run after `_G.CSR()`): per-cut subject jump,
  direction flips and size change, plus a NON-WHIP summary; anything over ~0.2 is a teleport;
- `python <roblox-cutscene>/scripts/facing_audit.py build/cutscene.json`: fails if any actor walks
  backwards (its facing against its direction of travel);
- every `sc.impact`: measure the striking limb's tip to the target's surface at that time.
Fix, `_G.CSR()`, re-check. **`_G.CSX()` before every Play**: a preview cast left in the place is
copied into the playtest as frozen ghosts (the engine now deletes it, but clear it anyway).

"Camera not inside geometry" and "head in frame" are not composition checks. Every shot is gated on a
still from its real camera, judged by eye against its storyboard panel: one subject, off-centre,
nothing in front of the lens, 180 line, eyelines, the angle and lens its beat asks for, a move. A shot
passes only when the ray from the camera to the subject hits the subject FIRST and it has been looked
at in PLAY (the edit preview's player is a bald block, the real avatar has hair; the preview skips the
engine's end-of-scene hand-back). Fix failures before recording; do ONE scene first and get the
user's verdict before the rest. Details: `references/traps.md`, "Review gates".

**In a game with its own camera controller** (a RenderStepped camera script), the controller rewrites
the camera every frame and the cutscene plays on the default view while letterbox, cards and sounds all
fire. Hand the camera off: have the controller stop writing the camera before `player:play` and resume
in its done callback, and judge the first take on a contact sheet.

**After ANY Studio work** (previews, captures, playtests), check `workspace.CurrentCamera.CameraType`
in Edit is `Fixed`: `screen_capture`, previews and scripted cameras leave it `Scriptable`, and then the
user cannot right-drag to rotate. Fix it from a `task.delay(1.5, ...)` inside `execute_luau` (a direct
write can be reverted by Studio's assistant), confirm with a separate read-only call, FOV 70; do it
after the last capture; put it in every Studio agent brief.
