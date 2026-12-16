---
type: code-node
project: Agent Vault
tags:
  - code-graph
  - agent-vault
---
# Vault Knowledge

`William/`, `Memory/`, `Skills/` and `Home.md` are the source of truth for agent guidance. Notes use Obsidian wikilinks and YAML frontmatter. Skills are grouped into `Skills/agent/`, `Skills/vault/`, `Skills/code/`, `Skills/roblox/` and `Skills/art/`. Imported skills carry `source` and `license` frontmatter plus their upstream licence in a companion folder. `Home.md` links every skill and the linter rejects an unlinked skill. `William/` notes state each rule once: `William North.md` is the index and detailed rules live in the other five notes. Generated files under `.devin/skills/` are outputs, so edit the source note instead of the exported `SKILL.md`.

## Links

- is exported by [[Skill Sync]]
- is checked by [[Vault Validation]]
- includes the source note for [[Sprite Stacking Skill]] and [[Roblox Skills]]
