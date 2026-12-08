---
title: Godot UI and windows
type: memory
tags:
  - memory
  - godot
  - ui
---

# Godot UI and windows

UI layout, focus, scaling, drawing, and desktop window traps.

- For click-through overlays, poll the mouse each frame and set `WINDOW_FLAG_MOUSE_PASSTHROUGH` to `not over_any_interactive_rect`. Include rectangles from `get_viewport().get_embedded_subwindows()` so an open `OptionButton` menu stays clickable beyond its parent panel.
- Cap `content_scale_factor` at `usable_height / view_height`. Otherwise high zoom on a high-DPI screen pushes the top of a bottom-anchored window off screen.
- Resize a scaled root window through `get_window().size`. On Godot 4.7 with X11, `DisplayServer.window_set_size()` changed the native bounds while the viewport still rendered at its previous size.
- A wrapping `Label` in a container collapses to zero width. Set `custom_minimum_size.x` to the smaller of the text width and the space available.
- Rebuilding a container's children with only `queue_free()` leaves the old rows in the tree until the end of the frame, so `reset_size()` still counts them. Call `remove_child(child)` before `queue_free()`.
- When a node-entry listener connects button signals, check `pressed.is_connected(callback)` before connecting. Reparenting can trigger the listener again while the first connection is still active.
- To tell when a list panel needs rebuilding, keep a `duplicate(true)` of the data it last drew and compare it to the live data. Comparing child counts loops forever while freed rows are still in the tree.
- A focused `Button` takes Tab for focus cycling before `_unhandled_input` sees it. Read a Tab-bound action in `_input`, or set `focus_mode = FOCUS_NONE` on mouse-only buttons.
- A focused `Button` also fires through Godot's default `ui_accept` input, so Space or Enter can trigger accidental purchases while gameplay uses the same key. Set `focus_mode = Control.FOCUS_NONE` when keyboard buying is handled separately.
- When a button jumps within a `ScrollContainer` with `follow_focus` enabled, move focus to the destination too. Give the destination heading `FOCUS_CLICK` and call `grab_focus()` so Tab starts there without adding the heading to the normal Tab order.
- SVG UI art imported at `svg/scale=2.0` stays sharp on high-DPI screens. Divide the texture size by the same scale for layout, and set it in every new `.import` file.
- To reveal the desktop in a transparent Godot window, stop drawing the background across the exposed area. Drawing a lower foreground shape over it leaves the old pixels above the shape.
- Godot gives no warning when `theme_type_variation` names a type the theme does not define, and the control can render with no visible text. Check each variation string against the theme's type names.
- An autowrapped `Label` only gets its real height after one layout pass, so a new wrapped panel shows at the wrong size for one frame. Keep it at `modulate.a = 0.0` for its first tick; `reset_size()` does not fix it.
- Size a popup panel from the space it has (`Vector2(min(want_w, view_w - margin), toolbar_top - top_margin)`) and put long lists in a `ScrollContainer` with that height, so the panel fills the frame instead of growing off screen.
- `draw_string()` ignores `HORIZONTAL_ALIGNMENT_RIGHT` or `CENTER` when width is -1, so the text starts at the given point and runs off screen. Measure it with `font.get_string_size()` and offset the position yourself.
- A negative width in `draw_texture_rect()` flips the texture within the original bounds. Keep the rectangle's position at its left edge when flipping.
- Child canvas items normally draw after the parent's `_draw()`, and later siblings draw over earlier siblings. Put custom button backgrounds in a `show_behind_parent` child when drawing in the button would cover its label, and order modal HUD panels so transient warnings and end screens layer intentionally.
- When a child sprite covers a health bar or label drawn in the parent's `_draw()`, set `show_behind_parent = true` on the child visuals. This keeps the parent-drawn overlay visible without splitting the sprite into more nodes.
- `TextureRect.STRETCH_TILE` can paint an oversized texture beyond the control's rect even when `clip_contents` is true. For bounded floor tiling, draw cropped `draw_texture_rect_region()` cells in a small custom `Control`; put pipeline-only source art in a folder with `.gdignore` so Godot does not create `.import` sidecars for it.

## Related

- [[Godot]]
