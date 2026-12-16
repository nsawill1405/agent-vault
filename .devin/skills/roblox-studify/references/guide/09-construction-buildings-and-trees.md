# Construction patterns: houses, roofs and trees

- **House**: floor slab, walls (0.5-1 thick) with protruding door/window frames and sills, a trim band between storeys, stepped roof in a contrasting color with a chimney punching through, doorstep, maybe flower beds under windows.
- **Stepped roof**: rows of 1.2-tall slabs, each 2 studs narrower than the last, overhanging the walls by 1-2 on the first row. 4-7 rows reads well.
- **Tree: pick ONE recipe per zone** from the dataset's menu, square/chamfered geometry only (no balls, no cylinders for canopies), canopy in ONE leaf color per tree:
  - *Blob tree*: 2-4 chamfered cubes clustered on a short square trunk; the dataset's most common tree.
  - *Tiered pine*: stacked shrinking slabs, tight and pointed, with a readable width rhythm (alternating cake 8,5,7,4,2 or symmetric diamond 4,6,8,8,6,4,2), every tier centered on the trunk, never nudged sideways.
  - *Palm*: bent/stepped trunk + chunky frond cross at the top (beach/tropical zones).
  - *Dead tree*: dark branching posts, no canopy (halloween/lava zones).
  Biome reskins recolor the same recipe (frost white-blue, sakura pink). **One scene, one recipe**: generate every tree in a zone from the same parameterized function (same trunk proportions, same canopy logic), varying only overall height (±20%) and the leaf shade between neighbors. Trees that each follow their own logic read as slop; consistent trees read as a forest.
