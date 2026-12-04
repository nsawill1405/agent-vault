---
title: Avalonia
type: memory
updated: "2026-12-04"
tags:
  - memory
  - avalonia
---

# Avalonia

Lessons from Avalonia desktop UI projects.

- `StrokeDashArray` values are comma-separated (`4,3`). Space-separated values fail XAML compilation with `AVLN1000`.
- Boolean class bindings such as `Classes.toolActive="{Binding IsSelectTool}"` work in Avalonia 11 and are useful for active toolbar states. Define the active style after the base class style so it wins.

## Related

- [[Memory Index]]
