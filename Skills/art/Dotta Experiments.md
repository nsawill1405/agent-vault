---
name: dotta-experiments
description: "Use when William wants a hi-bit 3D pixel-art weapon, vehicle or object built or changed with Dotta Experiments."
type: skill
tags:
  - skill
  - art
  - threejs
  - webgpu
  - pixel-art
source: https://github.com/aimrdy/dotta-experiments
license: MIT
---

# Dotta Experiments

Build and change single 3D objects in hi-bit style: real 3D models drawn as crisp, detailed pixel art in the browser with WebGPU, Three.js and TSL. The included bases are `katana`, `pistol` and `f35`.

## Start

1. Create a project outside the skill folder:

```sh
node <skill>/scripts/new-project.mjs <folder> "<Name>"
cd <folder>
npm install
npm run dev
```

The dev server is usually `http://localhost:5210`. Use `--with=katana,pistol,f35` to keep only some bases.

2. Read the project's `notes/taste.md`. It records what the user likes and has turned down.
3. Look before changing anything:

```sh
node tools/flat.mjs katana 4
```

That writes `shots/katana-4.png`.
4. Read `references/engine.md`; for the pistol read `references/pistol.md`, and for the jet `references/jet.md`.

## Where things live

Inside the project, objects live in `src/flat/<id>/`:

- `meta.js`: name, menu order, page colour, icon crop
- `model.js`: shape and parts
- `look.js`: colours, metal, surface lines, lighting
- `post.js`: outlines, wall, light shafts, shadow
- `index.js`: floating, turning, zoom, moving parts, views
- `blocks.js` / `cel.js`: block and cel looks
- `petals.js`, `kit.js`, `glow.js`, `sound.js`: object-specific extras

Shared files are `src/flat/switch.js`, `scenes.js`, `stage.js`, `forge.js` and `src/style.css`.

## Common jobs

- **New object:** read `references/new-weapon.md`, then run `node <skill>/scripts/new-weapon.mjs <id> "<Name>" [--from=katana|pistol|f35]`.
- **Movement:** take curves and numbers from `references/motion.md` before inventing any.
- **Check a change:** render several views in one go with `node tools/flat.mjs <id> 4 --pose=...`. Use `--style=1` for blocks and `--style=2` for cel. The jet has `node tools/f35.mjs views` and `play`.
- **Motion or sharpness problem:** `node <skill>/scripts/motion.mjs <id>` measures frame rate, float smoothness and pixel sharpness. Read the motion section of `references/engine.md` first.
- **Windows desktop app:** `npm run app -- <id>` builds and places the exe. It needs Rust.
- **New sounds:** Python with `numpy`, `scipy` and `soundfile`. Finished sounds are included.

## Finish a round

1. Run `node <skill>/scripts/finish.mjs "<what changed>"`. It refreshes stale cover images, opens every object, checks for errors and appends to `notes/changelog.md`.
2. If the user liked, disliked or corrected something, add it to the project's `notes/taste.md`.

Never write into the skill folder. User projects live outside it. The full upstream instructions are in `references/upstream-skill.md`; the upstream licence is in `LICENSE` (MIT).
