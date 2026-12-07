---
title: Roblox scripting and performance
type: memory
tags:
  - memory
  - roblox
  - luau
  - performance
---

# Roblox scripting and performance

Luau tooling, parallel work, clocks, streaming constants, table lifetimes, and testing traps.

- Check Luau types before Studio with `luau-lsp analyze --definitions=@roblox=globalTypes.d.luau --sourcemap=sourcemap.json src`. Make the sourcemap with `rojo sourcemap`; in script-sync folders without rojo, a hand-written JSON sourcemap that maps each disk file to its `game/...` ModuleScript path is enough. Download the definitions from luau-lsp's `scripts/globalTypes.d.luau`.
- Parallel actors cannot mutate instances. For part-heavy visual systems, measure main-thread update time before enabling workers; packing SharedTables and applying part properties can cost as much as the math being offloaded.
- Large SharedTable batch jobs should use contiguous numeric keys rather than generated string keys; string keys can erase the benefit of parallel work.
- `CFrame.Angles` uses single precision, so spin angles built from large clocks like `Workspace:GetServerTimeNow()` freeze. Drive client spins from `os.clock()` or a wrapped phase.
- To unit-test Roblox Luau modules outside Studio with lune, do not rely on `luau.load` environment injection (unreliable) or `require` inside `luau.load` chunks (unsupported). Generate shimmed copies of the real modules on disk with the game/Vector3/Random shims textually prepended, then require those copies from real harness files; the real module code runs unmodified. Remember load-time Roblox globals (`Random.new` at module scope) must exist in the shim before the module loads.
- Workspace.StreamingTargetRadius cannot be read from server scripts (PluginOrOpenCloud capability); mirror the radius in a constant instead
- Weak-keyed tables with Instance keys can lose entries while the instance is still alive and parented, because the Luau wrapper userdata gets collected. A Powder Keg regen loop iterated an empty table. Use strong tables cleaned up on removal for anything load-bearing, such as rate limits, cooldowns or state.
- Wave fields whose phase uses distance along a wind axis (`x*windX + z*windZ`) must not have the wind rotated at runtime. A 20 degree turn slides the far water by many radians within a second, which reads as the sea racing about on every weather change. Keep the swell axis fixed and let weather change only speed, amplitude and foam.

## Related

- [[Roblox engine]]
- [[Roblox]]
