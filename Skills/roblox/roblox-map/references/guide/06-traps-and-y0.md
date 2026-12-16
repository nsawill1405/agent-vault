## Traps, all measured

1. **PathfindingService lies in edit mode.** See the table above.
2. **A WedgePart rises along its own +Z.** Verified by raycasting a 10x10x10
   wedge at five z values: `z=-4.5 -> y=0.50` through `z=+4.5 -> y=9.50`, flat
   across x.
3. **`capture_screenshot` needs the Studio window RESTORED, not merely running.**
   A minimised window fails with a message blaming *viewport colour*. Check
   `IsIconic` before believing anything else.
4. **Aim the edit camera by writing `Camera.Focus` AND `Camera.CFrame`
   together.** Studio re-derives orientation from Focus every frame, so a bare
   CFrame write moves the eye and then re-points it at the stale focus.
5. **The default Baseplate's top face is at y=0.** A deck whose top is also at
   y=0 is coplanar with it and the two z-fight. The builder removes it.
6. **Auto-step does not apply along a continuous ramp.** Sampling the duel-arena
   ramp at 4 studs gives a 2.6-stud rise per node, which read as eight
   unclimbable steps and split one ramp into eight components. Same-part
   neighbours are judged on surface slope instead.
7. **A wall jump throws you AWAY from the wall.** Without a direction test the
   envelope allowed a jump off a ramp's side face to travel 30 studs backwards
   over the wall onto a post - and, because the spurious route depended on
   nearby geometry, it made a perfectly symmetric 4-fold ring return asymmetric
   answers. Asymmetric results on symmetric geometry always mean a bug.
8. **Probe walls at two heights, not one.** A player on a ledge at y=-14 must
   climb the deck's side face, which spans y=-12..0, so a single probe at +1.5
   passes underneath the very wall the recovery depends on.
9. **Boundary detection must count only nodes you could WALK to.** Counting
   every nearby node at any height let a platform hovering over the deck fill
   the deck's grid, so the deck edge beside it stopped registering as an edge
   and no jump was ever tested from there. Found by the self-test, not by
   inspection.
10. **Size the kill plane off the LOWEST ring-out edge.** Solving from the
    highest one sized the plane off the outriggers and left the deck 0.26s
    short.
11. **The kill plane is not the play volume.** Sized off `bounds` it was exactly
    the play volume, so a player launched out of the arena fell past its edge
    forever. `emit.py` sizes it at three times the play volume plus 400 studs.
12. **Stairs are half-height.** Auto-step is about 2 studs; a 3-stud step is an
    unclimbable ladder (`references/movement-numbers.md`). The resolver refuses
    stairs whose step exceeds the profile's `autoStep`.
13. **Asset upload needs credentials the MCP does not have by default.**
    `upload_decal` fails with *No auth configured*; it wants `ROBLOSECURITY` or
    `ROBLOX_OPEN_CLOUD_API_KEY`, and reports "no auth configured" even when a
    perfectly good `ROBLOX_API_KEY` is set. Upload with roblox-3d-model's
    `upload_asset.py` (Open Cloud, `ROBLOX_API_KEY`) instead.

---

## NEVER LET ANYTHING SIT ON y=0

**This bug has shipped twice. Verify it after every single build.**

Studio draws its editor grid at exactly `y = 0`. Any surface landing there gets
the grid painted across it - the "weird square pattern". It is editor-only and
never appears in a published game, but it makes finished work look broken.
Run `scripts/luau/verify_ground.lua` (paste into execute_luau) after every build.

**Occurrence 1:** a 470-stud ground slab had its top at y=0. Fixed by lifting
the whole map 0.5 studs.

**Occurrence 2:** every PART was correctly above zero and the LAKE was not. A
part-only check passed. The cause:

> **TERRAIN QUANTISES TO A 4-STUD VOXEL GRID.** A 0.5 stud lift is rounded away
> entirely. Terrain cannot be nudged by fractions of a stud.

**Occurrence 3:** the lift was only ever applied on the serve route, so maps
built with `emit.py` sat on the grid whatever the spec said (a farm map declared
lift 8 and verify_ground found 30 surfaces at exactly y=0.00). The lift is now
applied to the resolved tree, spawns included, so every transport agrees.

Rules, all needed:

1. **`volume.lift` must exceed one voxel (4 studs).** Default is **8** in every
   builder, and it should stay a multiple of 4 so parts and terrain agree. The
   spec stays authored around y=0; the map is raised at build time.
2. **Plan every terrain surface on an exact multiple of 4.** Not "about 2 studs
   down" - exactly 4, or 8. `terrain.py` refuses tide levels that are not.
3. **Two materials must never share a voxel band.** They do not blend, they
   fight, and the solid one wins whole voxels. A rock basin and its water
   overlapping by less than a voxel put grey slabs through the lake surface, and
   later flattened the whole lake to rock. The working layout is:

   | Band | Content |
   |---|---|
   | -4 .. 4 | rock basin |
   | 4 .. 8 | water, surface at 8 |
   | 8 | ground plane top (`lift`) |

`verify_ground.lua` reads the terrain voxels as well as the parts, because the
second occurrence was invisible to a part-only check.

---
