---
type: code-node
project: Agent Vault
tags:
  - code-graph
  - agent-vault
---
# Vault Validation

`tools/vault_lint.py` checks note structure, wikilinks, secrecy, prose rules, memory reachability and that every skill note is linked from `Home.md`. It skips companion folders beside skill notes so upstream reference markdown is not linted as vault notes. `tools/style_lint.py` and the unit tests cover the Python tooling, while `tools/sync_skills.py --check` proves exported skills and their companion files match their source notes. The pre-commit hook runs the same checks, so a failed export check usually means the generated `.devin/skills/` files are stale.

## Links

- validates [[Vault Knowledge]]
- verifies [[Skill Sync]]
- checks the exported files used by [[Sprite Stacking Skill]] and [[Roblox Skills]]
