# Workflow

1. **Identify the archetype** (layouts-and-archetypes.md §3): product-list shop, collection grid + tabs, reward calendar,
   upgrade/prestige, season pass, premium offers, reward banner, HUD element. Open the matching screenshot and example.
2. **Install the modules** in the place (once): `StudUI`, `StudMotion`, `CheckUIIcons` as ModuleScripts in
   `ReplicatedStorage` (or map `src/` with Rojo). If you can't write files into the place, inline the module source in
   your build script.
3. **Build in Edit mode** into `StarterGui` with a builder function like the examples (`return function(UI, Icons, parent) … end`),
   run once from the command bar / MCP `execute_luau`. Never rebuild UI on every spawn.
4. **Wire behaviour** with a LocalScript inside the ScreenGui (see `examples/06_MenuController.client.luau`):
   `Motion.Window`, `Motion.BindButton`, `Motion.SpinSunbursts`, feedback (`Motion.Float`, `Motion.Shake`).
5. **Verify visually**: screenshot and compare with the reference capture; walk `references/checklist.md`.
