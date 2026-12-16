### 1. Scaffold

```bash
python <roblox-cutscene>/scripts/new_project.py "<your projects folder>/<Name>" --name "<Title>"
```

It writes `design/cutscene.md`, an empty `design/storyboard.md` table, `design/storyboard/panels.py`
(the example to replace), `build/timeline.py` (a 6 s placeholder beat that already builds:
`python build/timeline.py`), `faces/spec.json` (one original sample character) and the engine.
The engine is copied into the project (`--update-engine` refreshes it), so finished cutscenes
never change under a later skill edit.

### 2. Set

Use **roblox-map** for any ground set; prove it, build it, light it. Then:
- move anything the user had in the map area into `ServerStorage` (never delete), unless they
  have put it back (they may be using it);
- a place that already holds another cutscene's set: build beside it with roblox-map's
  `"worldOffset": [x, z]` and serve on another port;
- measure the ground at the stage centre with a raycast: that is `ORIGIN`;
- a scene change (planet -> space, day -> storm) is an **env preset** swap
  (`sc.env_preset` + `sc.set_env`), plus a second staging area if the geography changes;
- take one wide edit-mode frame of the set before staging.

### 3. Cast

Clone rigs into `ReplicatedStorage.CutsceneActors/<Name>` (Humanoid name display off, Snap/broken
welds removed, HumanoidRootPart anchored, rest unanchored, CanCollide off). Every actor is a real
Roblox rig (a game's own characters, a rig gallery, or `Players:CreateHumanoidModelFromDescription`),
never a self-built replica of one. Any human-shaped figure a move summons (a guardian spirit, a
giant, clones) is an animated rig too, never meshes or particles shaped like a body. Hair parts
must have *hair* in their name for `actor.hair()` recolours. Faces (the tool draws original anime
faces from a JSON spec; start from the sample character in `faces/spec.json`):

```bash
python <roblox-cutscene>/scripts/faces.py faces/spec.json faces/out
python <roblox-cutscene>/scripts/upload_images.py faces/out faces/ids.txt --prefix <Proj>_face_
```

Look at `faces/out/sheet.png`, then set each actor's default decal (`hhead.face.Texture` or
`Head.face`). Spec fields: `references/faces.md`. Uploads need `ROBLOX_API_KEY` and
`ROBLOX_USER_ID` and go through the roblox-3d-model skill's `upload_asset.py`.

When the USER supplies the faces (a grid sheet of characters x expressions, often flattened onto a
grey), cut it into transparent whole-face decals with `scripts/cut_sheet.py` (see its docstring),
upload, `sc.load_ids(...)`, and leave `sc.face_layers` empty (each expression REPLACES the face).
Then render every face on its real head: hats and masks hide drawn eyes; lift the accessory's weld
C0 a few tenths of a stud rather than redraw the face. If you have a skill that turns a picture into
a face decal with an expression set, use it for faces that come from a picture. Never hand-draw a
named franchise character's face: use faces the user has the rights to, or design an original.
