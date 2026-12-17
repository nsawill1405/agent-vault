---
name: baku
description: "Use when asked to make a 3D model or prop: ask Meshy or self-made Baku/Three.js, and build with Baku when not using Meshy."
triggers:
  - user
  - model
allowed-tools:
  - read
  - edit
  - grep
  - glob
  - exec
---
# Baku 3D models

Baku is William's agent-first headless Blender tool for self-made models: <https://github.com/anomalyco/baku>. Agents write Psychoscript (bpy-style JavaScript) and drive warm Blender sessions through the `ba` CLI or its MCP server.

## Route first

When William asks for a model without naming a route, ask:

> Use Meshy (AI generation, spends credits) or build it yourself with Baku/Three.js (no Meshy)?

- **Self-made or "not Meshy"**: use Baku for Blender/GLB mesh work, or Three.js for browser/procedural geometry. Never call Meshy tools. If Baku is unavailable, fall back to Three.js or the bundled Blender CLI and say which fallback you used.
- **Meshy**: use the Meshy tools after checking credits and getting approval for spend. Do not use Baku for Meshy route unless asked.
- Use TextureCraft for textures and materials unless William says otherwise. FormFrame remains the default for model work when he does not ask for Baku/self-made.

## Using Baku

Check for `ba` first. Install on macOS Apple Silicon, Linux x64 or Windows x64 with the signed installer if missing:

```sh
curl -fsSL https://anoma.ly/release/baku/cli/stable/install | sh
ba --version
```

In a Linux x64 Vault task container without `zstd`, use the companion installer instead: `bash scripts/install-baku.sh` from this skill folder, then add `$HOME/.local/bin` to `PATH`. It shims `zstd` with Node so the official signed installer still verifies and unpacks Baku under `$HOME/.local/share/baku`. If `~/.baku` is not writable (read-only home), set `BAKU_RUNTIME_DIR=/tmp/baku` or another short writable directory. Use a unique session name per task, for example `ba --session vault-<task-id> ...`, and shut down only sessions you created.

1. Read the built-in guide: `ba guide`, then `ba describe <command>` or `ba describe --json` for exact schemas. The installed copy also keeps its skill at `~/.local/share/baku/current/skills/baku` for reference; do not copy it into the vault or add a second skill owner.
2. Open or reset one scene per session, then inspect it. Do not reopen the same `.blend` to inspect it.
3. Edit with `ba --session <name> script script.js --root <dir>` (Psychoscript: `D` is `bpy.data`, `C` is `bpy.context`, no Python). Save snapshots before risky edits.
4. Render stills with `ba render.frame` or `ba render.contact_sheet` to preview several angles, then inspect the images.
5. Export GLB/GLTF/OBJ/STL with the scene or script tools, validate the file in the target viewer, and shut down the session.

Minimal CLI shape:

```sh
ba --session shot script scene.js --root .
ba render.frame --session shot --path still.png
ba render.contact_sheet --session shot --json '{"path":"sheet.png","views":[{"location":[3,-5,2],"target":[0,0,0]},{"location":[-3,-3,2],"target":[0,0,0]}]}'
ba --session shot session.shutdown
```

If the Baku MCP server is configured in OpenCode, use its `session_open`, `script_run`, `render_frame`, `render_contact_sheet`, `session_save` and `session_shutdown` tools through Code Mode instead of the CLI. Keep the session id and return names, counts, paths and warnings.

## Three.js and fallbacks

Containers and Mac hosts include Node.js; Vault task containers have Three.js under `/opt/three/node_modules` (`NODE_PATH=/opt/three/node_modules`, ESM import `/opt/three/node_modules/three/build/three.module.js`) and the Blender CLI. Use Three.js for code-native browser visuals or procedural geometry, not as a replacement for Baku when a Blender scene/GLB is requested. Never use Meshy tools when William asked for a self-made model.
