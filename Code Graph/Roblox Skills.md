---
type: code-node
project: Agent Vault
tags:
  - code-graph
  - agent-vault
---
# Roblox Skills

All Roblox skills live in `Skills/roblox/` and are owned by agent-vault; LihFolk and other skill plugins were removed from skill discovery. Six vault-written skills cover AGENTS modules, z-fighting checks, thumbnails, UI packs, visual references and molded stud-brick creatures.

## Imported packs

- **EL4CTEO/roblox-skills** (MIT): 23 compact engine reference skills, bodies kept verbatim, `LICENSE-EL4CTEO.txt` in each companion folder.
- **SyphoDev-yt/roblox-ai-skills** (free licence, no resale, link source): 8 creation skills (`roblox-vfx`, `roblox-sfx`, `roblox-ui-builder`, `roblox-map`, `roblox-3d-model`, `roblox-animation`, `roblox-cutscene`, `roblox-texture-gen`). Large bodies are routers over `references/guide/`.
- **zriptic/roclicks-skills** (MIT): `roblox-game-pipeline`, `roblox-game-score`, `roblox-trailer`, `roblox-ui-maker`, `roblox-vfx-roclicks`, `roblox-studify`. `roblox-vfx-roclicks` is renamed to avoid colliding with the SyphoDev `roblox-vfx`; `meshlab/` is copied into the pipeline and studify companions.
- **TemporaryLooker22/Stud-UI-Clean-Roblox** (MIT): `stud-ui-clean-roblox`, router over guide files with its kit, examples and screenshots.
- **Frxctured/roblox-vfxmith** (MIT): collapsed into one `roblox-vfxmith` skill whose companion carries `kit/`, `catalog/` and `library/`; upstream six skill docs become `references/guide/01..06`. `archive/`, `gallery/`, `site/` and `feedback/` are intentionally not bundled.

## Rules

- Keep each skill's relative paths valid from its exported skill folder (`.devin/skills/<name>/`).
- Record provenance in `Skills/roblox/_sources.md`, keep upstream licence files beside the skill, and preserve SyphoDev's source link-back requirement.
- Update an upstream pack as a unit and note version changes in `_sources.md`.
- Imported `references/` are excluded from vault lint through the companion-folder rule in [[Vault Validation]].

## Links

- lives in [[Vault Knowledge]]
- is exported by [[Skill Sync]]
- is validated by [[Vault Validation]]
