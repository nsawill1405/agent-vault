### 7. Playtest, record, review

**A review is a recorded VIDEO of the whole cutscene, never a sheet of stills** (a still sheet hid
that 12 shots in 9 s were unreadable). A brief's mid-way stop still gets a video at that stop. **Do
not bring Studio to the front unasked**: record without foregrounding it where possible, and ask
before the record.py route takes focus. Judge in Play with the Roblox_Studio MCP's `screen_capture`
plus data checks (a minimised Studio captures blank: say so). Never send a video you have judged
below standard.

**Before sending any take, run the review gates** on the recorded play take (`references/traps.md`,
"Review gates": each passed its own checks while the reviewer saw the fault; write the probes for
your project):
- **No teleports:** every actor's root position and visibility per step, projected into frame; flag
  on-screen speed over ~40 studs/s outside a smear, pop-in / pop-out on screen, and position breaks
  across cuts ("they all like teleport weirdly").
- **No interpenetration, no jitter:** a contact probe on every pair of actors and the props they touch
  (flag > 0.1 stud), a per-joint snap / reversal check; strikes stop at the surface and the struck body
  reacts; never alternating "twin" motion ("There should be collisions").
- **The recording matches the stills:** sample mean RGB of the take against the approved edit-mode stills
  (a play-only grade and lights turned one take orange), and look at 10 fps strips of every fast move.

```bash
python <roblox-cutscene>/scripts/record.py --title "<Place> - Roblox Studio" --seconds <dur+15> --out work/rec/takeN.mp4   # background
# start_stop_play(true); if record.py printed "foreground: False", the user clicks the Studio title bar
# (or you do, with screen control and their permission); never grab focus while the user is working in another app
python <roblox-cutscene>/scripts/sheet.py work/rec/takeN.mp4 --times 4.2,15.02,... --out work/rec/sheetN.jpg
```

`record.py` and `sheet.py` need ffmpeg on PATH (record.py is Windows-only: gdigrab). `sheet.py`
finds cutscene t=0 from the opening fade from black (keep a black fade-in at t=0).
Read one sheet per half of the cutscene at 400 px tiles; look for: wrong screen sides, hair or
bodies filling frame, effects swamping the subject, overlays missing on first use, dark shots,
interpenetration, dust or effects whiting out a frame. Then judge the shots that matter at
FULL size (a 400 px tile hides soft faces and washes). When a frame is wrong and the cause is not
obvious, PROBE the live scene (execute_luau on the "Client" datamodel during the playtest: list
emitters near the camera, read a ragdoll's position AND velocity) instead of guessing and
re-recording. Physics numbers (fracture, physics_prop, ragdoll) are tuned the same way, in a live
client, before a full take. Two to eight takes is normal.
