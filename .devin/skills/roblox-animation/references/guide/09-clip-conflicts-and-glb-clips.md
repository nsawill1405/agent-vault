## An authored clip breaks the ones you did not author

Roblox's default `Animate` script plays idle, walk, run, jump, fall and climb at
**Core** priority. Anything you author and play at `Idle` or above **masks them
on every joint it poses**, for as long as it is playing.

So a full-body idle loop - the correct fix for a character standing there with a
weapon - stops the legs from moving when the player walks, because your clip is
posing the legs at a higher priority than the walk cycle. It looks exactly like
"the walk animation is missing", and it appears only on the character you
authored the idle for, which makes it read as a problem with that character's
weapon.

**Pick one and say which:**

- author the idle at **`Core`** priority, so the default walk still wins; or
- **do not pose the legs** in it - author only the arms and torso and let the
  default locomotion drive everything below the hips; or
- **author the locomotion set too** (walk and run at `Movement`), which is the
  only option if the carry pose has to change how the character walks.

**And check it, per character, in a playtest:** stand still, walk, run, jump,
land. Watch the LEGS. This costs about fifteen seconds per fighter and there is
no static check that can see it - the clip is correct, the rig is correct, and
the defect only exists while two clips are playing at once.

**A rigged GLB that ships its own clips (Meshy "Walking"/"Running" and the like): use those
clips, do not re-author them.** An Open Cloud `Model` upload keeps the skinned mesh and its bones
but DROPS the clips. `scripts/glb_clips.py <rig.glb> --part <MeshPart> --root-pose <root part>
--prefix <Name> --folder <path> --dump-json dump.json` rebuilds every clip from the GLB's own
channels, then `upload_animation.py --dump dump.json --out <dir> --build --upload --folder <path>`
makes them real Animation assets with no Studio paste. Measured 2026-12-04 on a 44-bone Meshy
reindeer: the pose hierarchy `<root part> > <MeshPart> > root > ...bones` binds on an
AnimationController; bone Pose POSITIONS are scaled by `Model:ScaleTo` automatically (so keep
`--pos-scale 1`, the GLB's own units); the played Transform matched the GLB to 0.1 deg. It assumes
identity rest rotations (true of Meshy rigs) and says so. Play rate = ground speed / the clip's
stance hoof speed, clamped, so the hooves do not skate.

**New clips for that same rig (idle, tired, ...): `scripts/bone_clip.py`.** It copies the pose
tree from a glb_clips.py dump and keys rotations given in the CREATURE's terms (pitch = nose down,
yaw = turn left, roll), with the forward axis MEASURED from the GLB bones - the Meshy reindeer's
spine runs 45 deg off +Z in its own file, so "rotate about X" would have swung its head sideways.
Key only spine/neck/head/tail and the Movement clips keep the legs. Prune unkeyed bones before
upload (a sparse pose tree is valid). Verify by registering the clip session-locally on a CLONE of
the template beside a rest copy and measuring the head bone's TransformedWorldCFrame, then one
side shot. Measured 2026-12-04: Tired (neck1 48, neck2 26, head 18 deg) dropped the head bone
0.6 studs and hung the muzzle to shoulder height on a 12.5-scale reindeer; 30 deg read too weak.

**A whole locomotion set for a custom playable character** (a cartoon animal from Studio's
`auto_setup_avatar`, not a standard R15 avatar): follow roblox-3d-model
`references/playable-character.md`. Read traps 44-48 first:
- 44: Roblox replaces the character's own Animate at spawn.
- 45: Bone.Transform must be written in PreSimulation.
- 46: check the arms against the real mesh.
- 47: thumb and hand rules.
- 48: how to show a custom rig in Studio.

Author the run for the speed Animate will play it at: `1.25 * (speed / 16) / (HipHeight / 2)`.

**Playing clips in a live game** (load once per Animator, the 256-track warning, priority masking and same-priority blending, the 0.1 s default fade, replication, LOD throttling, markers, hit-stop): read `references/runtime.md` before writing the code that plays them.
