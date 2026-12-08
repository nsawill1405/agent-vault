---
title: Godot GDScript
type: memory
tags:
  - memory
  - godot
  - gdscript
---

# Godot GDScript

GDScript type, parse, and inheritance traps.

- With warnings as errors, `var x := ui.some_method()` fails when the callee is untyped. Write the type: `var x: bool = ui.some_method()`.
- A helper object that takes its owner in `new()` must type the owner as `Node` when the owner is a `CanvasLayer`. `Control` is rejected.
- `Dictionary.duplicate()` preserves key and value types. Use an untyped dictionary literal to test malformed values from decoded saves.
- When splitting a big script with a Python script, check the line count before committing. A bad slice can repeat the file thousands of times. Restore with `git checkout <file>` and redo it.
- Run every GDScript suite listed in CI after changing a shared script signature. Starting the project or running the main suite can miss calls in standalone test scripts.
- A script method named `_set`, `_get` or `_notification` overrides the engine's virtual and fails to parse with "signature doesn't match the parent". Give UI callbacks a specific name such as `_set_spot`.
- GDScript subclasses inherit constants, so redeclaring a parent constant in the child is a parse error. Preload shared constants only in the parent or use them through the parent type.
- GDScript has no `bool(...)` constructor. Compare dynamic values with `== true` or assign them to a typed bool instead.
- A script method named `move_toward` does not shadow the global float helper inside the class. Calls still resolve to the global function, so use a distinct name such as `move_toward_target`.
- A `const` typed dictionary with `PackedStringArray` values, written as array literals, can crash Godot 4.7 with signal 11 when the values are iterated. Use `Dictionary[String, Array]` instead.
- Casting `hit["collider"]` from `intersect_ray` straight to a script type is an unsafe Variant cast. Assign it to an `Object` first, then use `as`.

## Related

- [[Godot]]
