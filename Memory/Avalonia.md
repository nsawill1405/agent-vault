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
- Descendant hover selectors use `:pointerover`, not `:pointer-over`. For row-hover controls, give the row container `Background="Transparent"`; a null background does not hit-test empty row areas, so a selector like `Grid.smartRow:pointerover Button.smartAdd` never activates.
- Keyframed style animations compile in XAML as `Animation Duration="0:0:2.4" IterationCount="Infinite" PlaybackDirection="Alternate"` with `KeyFrame Cue` setters. They are suitable for subtle opacity pulses.
- Do not use `accent` as an application button class: Fluent already treats it as an accented-button style. Use another class such as `primary` for custom accent buttons.
- Override Fluent's selection/accent color with `<FluentTheme.Palettes><ColorPaletteResources x:Key="Dark" Accent="#3FB950" /></FluentTheme.Palettes>`. Setting `TreeViewItem:selected` background alone does not replace the built-in selection visual.

- For animated CPU bitmap frames, mutating a persistent `WriteableBitmap` and calling `Image.InvalidateVisual()` may not repaint reliably. Create a new `WriteableBitmap` from pinned managed pixel data and assign `Image.Source`; the constructor copies the data, so the handle can be freed immediately.
- `HeadlessUnitTestSession` sets up a fresh app on every dispatch, so several sessions can share one process as long as they never run at the same time. Put `[AvaloniaFact]` tests and any other headless session users in one non-parallel xUnit collection.
- Headless UI tests that attach a GPU-backed control (such as a Veldrid viewport) crash the test host natively on GPU-less Linux CI runners, and `try/catch` can't stop it. Skip GPU work when `Application.Current.ApplicationLifetime` is not `IClassicDesktopStyleApplicationLifetime`.
- Render the real window headlessly with `UseSkia().UseHeadless(new() { UseHeadlessDrawing = false })` and `window.CaptureRenderedFrame()` to check UI without driving the desktop.
- FluentTheme renders `:disabled` buttons with a bright grey background that can look more highlighted than enabled dark buttons. Style `Button:disabled` and `Button:disabled /template/ ContentPresenter#PART_ContentPresenter` explicitly.
- Avoid `BrushTransition` animations on base `Button` styles when many buttons can change enabled state at once. In headless tests the animation storm can let real timers tick and make input state nondeterministic.
- Use `TopLevel.RequestAnimationFrame` for desktop continuous rendering, gated on `IClassicDesktopStyleApplicationLifetime`, so headless tests stay deterministic while the desktop app gets VSync-synced updates.
- `Geometry.Parse` requires Avalonia platform render services even when a test only checks that icon geometry exists. Use `AvaloniaFact` rather than a plain xUnit fact.

## Related

- [[Memory Index]]
