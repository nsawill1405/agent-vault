# Blood language for UI work

Blood is a compiled, ownership-based language. UI code is ordinary Blood: `.blood` files in a package declared by `package.blood`. The installed compiler ships the full language card at `~/.blood/toolchains/v0.0.23/share/skill/SKILL.md` and through `blood guide language`, `blood guide ownership`, `blood guide std`, `blood guide effects`, `blood guide traps`, `blood guide style`, `blood guide naming`, `blood guide testing` and `blood guide ui`. Read those when the cheat sheet below is not enough.

## Shape of a BloodHeroUI file

```blood
namespace sample_app

@derive(Copy)
priv enum Msg { Act }
priv struct Model {
    theme: hero.theme.Theme
    on: bool = false
}

priv fn draw(s: Model, mut v: ui.View<Msg>) {
    let t = s.theme
    hero.page(mut v, "page", t) { mut v =>
        hero.button(mut v, "save", if s.on { "Saved" } else { "Save" }, t, hero.Button {}, Msg.Act)
    }
}

priv fn on(mut s: Model, move msg: Msg, mut _cmds: ui.Cmds<Msg>) {
    match msg { .Act => s.on = !s.on }
}

pub fn main() -> u8 {
    provide { ui.WindowHost } {
        let model = Model { theme: hero.theme.Theme.skin(.Dark, .BloodRed) }
        ui.app.run("BloodHeroUI", 560.0, 480.0, move model, draw, on)
    }
}
```

`ui.app.run` takes `draw: (S, mut ui.View<Msg>) -> ()` and `on: (mut S, move Msg, mut ui.Cmds<Msg>) -> ()`. A reusable app can implement `ui.App<Msg>` instead; the hostless harness and `ui.web` use that form.

## Names and imports

- No import statements. Write qualified names directly: `hero.button`, `hero.theme.Theme`, `ui.Box`, `std.f32.clamp`.
- Each file has `namespace a.b`; it runs to the next `namespace` or the end of the file.
- Bare names come only from `@prelude`: `Vec`, `Option`, `Result`, `Map`, `Set`, `Ordering`, `NotFound`.
- `pub` exports an item or field. `priv` is visible to its file and, by bare name, to other files in the same namespace and package. Write `pub` or `priv` on new items rather than leaving visibility implicit.
- Dot paths only, never `::`. Comments are `//` and `///` only; block comments are rejected.
- No semicolons. One statement per line.

## Everyday syntax

| Idea | Write |
| --- | --- |
| Local binding | `let t = s.theme` (`let` bindings are mutable; never write `let mut`) |
| Struct with defaults | `hero.Button { icon: .Some(.Check) }` |
| Copy the rest of a struct | `hero.Button { variant: .Secondary, ..base }` |
| Enum value | `.Some(x)`, `.None`, `.Act`, `Msg.Act` when the type is unknown |
| Match | `match msg { .Act => s.on = !s.on }`, guards `x if x > 0` |
| Optional unwrap | `let .Some(v) = x else { return }`, `if x is .Some(v)` |
| Default and catch | `value ?? fallback`, `f() catch { E { .. } => v }` |
| String interpolation | `"Presses ${s.presses}"`, `"hi $name"` |
| Append to string | `s.push(t)`; `+` does not concatenate `str` |
| Range loop | `for i in 0..n`, `for i in 1..=n`; `for x in mut xs` edits in place |
| Closures | `{ mut v => ... }`, `xs.filter { x => x.ok }`; zero-arg `retry() { refresh() }` |
| Ownership at call sites | `f(mut x)`, `f(move x)`; dot receivers borrow `mut` automatically |
| Conversion | `x.to_u64()`, `std.num.clamp(n, 0, 255).to_u8()`; no `as` |
| Compile-time constant | `std.u64.MAX` |

## Ownership rules that bite

- Parameters are read borrows unless marked `mut` or `move`. Repeat the mode at the call site. For example `hero.page(mut v, ...) { mut v => ... }` passes the view by exclusive borrow into the body closure.
- `@derive(Copy)` copies values. Non-`Copy` values are affine: passing one by value moves it unless you pass a borrow or `.clone()`.
- Stored closures (`fn(T) -> R` fields) cannot capture surrounding locals. Inline closure arguments can.
- `defer` runs on structured exits, not on traps. Use `errdefer` for cleanup on failure.
- Views (`view str`, `view T`) borrow their owner and cannot outlive it.
- `Map`, `Set` and `OrderedMap` are unseeded. Use `std.SecureMap` for untrusted keys.
- No `dyn`, associated types or generic trait methods. Use an enum or a generic `<T: Trait>`.
- Arithmetic is checked by default; `@overflow(wrap)` is only for deliberate wrapping.

## UI state and effects

- Keep all state in the model. `draw` reads it and emits typed messages; `on` mutates it. Do not mutate the model in `draw`.
- `ui.Cmds<Msg>` carries effects: `push`, `send`, `after`, `focus`, `animate`, `quit`, `fullscreen`. Use `let _ = s.picker.apply(e, mut cmds)` when a component's `apply` returns a value you do not need.
- Inline closures that call a `needs` function are allowed; stored callback types cannot write `needs`.
- Theme is ordinary model state: `theme: hero.theme.Theme`, resolved outside `draw`. For runtime overrides, keep a `hero.theme.ThemeDocument` in the model and call `resolve()` when it changes.
- `hero.OverlayState` stores the trigger and open state for modals, drawers, popovers and pickers. Call `show(trigger, first, mut cmds)` to open and `dismiss(mut cmds)` to close so focus returns correctly.
- Use `hero.Collection` for list/table data. Store it in the model, call `search` on query changes, and pass every `hero.ListEvent` to `apply`. Filtering and sorting keep original row indices.

## Testing syntax

`hero.scene.Harness` and `hero.capture` drive a model through `ui.App<Msg>`. If the app uses the free `draw`/`on` functions shown above, move them into `impl ui.App<Msg> for Model` before writing harness tests (the upstream `examples/hello` does this). Tests live in sibling `*_tests.blood` files:

```blood
namespace sample_app

test "the button toggles the model" {
    let h = hero.scene.Harness.open<Model, Msg>(Model { theme: hero.theme.Theme.dark() }, 560.0, 480.0, true)
    h.redraw()
    assert h.speak("page/sample/save/action").contains("Save")
    assert h.click("page/sample/save/action")
    assert h.model.on
}
```

Run `blood test --guard path/to/file_tests.blood` or `blood test --guard -k "button"`. `blood test` exits 2 when no test matches.

## Lookup commands

```sh
blood map --sig --docs 'hero.*'      # every public hero signature with docs
blood show --docs hero.Button        # struct fields, defaults and docs
blood show --sig hero.button         # exact function signature
blood map --sig 'ui.*'               # view/layout primitives
blood guide ui                       # native UI and ui.web contracts
blood guide language                 # full language reference
blood guide ownership                # borrows, moves, linear values
blood guide std                      # stdlib signature card
```

The upstream `llms.txt` and `llms-full.txt` mirror the same public API with runnable examples. Prefer the compiler lookup in a consumer workspace because it matches the locked version exactly.
