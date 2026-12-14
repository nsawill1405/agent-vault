---
title: OpenCode
type: memory
updated: "2026-12-14"
tags:
  - memory
  - agents
---

# OpenCode

- OpenCode loads skills from `~/.config/opencode/skills`, `~/.claude/skills` and `~/.agents/skills` (later sources win), plus every folder in the top-level `skills` array of `~/.config/opencode/opencode.json`. Register `~/Downloads/agent-vault/.devin/skills` there so vault skills load and override an older copy with the same ID.
- `instructions` in `~/.config/opencode/opencode.json` loads `agent-vault/AGENTS.md` and `William/*.md` into every session, and `~/.config/opencode/AGENTS.md` names the vault location. OpenCode does not run the Devin plugin or `hooks.json`, so vault pulls and `sync_vault.py push` are manual in OpenCode sessions.
- OpenCode has no Obsidian MCP server configured. Read and edit vault notes as plain files at `~/Downloads/agent-vault`.

## Related

- [[Agent tooling]]
