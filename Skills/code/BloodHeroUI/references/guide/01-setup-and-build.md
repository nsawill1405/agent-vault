# Setup, manifests and builds

BloodHeroUI `v0.1.2` is built for Blood `0.0.23`. That pairing is tested: the starter app in `templates/` locks, loads, checks, lints and builds natively with Blood `0.0.23`. Blood `0.0.24` rejects `hero` because `ui.motion` was renamed to `motion` and `ui.tokens.ThemeSpec` was removed. Do not mix versions.

## Host requirements

- Blood `0.0.23` with Clang 16 or newer on `PATH` (or `BLOOD_CC`).
- macOS 15+ arm64, Linux x86-64-v3 or Linux arm64. Windows is experimental and needs Clang, `lld-link`, MSVC build tools and the Windows SDK.
- Native Linux builds also need XCB, xkbcommon, Wayland headers, FreeType, HarfBuzz, Fontconfig, Vulkan and wgpu-native 29. The upstream [platform notes](https://github.com/Porabuild/BloodHeroUI/blob/main/docs/platforms.md) list exact packages.
- Web builds need a Clang with the `wasm32` backend plus a matching `wasm-ld`, and Node.js 26 for `scripts/check_wasm.mjs`. Apple Clang on macOS cannot target `wasm32-unknown-unknown`. Install `brew install llvm lld` and set `BLOOD_CC=/opt/homebrew/opt/llvm/bin/clang` and `BLOOD_WASM_LD=/opt/homebrew/opt/lld/bin/wasm-ld` (`/usr/local/opt/...` on Intel Macs).
- FFmpeg is only needed for `hero.capture` video output.

Install the pinned compiler once:

```sh
blood toolchain install 0.0.23
blood toolchain list
```

Write `toolchain: "0.0.23"` into `package.blood` yourself (the templates already do). On a machine whose default compiler is `0.0.24`, `blood toolchain use 0.0.23` refuses with `toolchain 0.0.23 is older than the minimum allowed checkout pin 0.0.24`, even with no pin present. When running outside the BloodHeroUI workspace, also set `BLOOD_TOOLCHAIN=0.0.23` so the `0.0.23` compiler accepts the checkout pin:

```sh
export BLOOD_TOOLCHAIN=0.0.23
export BLOOD_DB="$(mktemp -d)/store"
export BLOOD_JOBS=3 BLOOD_THREADS=3
```

Keep `BLOOD_DB` outside the project. The package cache defaults to `~/.cache/blood/v1/pkgs` on macOS and Linux. Set `BLOOD_TOOLCHAIN_AUTO=1` to let a missing pinned toolchain download without prompting; without it the compiler refuses to download in CI or under agents.

## Standalone manifests

All manifests pin the same BloodHeroUI tag in `hero.core`, `hero.theme` and `hero` (plus `hero.scene` or `hero.capture` when used). When upgrading, change every `v0.1.2` together and run `blood pkg lock`.

### Desktop application

```blood
Package {
    name: "sample_app"
    toolchain: "0.0.23"
    entry: "sample_app.main"
    deps: [
        Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
        Dep { name: "ui.app", source: .Blood, allow_ffi: true }
        Dep { name: "hero.core", source: .Git { url: "https://github.com/Porabuild/BloodHeroUI.git", tag: "v0.1.2", path: "packages/core" } }
        Dep { name: "hero.theme", source: .Git { url: "https://github.com/Porabuild/BloodHeroUI.git", tag: "v0.1.2", path: "packages/theme" } }
        Dep { name: "hero", source: .Git { url: "https://github.com/Porabuild/BloodHeroUI.git", tag: "v0.1.2", path: "packages/components" } }
    ]
}
```

`ui.app` is only for the `ui.app.run` window loop. A library that only draws `hero` views can drop `ui.app`; `hero` itself grants the official `ui` dependency and relayout callback.

### Core and theme only

No window, FFI or OS capabilities:

```blood
Package {
    name: "colors"
    toolchain: "0.0.23"
    entry: "colors.main"
    caps: []
    deps: [
        Dep { name: "hero.core", source: .Git { url: "https://github.com/Porabuild/BloodHeroUI.git", tag: "v0.1.2", path: "packages/core" } }
        Dep { name: "hero.theme", source: .Git { url: "https://github.com/Porabuild/BloodHeroUI.git", tag: "v0.1.2", path: "packages/theme" } }
    ]
}
```

### Hostless interaction test

Use `hero.scene.Harness` to test layout, hit targets, focus and semantics with no OS window:

```blood
Package {
    name: "controls"
    toolchain: "0.0.23"
    entry: "controls.main"
    caps: []
    deps: [
        Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
        Dep { name: "hero.scene", source: .Git { url: "https://github.com/Porabuild/BloodHeroUI.git", tag: "v0.1.2", path: "packages/scene" } }
    ]
}
```

In a standalone project, `test_deps` needs the full source too: `test_deps: [Dep { name: "hero.scene", source: .Git { url: "https://github.com/Porabuild/BloodHeroUI.git", tag: "v0.1.2", path: "packages/scene" } }]`. The short `Dep { name: "hero.scene" }` form only works inside the upstream workspace.

### Native capture and screenshots

`hero.capture` opens a real GPU window, runs scripted input, saves PNGs and records video. It needs FFI and four capabilities:

```blood
Package {
    name: "hello"
    toolchain: "0.0.23"
    entry: "hello.main"
    deps: [
        Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
        Dep { name: "hero.core", source: .Git { url: "https://github.com/Porabuild/BloodHeroUI.git", tag: "v0.1.2", path: "packages/core" } }
        Dep { name: "hero.theme", source: .Git { url: "https://github.com/Porabuild/BloodHeroUI.git", tag: "v0.1.2", path: "packages/theme" } }
        Dep { name: "hero", source: .Git { url: "https://github.com/Porabuild/BloodHeroUI.git", tag: "v0.1.2", path: "packages/components" } }
        Dep { name: "hero.scene", source: .Git { url: "https://github.com/Porabuild/BloodHeroUI.git", tag: "v0.1.2", path: "packages/scene" } }
        Dep { name: "hero.capture", source: .Git { url: "https://github.com/Porabuild/BloodHeroUI.git", tag: "v0.1.2", path: "packages/headless" }, allow_ffi: true, caps: [.Env, .Fs, .Process, .Stdio] }
    ]
}
```

Do not add these grants to ordinary app manifests. Only the capture entry point needs them.

### Web application

The web tier keeps the same `hero` deps and adds `ui.web`:

```blood
Package {
    name: "site"
    toolchain: "0.0.23"
    entry: "site.main"
    deps: [
        Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
        Dep { name: "ui.web", source: .Blood }
        Dep { name: "hero.core", source: .Git { url: "https://github.com/Porabuild/BloodHeroUI.git", tag: "v0.1.2", path: "packages/core" } }
        Dep { name: "hero.theme", source: .Git { url: "https://github.com/Porabuild/BloodHeroUI.git", tag: "v0.1.2", path: "packages/theme" } }
        Dep { name: "hero", source: .Git { url: "https://github.com/Porabuild/BloodHeroUI.git", tag: "v0.1.2", path: "packages/components" } }
    ]
}
```

The gallery's own `gallery/package.blood` is the only fully tested web manifest today. It also includes `ui.tokens`, `ui.app`, `color`, `image`, `hero.scene` and `hero.capture` because it ships a desktop runner and test/capture paths. A consumer web app starts from the entries above plus whatever its own code uses, and the web bundle still comes from the upstream gallery tooling until you wire your own host; see `03-websites-and-wasm.md`.

## Project commands

From the project root:

```sh
blood pkg lock          # resolve Git deps and write package.lock
blood pkg fetch         # download deps without loading (optional)
blood load .            # bind the checkout and check namespaces
blood check             # typecheck and ownership
blood lint              # zero findings required
blood run               # run entry
blood build sample_app.main -o sample-app
blood test --guard      # guard tests; add a path or -k filter to focus
```

The upstream gallery adds `python3 scripts/build_wasm.py`, `python3 scripts/build_release.py gallery.main -o gallery-app` and `blood test --guard` in its CI. Consumers do not need the gallery scripts for a native app.

## Starter files

Copy `templates/package.blood` and `templates/main.blood` into a new directory, then run the project commands. The template is the README sample with the toolchain pin added; it was verified with Blood `0.0.23` (`ok: load`, `ok: check`, `ok: 0 lint findings`, native build succeeded).

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| `pins Blood 0.0.23, which is older than the minimum allowed checkout pin 0.0.24` | Set `BLOOD_TOOLCHAIN=0.0.23` for the command, or run inside a workspace whose `workspace.blood` pins `0.0.23`. |
| `ui.motion.GLIDE is not bound; renamed to motion.GLIDE in 0.0.24` or `ui.tokens.ThemeSpec` errors | You are compiling with Blood `0.0.24`. Install and select `0.0.23`. |
| `[load] rejected unbound_name ...` inside `.blood/pkgs/...` | Stale or mixed package tags. Keep all `hero` deps on one tag, then `blood pkg lock` and `blood load .`. |
| `.blood/` appears in the project | `BLOOD_DB` is unset or inside the project. Point it at a directory outside the checkout. |
| `blood build` cannot find Clang | Install Clang 16+ and set `BLOOD_CC` if it is not on `PATH`. |
| `cannot target wasm32-unknown-unknown: its LLVM build does not include the wasm32 WebAssembly backend` | Apple Clang cannot build Wasm. On macOS run `brew install llvm lld` and set `BLOOD_CC` and `BLOOD_WASM_LD` to the Homebrew paths. |
| Web build fails on `wasm-ld` or Node | Install the Wasm linker and Node.js 26; run the build from the BloodHeroUI checkout with the pinned compiler. |
