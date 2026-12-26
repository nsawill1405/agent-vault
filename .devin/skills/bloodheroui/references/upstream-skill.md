---
name: blood-heroui
description: Build and verify Blood desktop or WebAssembly views using BloodHeroUI components, semantic themes, controlled input, Lucide icons and the headless harness.
---

# BloodHeroUI

Use this skill when the app depends on `hero` or the user requests BloodHeroUI. The public namespace is `hero`. Blood resolves qualified names without imports. Use the consumer's toolchain and lockfile. The reference targets 0.0.23.

## Establish the call shape

- Inspect `package.blood`. A typical app consumes `hero.core`, `hero.theme` and `hero` from the same Git tag. The [manifest example](https://github.com/Porabuild/BloodHeroUI#use-the-library) includes the host callback grant.
- Read `blood map --sig --docs 'hero.*'` and `blood show --docs hero.Button` in the consumer workspace. The [short reference](https://porabuild.com/bloodheroui/llms.txt) indexes the components. The [full reference](https://porabuild.com/bloodheroui/llms-full.txt) includes complete apps.
- A minimal app keeps input state in the model and emits into the current view.

```blood
namespace sample_switch

@derive(Copy)
priv enum Msg { Act }
priv struct Model {
    theme: hero.theme.Theme
    on: bool = false
}

priv fn draw(s: Model, mut v: ui.View<Msg>) {
    let t = s.theme
    hero.page(mut v, "page", t) { mut v =>
        v.col("sample", ui.Box { w: .Fixed(360.0), gap: 12.0, align: .Center }) { mut v =>
            hero.switch(mut v, "lights", "Studio lights", s.on, t, hero.Choice { color: .Success }, Msg.Act)
        }
    }
}

priv fn on(mut s: Model, move msg: Msg, mut _cmds: ui.Cmds<Msg>) {
    match msg { .Act => s.on = !s.on }
}

/// Open this example.
pub fn main() -> u8 {
    provide { ui.WindowHost } {
        let model = Model { theme: hero.theme.Theme.skin(.Dark, .BloodRed) }
        ui.app.run("BloodHeroUI", 560.0, 480.0, move model, draw, on)
    }
}
```

## Keep the app in control

Resolve `hero.theme.ThemeDocument` on model changes. `hero.core.Color` describes intent. `hero.core.RgbaColor` is a linear pixel. Convert with `hero.ink` when using a Blood style. For glyphs use `hero.hero_icon` with a named Lucide variant. Supply a real label on the action around a decorative icon.

Use stable keys. Pass `move Msg` once, or a scoped factory when the control emits user input. For lists, keep `hero.Collection` in the model. Call search on query edits and apply its events with the same command sink. A memo revision must cover configuration, callbacks and external row data.

Mount overlays after regular content inside a viewport stack. Record the trigger, call `hero.OverlayState.show` and route every dismissal through `hero.OverlayState.dismiss`. Keep URL opening, network effects and persistence in the application.

## Verify the result

Run a focused guard test. Exercise pointer, Tab, arrow navigation, Escape and disabled behavior as appropriate. For a visual change, inspect a native screenshot in both appearances. Use `hero.scene.Harness` for layout and routing without OS capabilities. Add `hero.capture` for GPU captures, scripts and video. Copy the [tested manifest](https://porabuild.com/bloodheroui/agent-files/installation.md) for your tier. Run `blood check`, `blood lint` and the app build before shipping.
