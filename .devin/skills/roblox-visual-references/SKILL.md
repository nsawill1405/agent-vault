---
name: roblox-visual-references
description: "Use before designing or building Roblox VFX, animation, cutscenes, maps, lighting or sound, or when a visual task does not fit the Roblox UI Packs or Roblox Thumbnails skills. Search the external roblox-ai reference library, study real examples, and build original work from their layout and composition lessons."
triggers:
  - user
  - model
allowed-tools:
  - read
  - grep
  - glob
  - exec
---
# Roblox visual references

Use the external library at [isaiahagi/roblox-ai](https://github.com/isaiahagi/roblox-ai). It is a reference library, not an asset pack. Do not vendor it into a game or into this vault.

## Route UI and thumbnail work first

- For Roblox interfaces, HUDs, menus, shops, inventories, buttons or UI icons, use [[Roblox UI Packs]] before searching this library.
- For Roblox thumbnails, game icons, store images, listing images or ad creatives, use [[Roblox Thumbnails]] before searching this library.
- Use this library for the remaining visual work: VFX, animation, cutscenes, maps, lighting and sound. Also use it when William explicitly asks for broader reference research beyond UI packs or thumbnail patterns.

## Get the library

1. If there is no checkout, make a sparse one under the repos folder:

```bash
git clone -c core.longpaths=true --filter=blob:none --sparse https://github.com/isaiahagi/roblox-ai.git "$HOME/repos/roblox-ai"
git -C "$HOME/repos/roblox-ai" sparse-checkout set tools skill game-refs x-refs ui-styles
```

2. Add only the collections the task needs: `visual-refs`, `thumbnails`, `logos`, `map-refs`, `motion-references`, `roblox-docs` or `sfx`. The full checkout is over 1 GB.
3. Update an existing checkout with `git -C "$HOME/repos/roblox-ai" pull --ff-only`.

## Search and inspect

Use the MCP tools when they are configured. Otherwise use the CLI through `uv`:

```bash
uv run --project "$HOME/repos/roblox-ai/tools" roblox-refs --root "$HOME/repos/roblox-ai" search pet shop
uv run --project "$HOME/repos/roblox-ai/tools" roblox-refs --root "$HOME/repos/roblox-ai" games horror
uv run --project "$HOME/repos/roblox-ai/tools" roblox-refs --root "$HOME/repos/roblox-ai" posts rain
```

When `uv` is unavailable, use a project-local Python environment instead:

```bash
python3 -m venv .venv-roblox-refs
.venv-roblox-refs/bin/pip install -e "$HOME/repos/roblox-ai/tools"
.venv-roblox-refs/bin/roblox-refs --root "$HOME/repos/roblox-ai" search pet shop
```

Substitute the same runner prefix in the later commands when using the Python environment.

1. Search two or three concrete words, not a whole sentence.
2. Pick three to six promising files. Filenames and folders carry the subject.
3. Open the images directly, or write a contact sheet inside the project's output folder:

```bash
uv run --project "$HOME/repos/roblox-ai/tools" roblox-refs --root "$HOME/repos/roblox-ai" sheet <path1> <path2> <path3> --out <output>/references.jpg
```

4. Before building, write down the layout, type scale, colour roles, shape language and interaction states you are taking from the references.

## Rules

- Build an original version. Take structure and principles; never copy another game's logo, artwork, icons, fonts or exact layout.
- William's house style wins when the project has one. Use the library only for composition and layout ideas.
- Never reuse audio except files under `sfx/cc0-audio/`, which are CC0. Treat every other reference as inspiration unless its own licence says otherwise.
- Ask before `roblox-refs fetch`; downloading creator-post media can add about 1.7 GB. If you only saw a still, do not describe the motion.
- When reporting finished work, name the reference folders or searches used so the next session can retrace them.
