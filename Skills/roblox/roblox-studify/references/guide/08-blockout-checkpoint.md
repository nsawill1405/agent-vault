# Blockout checkpoint: maps only

When the job is a MAP (a whole scene or area: a lobby, arena, park, town, tycoon plot, anything with a layout), do NOT go straight to finished building. Blockout first, then hand the layout to the user:

1. **Blockout pass**: lay rough placeholder volumes for every zone: ground slabs, hill masses, water bodies, building footprints as plain boxes, path ribbons, gameplay zones (spawns, lanes, pads). One flat-colored anchored part (or a few) per zone, named for what it becomes (`BLOCKOUT_Shop`, `BLOCKOUT_Path`, `BLOCKOUT_Hills`), all under one `Blockout` model. Spacing gets decided HERE (walking distances, gaps between buildings, breathing room around gameplay elements) because it's nearly free to fix at this stage and expensive later.
2. **Stop and hand it over**: screenshot the blockout, tell the user what each block is, and let them edit it in Studio: move, resize, delete, add blocks. Do not commence until they say so.
3. **Commence**: build the real thing to the adjusted blockout's positions and sizes, replacing each placeholder as its real version lands.

Single assets (a house, a tree, a prop, a vehicle) skip the checkpoint and get built directly. The blockout exists for layout decisions, and only maps have layout.
