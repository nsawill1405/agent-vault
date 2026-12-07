---
title: Dotnet
type: memory
tags:
  - memory
  - dotnet
  - csharp
---

# Dotnet

Lessons from C# and .NET projects.

- William's Mac has only the .NET 10 runtime. Run `dotnet test` and other net8.0 executables with `DOTNET_ROLL_FORWARD=Major` instead of changing the repo's target framework.
- `dotnet sln add` can rewrite the whole solution with x64 and x86 configurations and a BOM. For a small diff, add the project and its four Any CPU configuration lines by editing the `.sln` text instead.
- Launching VS Code, Cursor, Windsurf, or another Electron IDE from a process started inside an Electron IDE shell can silently fail when `ELECTRON_RUN_AS_NODE=1` and `VSCODE_*` variables are inherited. Strip `ELECTRON_*` and `VSCODE_*` from `ProcessStartInfo.Environment` before spawning external IDEs or `/usr/bin/open`.
- `System.Text.Json` deserialization does not use serializer options unless they are passed explicitly. Passing them only to serialization makes camelCase preference files silently reset to defaults.
- xUnit analyzers flag `Assert.False(collection.Contains(...))`; use `Assert.DoesNotContain`.

## Related

- [[Memory Index]]
- [[Avalonia]]
- [[Veldrid]]
