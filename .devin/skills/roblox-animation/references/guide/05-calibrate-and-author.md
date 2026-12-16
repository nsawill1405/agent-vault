## Workflow

### 1. Calibrate the rig (any rig you have not used)

```bash
blender --background <rig>.blend --enable-autoexec --python scripts/calibrate_rig.py
blender --background <rig>.blend --enable-autoexec --python scripts/sweep_control.py -- FK_UpperLeg.R:rot TORSO:rot
```

`calibrate_rig.py` reports the deform vs control armature, the Action trap, the
**IK/FK switch state**, and which controls actually move something.
`sweep_control.py` gives each axis's direction, sign and usable range - it measures
bone *direction* as well as position, so rotation-only controls are not missed.

If the `FK_*` bones read inert, that is the IK/FK switch, not a dead rig.

### 2. Author the spec

`fps`, `duration`, `w`, `h`, `margin`, `views`, `properties`, `plain`, `preview`,
`report`, and `keyframes[]` of `{t, ease, bones: {Bone: {rot|loc|target|aim}}}`.

`rot` is what you want almost always. `loc` for controls with no end effector
(`ROOT`). `target` / `aim` are the IK escape hatch - see traps 12–15.

Three things that go wrong every time if you forget them:

- **FK child angles compound with the parent.** Shoulder 50° + elbow 70° puts the
  forearm 120° from vertical, pointing up over the shoulder. Keep shoulder + elbow
  under ~110° for a guard.
- **Lean and twist go on `UpTorso`**, which drives only the upper body. `TORSO`
  drives the legs too, so leaning it tips the figure over and slides the planted
  foot. The rig also *amplifies*: `X = +15` swings the head 23°.
- **Counter-rotate the support ankle**, `FK_Foot.X ≈ -(FK_UpperLeg.X +
  FK_LowerLeg.X)`, or the foot tilts with the leg and the character looks like it is
  standing on a slope.

When you match a reference POSE (a photo or a drawing), match by **angle**, never by
distance: a human leg is ~43% of standing height and R15's is ~34%, so distances do
not transfer and angles do. Expect a big R15 kick to reach visibly shorter, and do not
chase it.

See `references/example-fk-roundhouse.json` (0.8s kick),
`references/example-fk-punch.json` (0.5s cross) and `references/example-fk-wave.json`,
plus `references/pose-recipes.md`.
