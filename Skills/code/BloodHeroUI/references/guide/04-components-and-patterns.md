# Components and patterns

Every public control lives in namespace `hero`. Calls take a mutable view, a stable string key, borrowed state and a `hero.theme.Theme` (usually `t`), plus a typed options struct where useful. Options structs have defaults, so `hero.Button {}` is valid. The compiler is the exact reference:

```sh
blood map --sig --docs 'hero.*'
blood show --docs hero.Button
blood show --sig hero.button
```

`references/llms.txt` in the upstream repo (and `https://porabuild.com/bloodheroui/llms.txt`) lists every signature. `llms-full.txt` has one runnable desktop app per control.

## Layout and page helpers

- `hero.page(mut v, "page", t) { mut v => ... }` wraps a page with the theme background. Use `v.col(key, ui.Box { ... }) { mut v => ... }`, `v.row`, `v.stack`, `v.scroll`, `v.spacer(key, .Fill, .Hug)`, `ui.Box { w, h, gap, align, justify, pad }` and `ui.Insets { ... }` for layout.
- `hero.card(mut v, key, t, hero.Card { ... }) { mut v => ... }` with `hero.card_header`, `hero.card_title`, `hero.card_description`, `hero.card_content`, `hero.card_footer`.
- Text helpers: `hero.heading(mut v, key, "Title", t, .H2)`, `hero.description(mut v, key, "...", t)`, `hero.text(mut v, key, "...", t, hero.Text { muted: true })`, `hero.typography(...)`.
- `hero.surface(mut v, key, t, level, layout) { mut v => ... }` for raised or inset surfaces.

## Control families

| Family | Functions |
| --- | --- |
| Display | `alert`, `avatar`, `card` (+ header/title/description/content/footer), `hero_icon`, `progress_circle`, `scroll_shadow`, `separator`, `skeleton`, `spinner`, `surface`, `table`, `typography` |
| Buttons and navigation | `accordion`, `badge`, `breadcrumbs`, `button`, `button_group`, `chip`, `close_button`, `disclosure`, `kbd`, `link`, `pagination`, `tabs`, `tag_group`, `toggle_button`, `toolbar` |
| Forms | `checkbox`, `checkbox_group`, `field`, `field_error`, `fieldset`, `form`, `input`, `input_group`, `input_otp`, `label`, `list_box`, `meter`, `number_field`, `progress_bar`, `radio_group`, `search_field`, `slider`, `switch`, `text_area` |
| Overlays | `alert_dialog`, `autocomplete`, `combo_box`, `command_palette`, `drawer`, `dropdown`, `hover_card`, `modal`, `popover`, `select`, `toast`, `tooltip` |
| Color | `color_area`, `color_field`, `color_picker`, `color_slider`, `color_swatch`, `color_swatch_picker` |
| Dates | `calendar`, `date_field`, `date_picker`, `date_range_picker`, `range_calendar`, `time_field` |

Each control also has a spec struct with defaults, such as `hero.Button { variant, color, size, icon, disabled, pending, ... }`, `hero.Input { invalid, secondary, ... }`, `hero.Choice { color, invalid, ... }`, `hero.Picker { anchor, width, rows, ... }`, `hero.Card { width, padding, gap, ... }`. Read the struct with `blood show --docs hero.<Name>` before guessing a field.

## Pattern: theme state

Keep a sparse `hero.theme.ThemeDocument` and the resolved `Theme` in the model. Mutate the document in `on`, then resolve again:

```blood
priv struct Model {
    source: hero.theme.ThemeDocument
    theme: hero.theme.Theme
}

// init
let source = hero.theme.ThemeDocument { appearance: .Dark, preset: .BloodRed }
let theme = source.resolve()

// in on
s.source.appearance = if s.theme.is_dark() { .Light } else { .Dark }
s.source.preset = .Emerald
s.source.radius = .Some(12.0)
s.theme = s.source.resolve()
```

`Theme.light()` and `Theme.dark()` use the default blue preset. `Theme.skin(.Dark, .BloodRed)` selects the website palette. The seven presets are `BloodRed`, `Default` (blue), `Emerald`, `Rose`, `Amber`, `Violet` and `Cyan`; their URL IDs are `blood-red`, `default-blue`, `emerald`, `rose`, `amber`, `violet`, `cyan`. `ThemeDocument.from_json` / `to_json` round-trip sparse overrides.

## Pattern: controlled input and validation

```blood
hero.field(mut v, "email", "Work email", true, t) { mut v =>
    let config = hero.Input { secondary: true, invalid: s.errors.get("email").is_some() }
    hero.input(mut v, "input", "name@example.com", s.email, t, config) { move value => .Edit { value: move value } }
    if s.errors.get("email") is .Some(errors) {
        hero.field_error(mut v, "error", errors[0], t)
    }
}
```

Keep the value and errors in the model. In `on`, store the new value and clear the matching error; validate on submit. `hero.core.ValidationErrors` (`new`, `set`, `get`, `clear`, `is_empty`) is the built-in helper.

## Pattern: overlays

Mount overlays after regular content in a viewport-sized root stack. Store `hero.OverlayState` in the model. Save the initiating control's `ui.Id` when opening:

```blood
@derive(Copy)
priv enum Msg { Open { trigger: ui.Id }, Close }

priv struct Model {
    theme: hero.theme.Theme
    layer: hero.OverlayState = hero.OverlayState {}
}

priv fn draw(s: Model, mut v: ui.View<Msg>) {
    let t = s.theme
    v.stack("root", ui.Box { h: .Fill, style: v.style(ui.Style { bg: .Some(hero.ink(t.background)) }) }) { mut v =>
        let trigger = v.scope_id().child("open").child("action")
        hero.button(mut v, "open", "Open", t, hero.Button {}, Msg.Open(trigger))
        if s.layer.open {
            hero.modal(mut v, "layer", "Create project", t, hero.Panel {}, Msg.Close) { mut v =>
                hero.button(mut v, "cancel", "Cancel", t, hero.Button { variant: .Secondary }, Msg.Close)
            }
        }
    }
}

priv fn on(mut s: Model, move msg: Msg, mut cmds: ui.Cmds<Msg>) {
    match msg {
        .Open(id) => s.layer.show(id, ui.Id.none(), mut cmds)
        .Close => s.layer.dismiss(mut cmds)
    }
}
```

Picker controls (`select`, `dropdown`, `combo_box`, `autocomplete`, `command_palette`) keep a `hero.PickerState` in the model and apply every `hero.PickerEvent` in `on`:

```blood
hero.select(mut v, "picker", "Library", s.picker, t, hero.Picker { anchor: .Some(rect) }) { move e => .Menu(move e) }

// in on
match msg { .Menu(e) => { let _ = s.picker.apply(e, mut cmds) } }
```

## Pattern: collections and tables

```blood
priv struct Model {
    theme: hero.theme.Theme
    data: hero.Collection = hero.Collection.new([
        hero.Item { key: "photos", label: "Photos", detail: "Your library" },
        hero.Item { key: "music", label: "Music", detail: "Your playlists" },
    ], .Single)
    columns: Vec<hero.TableColumn> = [hero.TableColumn { title: "Collection" }]
}

hero.table(mut v, "rows", s.data, s.columns.view_of(), t, hero.ListBox {}) { e => .List(e) }

// in on
match msg { .List(e) => { let _ = s.data.apply(e, mut cmds) } }
```

The collection keeps original row indices when filtering or sorting. For search, call `s.data.search(query)` on input changes and apply its events through the same command sink. Keep the memo revision current when columns, callbacks or external row data change.

## Icons, colors and accessibility

- Icons: `hero.hero_icon(mut v, "icon", .Sparkles, 20.0, t.accent, "")` with a `hero.theme.IconName` variant. Give the icon a descriptive label unless it sits inside a named control as decoration. There are 245 Lucide icons; `blood show --docs hero.theme.IconName` lists variants.
- Color: `t.accent`, `t.background`, `t.surface`, `t.foreground`, `t.muted` are `hero.core.RgbaColor`. Convert with `hero.ink(color)` for `ui.Style`, and use `hero.for_blend(color, ground)` for translucent paint over a known surface. `hero.core.Color` roles (`Default`, `Accent`, `Success`, `Warning`, `Danger`) go in spec fields like `hero.Choice { color: .Success }`.
- Focus and labels: the focus target owns its visible ring via `Style.focus_for`; use `v.on_key` right after the focused control; mark disabled actions with `ui.DISABLED`; `hero.INVALID` is separate from the field's text; heading/switch semantics use `v.describe_heading()` / `v.describe_switch(checked)`.
- Reduced motion: use scoped springs and check `prefers-reduced-motion`; avoid driving one property through two transitions.
- Effects stay in the app: URL opening, clipboard, network and persistence are handled in `on` via `ui.Cmds` or the app's own services, never inside a component.

## Verification helpers

- `hero.scene.Harness.open<Model, Msg>(model, width, height, dark)` gives a headless window; the model must implement `ui.App<Msg>`. Methods: `h.redraw()`, `h.click(path)`, `h.key(.Tab)`, `h.speak(path)`, `h.flags(path)`, `h.frame(ns)`, `h.settle(limit)`.
- `hero.capture.command<Model, Msg>("Title", hero.capture.Size { width: 560, height: 480 }, ["scene_a", "scene_b"]) { options => model }` requires `Model: ui.App<Msg>` and captures native PNGs and video with `--scene`, `--theme`, `--accent`, `--snap`, `--fps`, `--frames`, `--script`, `--trace` and `--video`.
- `hero.capture.command_themed` keeps window chrome, focus rings and selection colors in sync with a runtime theme change.
- Paths for `Harness` are slash-separated stable keys, for example `page/card/content/lights/action`.
