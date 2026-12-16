## Non-negotiables

Each is here because skipping it shipped something broken that looked fine:

1. **Never trust a run that exited 0.** `anim_render.py` asserts rig integrity per
   frame, asserts the frames were written, and hard-exits non-zero otherwise.
2. **Look at the frames.** Every pass.
3. **With a reference, build the side-by-side and judge on that** - never on the
   render alone.
4. **Inspect the finished GIF itself**, not the PNGs you encoded it from.
5. **Never relax a tolerance to turn a red light green.** Fix the spec.
