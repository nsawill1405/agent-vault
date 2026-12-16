## More tools

| Script | Does |
|---|---|
| `install_models.py` | Like install_templates, but builds Model templates with a PrimaryPart and named Attachments (a gun's GripPoint / Muzzle / SupportPoint) plus an optional multi-part tintable helmet. The manifest shape is in its docstring |
| `bake_templates_rbxmx.py` | For a game rebuilt from disk with Rojo every time: resolve each upload's INNER mesh id once in Studio, then write the templates into an `.rbxmx` (MeshId IS a plain Content property there), so the art survives every `rojo build` |
| `glb_shift.py` | Move a GLB's origin by translating its vertices in place, no Blender (a Blender round trip re-splits the mesh into a triangle soup) |
| `glb_tool.py` | Measure (and optionally yaw) the GLB that is actually uploaded, no Blender: bounds in Roblox axes, the cross-section profile, open edges |
| `render_rig.py` | Render a multi-part rig (.blend or a folder of part GLBs) in game-like fog at player distances, a face close-up and a posed frame, by eye |
| `bake_parts_atlas.py` | Bake every mesh in a .blend to its own 1024 colour atlas + GLB, encoded to sRGB once (the half-brightness trap), and measure it |

## Quadrupeds: rig, animate, and export as a SKINNED mesh

Promoted from a real build 2026-09-09. Four-legged creatures are not covered by
the R15 rig, so this chain exists to fit one:

| Script | Does |
|---|---|
| `probe_rig.py` | Report what is actually inside a rigged blend before building on it |
| `quadruped_rig.py` | Fit a 19-bone armature by MEASURING the mesh, then skin it explicitly - Blender's `ARMATURE_AUTO` binds ZERO vertex groups on these meshes, silently, with no error |
| `quadruped_anim.py` | Gaits from footfall phases: walk LATERAL, run DIAGONAL, lunge BOUND |
| `export_skinned.py` | Export a Roblox-ready skinned GLB, and emit each bone's swing axis expressed in its OWN rest basis |

**Export as a skinned mesh, not as one rigid box per bone.** A previous build did
the latter and argued for it - a skinned MeshPart must be uploaded before Roblox
accepts bones, and the run could not verify that round trip. The upload works,
and the performance law it was really defending (no Humanoid, no Animator, one
bulk write per frame) is BETTER served by the mesh: `Bone.Transform` is a plain
property set, and a skinned creature puts ONE part into a `BulkMoveTo` where
nineteen boxes put nineteen.

`export_skinned.py` refuses to ship a mesh Roblox will render wrong: more than 4
influences on any vertex (Roblox silently drops the rest, which reads as a limb
tearing on one animation frame), or any vertex bound to no bone at all. It emits
the swing axis per bone because `Bone.Transform` is expressed in the bone's own
rest frame - a hardcoded X rotation is right for some bones and quietly wrong for
others, which reads as "the walk looks a bit odd" rather than as a bug.

A rigged GLB that already ships its own clips (Meshy and the like): the
roblox-animation skill's `glb_clips.py` rebuilds those clips for Roblox, and
`install_templates.py` with `"skinned": true` keeps the bones when it installs the
template.
