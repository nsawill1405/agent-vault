---
name: roblox-z-fighting
description: "Use before handing off any Roblox geometry change: run the Studio face scan, fix confirmed overlaps, rerun and report what remains."
triggers:
  - user
  - model
allowed-tools:
  - read
  - edit
  - grep
  - glob
  - exec
---
# Roblox z-fighting

1. Copy `tools/ZFightCheck.luau` from the vault into the project's Script Sync `ServerStorage` folder as `ZFightCheck.luau`. Compare any existing copy first. Keep it outside service loaders. Without Script Sync, run the vault file as a Studio Command Bar chunk with the last `return scan` replaced by `return scan(workspace)`. Never install a live loop.
2. In Studio Edit mode, run this in the Command Bar or through Studio MCP. Use the server playtest copy for runtime builds. Scan the whole workspace to catch seams between models.

```luau
local scan = require(game.ServerStorage.ZFightCheck)
local hits = scan(workspace)
return #hits
```

3. Read `[ZFight]` in Output. Each warning names both parts, their local faces, world positions and gap in studs. The second argument limits warnings, not results. Use `scan(workspace, 0)` for totals only. To inspect a pair, select `{hits[i].a, hits[i].b}` with `game:GetService('Selection'):Set(...)` in Edit mode.
4. Inspect before editing. Shorten crossing rails, butt panels together or give trim real thickness. Fix the source builder as well as its output when applicable. Preserve collision, pivots and gameplay. Do not hide warnings by disabling queries, making parts invisible or raising tolerances.
5. Rerun after the last edit. Report before and after counts, unresolved pairs and unsupported geometry. If Studio is unavailable, report that the check is pending.

This is a read-only candidate scan, not a render test. It checks same-facing block faces within 0.005 studs, including rotated blocks and non-queryable decoration. Edge contact up to 0.001 studs does not count. Buried faces may be harmless. Inspect meshes, unions, wedges, terrain, decals, beams and distant surfaces visually. See [[Roblox meshes and rendering]].
