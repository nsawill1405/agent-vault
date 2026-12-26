---
name: bloodheroui
description: "Use when making websites, web UIs or apps: build them in Blood with BloodHeroUI, including setup, UI code, Wasm build and checks."
type: skill
tags:
  - skill
  - web
  - ui
  - blood
source: "https://github.com/Porabuild/BloodHeroUI"
license: "Apache-2.0"
---

# BloodHeroUI and Blood

BloodHeroUI is the HeroUI v3 design system for the Blood language: 69 typed controls, 245 Lucide icons and seven presets for macOS, Windows, Linux and the web. For a new website or web UI, use Blood and BloodHeroUI instead of React or hand-written HTML/CSS (stated by William). Use this skill when asked for a website, web app or desktop UI, or when a project already has `package.blood`.

Upstream is the authority: [Porabuild/BloodHeroUI](https://github.com/Porabuild/BloodHeroUI) at `v0.1.2`, built for Blood `0.0.23`. Do not install the upstream `blood-heroui` skill as well; this note and its guide are the vault copy. Plain-text references: `https://porabuild.com/bloodheroui/llms.txt` (signatures), `llms-full.txt` (a runnable app per component) and `agent-files/installation.md` (manifests).

## 1. Pin Blood 0.0.23

`v0.1.2` fails on Blood `0.0.24` because `ui.motion` was renamed. Run:

```sh
blood toolchain install 0.0.23
export BLOOD_TOOLCHAIN=0.0.23
export BLOOD_DB="$(mktemp -d)/store" BLOOD_JOBS=3 BLOOD_THREADS=3
```

Write `toolchain: "0.0.23"` in `package.blood`; on a `0.0.24` default, `blood toolchain use 0.0.23` refuses that pin. Keep `BLOOD_DB` outside the project. `blood guide ui`, `language`, `packages`, `ownership` and `testing` hold the compiler's contracts.

## 2. Start from the templates

Copy `templates/package.blood` and `templates/main.blood` into a new project. The manifest pins all three `hero` packages (`hero.core`, `hero.theme`, `hero`) to `v0.1.2`. Add `Dep { name: "ui.web", source: .Blood }` for web, `hero.scene` with its Git source for hostless tests, and `hero.capture` (`allow_ffi: true`, `caps: [.Env, .Fs, .Process, .Stdio]`) for native capture. Full manifests: `references/guide/01-setup-and-build.md`. Run `blood pkg lock && blood load . && blood check && blood lint && blood run`.

## 3. Write the app in Blood

No imports; qualified names resolve directly. State lives in a model, `draw` reads it, `on` mutates it. The full starter is `templates/main.blood`; the drawing core:

```blood
priv fn draw(s: Model, mut v: ui.View<Msg>) {
    let t = s.theme
    hero.page(mut v, "page", t) { mut v =>
        v.col("sample", ui.Box { w: .Fixed(360.0), gap: 12.0, align: .Center }) { mut v =>
            hero.button(mut v, "save", if s.on { "Saved" } else { "Save" }, t, hero.Button { icon: .Some(.Check) }, Msg.Act)
        }
    }
}
```

Rules: stable keys; `move Msg` once; resolve `Theme` outside `draw` (web brand palette is `Theme.skin(.Dark, .BloodRed)`, native `.light()`/`.dark()` default blue); `hero.core.Color` is a role, `hero.core.RgbaColor` converts through `hero.ink`; overlays go last in the root stack and dismiss through `hero.OverlayState`; effects stay in the app. Language cheat sheet: `references/guide/02-blood-language.md`. Component patterns: `references/guide/04-components-and-patterns.md`.

## 4. Build a website

The same `hero` code compiles to a zero-import Wasm module hosted by `ui.web` plus a JS/WebGPU runtime. The upstream gallery is the only working reference; there is no separate web starter. Read `references/guide/03-websites-and-wasm.md` first. Inside a `v0.1.2` checkout, with Blood `0.0.23` and a wasm32-capable Clang/LLD:

```sh
python3 scripts/build_wasm.py --out dist/wasm32-web
node scripts/check_wasm.mjs dist/wasm32-web
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist/wasm32-web
```

Apple Clang has no wasm32 backend: on macOS run `brew install llvm lld` and set `BLOOD_CC`/`BLOOD_WASM_LD` (paths in the web guide). Compile step: `blood build gallery --emit cdylib --target wasm32-unknown-unknown -o surface.wasm`. Do not copy raw `ui.web` JS without the adaptations in `scripts/build_wasm.py`. Deploy all 16 bundle files, including `atlas.js`, `frost.js`, `inter-latin.woff2`, `ui.wgsl` and `NOTICE.txt`.

## 5. Verify

Run `blood check`, `blood lint` (zero findings), `blood test --guard` and `blood build <entry> -o <out>`. Use `hero.scene.Harness` (model must implement `ui.App<Msg>`) for layout, pointer, Tab, arrow, Escape and disabled checks. For any visual change, inspect a real screenshot or the served page in light and dark. Never claim the UI works from `blood check` alone.

Companion files: `references/guide/` (setup, language, web, components), `references/upstream-skill.md`, `templates/`, `LICENSE`.
