# Stud-brick creature style sheet

Collectible brick-built Roblox creatures: chunky faceted toy masses, molded square studs on every structural face, large cartoon faces, flat saturated colour blocks and one theme object fused into the silhouette.

This sheet describes the seven models visible in three reference screenshots supplied in December 2026: a fiesta crocodile with a small companion, a sandcastle crab, a star-armoured arachnid, a temple guardian elephant, a lanternback sauropod, an acid toad and a mushroom spider. The screenshots are not bundled in the public vault. All numbers below are starting targets, not measurements of those images.

## Reference breakdown

| Model | Animal plus theme | Silhouette move | Face and mood |
| --- | --- | --- | --- |
| Fiesta crocodile | Upright crocodile plus fiesta | Long snout, S-curved neck into a thick curled tail; sombrero, shoulder flower and lime-to-cream belly; clawed arms balance the raised chest. | Dark eye mask, yellow eye, open wine mouth with chunky ivory teeth. Bright and mischievous. |
| Sandcastle crab | Crab plus beach sandcastle | Crenellated sand tower replaces the shell and carries the face; one oversized red claw has a cream zigzag inlay and sawtooth underside; a small flag finishes the top. | Square navy sockets with white glints beside an arched door. Cheerful and surprised. |
| Star-armoured arachnid | Armoured spider plus star and lightning heraldry | Raised, tapered front limbs with hollow diamond emblems; pointed legs; four-point star on the forehead; lightning cracks over lighter slate plates. | Slanted glowing wedge eyes under a V brow. Threatening boss. |
| Temple guardian elephant | Elephant plus desert temple ruin | Mauve body under a huge carved sandstone dome; gold and cream banded legs; ivory tusks; cracked stone and a gold forehead plate. | Tall dark sockets with white eye bars under a heavy brow. Calm and stern. |
| Lanternback sauropod | Long-neck dinosaur plus lantern pavilion | Cream column body and upright neck; dark framed lantern with glowing windows and square spiral panes on the back; gold-tipped antennae and a ring finial. | Black square eyes with white glints under a stepped brow. Gentle and curious. |
| Acid toad | Toad plus toxic swamp king | Low, wide purple crouch; oversized head; chartreuse crown crest, cheek spots, chin spike and shoulder stripes; lavender jaw and feet. | Glowing chartreuse squares with narrow black pupils above a wide dark mouth seam. Blank and ornery. |
| Mushroom spider | Tarantula plus mushroom grove | Low turquoise body on long faceted legs with gold spike feet; a mushroom cluster forms the crown; magenta spots and crosses mark the limbs. | Cluster of magenta dots on a flat cyan face with two small gold fangs. Odd and cute. |

## The look in ten rules

### 1. One animal, one theme

Combine one readable animal body plan with one strong non-animal theme: fiesta, beach, storm, temple, lantern pavilion, toxic swamp or mushroom grove. The theme must change at least one large shape, one motif family and one accent colour. If removing the theme leaves the model looking complete, the theme was only painted on.

Make the theme anchor structural. A sandcastle tower is the crab's head and crown. A mushroom cluster replaces back spikes. A temple dome is the elephant's back. A lantern pavilion sits on the sauropod's shell. A star emblem turns a claw into a heraldic shield. Add one secondary prop at most, such as a flag, shoulder flower or companion.

### 2. Silhouette before detail

Pick one action line: upright S-curve, low wide crouch, forward-heavy hulk, long-neck column or domed arch. Push one or two proportions 1.5 to 2.5 times past natural size: jaw, pincer, claw, crest, tusk, back object or hat. Leave the torso large and simple.

Build from 5 to 9 primary masses: torso, head, jaw, 2 to 6 limbs, tail or abdomen, and the theme anchor. Give the model a wide planted base. Keep limbs thick enough to carry at least two studs across. Break perfect symmetry with one larger claw, offset flower, uneven mushrooms or a curled tail. Leave 10 to 15 percent of body width as open negative space around hero features so they separate in silhouette.

Respect the animal's real length-to-height ratio. A stocky quadruped is fine for a toad or tortoise, but an alligator, crocodile, dachshund or sauropod needs its length. Ironjaw Gator runs 18.1 studs from tail spike to snout tip at 6.3 studs tall, about 2.9 to 1. Let the snout project well past the brow, let the tail continue the spine in two or three bends, and keep the tail visible in both the hero and side views. A short tail hidden behind armour or cropped out of frame fails the animal.

### 3. Faceted toy construction

Start with boxes, wedges, tapered prisms, octagonal plates and stacked slabs. Chamfer corners into broad 45-degree cuts. Taper limbs in two or three steps. Use sharp triangular spikes, claws and fangs for punctuation.

Organic anatomy becomes an angled assembly of flat facets, not spheres, clay blobs or smooth muscle. Each main facet should be wide enough for at least two studs across. If a curved part would be thinner than two studs, redesign it as a wedge or remove it. Keep edges crisp. Small bevels of 0.08 to 0.15 studs are enough to catch light.

### 3a. Fuse same-colour parts and keep the bevels

Author the creature as overlapping closed solids, then fuse it before rendering. Same-colour parts must read as one continuous skin, not a pile of blocks whose chamfers outline every overlap. Boolean-union the solids in each material group, then bake crease-weighted normals. With a 64-degree threshold, the 54.7-degree corner chamfers of a truncated box blend softly into their neighbours while true 90-degree edges stay crisp. The bevels stay in the geometry; smoothing hides internal seams and softens corners without flattening the form.

The tested Three.js tool is `src/lib/fuseAssembly.js` with `src/lib/creaseNormals.js` in `stud-brick-creatures-threejs`. It runs `three-bvh-csg` additive union per material, re-projects triplanar stud UVs at the model pitch, bakes crease normals and merges the groups into one multi-material `THREE.Mesh`. Colour boundaries still change material; same-colour boundaries disappear. `npm run test:fusion` checks the union, bounds, UVs and the blend between chamfers and crisp 90-degree edges.

Every separate piece must genuinely overlap its host. Teeth, fangs, claws, spikes and bolts have their bases buried inside the host solid. The lower jaw reaches back into the skull and neck. Tail segments overlap along one spine and each armour ring wraps a larger radius than the tail under it. Fins, crests and plaques sit embedded in the carapace. Avoid thin belly plates or props that only touch a host at a face, because they read as loose planks between the legs or under the chin. Check the face and back views for stray pieces.

### 3b. The Cinderback finish route

When a showcase reference ships its source, port that kit and finish instead of approximating it in another pipeline. The December 2026 Cinderback reference (`shapes.js`, `creature.js`, `viewer.js`, `diffuse.png`) defines a sharper route than CSG for hero creatures, and Ironjaw Gator v2 was rebuilt with it.

- **Kit.** `shape()` gives every polygon one flat normal and planar UVs measured in model units, so the mesh is hard-edged by construction. `rings()` connects matching cross-sections, `loft()` stacks clipped rectangles, `horn()` sweeps tapered polygons for teeth, claws and spikes, `patch()` extrudes drawn outlines for eyes, brows and chevrons, and `oval()` builds rounded shells. Two additions carry a gator well: `loftZ` lofts octagonal cross-sections along Z for the snout, torso bands and jaw, and `bladeX` extrudes a flat-sided [z, y] profile along X for swept scutes, helmet fins and keel blades. Layered plates come from three passes: a dark recess slightly larger and inboard with its outer face 0.025 behind, the blue main loft, then a thin light bevel loft that hugs the sloping top third of the face. Never stick a separate box bar on top as a bevel.
- **Stud mapping.** Copy the reference's lighter stud tile as `studs-diffuse.png` (the real classic Roblox cell lifted for tinting). Divide each facet's planar coordinates by one pitch (0.24 on the 18-stud gator, about ten studs across the snout), snap tile offsets to half-tile centres when the width or height is odd, and send facets under 0.58 cells to the flat field at UV `(0, 0)`. Tint materials by palette hex and multiply mapped colour by 1.18. Keep eyes, mouth, tongue, glow chevrons and thin vents smooth; large claws and teeth can carry the tile like Cinderback's.
- **Anatomy from the reference study.** Loft the snout as a broad clipped U with a lowered bridge and a raised nose pad; put each eye on a raised outward-facing turret block (yaw about 26 to 32 degrees) with the helmet crown, keel and narrow centre peak cut around it. Brows are layered patches (deep rim, blue main, light top facet) that slope down toward the nose; end each patch in a taper and carry it back into the helmet crown with a layered temple ridge (recess, body, light facet) so it reads as part of the skull. A huge white sclera reads goofy, so let a chunky black pupil fill most of the eye opening and place the square catchlight below the brow lip so it stays visible. Build the lower jaw as hinge mass, pale jaw, wider front rings, a pale cream lip wrapping the front, a light chin ridge and dark chin keel; keep the mouth cavity narrower than the jaw, tuck the tongue behind the lip, and seat lower teeth on the jaw rim. Give both tooth rows a dedicated smooth ivory material such as `fff2d2/s` and leave studs on claws and large surfaces. Stagger teeth in screen space for both the side and 45-degree hero cameras (upper tips between lower tips in Z, upper teeth within about 0.1 stud of the lower row in X), keep one oversized fang, and shorten the competing teeth by about 20 percent so dark gaps stay open. Stagger front feet by half a foot length, push elbows out, bend hind legs to a forward knee and back hock, and curve the tail in a shallow sideways S with seven shrinking bands, seated dorsal fins and a raised spiked club.
- **Fusion.** For the single-mesh export, merge pieces by material while applying world transforms, reversing index winding for negative-determinant mirrored groups, and keeping position, normal and UV attributes untouched. Never CSG-union or triplanar re-project a Cinderback-style model; both destroy authored facets and planar stud cells. `src/lib/fuseByMaterial.js` does this and `npm run test:fusion` checks outward normals on mirrored pieces plus UV preservation.
- **Finish.** Render the scene into a colour and depth target, then composite with a 20-tap depth ambient occlusion pass and a 12-tap ink contour. The tested rig is a warm upper-front key (2.91) with real shadows, cool fill (0.81), warm rim (1.64), sky bounce hemisphere (1.56), FOV 29, near 0.12, far 180, a gradient sky and an analytic grid floor with soft contact blobs under the body and feet. The hero sits near 45 degrees around the model and 11 degrees above level.
- **Long-body framing.** A 45-degree hero makes an 18-stud animal look compact, but a profile orbit needs about 50 percent more width. Shift the look target along screen-right so the model clears the intro text. While the turntable runs, pull the camera back with orbit azimuth (peak about 1.38 landscape and 1.25 portrait for a 19.8 by 6.6 stud silhouette) and keep the target offset aligned to the current screen-right each frame; otherwise the far-side profile drifts left into the captions and the tail club clips. Preset views stay tight. Check both profile directions, not only the hero side.
- **Quality loop.** Inspect a thumbnail with studs off before enabling them; the armoured animal must already read as a silhouette. Then review front, hero, side and back at 1440 x 900 plus 1000 x 700 and 390 x 844. Fix buried eyes, floating trim, stray pieces, clipped framing and plate bevels before calling it done.

### 3c. Geometry guard in every generator

Every creature built in code must pass the mesh geometry guard before it can render or export. This is a permanent build step for all future creatures, not an Ironjaw-only patch. Never stop z-fighting with `polygonOffset`, depth tricks, renderer flags, relaxed thresholds or random vertex nudge. Fix the construction that produced the overlap.

- **One exit path.** End every creature generator with `assembleCheckedCreature(parts, { name })`: run `assertGeometry(readParts(parts))` on the authored pieces in world space, fuse by material with `fuseByMaterial()`, then run `assertGeometry(readParts(fused.mesh))` on the single merged mesh. Confirm the merged triangle count matches the source. The tested files are `src/lib/geometry-guard.mjs` (dependency-free), `src/lib/modelBuffers.js` and `src/lib/creaturePipeline.js` in `stud-brick-creatures-threejs`; copy the three unchanged into the next creature project. Call it once at load, never per frame.
- **Tolerances.** `gap: 0.001` studs, `angleDeg: 0.15`, `minArea: 1e-6` in stud units. It rejects near-coplanar overlapping triangles in both directions (buried faces too), across parts and inside one mesh, plus degenerate faces. Shared edges and corners pass. A throw names the offending parts, for example `Ridge plate 6 recess <> Ridge plate 6`.
- **Fix the geometry, not the check.** Remove a redundant face, trim the surface underneath, or give the raised piece real thickness with `layerStack` and a nested outline. Validate every marking, blade and cap profile with `assertSimpleLoop` before triangulating; `patch()` and `bladeX()` already call it. Build stacked details along local +Z with each back sunk into the layer below. For a dark backing around a blade, offset every edge outward by a fixed margin (`offsetProfile`, mitering adjacent edges); scaling a profile about its centroid leaves edges whose line passes near the centroid collinear with the original, which is exactly how Ridge plate 6's backing became coplanar and tripped the guard.
- **Angled joins are not caught.** The guard ignores non-coplanar intersections by design because teeth, claws, spikes and rivets are meant to root inside hosts. When a patch of colour pokes through another part at an angle, raycast from that camera pixel through the unfused source tree in Node with `THREE.Raycaster` and print the frontmost named pieces; that found Ironjaw's dark wedge in the arm as the Shoulder plate recess corner at Z 3.27. Cut the plate back behind the limb, or restack the offending part.
- **One test per creature.** Keep a `scripts/test-geometry.mjs` (add `npm run test:geometry`) that checks the guard's own edge cases, proves the pipeline rejects a deliberately coplanar sticker, then pushes the whole creature through `assembleCheckedCreature` and prints source parts/triangles and merged parts/triangles. Run it with `test:fusion`, lint, build and smoke. Pass criterion: zero hits and zero degenerate triangles before and after merging.

### 4. One molded stud field

Studs are small square pads molded into the surface, in the same colour and material as the host face. They catch light on steep sides and leave the colour block clean. They are not round LEGO tubes, printed squares or deep waffle holes.

Use one stud pitch, `P`, for the whole model: about `height / 34`, clamped to 0.2 to 0.5 studs. For a 15-stud hero, `P` is about 0.44 studs. Centre the grid along the face's longest edge and keep a visible margin to edges. Leave a facet smooth when fewer than two studs fit along its longest edge; a wide strip can still take a single row. The classic Roblox tile uses a pad footprint of about 42 percent of the cell. Modeled pads use a 50 percent footprint, 13 percent relief and a 60 percent flat top. Both read correctly when one pitch holds across the whole model.

Cover body, head, limbs, tail, plates, thick trim bands, hats, shells, towers and theme props. Do not cover accents with studs: motifs interrupt the grid. Never mix two pitches in one model. Lift near-black bodies into deep indigo, plum or umber with a value around 0.3 or higher so the studs still shade visibly.

### 4a. Use the real Roblox studs texture on every side

Apply the actual classic Roblox Studio studs texture to every structural face. Do not model fake studs as parts, and do not leave chamfers, corners, caps, fins, rims or prism sides blank. Extract `PlatformContent/pc/textures/studs.dds` from the local Roblox Studio install. The atlas is 128 by 2048 with 16 tiles; tiles 0 to 3 are the classic studs. Tile 0 is 128 by 128 and holds four studs, so one single-stud cell is 64 by 64.

Save the original DDS, its decoded atlas, the raw classic tile and the raw one-stud cell with the project. The raw cell sits around neutral grey 128, so multiplying it straight onto the part colour makes every part dull. Lift the levels around the field into a tintable neutral tile. The tested recipe for Ironjaw Gator is `clamp(round(242 + (L - 128) * 0.68), 0, 255)` per grey pixel. Field 128 becomes 242, dark bevels land around 193 to 215, and highlights clip at 255. The pattern, baked bevel and shading stay Roblox pixels; the part colour multiplies the tile.

Give every structural face real UV coverage at one pitch `P` (0.25 studs in the tested gator). Axis-aligned main faces use whole-cell grids so panels start and end in the cell margin. Chamfer, corner, prism, fin, cap and fused faces use continuous triplanar projection at the same pitch, chosen per triangle by its dominant normal axis. Only smooth exceptions stay untextured. Re-apply triplanar UVs after any boolean union, because CSG rebuilds the triangles. The first textured tortoise build replaced 1,623 modeled pads and 25,938 triangles with the Roblox tile at 119 meshes and 9,836 triangles; the fused gator later reached one mesh at 5,459 triangles.

### 5. Smooth exceptions

Smooth means no studs, not glossy.

| Smooth part | Reason |
| --- | --- |
| Eyes, pupils, eye glints and sockets | The face must read at 100 pixels. Studs turn eyes into noise and grey shadows. |
| Mouth interiors, tongues and inner jaw | Dark cavities need clean shapes. |
| Teeth, fangs, tusks, claws, foot spikes and beaks | Ivory tips stay sharp and readable. |
| Neon or emissive parts | Glowing shapes lose definition when covered in relief. |
| Inlaid motifs and thin trim | Emblems, spots, lightning, spirals, checker bands and cracks stay legible. |
| Facets under two full studs and ground-facing soles | Single studs read as stray flecks; sole studs read as holes. |

Inlaid motifs sit 0.04 to 0.08 studs proud of the host face and exclude studs beneath their footprint. When a thin motif would leave an irregular bald patch in the grid, put it on a small raised plaque in the host colour. Cloud curls on a lobed porcelain plaque and boot diamonds on a cut-corner porcelain plaque show the pattern clearly and make the smooth footprint deliberate. Thick frame pieces and trim bands earn studs; thin inlay lines do not.

### 6. Face first, face big

Treat the face as the first reading pass after the silhouette. An eye pair should span about 35 to 50 percent of the head width. Build each eye from two or three bold shapes: a dark socket, a bright eye block and a small pupil or glint. The brow or upper socket edge carries the mood. Keep mouth geometry to one clean seam or one open jaw, 65 to 100 percent of snout width. Use a deep wine, plum or navy interior, a light lower jaw and 4 to 8 chunky triangular teeth per jaw.

Eyes are black and white on every model: white sclera, black pupils and ink sockets. Never tint the eyes with the creature's accent colour and never make them glow; glow belongs on emblems, windows or seams. For an open jaw, keep the dark interior box inside the jaw and snout volumes so it only shows through the gap, seat the lower teeth on the jaw rim outside the interior box, and keep both rows visible against the dark interior. A lower jaw that floats below the head or a black slab hanging past the chin fails the face.

The mood table records how the reference models built each expression. Use it for brow, eye tilt and mouth shape, and rebuild the eyes in black and white: a threatening boss gets slanted white wedges with black pupils under a V brow, and an ornery toad gets large white square eyes with thin vertical black pupils.

| Mood | Eye build | Mouth and brow | Example |
| --- | --- | --- | --- |
| Friendly or mischievous | Dark mask or socket, bright eye block, small square glint | Lifted stepped brow; open jaw with cream lower lip and chunky triangles | Fiesta crocodile |
| Cheerful or surprised | Tall square navy sockets with white glints, set wide apart | Simple seam or hidden mouth; put the eyes on the theme prop when it carries the head | Sandcastle crab |
| Boss or threatening | Slanted glowing wedges under a V-shaped brow or crest | Dark maw with 3 to 5 downward spikes or tusk blocks | Star-armoured arachnid |
| Calm or stern | Tall dark sockets with narrow white eye bars under a heavy brow slab | Closed seam or relaxed jaw; let the brow carry the mood | Temple guardian elephant |
| Gentle or curious | Black square sockets, white square glints, stepped raised brow | Closed smile seam or small open mouth with two teeth | Lanternback sauropod |
| Blank or ornery | Large neon square eyes with thin vertical dark pupils and a slight inward tilt | Wide dark seam with optional chin spike and two block fangs | Acid toad |
| Odd or cute | Cluster of 4 to 6 accent dots or plus marks, set wide | Tiny dark notch or two hanging gold fangs | Mushroom spider |

At 100 pixels, two eyes and the mouth must read immediately. A single dark bar with glints looks like sunglasses and fails.

### 7. Colour in large blocks

Use 4 to 6 core colours plus two or three same-hue shade steps. Let colour follow anatomy and function: base body, lighter belly or shell, darker secondary plates, accent hero parts, dark ink recesses and selective glow.

| Role | Target share | Job | Examples |
| --- | --- | --- | --- |
| Base | 45 to 55 percent | Torso, head and dominant mass | Lime green, indigo, purple, cyan, mauve, cream |
| Secondary | 20 to 25 percent | Limbs, armour, plates, props | Leaf green, slate, plum, deep teal, brown, orange |
| Light neutral | 10 to 20 percent | Belly, jaw, tusks, shell, sandstone, claws | Cream, lavender, bone, warm grey |
| Accent | 8 to 15 percent | Hero claws, caps, flowers, emblems, bands, spots | Crimson, gold, chartreuse, magenta, coral, marigold |
| Ink and glow | 5 to 10 percent combined | Sockets, mouth, recesses, eyes, windows, lightning | Wine, navy, plum, violet; orange, yellow, chartreuse |

Use matte plastic and flat colour. No gradients, speckle, photographic texture, fur maps or scale noise. Gold is warm yellow plastic with a darker ochre shade, never shiny metal. Separate touching parts by hue or value. Limit glow to one accent family and at most about 10 percent of visible surface: emblems, windows, lightning, crests or seams, never eyes or whole limbs.

Every new creature in a series gets a new animal and a new colour scheme. Do not recolor the previous model or reuse its palette. The tortoise used celadon, porcelain and coral; the gator that followed replaced all of it with ember orange, storm blue, frost pale and cyan. Pick colours from the new animal and theme, write the new hex roles on the concept card, and update the HUD swatches and README to match.

### 8. Motifs live on landmarks

Pick one or two motif families and repeat them 2 to 4 times. Place them on landmarks: forehead, brow, hero claw, shoulder, chest, haunch, cap, leg cuff, window or tail tip. Keep 65 to 75 percent of structural area free of inlays so the stud field still defines the material.

| Family | Shapes | Best placement | Rules |
| --- | --- | --- | --- |
| Heraldic | Four-point star, hollow diamond, chevron, ring, simple crown | Forehead, hero claws, chest, crest | One or two solid colours; 3 to 5 stud cells across; high contrast; repeat twice at most. |
| Organic | Fat spots, plus-shaped spots, clusters of 3 to 5 dots, 4 to 6-petal block flowers | Shoulders, limbs, haunches, tail, mushroom caps | Off-centre grouping; 2 to 4 stud cells per mark; uneven spacing; keep spots on limbs sparse. |
| Crafted | Raised trim bands, square spirals, checker strips, zigzag inlay, frame blocks | Legs, trunk base, window frames, claw edges, girdles | One or two parallel bands; crisp corners; follow the part's main axis. |
| Energy | Single thick lightning bolt with 3 to 5 sharp bends and optional pale core | Hero forearm, cracked armour, brow seam | No branches or hairline fringes; smooth and glowing; one bolt per hero area. |
| Age | Two or three meandering dark cracks starting at the edge of a stone shell | Sandstone domes, block backs, temple props only | Keep cracks off faces and soft anatomy; taper the ends; never cover the whole prop. |

No tiny decals, lettering, logos or random greebles. Marks should still read at 100 pixels. Scale patterns by adding larger blocks, not finer noise.

### 9. Theme props are built, not pasted

Build hats, towers, lanterns, mushrooms, flowers, shells, horns and flags from the same chunky vocabulary. A mushroom is a thick stem plus a stepped or faceted dome with 3 to 5 fat spots. A flower has 4 to 6 block petals around a raised centre. A pavilion has thick posts, a deep roof and a ring finial. Horns and tusks curve through 3 to 5 tapered wedge segments.

Attach every prop to a plate, socket or visible overlap so it reads as part of the toy. Give the anchor 20 to 30 percent of the model's silhouette height or width. Check the hero three-quarter view first, then the side and back. A handle or spout hidden behind the shell is wasted; move it until it projects past the body silhouette in the hero camera.

### 10. Presentation stays plain

For lineups and renders, use a plain Roblox baseplate with a dark grid and a clear blue sky. Use a three-quarter front view slightly above eye level. Put 2 to 4 models in a shot at different heights and widths: one tall hero, one wide low creature and one small companion works well. Keep every silhouette uncropped. Skip scene props, action effects and heavy bloom. The thin dark edge visible around some reference parts reads as presentation rendering, so do not build outline geometry.

Frame each camera preset for the model's longest axis. A long, low creature needs a wider side view and a further hero camera than a tall one, and portrait phones need an aspect-based zoom-out. Offset the look target so the model sits right of the intro text without touching it. Check the hero, face, side and back screenshots at desktop, compact and mobile sizes before handoff; a clipped tail club or snout counts as a failure.

## Numbers to start from

| Item | Starting target |
| --- | --- |
| Overall height | Companion 5 to 8 studs, standard 9 to 13, hero 14 to 20, boss 22 to 30. |
| Stud pitch `P` | `height / 34`, clamped to 0.2 to 0.5 studs. One pitch per model. |
| Stud section | Foot 50 percent of `P`, relief 13 percent, flat top 60 percent of foot, edge margin 23 percent of `P`. |
| Primary masses | 5 to 9 main volumes, not counting teeth, spots, studs or small trim. |
| Exaggeration | 1 or 2 features at 1.5 to 2.5 times natural size. |
| Theme anchor | 20 to 30 percent of total silhouette height or width. |
| Limb thickness | At least 2 studs at the widest point and 1.5 studs at mid-limb; taper only the last 20 to 30 percent into a tip. |
| Eye pair width | 35 to 50 percent of head width; each eye at least 15 percent of head width when the design allows. |
| Mouth width | 65 to 100 percent of snout width; one seam or one open jaw. |
| Teeth and spikes | 4 to 8 teeth per jaw, or 3 to 5 claw spikes per hand or foot. Bases 1 to 1.5 studs wide. |
| Motif mark | 2 to 4 stud cells across; repeat 2 to 4 times; keep 65 to 75 percent of area open. |
| Inlay relief | 0.04 to 0.08 stud proud; exclude studs below; no coplanar faces. |
| Dorsal feature rhythm | One hero plate, then a matching pair, then a tapering run; vary gaps (about 0.16 to 0.3 studs) and heights (0.2 to 0.5 stud steps). |
| Palette | 4 to 6 core colours, base 45 to 55 percent, accent 8 to 15 percent, glow under 10 percent. |

## Palette recipes

These are screen-sampled starting points read from lit screenshots. Lighting and shadows shift the values, so use the colour roles and only match a hex when a project calls for an exact palette.

| Model | Colours and roles |
| --- | --- |
| Fiesta crocodile | Base lime `#A8DD36`; leaf `#4F9D30`; belly cream `#E4CA96`; crimson `#D9294B`; sunflower `#F2CC3A`; wine ink `#5A2238`; ivory teeth `#F4E6C4`. |
| Sandcastle crab | Base sand `#D8B15F`; orange body `#E8782F`; crab red `#DE3347`; shell cream `#E7DDBB`; navy ink `#242A45`. |
| Star-armoured arachnid | Base indigo `#3E446E`; slate violet `#5D628F`; pale slate `#A2A8B8`; gold `#F2C934`; glow orange `#FF7C1F`; hot yellow `#FFE857`; ink `#1D2140`. |
| Temple guardian elephant | Base dusty mauve `#8C718F`; plum `#5A4867`; sandstone `#E0CC9B`; temple gold `#D7AD3C`; bone `#F2EEE2`; ink `#23253A`. |
| Lanternback sauropod | Base porcelain `#D9CEB2`; warm shadow `#B6A786`; roof brown `#4A302A`; trim gold `#D8B53A`; window glow `#FAF04A`; spiral amber `#C8853C`; ink `#201C22`. |
| Acid toad | Base royal purple `#6330A9`; deep violet `#422273`; lavender `#B79BD8`; acid lime `#E5FA35`; eye yellow `#F3EE36`; ink `#1C1830`. |
| Mushroom spider | Base lagoon cyan `#1DC5D2`; deep teal `#137C93`; hot magenta `#F516C9`; mushroom pink `#FB58B4`; marigold `#E6BC30`; orange `#E87E2E`; mushroom violet `#7438B6`. |

## Concept card

Fill this before geometry. Leave any line blank and the model will drift toward a generic animal.

```text
Name:
Body plan: biped / quadruped / low wide crawler / long-neck column / multi-leg
Animal:
Theme:
Theme anchor and what body part it replaces or enlarges:
Action line:
One or two exaggerations:
Mood and face type:
Scale and pose:
Palette:
  Base:
  Secondary:
  Light neutral:
  Accent:
  Ink:
  Glow:
Motif family and landmark placements:
Smooth exceptions:
Moving parts and pivots:
```

## Copy-paste image brief

```text
Create a Roblox collectible creature in the stud-brick toy style: a [animal] fused with [theme].
Silhouette: [body plan] with [action line]. Exaggerate [feature A] and [feature B] to [multiple] times natural size. Replace or enlarge [body part] with [theme anchor], about 20 to 30 percent of the silhouette. Planted feet, one asymmetric accent, clear negative space around hero features.
Construction: chunky boxes, wedges, tapered prisms and broad flat facets. Crisp toy-plastic edges. No smooth spheres, realistic muscle or clay sculpting.
Surface: regular shallow square studs in the same colour as each host part cover structural faces, about 0.44 studs apart on a 15-stud model. Leave eyes, sockets, mouth, teeth, claws, tusks, glow, inlaid motifs and thin trim smooth.
Face: [eye recipe and mood]. [Mouth recipe]. Two eyes and mouth must read at 100 pixels.
Palette: [base], [secondary], [light neutral], [accent], [ink], optional [glow]. Flat matte plastic, high-saturation colour blocks, no gradients, no realistic textures. Gold is matte yellow plastic.
Motifs: [one or two motif families] repeated 2 to 4 times on [landmarks], 2 to 4 stud cells across, smooth inlays over the stud field.
Presentation: front three-quarter view slightly above eye level, whole model, plain dark Roblox grid baseplate, clear blue sky.
```

Negative list: smooth sculpted animal, realistic fur or scales, wet clay, glossy metal PBR, transparent glass, neon body, floating parts, thin spaghetti limbs, mixed stud sizes, studs on eyes or teeth, micro greebles, tiny lettering, photographic textures, gradients, bloom wash and extra unrelated weapons or props.

## Build sequence

1. **Choose the mash-up and fill the concept card.** Test that the animal, theme and anchor each read in a ten-word pitch.
2. **Sketch two or three black thumbnails at 64 pixels.** Pick the clearest action line. The theme anchor and hero feature must survive as pure silhouette.
3. **Block out in studs.** Use 5 to 9 primary masses with the front toward negative Z and the ground at Y = 0. Plant the feet, check overall width and height classes, and keep a 5-stud Roblox character beside the model for scale.
4. **Facet and integrate.** Cut broad chamfers, taper ends, stack trim slabs and attach the theme anchor. Make sure the main visible facets fit at least two studs across. Place eye sockets, eye blocks, brow, jaw and teeth as simple geometry. Add motif plates 0.04 to 0.08 stud proud of the host surfaces.
5. **Block colour and build the face.** Fill every part with its palette role. Check the model in greyscale so adjacent regions still separate. Add the eye and mouth contrast before any decorative pattern. No studs yet.
6. **Add motifs.** Apply one or two motif families to landmarks with 2 to 4 repeats. Stop before the surface looks patterned all over. Check the face at 100 pixels and the silhouette at 64 pixels.
7. **Run the stud pass.** Apply the real Roblox studs texture per rule 4a. One pitch, every structural face, whole-cell grids on axis-aligned faces and continuous triplanar UVs on chamfers, prisms, fins, caps and fused surfaces. Keep smooth exceptions and glow parts untextured.
8. **Fuse, guard and shade.** Run the fusion tool from rule 3a: boolean union per material, triplanar UV re-projection, crease-weighted normals around 64 degrees, then merge into one multi-material mesh. On the Cinderback route (rule 3b), merge by material through `assembleCheckedCreature()` so the geometry guard from rule 3c passes on the source pieces and again on the merged mesh. Check that same-colour overlaps show no outlines, no stray planks appear between the legs or under the chin, and the bevels still catch light. If the model is authored directly as Roblox parts instead, union or weld touching parts and keep the pivots listed for moving pieces.
9. **Render and review.** Capture hero, face, side and back views at desktop, compact and mobile sizes, plus 64-pixel outline and 100-pixel face tests. Fix issues in this order: silhouette, face, connectivity, colour, motifs, studs. In Roblox, check named hierarchy, pivots, triangle counts and coplanar trim before handoff.

## Roblox build notes

### Stud routes

Modeled studs give the crisp cast-plastic look on hero assets. Each square pad costs 12 triangles, so count the stud pass and cull hidden or buried sites. Use real raised studs on a 15-stud hero only when the instance count allows it.

For pets, crowds and repeated set pieces, use flat facets with a tiling square-stud normal map in `SurfaceAppearance`, with UVs measured in stud cells so every part gets the same pitch. This follows the RoClicks meshlab route. Keep one route per model and keep the smooth exceptions and tone-on-tone rule either way.

### Parts and pivots

Structure a finished model as one root `Model` named after the creature, with nested models for `Body`, `Head`, `Jaw`, `Eyes`, `Limbs`, `ThemeAnchor`, `Motifs` and `Glow`. Name parts for what they are, not `Part 12`; smooth-exception checks rely on names such as `Eye`, `Glint`, `Socket`, `Mouth`, `Tooth`, `Claw`, `Tusk`, `Glow`, `Spot`, `Star` and `Diamond`. Split anything that moves, such as jaw, eyelids, legs, pincers or tail, and put its pivot at the joint. Keep the front at negative Z and the feet on Y = 0.

### Materials and cleanup

Use matte plastic for all coloured parts. Use Neon only for the small glow family. Keep motif plates and trim clear of coplanar host faces so they cannot flicker, and put every inset slightly proud rather than leaving a zero-depth overlay. Run the Roblox Z-fighting check after geometry edits.

## Quality gate

| Area | Pass | Fail |
| --- | --- | --- |
| Concept | One animal plus one theme; anchor changes the silhouette and supplies motifs and accent. Each new model gets a new animal and a new palette. | Theme is only decal text or a tiny hat; unrelated props pile up; the previous creature's animal or colours carried over. |
| Silhouette | Reads in solid black at 64 pixels from hero and side views; 5 to 9 main masses; 1 or 2 clear exaggerations; long-bodied animals keep their length and show the tail. | Smooth blob, symmetrical T-pose, limbs merge, anchor lost, stocky box body on a long animal, tail hidden or cropped. |
| Construction | Crisp boxes, wedges, prisms and plates; main facets fit two studs; no spheres or organic sculpting. | Clay look, thin noodle limbs, single-stud shards. |
| Connectivity | One fused mesh; same-colour parts share a continuous skin; teeth, claws, spikes and bolts rooted in hosts; chamfers shade softly while 90-degree edges stay crisp. | Visible outlines where same-colour parts overlap, floating jaw, stray planks between the legs, flat-shaded sub-part seams, bevels deleted to hide the problem. |
| Geometry guard | Zero near-coplanar overlaps and zero degenerate triangles in the source pieces and in the merged mesh; one exit path runs the guard both times. | Guard bypassed, tolerances relaxed, `polygonOffset` or depth tricks used to hide flicker, random vertex nudges, coplanar overlays. |
| Studs | One pitch; real Roblox Studio studs tile on every structural face including chamfers, caps, fins and prisms; tone-on-tone; no studs in smooth exceptions or under motifs. | Modeled fake pads, mixed pitches, blank chamfers or prism sides, studded eyes, studs on glow, floating or buried studs. |
| Face | Two black-and-white eyes and a mouth read at 100 pixels; clear mood; white sclera, black pupils, ink sockets; both tooth rows visible when the jaw is open. | Tinted or glowing eyes, sunglasses band, side-facing eyes lost in silhouette, tiny or noisy mouth, lower jaw floating, mouth interior hanging past the chin. |
| Colour | 4 to 6 core colours plus shades; flat matte blocks; clear value separation; glow under 10 percent and kept off the eyes. | Pastel mush, gradients, glossy PBR, near-black body, full neon outline, glow in the eyes. |
| Motifs | One or two families, 2 to 4 repeats, bold shapes on landmarks, cleanly proud of the face. | Confetti, micro text, thin hairlines, branching lightning, coplanar overlays. |
| Roblox | Named hierarchy, pivots, grounded feet, front negative Z, counted triangles, Z-fighting check run. | Floating pieces, zero-depth trim, unknown triangle cost, unnamed parts. |

## Original concept seeds

| Seed | Body plan and anchor | Palette | Face and motifs |
| --- | --- | --- | --- |
| Cinnamon roll ram | Stocky quadruped ram. Giant spiral pastry horns and a toasted roll plate across the back replace ordinary fleece. | Cinnamon `#A35E36`; toasted cream `#E9D2A8`; strawberry `#E94472`; icing `#FFF5E4`; cocoa ink `#3A2523`. | Friendly square sockets with cream glints under a lifted brow. Roll-spiral inlays on horns, zigzag icing band on the back, 3 fat strawberry spots on the haunch. Standard 10 to 12 studs. |
| Jade teapot tortoise | Domed tortoise. A porcelain teapot replaces the shell: stepped lid with round knob, spout tail, ring handle, short broad feet. | Celadon `#7FB59A`; porcelain `#E8E0CC`; coral cord `#E06651`; temple gold `#D4B04A`; dark jade ink `#24332F`. | Sleepy tall eye bars under a heavy porcelain brow. Cloud-curl trim around the lid and spout, one coral blossom on the shoulder, gold rim band. Standard 8 to 10 studs and wide. |
| Cuckoo-clock owl | Upright round owl. A carved clock-case torso has a circular dial belly, a tiny arched door between the brows, block gear trim and a pendulum tail. | Walnut `#6B412D`; honey cream `#E5C58B`; brass yellow `#E0B23C`; teal `#2E94A4`; ink `#241D24`. | Stern tall dark sockets with brass-yellow eye bars and a round cream dial belly. Four fat tick blocks on the dial, no numerals; two teal gear-tooth medallions on the wings. Standard 11 to 13 studs. |

## Tested builds

### Jade Teapot Tortoise

Built as a Three.js study in December 2026 against this sheet. The model is 8.12 studs tall and uses the real classic Roblox Studio tile at a 0.25 stud pitch. It has a celadon tortoise body, a 12-sided porcelain teapot shell, four cloud-curl plaques on the pot, two lid curls, four boot diamond seals and one shoulder blossom. It renders at 119 meshes and 9,836 triangles with no modeled stud geometry.

Three fixes came out of the first visual review. A single large cream plastron shield under the jaw read as a bib, so it became three small low belly plates. Two stacked brow slabs read like a stack of tiles, so they became one studded porcelain cap with a gold rim. The spout started behind the left-rear shell and vanished in the hero camera; moving it to the left-front side made the teapot read at a glance. The face also gained a protruding celadon snout, a pale lower jaw and larger pupils to move it away from a flat box face.

### Ironjaw Gator v1 (CSG fusion pass)

Built as study 02 in `stud-brick-creatures-threejs` in December 2026. A new animal and a new palette replaced the tortoise completely: ember hide `#DE8035`, storm armour `#395E7B`, frost trim `#CFE3E1`, cyan glow `#5DE3E5`, ink `#1B2338`. The model is 5.9 studs tall, 17.3 studs long from tail spike to snout tip and 6.9 studs wide. It is authored as 126 source solids and loads as one multi-material mesh with 11 material groups and 5,459 triangles, built in about 140 ms. The real Roblox tile covers every structural face at a 0.25-stud pitch, including chamfers, the tail prisms and the fins, through triplanar projection.

The review lessons came in this order. The first armoured gator was too short and its tail sat off to the side, so the torso was stretched to 8 studs, the tail became six curved segments with four armour rings and a spiked club, and the camera presets were widened. The cyan eyes were replaced with white sclera, black pupils and ink sockets under the helmet visor. The user could still see the individual sub-parts because every chamfer drew a seam where same-colour blocks overlapped; the fusion tool in rule 3a solved that and cut the render to one mesh. The open mouth first showed a black interior slab hanging below the chin and hid the lower teeth behind it, so the interior box was pulled inside the jaw and snout, the jaw was thickened and raised, and the lower teeth moved onto the jaw rim outside the interior. The lighter belly plates read as a loose plank between the front legs, so they switched to the hide colour and fused into the torso. The final checks ran on desktop 1440, compact 1000 and mobile 390 wide screenshots; the first mobile framing clipped the tail club and needed a larger portrait zoom-out.

### Ironjaw Gator v2 (Cinderback finish)

Rebuilt in the same project in December 2026 using the supplied Cinderback kit and viewer finish (rule 3b). The CSG pass and triplanar UVs were replaced by Cinderback-style flat-normal polygons with planar per-facet stud UVs at a 0.24 pitch. The model is 6.3 studs tall, 18.1 studs long and 6.3 wide, authored as 301 pieces and merged at load into one mesh with 22 material groups and 11,246 triangles. Palette: ember hide `#EE7D20`, storm armour `#2F618A`, frost `#D5E9E5`, cyan `#4FE3E8`, ink `#141A2C`.

The redesign started by fixing what the first render exposed. Moving the eyes onto raised top-side turrets and narrowing the helmet peak stopped the brows from burying them; enlarging the black pupils, lowering the glint below the brow lip and thickening the brow gave an angry black-and-white glare instead of a wide-eyed stare. Replacing the rounded loft scutes with `bladeX` sawtooth plates gave the back a crisp Cinderback silhouette. Replacing box bevel bars with thin hugging bevel lofts removed the "loose grey handles" on the flank plates. Removing the pale upper-lip tray and making the nostril insets face forward cleaned up the snout. Extending the tongue, tapering the mouth cavity and adding lower front teeth fixed the flat black hole in the face view. A thumbnail with studs off still read as an armoured alligator, and a side-on turntable test found the fixed hero target offset pushing the far-side profile into the captions, which led to the azimuth-aware dolly and target alignment.

### Ironjaw Gator v2.1 (geometry guard and polish pass)

Edited in the same project in December 2026 from the supplied `Ironjaw-generator.patch` and polish brief. The patch added `geometry-guard.mjs`, `modelBuffers.js`, `scripts/test-geometry.mjs`, `assertSimpleLoop` checks inside `patch()` and `bladeX()`, `layerStack` in `gatorMarkings.js` and corrections to existing parts. The guard was then made permanent with `assembleCheckedCreature()` in `src/lib/creaturePipeline.js`, so every load checks 302 source pieces and then the single merged mesh (23 material groups, 11,930 triangles). After the patch alone the guard passed at 301 pieces and 11,246 triangles. Scale is unchanged at 6.3 studs tall, 18.1 long, 6.3 wide.

Art pass results and lessons, in priority order:

- **Teeth.** Upper and lower teeth met tip to tip in Hero because the upper row sat 0.15 to 0.2 studs outboard of the lower row, so the 45-degree camera's parallax cancelled the Z stagger. Moving the lower roots inboard onto the jaw rim (X 0.66 to 0.78) and setting upper teeth near X 0.72 to 0.82 lets the same tips land between lower tips in both Side (Z) and Hero (X minus Z) projections. Upper tips at Z 2.46, 2.99 and 3.60 sit between lower tips at 2.22, 2.72 and 3.26; the fang hangs about 0.6 stud below every other tooth. Small teeth were trimmed about 20 percent, roots stay buried in the jaw corner or snout underside, and both rows use smooth `fff2d2/s` ivory while claws stay studded.
- **Jaw weight.** Front rings at Z 4.24 and 4.50 widened from 1.40 and 0.96 to 1.65 and 1.15, with a new cream lip (`#F9DFAE`) wrapping from Z 3.38 to 4.70, a wider pale chin ridge and darker keel, and the tongue ending at Z 4.5 behind the Z 4.7 lip front. From the face view the tongue still shows as a red strip above the lip because its top sits at Y 2.71 against the lip top at 2.67.
- **Brows.** Shorten the eye-plane brow patches so they taper around local X 0.7, then add a six-row `loftZ` temple ridge (dark recess, armor body, light facet) running from Z 1.56 back to Z -0.05 over the temple, where it sinks into the helmet crown and side crest. The brow now reads as layered helmet armour from front, hero, side and top.
- **Shoulder.** Raycasting the dark shard in the arm named the Shoulder plate recess at Z 3.27, where the forelimb corner cuts inward. Cutting the shoulder plate to Z 0.45 to 1.83 (recess edge 1.96) puts it cleanly behind the limb. The pale stud floating on orange was the shoulder plate rivet buried under the upper arm; offset 0.1 seats it on the flat blue face. The pauldron side rivet moved to the flat dome at `[2.425, 3.95, 1.86]`, clear of the chevron backing.
- **Dorsal ridge.** Six explicit `[z, y]` profiles replace the eight formula sawteeth: a 2.34-stud shoulder peak (bases Z 0.64 to 2.86, apex Y 5.92), a shorter pair (apexes 5.42 and 5.24), then a low run of three plates down to Y 4.4 entering the tail. Gaps vary from 0.28 down to 0.04 studs and thickness tapers 1.5 to 0.62. The dark backing uses edge-parallel `offsetProfile(profile, 0.075)`; the first attempt with `expandProfile` was rejected by the guard because the rear edge of plate 6's backing was coplanar. The pale keel is a band hugging the inner top contour at `thickness + 0.05`, so it sits proud of both side faces.
- **Review.** 32 inspection shots (eight azimuths, three top views, low underside, head/bite/jaw/temple, both shoulders and elbows, ridge, both tail sides, feet) were rendered and checked. The remaining guard blind spot is angled interpenetration; it is covered by these renders and pixel raycasts, not by the guard.

### Tuskliner (steam mammoth, study 03)

Built in December 2026 in `stud-brick-creatures-threejs` as study 03 and made the default creature; Ironjaw Gator stays switchable in the dock or by `?creature=ironjaw`. After the finishing pass the model is 14.3 studs tall, 18.4 long and 9.3 wide, authored as 470 pieces and merged at load into one mesh with 24 material groups and 23,474 triangles. Palette: saturated jade hide `#238876`, mid jade `#3BA794`, raised turquoise `#6FD1BF`, pale mint `#B8EFE0`, dark petrol `#174E50`, deep petrol `#0C3237`, vermilion boiler `#CF4632`, warm ivory `#F4E6C4`, brass trim `#E4B143`, lantern glow `#FFC24A`, plum ink `#2B2236`. It keeps the single `0.41` stud pitch; the kit accepts pitch per creature. Guard passes with 0 overlaps and 0 degenerate triangles before and after merging.

- **Face occlusion by trunks and tusks.** A thick central trunk plus inward tusk roots hid the smile completely in Face, Hero and the front orbit. Tapering the trunk faster (root 0.94 x 1.02 down to 0.6 x 0.66 by the muzzle) and moving the tusk roots outward and higher (X 1.06, Y 7.05) opened the muzzle. A dark crescent smile with a raised pale lip rim (`offsetPolygon` 0.075, `hideLight`), ink recess, ink interior and two smooth tooth nubs made the grin read in Face and Hero. Check a mouth from Hero and the turntable front, not only Face.
- **Fixed-margin nested outlines.** Scaling an outline about its centroid to make a backing rim (`expandProfile(profile, 1.05)`) moves edges near the centroid by less than the guard's 0.001-stud gap. The backing and main front faces were separated, but their parallel vertical side faces overlapped in depth near a point and tripped the guard. `offsetPolygon(profile, margin)` in `src/lib/shapes.js` offsets every edge by the same distance (negative insets) and is now shared with Ironjaw's scute backing. `scripts/test-geometry.mjs` asserts its exact shift on a square.
- **Repeated patches in one plane.** Three toenail beds per foot sit in the same plane. Expanding each outline made neighbours overlap and fail. Narrow nails fit the flat front face (foot cut 0.32 to 0.34) and leave a real gap between beds (nail 0.34 to 0.4 wide, centres 0.48 to 0.5 apart, backing margin 0.024). If two coplanar patches must touch, move one slightly along the normal instead of shrinking the gap.
- **Trunk folds.** Inflating every loop along a path segment makes a wide sleeve. Build each fold as a short two-loop horn ring centred on a path point (interpolate 28 percent toward the previous and next points, add 0.05 to both radii).
- **Steam plume.** Studded cream puffs read as stacked stones. Three overlapping four-row octagonal pillows in smooth warm white `fff5e6/s`, each yawed a little (0.16, -0.22, 0.32 rad) and linked to the flue top, read as steam without pretending to be a structural face.
- **Bunker trim.** A step block stuck on the bunker read as a stray bar and was deleted. Two brass bands built from bunker rows interpolated along Z, expanded 0.13 in width and height, wrap the dark bunker and tie it to the boiler bands without coplanar faces.
- **Viewer fit for a tall creature.** Per-creature registry data owns camera presets, turntable length/width/fit, lighting focus and floor contact blobs. Hero, side and back need roughly 5 percent more distance than a height calculation suggests because near feet sit closer to the camera and the dock sits at the bottom of the viewport; check that the nearest foot clears the dock on 1440 x 900, 1000 x 700 and 390 x 844. Hide `.hint` below 1180 px once the extra creature buttons widen the dock.
- **Guard route reused unchanged.** Both creatures end in `assembleCheckedCreature`; no tolerances, renderer flags or offset tricks changed. `scripts/test-geometry.mjs` checks both creatures and `npm run smoke` switches between them at desktop, compact and mobile while asserting both models' guard counts.

#### Refinement pass (December 2026)

- **Wool locks.** `fur.js` exports `addFurLock`: a dark recess `offsetPolygon(profile, 0.055)` at `x - 0.08`, the coloured body, and an optional lighter inset facet `offsetPolygon(profile, -facetInset)` riding at `x + thickness / 2 + 0.055`. Keep the inset small: `0.15` crossed edges on tapered rump locks, `0.11` passes. A highlight that covers most of a pointed blade makes the lock read as a leaf; shrink it and the same shape reads as wool.
- **Running gear under the saddle.** Two driving wheels per side (`R = 1.06`, centres Y 5.55, Z +0.12 and -2.68) sit under a fitted dark saddle shell, a vermilion apron with brass trim and a brass running board. Spokes, hubs, crank pins, connecting rod bosses, fender arch, trim and apron panels are stacked on separate X layers with `layerStack`; the fenders use mirrored arc bands with a dark backing. The haunch cog rosettes were removed so the wheels carry the flank.
- **Steam loft row order.** `kit.loft` rows are `[z, width, depth, cut, offsetX, offsetY]`: the last two values are horizontal offsets, not drift along the length. To make billows climb from the stack and trail backward over the cab, change `offsetY` (negative is rear) and keep `offsetX` continuous between billows, or a trail cloud detaches in three-quarter views.
- **Trunk curl clearance in profile.** A curl that ends under the tusk collar reads as touching in side view even when it is far away in X. Pulling the trunk tip forward (Z 9.72 to 10.28) and lowering it (Y 5.98 to 5.25) opens clean negative space under the tusk in profile.
- **Eye whites under dark brows.** A pupil covering most of the sclera turns the eye into a black socket in Face and Hero. Shrinking the dark pupil to about 70 percent of its former area keeps the heavy angry brow but lets white sclera and the square catchlight read.
- **Camera fit for a 14.3-stud creature.** Face and Back presets need explicit renders to clear the dock at 1440 x 900. Final values: Face target `[0.55, 7.05, 3.8]`, offset `[10.2, 3.2, 35.4]`, `uiShift 1.0`; Back target `[0.45, 6.6, 1.2]`, offset `[30.0, 10.9, -33.6]`, `uiShift 2.1`. Lowering the Back target lifts the near hind foot clear of the dock. Check 1440 x 900, 1000 x 700 and 390 x 844 plus both turntable profiles.

#### Finishing pass (December 2026)

- **Reclaim the eyes from the skull and cheek fur.** Coplanar checks pass while a cranium corner and two cheek blades slice across pupils and white sclera. A read-only eye probe that samples each eye-stack front face in eye-local space and raycasts outward found 31% of the white and 14% of the pupil hidden. Fix: pull the front cranium rows in ahead of the orbit, move the eye assembly 0.12 studs out along its own normal, add a dark petrol orbital rim behind a deeper ink socket, and move cheek locks below the eye with a clearance check against `Eye mount` and the tusk root. Do not shrink the white, pupil or catchlight. Rotate the head slightly toward the hero angle so both eyes stay visible.
- **Dimensional wool locks.** Flat `bladeX` cutouts read as leaves in profile. `addSpindleLock` sweeps a six-sided horn along `[x, y, z, radius, secondRadius]` rows (broad root, swollen middle, pinched tip) and adds a smaller lighter ridge horn offset along `+X`, `+Y` or `+Z` by a fraction of the local radius. Roots must sit buried in the torso or skull; point the ridge along the outward face so it tapers with the body instead of floating. Use it for mane, rump, flank, leg, forelock, cheek and beard locks; keep the flat helper only for small accents.
- **Colour by role, not by detail.** One jade for everything blurred anatomy. Keep large uninterrupted areas in saturated jade `#238876`, put dark petrol `#174E50` / `#0C3237` in the mane collar, orbital rims and under layers, lift raised locks and inner ears with turquoise `#6FD1BF`, and reserve pale mint `#B8EFE0` for cheeks and beard. A dark petrol collar behind jade ears separates ear from shoulder fur without shrinking either.
- **Wheel rims are real tubes.** Stacked discs and protruding spokes look like propellers. Build the dark outer rim and narrow brass inner rim as closed faceted tori with `kit.shape` (each quad is oriented away from the tube core, not the axle), put a recessed dark web disc behind them, and end the eight red spokes inside the inner rim radius. Finish the connecting rod as two raised brass rails around a darker recessed channel, with a ten-sided boss, brass pivot cap and pale pin at each end.
- **Abutting patches fail the coplanar guard.** Mitered frame bars and stencil digits that touch along a shared edge duplicate their side walls, which the guard reads as overlap. Leave an 0.008-stud seam between bars (invisible at model scale) or offset layers. Build the `03` number plate on each flank with its own `planeGroup` and normal, never inside a mirrored `scale.x = -1` group, or one side reads backwards.
- **Two-tone trunk and nostrils.** Split the trunk into two `kit.shape` meshes that share every seam: classify each quad by its radial direction from the ring centre (front `z > 0.12` or down `y < -0.25` gets the lighter jade underside). Folds use the same jade as the trunk with three-loop bulges, so they read as wrinkles instead of striped bands. For the two nostrils, build the tip pad in a `planeGroup` whose `upHint` is `[0, normal.z, -normal.y]` so local X stays side-to-side, then layer turquoise rim, deep petrol throat and ink well per side.
- **Rear and tail finish.** Replace a blank bunker back with a mitered brass-dark frame, dark door, louvres and valve; add bent brass handrails and red lantern boxes with amber lens layers. A single dark cone at the tail tip reads as a mitten; overlap five staggered spindle locks in petrol, jade and turquoise.
- **Hero preset uses the framing scale.** `computeViewPose` multiplies preset offsets by `FRAMING_SCALE = 0.93`. To honour a 39-stud camera at azimuth -33 degrees and elevation 10 degrees, store `offset / 0.93` (`[-22.49, 7.28, 34.64]`) with target `[0.45, 6.55, 1.6]` and keep `uiShift 3.0`. The opposite three-quarter view shows trunk curl, both tusks, chest cog, number plate, wheels and face together; verify 1440 x 900, 1000 x 700, 390 x 844 and both turntable profiles.
- **Angled clipping needs its own audit.** The coplanar guard cannot see fur cutting through eyes or a spoke passing through a rim. Pair it with a triangle-triangle intersection audit and eye-raycast probe during art passes, separate intended embedded roots and trim layers from visible clipping, and re-inspect close-ups and a twelve-angle orbit after each fix. Final pass: 470 source parts -> 1 fused mesh, 23,474 triangles, 24 material groups, 0 guard overlaps, 0 degenerate, and no unintended visible intersections.

### Scoria v1 (first volcanic snapping turtle, study 04)

Built as study 04 in `stud-brick-creatures-threejs` in December 2026, reusing the Cinderback kit and guard pipeline. The model is 11.3 studs tall at the top ash puff, 15.3 long from tail tip to beak hook and 9.0 wide across the feet. 198 source parts fuse into 1 mesh with 8,954 triangles and 29 material groups. Palette: moss hide `#7F9A6D`, mid `#97B183`, light `#B8CF9F`; cooled basalt `#4A3D58`, mid `#685170`, light `#8E6F8E`; sulphur `#ECD7A0`, shade `#C8AD78`; lava `#FF6A2C`, hot `#FFB43C`, core `#FFE88F`, crust `#8E2C1D`; ash `#918294` and `#6C5F75`; ink `#241A2A`. Stud pitch 0.34. Tuskliner stays the default creature; Scoria and Ironjaw are switchable in the dock and by URL.

- **Volcano lava needs a cone-face frame.** A tangent patch guessed from the mid-slope radius sank inside the cone and rendered as one tiny speck. Compute the surface point from the interpolated cone radius, add `normal * 0.03`, and use the cone slope normal `[sin(az) * 0.854, 0.52, cos(az) * 0.854]`. For an 11-sided cone, run the flow from about 0.5 above to 0.5 below the tangent height. Raised horizontal collars cut across the flows, so remove them or route the flow over them.
- **Inset each painted lava layer.** Nested `patch` outlines that share the same polygon have coplanar side walls and fail the guard even when their front faces are layered. Use `offsetPolygon(outline, -0.035)` for the molten layer and `offsetPolygon(coreOutline, -0.022)` for the pale layer inside `layerStack`, and build the core polygon from the inner spine points so end walls differ too.
- **Crater glow is a viewing-angle problem.** A deep crater hides its pool at hero elevation (about 15 degrees). Shorten the bowl, raise the glowing pool to about 0.25 below the lip and add overflow pours over the rim so lava reads from low angles. Keep the ash base above the lip and split it into side billows so it frames the pool instead of covering it; the volcano close-up then shows a bright yellow pool.
- **Ash plume: colour first, then lobes.** Eight pale puffs in a single stack read as soft-serve. Use a darker grey-mauve ash in three tones (about 35 percent darker than the pale cloud version), raise the heart to clear the crater, and overlap a wide heart with base, shoulder, crown and trail lobes that drift back-left. Check the silhouette in hero, back and 64 px thumbnails.
- **Heavy brows belong above the eye plane.** A brow ridge lowered across the eye looked angry but an eye-local raycast probe found it covering 17.9 percent of each pupil. Raise the lofts until the bottom clears the eye stack and move the brow crags with them. Final probe: pupil 93.3 percent visible plus 6.7 percent catchlight, catchlight 100 percent visible, zero external occlusion of iris, pupil or catchlight. The raised ridge still reads as a stern brow shelf.
- **Keep scute keels and marginal overlaps intentional.** A layered keel must sink into its own plate, and marginal rim scutes overlap the larger plates at an angle. The triangle-triangle audit reports those as crossings; judge them in renders. On the dome, seam tubes between scutes can peek out as short dashes, which reads as lava seeping from under cooled plates.
- **Build the third creature in the registry, then fix the mobile dock.** `src/creatures.js` owns every view preset, turntable fit, focus, shadow extent and contact blob, so adding an entry plus one dock button wires the switcher. Three creature buttons overflowed the 390 px dock once the long label was used: at `max-width: 700px` cut view-button horizontal padding from 8 to 5 px, and at `max-width: 380px` cut it to 2 px with tighter creature padding and letter spacing. Assert every button rect is inside the dock, not just the clamped dock rect.


### Scoria v2 (Cinderback rebuild, December 2026)

Rebuilt in `stud-brick-creatures-threejs` from the supplied Cinderback generator to match Cinderback's modelling quality while keeping the snapping-turtle identity. Final model: 6.32 studs tall (HUD reads 6.3), 11.12 studs long, 8.62 studs wide; 263 source parts fuse into 1 mesh with 10,014 triangles, 26 material groups and 0 guard hits. Palette: saturated scarlet hide `#E53730`, mid `#FF4925`, dark `#AC2539`, deep `#7F1F2D`; indigo basalt `#211D36`, `#342C48`, `#373855`, `#494766`, `#5C607E`; gold `#FFAD22`, ochre `#CB6422`, copper `#EF7927`, sand `#FFCD74`; ivory `#FFF1C5`; molten ember `#FF4106`, burn `#FF8C09`, fire `#FFCE13`, hot `#FFF158`, white hot `#FFF7A8`. Stud pitch `0.265`. Scoria v1 is preserved at tag `scoria-v1-before-rebuild`; before/after Hero and Side plates live in `docs/scoria/`.

- **Boot from the reference, then delete its file from `src/`.** Copying `cinderback-reference.js` into `src/creature/scoria/` and temporarily calling `cinderback(studTexture)` proves the finish against the supplied screenshot (234 source parts, 9,376 triangles, 1 mesh, 25 groups, 0 guard hits at 0.265 pitch). Move to native modules before finishing: `body.js`, `legs.js`, `shell.js`, `head.js`, `markings.js` and `palette.js`. Leaving the copied reference unreferenced in `src/` pollutes lint and invites edits to dead code.
- **Audit floating clusters with triangles, not just AABB spacing.** The first final angled audit found 18 pairs touching ember cubes: four low cubes cut into the lava pool and vent, and three pairs overlapped each other although the eruption read fine in renders. Lift low cubes clear of the vent (volcano-local Y at least 5.72 against a 5.2 pool) and re-space colliding cubes; confirm zero `/Cinder/` pairs at `--min-total 0.001` before the final render. Rotated cubes can cross even when centres look separated.
- **Hooded eyes need an area breakdown, not a zero-occlusion target.** Heavy inward-sloping basalt brows should cover part of the pupil. The eye-local raycast probe reports identically on both sides: golden iris 42.9 percent visible, pupil 60.3 percent visible, brow rim covering 32.5 percent of the pupil and brow slab 3.0 percent, with the square catchlight covering 4.2 percent; the catchlight is 100 percent visible. No external mesh reaches the pupil; the mouth-gap snout row covers 8.3 percent at the lower outer iris corner, and the far eye stays legible in Hero. Record the number rather than claiming the old wide-eyed result.
- **Seat the catchlight below the brow lip.** A highlight at local Y `0.09` disappeared under the hooded brow. Moving the tiny square to local Y `-0.02`, X `-0.075` keeps it 100 percent visible while the heavy lid still covers the top third of the vertical pupil.
- **Tail arch is cut into the shell, not covered up.** Omit the rear skirt plate and raise/narrow the two rear scutes so the thick swept tail exits through a lava-lit arch. Keep the tail root yaw (`-0.3`) aligned to that opening, then curve the four scale segments outward in `+X` and up with a gold stinger so the tail clears the shell on the right of Hero instead of disappearing behind the volcano.
- **Root toes inside the actual foot mesh.** Both fore and hind feet share the same local foot profile here, so three chunky knuckles, broad tapered claws and sole per foot avoid the old 0.21-stud rear-toe gap. A world-space penetration probe checks all 12 knuckles against their own foot and sole and all 12 claws against their knuckle; record it separately from the guard and the eye probe.
- **Keep the dark shoulder cap low, raise the gauntlet.** A red shoulder blob pushed too high above the bracer read as a knee on the foreleg. Cap the shoulder/upper limb lower and raise the indigo gauntlet with its gold brace, badge and vent triplet so the forearm is the dominant shape. Mirroring via `scale.x = -1` is safe only for symmetric badges and vents, not lettering.
- **A low silhouette needs its own presets and fit.** The 6.3-stud body takes up much more width than height: final registry data uses Hero stored offset `[16.85, 5.81, 18.7]`, `uiShift 1.9`; Face `[6.29, 1.97, 14.8]`, `uiShift 0.8`; Side `[26.5, 3, 0]`, `uiShift 2.4`; Back `[11.56, 7.08, -20.02]`, `uiShift 1.9`; turntable `{ length: 12.4, width: 9.8, fitLandscape: 1.16, fitPortrait: 1.12 }`. Check 1440 x 900, 1000 x 700, 390 x 844 and 360 x 740 for dock clearance and no cropping; the 1000 px layout hides the lede by its existing media query.

### Scoria v2.1 (proportion pass, December 2026)

A further proportion pass enlarged the shell and torso, narrowed and raised the head, raised the shoulders and closed the rear tail arch. Final model: 7.2 studs tall at the highest ember, 11.6 studs long and 8.8 studs wide; gold lip 6.88 studs wide; local cranium 3.81 studs wide before rotation, about 55 percent of the rim. 263 source parts fuse into 1 mesh with 9,980 triangles, 26 material groups, 0 guard hits and 0 degenerate triangles. The earlier v2 rebuild matches remain at `scoria-v1-before-rebuild`; current before/after plates and the four matched reference views live in `docs/scoria/`.

- **Baked horizontal scaling keeps studs square.** Group `scale` stretches UVs and leaves studs rectangular. A `horizontalScaledKit` wrapper (`src/creature/scoria/scaledKit.js`) scales loops, oval rows, loft rows, boxes, horn paths/radii and patch outlines before calling the kit, so planar UVs are generated at 0.265 pitch from final coordinates. Scale factors: torso `x1.15, z1.14`; carapace `x1.12, z1.10` at `[0, -0.04, -0.69]`; head `x0.89, z0.96`; crest `x0.81, y0.84, z0.88`; shoulders `x/z1.02, y1.15`; upper limbs `y1.15`; feet `x/z1.05`. Keep absolute loft rows when given in a brief; rim and neck positions move separately.
- **Scale child group positions explicitly.** A kit wrapper only transforms geometry inside the parent it is passed to; it does not move separately created `group()` nodes. Scale spike mounts, the volcano's local Z position, the cheek marking and the crest position by hand. Eye position is given in adjusted-head local coordinates (`[1.36, 2.82, 1.255]`, yaw `0.455`); the mirrored temple handles the other side.
- **Close a tailored tail arch by restoring the plate.** Restore skirt plate index 6 and give scutes 5 and 6 edge factors `0.885` and `0.115` with rear base Y `2.82`; that leaves only a thin molten seam instead of the old exposed orange gap. Move the tail root back to `z -3.32` and yaw `-0.18` so the thicker tail exits under the rear rim. Keep camera presets unchanged when the brief says not to compensate; verify the existing presets still fit.
- **Orange hooked beak without a white strip.** Delete `Beak sheath` and colour the short hooked-beak loft `COLORS.verm`; use its own four rows starting at `y 1.635` and ending at `y 2.5`. Thicken the incisor horns to two visible ivory fangs, make the lower jaw `COLORS.sand`, colour the chin ridge `COLORS.cream` and move it back 0.27. Recessed nostril rim/dark-slot boxes sit lower into the snout slope.
- **Eye/attachment numbers after the pass.** Both eye stacks measure identically: golden iris 48.6 percent visible, pupil 60.9 percent visible, brow rim covering 32.7 percent, brow slab 3.3 percent, catchlight 3.1 percent, catchlight 100 percent; no external mesh reaches the pupil. Final angled audit: 1,704 AABB-overlapping pairs, 941 reported intersections, all layered construction; 22 embers have zero pairs at `.001`. All 12 knuckles remain embedded after the 5 percent foot widen. 53 QA captures cover matched reference cameras, presets, orbit, face/detail and feet.

### Rimefall (ice fox, study 05)

Built in `stud-brick-creatures-threejs` in December 2026 from a two-sketch ice-fox reference. Final model: 7.3 studs tall at the ear tips, 13.3 studs long and 3.1 studs wide; 123 source parts fuse into 1 SkinnedMesh with 6,668 triangles, 16 material groups, 20 bones and 0 guard hits. Palette: snow `#F3FBFF`, ice white `#E3F3FB`, pale ice `#C8E9F6`, frost cyan `#A4DCF0`, glacier `#4CA6DA`, indigo `#294786`, light indigo `#3A5FA3`, deep indigo `#1B2C60`, orb cyan `#4BD2F5`, ink `#13203D`. Shared `0.24` stud pitch.

- **Build the silhouette the reference shows, not the first theme.** An invented serac-crowned, indigo-saddled fox read as a generic spiky creature and was rejected against the supplied sketch. List the reference's actual landmarks first (snow-white slender fox, tall indigo-tipped ears, cyan ruff streamers, indigo socks, long layered tail with a bright orb) and rebuild toward those before adding motifs.
- **Thread the orb through the tail instead of clamping it.** Rigid dark cuffs around the orb made it read as a swim ring; remove them, narrow the brush to a 0.33-stud waist, and let the brush and plume ruffle enter front and back of a `0.54`-radius smooth `oval` sphere. A small pale glint bead offset `0.92r` along `[0.72, 0.55, 0.18]` gives it roundness without floating. Probe overlap with both tail segments, not only the orb itself.
- **A plume needs a ruffle under the locks.** Seven tapered horns radiating from a small orb read as fingers or claws. Add a rounded `Plume ruffle` horn from the orb through the first third of the fan, bury every lock root inside it, and end each lock with tiny `0.011` to `0.016` radii; curl the outer locks up and down rather than straight out.
- **Separate leg colour bands are lofts, not one striped mesh.** The snow-to-cyan-to-indigo sock is four overlapping lofts (`Shoulder`/`Forearm`/`Glacier sock band`/`Indigo paw`). Make each lower band slightly wider at the overlap so it emerges cleanly, and keep the edges off shared planes so the guard passes. Check the band colours in a close-up as well as the hero.
- **AABB probes lie about horn roots.** The elbow feathers passed a world-space AABB penetration probe while sitting `0.1056` studs from the nearest shoulder triangle. Run the triangle-triangle audit with `--focus feather`: each feather must report a `Shoulder` or `Haunch` pair; move its root inward (`[0.26, 3.0, -0.28]` local for the elbow) until it does.
- **Four dock buttons need the compact rules at 761 px too.** With four creature buttons the desktop dock is `688.6` px wide, so keeping the compact rules only at `max-width: 700px` overflowed at 701 to 707 px. Move the dock rules to `max-width: 760px` while leaving intro compaction at 700, and add smoke resize checks at 760, 704, 701, 700 and 360. Rimefall's final probes: 101 mounts with 0 gaps, pupils 97.7 percent visible on both sides, catchlights 100 percent, 255 angled pairs all intentional.
- **Fox eyes fail when built like round cartoon goggles.** Large white circles, small pupils and thick floating brow rings read as owl goggles in both three-quarter and profile views. Use a small slanted almond socket, a large ink pupil filling most of it (slim white sclera corners), a thin winged indigo upper liner, a snow brow ridge that hugs the socket, and a tiny square icy catchlight. Keep each layer on a distinct plane (the recess at `0.06`, sclera `0.135`, pupil `0.17`, catchlight `0.208`, brow `0.16`, snow `0.225`) or the guard trips on sclera/recess overlap. Final probe: each pupil 97.7 percent visible, catchlight 100 percent, no external mesh on either pupil.
- **Skinned fusion keeps the one-mesh guard pipeline.** Rigid one-bone weighting per authored part works for stud bricks because the deep joint overlaps already hide seams. Add optional `skeleton`/`boneForPart` to `fuseByMaterial`: write `skinIndex`/`skinWeight` before merging, create a `SkinnedMesh`, bind with an identity matrix, and set `frustumCulled = false`. `readParts` rejects SkinnedMesh, so guard the merged geometry through a temporary static `THREE.Mesh` in `assembleCheckedCreature`. With `shadowMap.autoUpdate = false`, set `shadowMap.needsUpdate = true` every animated frame.
- **Rig for grounded feet and a lively tail, then drive poses as functions of time.** Bones: Root, Body, Neck, Head, Ear L/R, Tail base, Tail plume, and upper/lower/foot per leg (20 total). Parent leg uppers to Root, not Body, so the body can bob without lifting planted feet; put orb, ruffle and plume on Tail plume so the tail tip lags the base. Pure `poseAt(state, time)` functions guarantee loops meet exactly; when switching or reversing mid-fade, hold the currently blended pose, not the outgoing clip's unblended pose, then crossfade over 0.28 s. Check eight-phase side and three-quarter contact sheets, and put the Motion switch inside `.intro` with `pointer-events: auto` because `.intro` itself is click-through.
- **Solve walk legs against the floor instead of hoping rotations land.** Rotating upper and lower leg bones shortens vertical reach, so a naive swing-lift curve left all four paws airborne at quarter phases and drove claws below the floor. Reduce each paw (paw sole, toes and claws) to its 2D `(y, z)` convex hull in the foot bone's rest frame; include the bones' fore/aft rest slopes when solving knee flexion, and aim every leg at one shared crouch so both diagonal support paws land at floor height while the swing pair clears it. Slide the root bone so the lowest hull point sits at `0.01` studs; idle, crossfade and stopped poses then stay grounded too. Test real skinned paw vertices (not only bone angles) across 12 idle and 24 walk phases: Rimefall keeps all paws `>= 0.01`, support paws planted and the swing pair around `0.17` to `0.22` studs clear. With a `max(0, ±cos)` lift curve all four paws touch at the quarter phases; that is fine for a walk loop.
- **Dispose the whole scene, not only meshes.** `disposeScene()` originally skipped lights, so every creature switch retained the previous 2048² `KeySun` shadow map and depth texture (`renderer.info.memory.textures` grew by 2 per switch). Call `dispose()` on lights as well as geometries and materials; `DirectionalLight.dispose()` frees `shadow.map`. Smoke-test that switching through all four creatures returns `renderer.info.memory.textures` to its baseline.
- **Reduced motion applies to idle loops too.** Pausing only the turntable while Rimefall autoplays Idle violates `prefers-reduced-motion`. Call `playback.stop()` after mounting a rigged model when the preference matches, leave Motion buttons inactive, and let either button start its clip on request. Make `playback.update(dt)` return whether it wrote a pose, so `shadowMap.needsUpdate` is only set on moving frames.

## Sources

- Reference set: three user-supplied screenshots from December 2026 showing seven Roblox-style models, plus a later two-sketch ice-fox reference for Rimefall. They are described here and not copied into the public vault. Do not copy the reference characters, names or signature motifs into new work; use the visual rules.
- Classic Roblox stud texture: `PlatformContent/pc/textures/studs.dds` from the local Roblox Studio installation, decoded and cropped as described in rule 4a. Check Roblox's asset terms before redistributing the extracted files.
- Modeled-stud ratios, smooth exceptions and clipping rules adapt the MIT-licensed [Flowerpotqq Flowrpot-Roblox-Skills](https://github.com/Flowerpotqq/Flowrpot-Roblox-Skills), checked against these references. Prefer the Roblox texture route above for new builds.
- The tiling stud normal-map route follows the [RoClicks meshlab guide](https://roclicks.gg/resources/tricks/stud-models-with-lune); its kit is bundled with `roblox-studify`.
- Cinderback reference kit and finish: user-supplied December 2026 package (`shapes.js`, `creature.js`, `viewer.js`, `diffuse.png`) used as the technical basis for rule 3b. Cinderback's shell, volcano, horns and lava remain its own; only the modelling and rendering techniques carry over.
