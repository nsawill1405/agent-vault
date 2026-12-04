---
name: roblox-agents-module
description: "Use when starting or updating any Roblox project. Keeps AGENTS.md available inside Studio as a ServerStorage ModuleScript and covers reading or editing it with or without Script Sync."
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
# Roblox AGENTS module

Every Roblox project should expose its project notes inside Studio as a ModuleScript named `AGENTS.md` directly under `ServerStorage`. Check for it before non-trivial Roblox work.

The source of truth depends on the project setup:

- With a script-sync folder, edit the root `AGENTS.md` on disk and mirror it into Studio.
- Without one, edit the Studio module directly. In that project the module is the `AGENTS.md` file.

## Read the module

The instance name contains a dot, so `script_read` cannot resolve `game.ServerStorage.AGENTS.md`. Use `execute_luau`:

```lua
local ServerStorage = game:GetService("ServerStorage")
local module = ServerStorage:FindFirstChild("AGENTS.md")
if module == nil then
    return "missing"
end
return module.ClassName .. " " .. tostring(#module.Source)
```

Read all or part of `module.Source` with the same kind of call. The markdown starts after `return [==[` or after the higher-level long bracket the generator chose. `require(module)` returns the markdown string, but edit-mode `execute_luau` caches requires. Use `loadstring(module.Source)()` when verifying a fresh edit.

## Mirror a synced project

Run the vault tool with the project root:

```bash
python3 <vault>/tools/sync_roblox_agents_md.py .
```

For a project-local copy, copy the same file to `tools/sync_agents_md.py` and run it with no arguments. The copied script uses its own location to find the project root.

The tool reads root `AGENTS.md` and writes `ServerStorage/AGENTS.md.luau`. The `.md.luau` name is the trick: Script Sync turns it into a ModuleScript named `AGENTS.md`. The generated file is valid Luau and returns the exact markdown bytes. It uses at least `[==[` because notes often contain `[[wikilinks]]`, and it raises the level again if the markdown contains that terminator too.

After editing root `AGENTS.md`, run the tool again and let Script Sync update Studio.

## Edit a Studio-only project

If the module is missing, create a ModuleScript named `AGENTS.md` under `ServerStorage`. Use the same source shape as the generator: a short comment header, `return`, and the markdown inside a long bracket.

Edit the module directly in Studio. Use MCP for reads and writes. In the current Studio MCP server the write is an `execute_luau` assignment to `module.Source`; there is no separate script-write tool. Replace the whole source instead of patching around the delimiters:

```lua
local ServerStorage = game:GetService("ServerStorage")
local module = ServerStorage:FindFirstChild("AGENTS.md")
module.Source = newSource
```

If the project later moves to Script Sync, copy the markdown out of the module into root `AGENTS.md` once, then use the disk file as the source of truth.

## Verify

Compare disk and Studio byte counts after sync. The module `Source` length should match `wc -c ServerStorage/AGENTS.md.luau`, and the markdown length should match `wc -c AGENTS.md`:

```lua
local ServerStorage = game:GetService("ServerStorage")
local module = ServerStorage:FindFirstChild("AGENTS.md")
if module == nil then
    return "missing"
end
local compiled = loadstring(module.Source)
if compiled == nil then
    return "invalid module source"
end
local markdown = compiled()
return tostring(#module.Source) .. " source bytes, " .. tostring(#markdown) .. " markdown bytes"
```

Do not save or publish just for this check.

## Related

- [[Roblox]]
- [[Roblox Studio MCP]]
- [[Style Linter]]
