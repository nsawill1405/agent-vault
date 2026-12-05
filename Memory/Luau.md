---
title: Luau
type: memory
updated: "2026-12-04"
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

## Related

- [[Memory Index]]
