---
title: Coding Principles
type: profile
tags:
  - william
  - coding
---

# Coding Principles

Part of [[William North]]. Language specifics live in [[Language Conventions]]. `tools/style_lint.py` checks what a machine can check; see [[Style Linter]].

## Many small files over one large file (stated)

William wants code split across focused files, not one large script.

- Give each file one job (one class, system or group of related helpers), named after that job. Keep the entry point thin; it wires modules and holds little logic.
- Keep files under about 700 lines as guidance, not a hard limit. Split earlier when a file does two jobs; `long-file` warns past 700.
- Follow the language's module layout: Luau ModuleScripts, C# one type per file, TypeScript and Python modules.

## Modular systems and code (stated)

Build modular systems behind small interfaces. Split each implementation into focused modules and do not reach into another system's internals. Every module should be easy to understand, move, replace or test on its own.

## Simple, longer code over one-liners (stated)

William prefers code that takes more lines but reads in one pass. A reviewer should be able to explain each line out loud and breakpoint it.

Do this:

```python
active_players = []
for player in players:
    if player.is_alive and not player.is_spectating:
        active_players.append(player)
```

Not this:

```python
active_players = [p for p in players if p.is_alive and not p.is_spectating] if players else []
```

- One idea per line. Split chained calls, nested ternaries and long boolean expressions into named steps.
- No nested ternaries; use `if` and `else`. No nested comprehensions or lambdas inside comprehensions; use a loop.
- Name intermediate values (`is_ready_to_spawn` explains more than a comment). Prefer early returns over deep nesting.
- Keep functions short enough to read without scrolling, without tiny helpers just for tidiness.

## No load-bearing hacks (stated)

Code must not depend on something fragile nobody would think to protect.

- No magic numbers; name constants like `DEFAULT_ROAD_WIDTH` or `UvPerUnit`.
- No silent fallbacks or swallowed exceptions (`except: pass`, empty `catch {}`). Fail loudly with a clear message.
- No timing, `wait()` calls or execution-order reliance unless documented and enforced.
- No hard-coded special cases to pass a test; fix the general behavior.
- If a workaround is truly needed, comment why and when it can go.

## Explicit types and structure (observed)

His TypeScript, C# and Luau declare types and data shapes up front: `MessageRole`, `Attachment`, `ChatMessage` in Orion, typed `List<Vector3>` fields in the Unity road extruder.

- Declare types for public functions and data structures. Prefer a small named struct or type over a loose dictionary.
- Keep ordered lists (like Roblox class lists in Fragua) as explicit, readable tables.

## Lint and format everything (stated and observed)

Every repo gets a linter and formatter wired into CI. Luau repos use Selene and StyLua. If a project has none, add one instead of skipping the check.

## Comments

- Default to no comment; good names come first. Comment the why, not the what.
- Every non-obvious constant and workaround gets a short reason.
