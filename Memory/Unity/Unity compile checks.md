---
title: Unity compile checks
type: memory
updated: "2026-12-04"
tags:
  - memory
  - unity
---

# Unity compile checks

How to compile Unity packages on a machine without the Editor.

- Agent VMs have no Unity Editor and no dotnet. Install .NET 8 with `dotnet-install.sh` and build against the `Unity3D.SDK` 2021.1.14.1 NuGet package, with `NU1701` in `NoWarn`.
- The 2021.1 reference DLLs are older than the package minimum of 2021.3. Wrap 2021.2+ APIs such as `ShortcutModifiers.Control` in `#if UNITY_2021_2_OR_NEWER`. Check API availability in the `Unity-Technologies/UnityCsReference` branches with `gh api`.
- In Unity 6 projects where `dotnet build Assembly-CSharp.csproj` fails on cached package symbol collisions (`ObjectPool`, `Image`), run Roslyn `csc.dll` directly with the csproj `HintPath` references and `Library/ScriptAssemblies/*.dll`.
- On William's Mac, `~/.unity/bin/unity` drives the open Editor: `unity recompile .` prints compile errors, `unity command package resolve` picks up `manifest.json` edits (recompile alone does not), and `unity command test run --mode editor --filter <asmdef> --filter-type Assembly` runs tests. `unity test` refuses while the project is open.
- Stop play mode before `unity command test run`; running EditMode tests while the Editor is still playing leaves the test runner waiting on a blocked domain and prints repeated "Test tree is not available" errors.
- With the Unity CLI, `runtime simulate_key` is dropped unless the Game view has focus, even after `editor focus`. Drive play mode with `unity command script eval --code '...'` and check it with `capture game_view --output-path`.
- Shader edits made during play mode are not picked up until the asset is reimported. Run `AssetDatabase.ImportAsset(path)` through `script eval`.
- Never trigger `unity recompile` while the Editor is in play mode either: the forced mid-play domain reload can kill the whole Editor process (seen twice in one session on the senses project). Stop play mode first, recompile, then re-enter.
- Never call `Directory.SetCurrentDirectory` from runtime code inside the Unity Editor (`#if !UNITY_EDITOR`). Changing the Editor's working directory triggers a fatal error modal on the next `AssetDatabase.Refresh()` and hangs or kills the Editor.
- If a test run raced the play mode transition, the Editor can die outright: `test run` then fails with "Could not find a part of the path .../Unity.app/Temp/pipeline_test_request.json" and the next command cannot connect to the pipeline server at all. Check `pgrep -fl Unity`; when the process is gone, relaunch with `open -a <Unity.app> --args -projectPath <project>`.

## Related

- [[Unity]]
