# Websites and the Wasm build

BloodHeroUI has one web path today: the gallery in the upstream repo. Its model, `draw` and `on` code are Blood; `ui.web` projects the same scene into a zero-import Wasm module; a JavaScript host renders that module with WebGPU (or Canvas 2D as fallback) and maintains real HTML inputs for accessibility and text editing. There is no `blood new --web` starter. For a custom BloodHeroUI website, start from the upstream gallery at `v0.1.2` and replace its model/draw with your app while keeping the browser contract.

## What runs where

```text
main.blood / model.blood / pages.blood  (Blood, hero.* components)
        |
        v
gallery/web.blood  --exports-->  surface.wasm  (blood build --emit cdylib --target wasm32-unknown-unknown)
        |                              |
        |                       window.js + host.js + render.js + abi.js + editor.js + trap.js
        |                       atlas.js (WebGPU text) + frost.js (backdrop blur) + ui.wgsl
        v                              |
gallery/browser/index.html + gallery.css + bridge.js  -->  browser
        ^
        +-- inter-latin.woff2 (Inter v21 Latin, weights 100-900), NOTICE.txt, bundle.json
```

- `hero` components draw into `ui.web.Surface<Msg>` exactly as they draw into a desktop view. `ui.web` turns each frame into typed planes (quads, strokes, text runs, glyphs, icons, clips, controls, names, surfaces).
- `gallery/web.blood` owns the C ABI exports and a small `State { model, surface }` stored behind a `u64` handle.
- The JS host loads `surface.wasm`, calls `open_surface`, forwards pointer/keyboard/IME/resize/accessibility events through `step_surface`, commits edits with `edit_surface`, reads frame planes with `read_surface_*`, and renders them. `bridge.js` is the gallery page controller: URL query parsing, theme button, embedded postMessage API and fallback image.
- WebGPU is required for the full renderer; when WebGPU setup fails, `host.js` falls back to Canvas 2D with CSS blur and `bridge.js` can show a fallback image. A browser without Wasm cannot run the app.

## Reference build (BloodHeroUI checkout)

Use Blood `0.0.23` and keep the store outside the checkout:

```sh
git clone --branch v0.1.2 https://github.com/Porabuild/BloodHeroUI.git
cd BloodHeroUI
export BLOOD_TOOLCHAIN=0.0.23
export BLOOD_DB="$(mktemp -d)/store" BLOOD_JOBS=3 BLOOD_THREADS=3
# macOS only: Apple Clang cannot target wasm32
brew install llvm lld
export BLOOD_CC=/opt/homebrew/opt/llvm/bin/clang
export BLOOD_WASM_LD=/opt/homebrew/opt/lld/bin/wasm-ld
blood pkg fetch
blood load .
python3 scripts/build_wasm.py --out dist/wasm32-web
node scripts/check_wasm.mjs dist/wasm32-web
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist/wasm32-web
```

On an Intel Mac the Homebrew paths are `/usr/local/opt/llvm/bin/clang` and `/usr/local/opt/lld/bin/wasm-ld`. Without a wasm-capable Clang the build fails with `cannot target wasm32-unknown-unknown: its LLVM build does not include the wasm32 WebAssembly backend`.

Open `http://127.0.0.1:8000/`. Useful query parameters:

- `?accent=blood-red` (default on the web), `default-blue`, `emerald`, `rose`, `amber`, `violet`, `cyan`.
- `?theme=dark` or `light`.
- `?component=button&embed=1&theme=dark` for a focused component; `?tile=button`, `?state=select-open`, `?category=forms` select other gallery scenes.
- `?disabled=1`, `?pending=1`, `?invalid=1`, `?vibrant=1`; `l`, `c`, `h`, `radius`, `borderWidth` for theme overrides.

`scripts/build_wasm.py` runs:

```sh
blood build gallery --emit cdylib --target wasm32-unknown-unknown -o surface.wasm
```

and then stages the browser runtime from the locked `ui.web` package (`abi.js`, `editor.js`, `host.js`, `render.js`, `trap.js`, `window.js`), `ui.wgsl` from the locked `ui` package, `gallery/browser/*`, `assets/inter/inter-latin.woff2`, `NOTICE` plus the font licence, and `bundle.json`.

`node scripts/check_wasm.mjs dist/wasm32-web` is gallery-specific: it imports `window.js`, `atlas.js`, `frost.js`, `abi.js`, reads `../gallery/scenes.blood`, and exercises all 182 gallery scenes. It will not pass unchanged against a custom site.

## The 16-file web bundle

Deploy the whole folder, not just `surface.wasm`:

| File | Job |
| --- | --- |
| `index.html` | Page shell: `#semantics`, `#surface` with `#back`/`#labels` canvases and `#access`, `#loading`, `#fallback`; loads `bridge.js` as a module. |
| `gallery.css` | Layout, canvas stacking, fallback and responsive stage styles. |
| `bridge.js` | Gallery page controller: scene selection, theme button, resize observer, `postMessage` protocol, fallback. |
| `surface.wasm` | Your Blood app compiled as a cdylib. Zero imports. |
| `window.js`, `host.js`, `render.js`, `abi.js`, `editor.js`, `trap.js` | `ui.web` JS runtime, adapted for BloodHeroUI. |
| `atlas.js`, `frost.js` | WebGPU text atlas and backdrop frost filter. |
| `ui.wgsl` | Blood UI shader source used by the renderer. |
| `inter-latin.woff2` | Inter v21 Latin variable font. Desktop apps use native system fonts. |
| `NOTICE.txt` | Upstream notices plus the Inter OFL licence. Keep it with the bundle. |
| `bundle.json` | Content stamp and Wasm byte size. |

## Why the adaptations matter

Blood `0.0.23`'s raw `ui.web` JS host is not enough for BloodHeroUI. `scripts/build_wasm.py` patches it before staging. The patches cover:

- Multiline text fields projected as `textarea` and marked with a reserved bit; passive labels and decorative nodes excluded from controls; `aria-invalid`, `aria-expanded`, `aria-busy` and checkbox/radio/switch roles.
- Gallery configuration: `configure(options)` and `studio()` calls into `bloodhero_configure`, `bloodhero_theme` and `bloodhero_studio`; theme, accent and focus RGB round-tripping back to the browser.
- WebGPU text and shape ordering: glyphs draw in the same band as shapes instead of copying the presentation canvas, with `atlas.js` and `frost.js`; the Canvas 2D fallback uses `paintLines` and CSS blur.
- Input fixes: arrow/Enter handling outside textareas, Cmd/Ctrl+K, focus admission when the host updates `activeElement` first, resizing and density limits for magnified tiles.

If you copy raw files from `~/.cache/blood/v1/pkgs/.../js/` or the toolchain's `ui.web` package without `build_wasm.py`, you lose these fixes. Reuse `scripts/build_wasm.py` or port its `adapt_window`, `adapt_host`, `adapt_render` and `gpu_text` replacements with your own module path.

## ABI exported by `gallery/web.blood`

All exports use `u64` handles and `u32` plane lengths. JS passes `u64` as `BigInt`.

- `open_surface(width: f32, height: f32, reduced: bool) -> u64`: opens a `ui.web.Surface<Msg>`, reserves motion, builds initial state.
- `close_surface(handle: u64) -> bool`: drops the state.
- `step_surface(handle, now_ns, kind, mods, a, b, mut header: [u32]) -> u32`: routes one host event and writes the frame header. `header` is a `u32` plane the JS host reads.
- `edit_surface(handle, id, time_ns, basis, command, anchor, caret, data: [u8]) -> bool`: commits a revision-checked text edit for a focused field.
- `read_surface_text`, `read_surface_quads`, `read_surface_tris`, `read_surface_icons`, `read_surface_runs`, `read_surface_glyphs`, `read_surface_strokes`, `read_surface_images`, `read_surface_clips`, `read_surface_controls`, `read_surface_names`, `read_surface_surfaces` `(handle, mut out) -> u32`: copy the last committed frame plane into caller storage.
- `bloodhero_configure(handle, bytes: [u8]) -> bool`: applies a JSON configuration patch (scene, dark, accent, theme document fields, disabled/pending/invalid).
- `bloodhero_theme(handle) -> u32`: packed appearance, preset index and focus RGB.
- `bloodhero_studio(handle, mut out: [u8]) -> u32`: serialized resolved theme document for the Theme Studio reply.

`gallery/package.blood` declares the matching FFI symbols: `open_surface`, `close_surface`, `step_surface`, `edit_surface`, `read_surface_*`, `bloodhero_configure`, `bloodhero_theme`, `bloodhero_studio`.

## Bridge messages and embedding

`bridge.js` accepts messages only from `location.origin` and its parent window. For sandboxed embeds it uses a one-use `MessagePort` bound to a 32-hex channel from the URL fragment. Messages use the `bloodheroui:` prefix:

- Parent to frame: `set-theme` (`dark: bool`), `set-theme-doc` (sparse `document` string/object, plus `accent`, `vibrant`, `l`, `c`, `h`, `radius`, `borderWidth`, `reset`; optional integer `request` asks for a `studio` reply), `set-accent`, `set-state` (`disabled`, `pending`, `invalid`), `set-view` (`component`, `tile`, `state`, `category`, optional `theme`).
- Frame to parent: `ready` (`scene`, `renderer`), `accent-changed`, `theme-changed`, `studio` (`request`, `snapshot`), `unavailable`.

Wait for `ready` before sending edits. A view change discards stale field and overlay state but keeps the theme document. No message accepts arbitrary script, filesystem paths or network URLs.

## Building a custom BloodHeroUI website

`bridge.js`, `gallery/web.blood` and `gallery/browser/index.html` are built for the gallery: they hardcode gallery scenes, sizes, snapshots and DOM ids. Reuse the adapted `ui.web` runtime (`window.js`, `host.js`, `render.js`, `abi.js`, `editor.js`, `trap.js`), `atlas.js`, `frost.js`, `ui.wgsl`, the font and the ABI pattern. Expect to fork `web.blood` and write your own small HTML/CSS controller for a custom app.

1. Clone BloodHeroUI at `v0.1.2` into the project (or a sibling checkout). Keep `gallery/` as the working reference while you build.
2. Put your app's model and draw functions in a package (either replace `gallery/model.blood`, `gallery/pages.blood` and `gallery/update.blood`, or add a package and point the build at it). Keep the `State { model, surface }` handle pattern and the exports listed above; the adapted `window.js`/`host.js` call those names. A new web package needs `Dep { name: "ui.web", source: .Blood }` and `ffi: Ffi { symbols: ["open_surface", "close_surface", "step_surface", "edit_surface", "read_surface_*", "bloodhero_configure", "bloodhero_theme", "bloodhero_studio"] }` so its `@export` names are kept.
3. In your `open_surface`, initialize your model with `hero.theme.Theme.skin(.Dark, .BloodRed)` so the first web frame is the brand red. In `step_surface`, keep the theme sync with `hero.kit(theme)` and invalidate when appearance changes, as `gallery/web.blood` does.
4. If you reuse `gallery`, keep its scene registry in sync with `gallery/scenes.blood` or `check_wasm.mjs` will fail. If you add your own package, you can leave `scripts/build_wasm.py` untouched and pass the compiled module with `python3 scripts/build_wasm.py --module path/to/surface.wasm --out dist/wasm32-web`, or change its `blood build gallery ...` entry. Replace `gallery/browser/index.html`, `gallery.css` and `bridge.js` with your own page shell and controller, but keep `gallery/browser/atlas.js` and `frost.js`: the adapted `render.js` imports them. Leave the host adaptation and staging code intact; its exact string replacements fail loudly with `Blood host changed` if the compiler's `ui.web` JS differs, which is the intended guard rather than something to patch around.
5. Build with `python3 scripts/build_wasm.py --out dist/wasm32-web`, serve over HTTP, and verify in a WebGPU-capable browser in light and dark. `check_wasm.mjs` only checks the gallery; for a custom site, check the console, keyboard focus, a text field, an overlay, theme switching and the fallback path yourself.
6. Deploy the whole output folder over HTTPS with `application/wasm` for `surface.wasm`. Do not omit `atlas.js`, `frost.js`, `ui.wgsl`, the font or `NOTICE.txt`.

For a pure static marketing page, remember this is still a Wasm application, not pre-rendered HTML. If the user needs indexable HTML or no-JS content, say so before building and keep any BloodHeroUI demo as a separate embedded interactive piece.

## Hosting and verification notes

- The site must be served over HTTP(S); opening `index.html` from `file://` fails to fetch `surface.wasm`.
- The web build uses `wasm-ld` and Node.js 26 for the checks. `ui.wgsl` must sit next to `index.html` and the JS files.
- `check_wasm.mjs` verifies zero Wasm imports, atlas bounds, band order, text reuse, theme/preset values and Blood Red focus pixels without a browser. Real pixel checks need a WebGPU browser; upstream uses Playwright WebKit (`scripts/browser/check_webgpu.mjs`).
- The web gallery opens in Blood Red. Native `.light()`/`.dark()` presets default to blue; pass `--accent blood-red` to native captures if you want them to match the site.
- For production, upstream stages a verified release archive (`wasm32-web.tar.gz` plus SHA-256) rather than building on the server.
