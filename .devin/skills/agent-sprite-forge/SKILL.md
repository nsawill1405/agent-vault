---
name: agent-sprite-forge
description: "Use when generating or processing 2D game art such as sprites, character animation, sprite sheets, tile maps, parallax backgrounds or engine exports. Sets up and routes work through the external Agent Sprite Forge toolbelt instead of vendoring or rewriting its pipeline."
triggers:
  - user
  - model
allowed-tools:
  - read
  - grep
  - glob
  - exec
---
# Agent Sprite Forge

Use the external toolbelt at [0x0funky/agent-sprite-forge](https://github.com/0x0funky/agent-sprite-forge). Do not vendor its skills or scripts into the target project or this vault. The upstream skill files are the command reference; this note is the router and setup procedure.

Use it for generated 2D game art. Do not use it for 3D models, textures or materials. William prefers FormFrame for models and TextureCraft for textures and materials.

## Set up

1. Keep one sparse checkout under the repos folder:

```bash
git clone --filter=blob:none --sparse https://github.com/0x0funky/agent-sprite-forge.git "$HOME/repos/agent-sprite-forge"
git -C "$HOME/repos/agent-sprite-forge" sparse-checkout set skills tools
```

2. Update it with `git -C "$HOME/repos/agent-sprite-forge" pull --ff-only` when the task needs a newer version.
3. Install Python dependencies in a project-local environment, not the system Python:

```bash
python3 -m venv .venv-forge
.venv-forge/bin/pip install -r "$HOME/repos/agent-sprite-forge/requirements.txt"
```

Video work also needs ffmpeg 5.1 or newer. Some web-runtime checks need node. Check those before promising video or browser output.

## Check capability once

Run the doctor from the project root. Pass the host's real media tool names, or `none` when the host has none:

```bash
.venv-forge/bin/python "$HOME/repos/agent-sprite-forge/skills/generate2dmedia/scripts/forge_doctor.py" --host-tools none --save <output>/doctor.json
```

The route order is paid API when a key is configured, then a local signed-in generation tool, then code-drawn art only as an explicit fallback. A configured key counts as consent for API use, but still report the route and cost estimate. Never print a key.

## Pick the upstream skill

Read the matching upstream `SKILL.md` before running commands. Its flags and contracts are the authority.

| Task | Upstream skill |
| --- | --- |
| Master stills, props, icons, FX sheets or engine-ready sprite frames | `skills/generate2dsprite/SKILL.md` |
| Character or creature animation from a still or supplied clip | `skills/video2dsprite/SKILL.md` |
| Maps, tiles, prop packs, parallax or scene plates | `skills/generate2dmap/SKILL.md` |
| Provider routing, keys, spend, resume or capability details | `skills/generate2dmedia/SKILL.md` |
| Code-drawn art explicitly requested or required after `no-route` | `skills/codeart2d/SKILL.md` |

## Working rules

- Characters start with one approved master still. Animate it as one image-to-video clip per action. Sheets are for FX, icons and props, not the default character-animation path.
- Write prompts as files and attach references through the generation tool's real reference input. A path named in prose is not a reference.
- Every tool writes a new output directory. Do not overwrite an accepted bundle; rerun into a new directory and keep the previous accepted output.
- Record the prompt, route, returned model, artifact path or hash, and cost estimate when known. Never claim a generation that did not happen.
- Numeric QC is a gate, not approval. Look at contact sheets, final frames and previews at game size, over light and dark backgrounds, before accepting anything.
- Report every WARN or FAIL check verbatim. Do not say checks passed when a published result carries warnings.
- Validate engine exports inside the target engine before calling them ready. Parse-level export checks do not prove the game draws them correctly.
- Disclose code-drawn output as code-drawn. Never present it as image-model output.
