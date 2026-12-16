## Workflow

### 0. Intent (design/cutscene.md)

Before any keyframe: why these characters, the value change, the geography (who is screen-left,
where the cameras live), and a beat table (Establish, Introduce, Standoff, Trigger, Exchange,
Escalation, Reversal, Power-up, Finisher, Aftermath; adapt for non-fights). When choosing
characters from a rig set, prefer clear rivals whose signature moves contrast, and plain rigs
(capes and armour fight poses).

### 0b. Storyboard (approved before any timeline)

Turn the beats into shots and get them approved before writing a keyframe. Read
`references/storyboard.md`; it has the format and the check. In short:
- **A shot table** in `design/storyboard.md`: number, time, camera (size, angle, move), action,
  effects, sound. Under it go the rules that hold in every shot, each with its reason (a physics
  standard, the avatar range, licence limits).
- **One sketched panel per shot**, made with `scripts/storyboard/sketch.py` (the scaffold copies
  the worked example `scripts/storyboard/examples/example_panels.py` to `design/storyboard/panels.py`),
  rendered with `python <roblox-cutscene>/scripts/storyboard/render.py design/storyboard`. Red is
  the camera, blue is effects. Look at `sheet.png` first.
- **The pre-build check:**
  - the rig (R15 hands have no fingers)
  - who faces whom in every shot, and what every thrown thing hits
  - canon, for a licensed IP
  - shots that need something the engine can't do yet; these become the build's first checks
  - the heaviest shot for the phone budget
  - which shots are shared if it's a template
- **Wait for approval.** A correction updates both the table and the redrawn panel. The approved
  panels are the left half of the storyboard-vs-ours sheet at the end.
