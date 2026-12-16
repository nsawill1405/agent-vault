# Building via Studio MCP

When connected to Roblox Studio through MCP tools:

1. **Never build blind: survey first, every time.** Before the first brick call, run a snapshot of the build area via `execute_luau` and work only from what it returns:
   ```lua
   -- survey the target region: real names, sizes, positions, rotations
   local params = OverlapParams.new()
   local region = CFrame.new(cx, cy, cz) -- center of intended build area
   local parts = workspace:GetPartBoundsInBox(region, Vector3.new(w, h, d), params)
   local out = {}
   for _, p in ipairs(parts) do
       table.insert(out, { Name = p:GetFullName(), Size = {p.Size.X, p.Size.Y, p.Size.Z},
           CFrame = {p.CFrame:GetComponents()} })
   end
   print(game:GetService("HttpService"):JSONEncode(out))
   ```
   The rules that follow from the survey:
   - **Guessed coordinates are banned.** Any number that CAN be read from the place MUST be read from it: ground top Y, plot bounds, an existing wall's face, a baseplate edge. Compute anchors from surveyed `Size`/`CFrame` (half-size offsets), store them in named variables (`groundY`, `plotCenter`), and derive everything from those. "The ground is probably at Y=0" is how builds end up floating or sunken.
   - **Attaching to a rotated part means using ITS CFrame** (`existing.CFrame * CFrame.new(offset)`), never world-axis math against a part the survey shows is rotated.
   - **Re-survey after any hand-back.** When the user edits the blockout (or anything else) in Studio, the positions you sent are stale: re-read the blockout's ACTUAL positions before commencing the real build. Same after any manual user edit mid-session.
   - **Audit collisions against pre-existing geometry after building**: run `GetPartBoundsInBox` over the finished build's bounds and flag any pre-existing part (not yours) intersecting your model. Clipping into the ground, a tree, or an existing building is a survey failure; fix it before QA.
   - If MCP is NOT connected (script-only / chat mode), don't guess either: ask the user to run the snapshot loop above on their selection in the command bar and paste the JSON back.
2. Build with `execute_luau` using the pattern above, wrapped in `ChangeHistoryService:SetWaypoint` calls so the user can undo.
3. **Mandatory QA + polish pass: when you think the build is done, it isn't.** Frame the build with `screen_capture` from several angles (front, back, three-quarter, plus close-ups of doors, windows, and any cables or curves) and hunt for:
   - z-fighting shimmer → fix with the 0.0001 scale rule, checking EVERY axis: same-height tops on touching/overlapping parts (Y) are the most common source, not just flush vertical faces
   - windows/doors clipping into wall bricks, or any two parts visibly sharing volume that don't belong to the same model's construction (cross-model clipping is always a bug)
   - hairline gaps where windows, doors, frames, sills, or wall strips should touch: close them by resizing (see Fit and depth), and cap accidental height steps between meeting parts with a wedge
   - deliberate insets left as z-fight "fixes" (water floating off its bank walls, bed slabs shy of channel edges, foam hovering off rocks): embed them per Close-seams-by-overlap; and drop the camera to PLAYER HEIGHT for at least one close-up sweep, because slits and seams invisible from orbit are glaring from the ground, especially behind transparent parts
   - cable/rope/wire segments with gaps or ends that don't land inside their anchors
   - organic curves (trunks, tails, branches) breaking apart at the joints
   - accidentally floating parts (deliberate floaters such as hovering signs and islands are fine when chosen on purpose), sunken parts, smooth faces that should be studded
   - out-of-proportion elements: check against the 5-stud character
   - flat undetailed faces that still need the mid/fine pass
   - a map sitting on one plane: outdoor scenes need the altitude pass (plateau/hills/terrace/edge nibs), and water needs its levels, transparent body over a dressed bed, and churn detail (see the Maps-have-altitude and Water recipe bullets)
   - broken site logic: stalls opening away from their aisle, a lane or drive-thru loop blocked or dead-ended, props sitting inside movement zones, lane/stall widths a car couldn't use (see Site logic)
   - props clipping neighboring props (a seat into a hedge, a bin into a planter, an umbrella into a wall): the plan-before-place neighbor check applies BETWEEN props too; and road-paint arrows that read as floating squares from above (must be flat stepped-chevron plates)
   - scattered or off-center openings: check each face's margins and spacing against Facade composition, and a one-box silhouette that never got its massing moves
   Fix everything found, re-capture, then take one more polish lap for nice-to-haves (an extra trim band, a lantern, grass tufts at a corner). Only a clean pass ends the build.
4. Do not delete or modify anything you didn't create.
