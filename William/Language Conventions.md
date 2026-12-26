---
title: Language Conventions
type: profile
tags:
  - william
  - coding
---

# Language Conventions

Part of [[William North]]. General rules live in [[Coding Principles]]. Follow a repo's own config first; these are defaults when it has none.

## Luau and Roblox (observed)

- Lint with Selene (`std = "roblox"`). Format with StyLua using this config from Hitbox-Plus:

```toml
column_width = 100
line_endings = "Unix"
indent_type = "Tabs"
indent_width = 4
quote_style = "AutoPreferSingle"
call_parentheses = "Always"
```

- Never use RoVault or Rojo as the Roblox project sync pipeline. When William says Script Sync or script syncing, he means RuStudio Script Sync (RuStudio File Sync via the RuStudio `file_sync_*` MCP tools), not Roblox Studio's built-in Script Sync (stated Dec 2026).
- Use strict type annotations for public API; keep constants at the top of the module in `UPPER_SNAKE_CASE`.
- Studio plugins clean up connections and widgets when unloaded.

## C# and Unity (observed)

- Named `const` values in PascalCase, like `DefaultLength` and `UvPerUnit`. Explicit generic types like `List<Vector3>`, not `var` for fields.
- Editor tools live in an `Editor/` folder and cost nothing in builds; strip debug code with conditional compilation.
- Keep editor windows responsive; cache reflection results.

## TypeScript and React (observed)

- Declare named types for messages, payloads and props. Avoid `any`; use `unknown` and narrow it.
- Prefer plain functions and small components over clever abstractions.

## Python (observed)

- Use plain loops over dense comprehensions when logic has more than one condition.
- Standard library first; add a dependency only when it removes real work. Type hints on public functions.

## Blood and BloodHeroUI (stated)

- For new websites and web UIs, use the Blood language and BloodHeroUI (`hero.*`) instead of React or hand-written HTML/CSS. Load [[BloodHeroUI]] for the pinned toolchain, manifests, language cheat sheet and Wasm web build.
- Do not install the upstream `blood-heroui` skill separately; the vault owns the skill and exports it from [[BloodHeroUI]].

## Swift and macOS (observed)

William builds small native macOS utilities like dustpan and clipdesk. Keep them native, light and focused on one annoyance.
