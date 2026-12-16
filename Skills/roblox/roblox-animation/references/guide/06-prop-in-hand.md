### 2a. IF A PROP IS IN THE HAND, RESEARCH HOW IT IS REALLY HELD. FIRST.

**This step happens BEFORE you author a keyframe, and it is not optional.** The
moment a clip has a weapon or a tool in it, "does the pose read" stops being a
question about the rig and becomes a question about that object, which is a fact
about the world and not something to infer from a matrix.

The failure this exists to prevent, from a real build: a glaive was authored with
its head DOWN at the wielder's hip. Every downstream stage then did its job
perfectly - the engine reproduced the authored grip, the pose strip matched the
contact sheet frame for frame, grip error 0.000, zero samples of the weapon
inside the body - and the game shipped a polearm carried upside down. **A wrong
pose authored here is invisible to every check after it, because every check
after it is measuring agreement with THIS.** When a human finally looked, the
verdict was that it was completely upside down. They were right, and the cost was
an entire session downstream of a decision made in ten seconds here.

Before authoring:

1. **Search for how the weapon class is carried and used.** Still photographs of
   practitioners and written descriptions (manuals, encyclopedia entries), not
   concept art, not other games. Ten seconds of reading beats four rounds of
   guessing at numbers.
2. **Write the answer into the spec as `_intent`,** as a sentence about the
   weapon: "head up, shaft crossing the lead shoulder", "blade angled up and
   forward from a lowered hand". That sentence is what the contact sheet gets
   judged against - see step 3.
3. **Sanity-check the obvious ones from the list below** before reaching for a
   search.

| class | at rest | in a swing |
|---|---|---|
| polearm, glaive, naginata, spear | **head UP** - shouldered, planted butt-to-ground, or at a guard with the blade at chest height or above. Never hanging at the feet | the head leads the arc; the shaft crosses in front of the body, never in the same vertical plane as the arm |
| sword | angled up and forward from a **lowered** hand, around +35 degrees. Straight down reads as dropped | edge leads; the wrist is not a hinge, the whole arm carries the arc |
| axe, hammer | head up or shouldered, the weight carried high | the head is the mass - it arrives last and it arrives hardest |
| fist weapon, gauntlet | worn, not gripped; a brawler's guard, both fists up | the hips drive it, not the shoulder |

**Hold the prop in a pose the wearer's own body could get into.** A one-handed
carry of anything longer than the character is tall does not sit in the same
plane as the arm, or it clips.
