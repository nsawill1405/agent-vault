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
- Keyframed style animations compile in XAML as `Animation Duration="0:0:2.4" IterationCount="Infinite" PlaybackDirection="Alternate"` with `KeyFrame Cue` setters. They are suitable for subtle opacity pulses.

## Related

- [[Memory Index]]
