## Make it look like Roblox, not like real life

- **30 FPS**, and a combat move runs **0.3–0.7s**. The Animation Editor's default is
  30fps. Real-life timing is far too slow for a game. Take the **mechanics** from how
  the move really works; take the **timing** from Roblox.
- **Five poses**: idle, anticipation, contact, follow-through, recovery.
- **Ease per segment** - `"ease": "in"` to accelerate into the strike, `"out"` to
  settle. A fixed smoothstep decelerates into every keyframe, so the strike eases to
  a stop at its own contact frame and the whole thing reads mushy.
- **Exaggerate.** Real Roblox combat animation goes well past human range and reads
  off the silhouette.
- **Render plain grey** (`"plain": true`). A busy avatar texture turns a blocky rig
  into an unreadable jumble and you end up debugging the costume instead of the pose.
  Real Roblox animations are showcased on a plain dummy for exactly this reason.

**`references/pose-recipes.md` has the actual numbers** - measured angle tables for
guard, anticipation, chamber, contact and follow-through, the timing skeleton, and
the two rules that catch people out (shoulder + elbow must stay under ~120 total;
a high kick needs `UpperLeg X` past −120 or the leg merges with the torso). Start
from those and adjust against the preview. Do not re-derive them.
**`references/readability.md`** is the "does it read" check for a contact key: strong vs meh
pose (extension, torso rotation, offhand, head), the silhouette test, anticipation before a
dash, and slow/fast alternation as the easing principle.

## Be fast - measured, not guessed

The whole loop is **seconds**. If a pass takes minutes, something is wrong.
Measured on a mid-range PC, one animation of 24–36 frames:

| stage | time | notes |
|---|---|---|
| Blender loads the rig | **0.7s** | startup is never the problem |
| numeric probe (whole FK control map) | **0.1s** | ask the rig questions with numbers |
| preview render (`"preview": true`) | **4–6.5s** | 1 view, 320x240, 1 sample |
| full render, 2 views @ 640x560 | **9–17s** | do this once, at the end |
| GIF encode | **0.3s** | |
| `to_roblox.py` → Luau | **0.1s** | |
| build + verify in Studio | **one `execute_luau` call** | |

**Machine time for a finished, in-Studio animation: well under a minute.** What
actually costs time is *authoring iterations*, so spend them on the preview and
never on the full render. With `references/pose-recipes.md` to start from, a
second move should land in 1–3 previews - the punch in `references/` was right on
the **first** try. The wave example was NOT: it passed every number and still read as a
hand on the head, and it took a human eye to say so (fixed 2026-10-23). Numbers prove the
pose matches the spec; only looking proves the spec is the right move.

`"report": true` prints every joint's position at each beat: when a pose looks
wrong it names the joint in one run instead of five render passes of guessing.

**Do not render to answer a question a probe can answer.**
