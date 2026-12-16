## First decide the shape class. Every route is BLENDER

**Every model is built in headless Blender by default.** No GPU, no quota, no generation service. The generative
pipeline (stages 1-4 below) and Kiln are optional extras. Route by what the object **is**, before touching a single
stage. Top row first.

| Object | Route |
|---|---|
| **creatures and animals from a reference picture** | **DEFAULT: `references/creature-route.md`**: built in Blender from volumes (`scripts/creature/`), measured against the reference outline, then painted with `paint_texture.py`. Read `references/creature-design.md` first |
| a **PLAYABLE custom character** (a cartoon animal or mascot the player spawns as, with clothes, a tail and its own walk/run/idle) | **`references/playable-character.md`**: Blender build split into body/Rigid/Layered pieces, Studio `auto_setup_avatar`, pieces wrapped as Accessories, clips checked against the real mesh, colour styles as per-part ColorMap swaps |
| guns, crates, lockers, vehicles, machinery, buildings, furniture, anything with flat faces and hard edges | **Blender, code-built in bpy** from its real components: boxes, cylinders, bevels, booleans for openings, each component its own object with one material (hex colour in the material name, as `references/kiln-route.md` describes), joined per colour, front at Blender -Y (Roblox -Z), checked with `render_check.py` and `check_prop.py`. Glass set into openings, panels with real gaps, lamps, grille slats and trim are real parts, never painted into one skin. Windows, doors, frames, trim and shelves on anything a player walks beside are MODELLED with depth |
| plants, foliage, cloth, anything else whose silhouette you would call *grown* | **Blender, code-built in bpy**: the `grass_clump.py` / `tier3_props.py` / `primitive_fallback.py` pattern (primitives or curves, voxel remesh into one closed surface, decimate to the budget, Smart UV), then the painter (`paint_texture.py`) |
| a REAL, named production car (make + model), built to match and drive like the real one | the bpy component build above, from a blueprint, photos and the published specs; a dedicated real-car skill if you have one |
| character HAIR (anime spikes, bangs, any hair accessory) | **Never the generative pipeline**: Hi3DGen melts thin locks into a helmet. Build the locks in Blender as curves, or use a dedicated hair skill |
| **optional:** a sculpted generated look from a concept image, or Kiln for code-authored GLBs | the generative pipeline below (Hi3DGen on the Space, one or two a day), or `references/kiln-route.md` |

Why the generative pipeline is optional, and why it was always wrong for hard surface:

- **The 60:1 reduction only pays for itself on organic shapes.** Hi3DGen gives
  600k faces of detail and stage 4 throws almost all of it away, which is correct
  on a cow because it comes back as a normal map. On a gun there was no organic
  detail to bake in the first place, so you pay the GPU, the decimation and the
  UV unwrap and receive a rounded-off version of a shape that code could have
  drawn crisp, cheap and already inside budget.
- **Decimation actively fights hard surface.** `--decimate-mode collapse` rounds
  off exactly the edges a gun needs to keep. `planar` mitigates it. Neither fixes
  having generated the shape the wrong way.
- **Colour costs a step here and is free there.** Here it needs stage 4b (the
  painter, which works). Parametric geometry carries colour per part in its
  material names, so it arrives correct with no paint spec.
- **Hard surface is where variants live.** Skins, attachments, compact vs long
  barrel. Parametric geometry regenerates a variant in one turn; this pipeline
  reruns the full ~102-GPU-second chain per variant.

**If you do use the generative pipeline:** it turns an existing reference image into a sculpted organic mesh,
one or two a day on the free Space. Everything from here to "Run a whole set" describes it; the Blender builds
above reuse its painter (stage 4b), its Studio import and its upload steps.
