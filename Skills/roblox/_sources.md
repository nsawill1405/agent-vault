---
title: Roblox skill sources
type: note
tags:
  - roblox
  - skills
  - attribution
---

# Roblox skill sources

All Roblox skills live in `Skills/roblox/`. Six are written for this vault; the rest are imported from free or open-source packs. Each imported skill note carries `source` and `license` frontmatter, and its companion folder carries the upstream licence files.

## Upstream packs

| Pack | Commit / version | Licence | Skills imported | Changes made |
| --- | --- | --- | --- | --- |
| [EL4CTEO/roblox-skills](https://github.com/EL4CTEO/roblox-skills) | `726361be30971bc58076b9fc0d3b71b089c1e54c` (package 1.1.6) | MIT | All 23 engine reference skills: analytics-liveops, architecture, audio, characters-animation, code-review, data-stores, game-systems, input, luau, monetization, networking, npc-ai, open-cloud, performance, physics, security, studio-mcp, teleport-matchmaking, testing, text-chat, tooling, ui, world-building | Bodies kept verbatim. Frontmatter reshaped to the vault schema; descriptions rewritten to trigger-first lines of 150 characters or fewer. Upstream `references/` and `LICENSE` copied into each companion folder (`LICENSE-EL4CTEO.txt`). |
| [SyphoDev-yt/roblox-ai-skills](https://github.com/SyphoDev-yt/roblox-ai-skills) | `cf6891a952c9dff7c6d102fc4fcedac8947bb90c` | SyphoDev Roblox Skills free licence: use and change freely in projects including commercial games; do not sell the skills or a modified copy or put them in a paid bundle; sharing them for free must link back to the SyphoDev YouTube channel as the source | 8 creation skills: `roblox-vfx`, `roblox-sfx`, `roblox-ui-builder` (renamed from `roblox-ui` to avoid colliding with the EL4CTEO skill), `roblox-map`, `roblox-3d-model`, `roblox-animation`, `roblox-cutscene`, `roblox-texture-gen` | Large bodies split into a router note plus numbered `references/guide/` files. Upstream references, scripts, examples, specs, fonts and assets copied intact; `LICENSE-SYPHODEV.txt` and `THIRD_PARTY_NOTICES-SYPHODEV.txt` added to every companion. Setup and `LOCAL.md` instructions made self-contained. Upstream skills not imported: create-roblox-game, game-feasibility, obsidian-brain, roblox-build-orchestrator, roblox-code, roblox-game-health, roblox-game-ideas, roblox-liveops, roblox-market-research, roblox-skills-setup. Source for the licence link-back: <https://www.youtube.com/@SyphoDev>. |
| [zriptic/roclicks-skills](https://github.com/zriptic/roclicks-skills) | `a8b66c1bb9cad59cc7c188a0688e80a0637a9f55` | MIT; `roblox-vfx-roclicks` is adapted from Roqer's skills and also carries `LICENSE-ROQER-SKILLS.txt` in its companion | `roblox-game-pipeline`, `roblox-game-score`, `roblox-trailer`, `roblox-ui-maker`, `roblox-vfx-roclicks` (renamed from `roblox-vfx`), `roblox-studify` (renamed from `studify`) | Support files copied into each companion. `meshlab/` copied into both `roblox-game-pipeline` and `roblox-studify` so each skill is self-contained. Long bodies (`roblox-ui-maker`, `roblox-studify`) split into routers plus `references/guide/`. Paths rewritten to be relative to the skill folder. |
| [TemporaryLooker22/Stud-UI-Clean-Roblox](https://github.com/TemporaryLooker22/Stud-UI-Clean-Roblox) | `7ae67f3f4cf4bd55a597d8f58d81feebb1be7dee` | MIT | `stud-ui-clean-roblox` | Body split into a router plus `references/guide/`. `references/`, `src/`, `examples/` and `assets/screenshots/` copied into the companion with the upstream licence and third-party notices. Upstream README and project file omitted. |
| [Frxctured/roblox-vfxmith](https://github.com/Frxctured/roblox-vfxmith) | `4c21a57273bd04ea91d8f333d0c3f2e6aec3b1f7` (1.0.0-alpha8) | MIT; bundled `LICENSES/VFX-DL.txt` keeps its own terms (games only, keep the licence, never in plugins/tools) | `roblox-vfxmith`, one skill collapsed from the six upstream skills (`vfx`, `vfx-make`, `vfx-replicate`, `vfx-find`, `vfx-study-pack`, `vfx-feedback`) | Six upstream skill docs become `references/guide/01-router.md` to `06-feedback.md`. Companion carries `kit/`, `catalog/`, `library/`, `START.md`, `PACK.md`, `README.md`, `SECURITY.md`, `THIRD_PARTY.md`, `LICENSES/` and `LICENSE-VFXMITH.txt`. `${CLAUDE_PLUGIN_ROOT}` paths rewritten to skill-folder relative paths. `archive/`, `gallery/`, `site/`, `feedback/`, `commands/`, `pack_manifest.csv` and plugin metadata are not bundled; guide text points to bundled alternatives. |

## Vault-written Roblox skills

`Roblox AGENTS Module`, `Roblox Z Fighting`, `Roblox UI Packs` and `Roblox Thumbnails` are adapted from Intelfy's virality skills (`Intelfy-Co/virality-skills`, MIT) where noted in their original source lines; `Roblox Visual References` wraps the external isaiahagi/roblox-ai library. `Roblox Stud-Brick Creatures` is a vault-written style sheet for molded-stud creature collectibles; it prefers the real classic Roblox Studio `studs.dds` tile over modeled pads, and its stud dimensions note the MIT-licensed Flowrpot-Roblox-Skills and RoClicks meshlab sources. The companion folder bundles no third-party images. Their helper scripts live in the companion folders next to their notes.

## Rules for updates

- Update a pack as a unit, keep the licence files and notices, and update the commit in this note and the matching `Code Graph/Roblox Skills.md` node.
- Keep relative paths valid from the exported skill folder (`.devin/skills/<name>/`).
- Do not add another skill source or plugin; agent-vault is the single owner of all skills.
