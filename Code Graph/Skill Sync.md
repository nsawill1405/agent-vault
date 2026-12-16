---
type: code-node
project: Agent Vault
tags:
  - code-graph
  - agent-vault
---
# Skill Sync

`tools/sync_skills.py` discovers skill notes recursively at `Skills/<category>/<Title>.md` and skips notes under underscore names and every companion folder (`Skills/<category>/<Title>/` beside a note with the same stem). Each note's `name` and `description` frontmatter is validated and rendered to `.devin/skills/<name>/SKILL.md` with YAML-safe quoting. Every file in the companion folder (references, scripts, templates, assets) is copied unchanged next to `SKILL.md`. `--check` compares both rendered notes and companion files, and the writer prunes stale files inside managed skill folders. Notes inside companion folders never count as skills. A second owner of skills is not supported; agent-vault is the only skill source.

## Links

- exports [[Vault Knowledge]]
- is checked by [[Vault Validation]]
- packages the helper files used by [[Sprite Stacking Skill]] and [[Roblox Skills]]
