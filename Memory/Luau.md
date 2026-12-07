---
title: Luau
type: memory
updated: "2026-12-05"
tags:
  - memory
  - luau
  - native-interop
---

# Luau

Lessons from embedding official Luau in native applications.

- Pin official Luau by immutable commit or tag archive with a SHA256 hash, not floating `master`; CMake `FetchContent` can then build the VM and compiler reproducibly.
- Prefer a small engine-owned C ABI shared library over binding the full Lua API directly from managed code. It centralizes compilation options, memory ownership, error strings, sandbox policy, and future engine API registration.
- `luau_compile` returns bytecode even for source errors; loading that bytecode with `luau_load` is what surfaces the encoded compile error on the Lua stack.

- Cache repeated scripts behind the C ABI instead of compiling every frame. Store loaded chunks in the Luau registry with `lua_setfield(lua, LUA_REGISTRYINDEX, key)` rather than hidden globals so game scripts cannot overwrite them.

- `lua_error` in Luau headers returns `void`, not `int`; write `lua_error(state); return 0;` rather than `return lua_error(state)`.
- `luaL_traceback` output has no "stack traceback:" header line, only "chunk:line function name" frames. Add your own label if hosts expect one.
- `luaL_sandboxthread` gives each module thread a proxy globals table indexing the sealed main globals, so module global writes stay isolated while host namespaces remain visible.
- Luau closures capture their creating thread's environment (`cl->env`), so the module table keeps the sandboxed globals alive even after the thread object itself is collectable.
- When C# callbacks raise Lua errors, never let a managed frame sit on the stack when `lua_error` longjmps: the host callback returns a status plus `set_error` message, and the native trampoline raises only after the callback returns.
- Runaway-script protection works through `lua_callbacks(L)->interrupt` with a deadline checked there; measure it in thread CPU time (`CLOCK_THREAD_CPUTIME_ID`), not `steady_clock`, because a wall-clock budget of 20 ms trips on trivial scripts when parallel builds and test suites starve the thread; `luaL_error` inside the interrupt unwinds cleanly through the enclosing `lua_pcall` and the VM stays usable.
- `lua_ref`/`lua_unref`/`lua_getref` are the right lifetime tool for module and instance tables shared with managed handles.
- Pushing Lua tables across the host ABI is cheap to add: one `luau_bridge_call_push_number_array` trampoline covers list-style returns like overlap queries.
- In `luau-lsp` 1.70+, `luau-lsp.types.definitionFiles` is a JSON object mapping package names to `.d.luau` paths, while `luau-lsp.types.documentationFiles` is an array of `.docs.json` paths. Non-Roblox engines must set `luau-lsp.platform.type = "standard"`, `luau-lsp.types.roblox = false`, and `luau-lsp.sourcemap.enabled = false`.

## Related

- [[Memory Index]]
