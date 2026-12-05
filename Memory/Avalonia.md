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
- Do not use `accent` as an application button class: Fluent already treats it as an accented-button style. Use another class such as `primary` for custom accent buttons.
- Override Fluent's selection/accent color with `<FluentTheme.Palettes><ColorPaletteResources x:Key="Dark" Accent="#3FB950" /></FluentTheme.Palettes>`. Setting `TreeViewItem:selected` background alone does not replace the built-in selection visual.

- For animated CPU bitmap frames, mutating a persistent `WriteableBitmap` and calling `Image.InvalidateVisual()` may not repaint reliably. Create a new `WriteableBitmap` from pinned managed pixel data and assign `Image.Source`; the constructor copies the data, so the handle can be freed immediately.

## Related

- [[Memory Index]]
