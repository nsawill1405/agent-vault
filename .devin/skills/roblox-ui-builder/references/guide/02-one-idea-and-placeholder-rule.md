## The one idea this skill is built on

**A mockup drawn in a design tool is a picture of a UI, and it drifts.** So there
is no design tool here. One JSON spec resolves to one tree, and that tree emits:

| Output | What it is for |
|---|---|
| `Page.png` | The fast local probe. Sub-second, no Studio, no plugin. |
| `Page.model.json` | The deliverable. Drops into a Rojo project. |
| `Page.lua` | The transport. Paste into `execute_luau`, no Rojo session needed. |

The PNG cannot disagree with the `.model.json` about a size, a colour or a
layout, because neither is authored: both are rendered from the same resolved
tree. The Studio screenshot stays ground truth for what the renderer
approximates (font metrics, gradient banding).

This is the UI stage's version of the 2D concept gate in `roblox-3d-model`: put
the checkpoint where judging is cheap and reliable. UI is the only stage that is
natively 2D, so what you screenshot is what ships.

---

## A PLACEHOLDER MUST BE A STRING THE LIVE CODE CAN NEVER PRODUCE

**Never use `--`, `0`, `...`, `—` or an empty string as a dynamic label's
placeholder. Use a sentinel like `<unbound>`.** And then gate on it: every label
carrying the sentinel must be named by some controller, or the build fails.

Measured in a real build. A shipped HUD had four labels - an ammo counter and three
rows of a freezing panel - that **no line of code anywhere could write**. The
ammo count lived in a server-side table that was never broadcast; the freezing
rows were fed from a roster that did not carry a frozen flag. They rendered `--`
for entire runs, in front of the user, while sheep actually froze to death.

Nothing caught it, and the reason is the interesting part:

- `verify_ui.py` passed, because it checks **layout** - nothing touching, nothing
  off-centre, no box round a button. A dead label is laid out perfectly.
- The PNG mockup agreed with the game, because **both are drawn from the same
  tree**. That agreement is this skill's core strength and it is exactly why it
  cannot see this class of bug.
- `--` **reads as a plausible empty value.** It looks like "no ammo yet", not
  like "this label is wired to nothing". A sentinel that no formatter could ever
  emit turns a silent defect into an obvious one on the first screenshot.

The gate is about twenty lines: walk the built `.model.json`, collect every named
node whose `Text` is the sentinel, and require the name to appear in the client
source. Two shapes count as a reference - the literal (`"AmmoCount"`) and an
**assembled** one (`` `BankRow{i}` .. "Name" ``), so split the name on digit runs
and require each segment; a name with no digits must appear literally. Getting
that wrong matters: a first version understood only the literal form and reported
ten *working* labels as dead. **A gate that cries wolf gets switched off, which
is worse than not having one** - so when a new check disagrees with something you
have seen working in game, the check is wrong until proven otherwise.

Then prove the gate fails. Rename one binding, watch it go red, put it back. A
check that cannot fail is not a check.

**A published server shows placeholders that Studio never does** (measured on a
launched game). Studio loads the save at once; a live server waits on the DataStore,
so every label built as a placeholder sat on screen at launch. Keep any UI driven by
server state hidden (or neutral) until the first State is drawn, with an 8 s fallback so
a lost State cannot hide the HUD for ever. Never scroll or measure against a layout on
the same frame as a State (a `UIListLayout` settles a frame later: re-apply at
0.1/0.4/1/2 s), and never size anything from a button that animates: its press/hover
`UIScale` changes its `AbsoluteSize` (4 slots became 5 on a tap). Size from the HUD
canvas `UIScale`. The remote side of the same bug is in the upstream `roblox-code` skill's traps
reference (not bundled in this vault; the first listener takes the queued State).
