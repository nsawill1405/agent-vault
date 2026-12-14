---
type: code-node
project: Agent Vault
tags:
  - code-graph
  - agent-vault
---
# Skill Sync

`tools/sync_skills.py` reads every `Skills/*.md` note, validates its `name` and `description`, and writes `.devin/skills/<name>/SKILL.md` with host tool permissions. The sync only writes `SKILL.md`; packaged scripts, references, licenses and upstream commit markers beside it must be copied and committed deliberately.

## Links

- exports [[Vault Knowledge]]
- is checked by [[Vault Validation]]
- packages the helper files used by [[Sprite Stacking Skill]]
