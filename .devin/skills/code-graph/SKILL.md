---
name: code-graph
description: "Use when working in any project. Each project gets a code graph inside the vault - notes per system, wikilinked by how they interact - and agents write and maintain it themselves as they work."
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
# Code graph

Every project gets its own graph space inside this vault: `Projects/<Project Name>/`. The notes are systems and features, not files - `Sea Hunter Hit Marker`, not `Crosshair.luau` - and they wikilink to each other wherever systems interact, so Obsidian's graph view shows how the project actually wires together. Filter the graph to the project folder to see it.

Agents write these notes themselves. Never generate them with a script: the value is an agent's judgement about what a system is for and which connections matter, and mechanical scans produce noise.

## When a project has no graph yet

Bootstrap it the first time you do real work in that project:

1. Create `Projects/<Project Name>/`.
2. Write the hub note `<Project Name>.md` with `type: index`, listing the nodes that exist so far.
3. Write nodes for the systems you actually understand from the work at hand. Five honest nodes beat thirty shallow ones. The graph grows every session after.

## Writing nodes

- One node per system or feature a user would recognise by name: Hit Marker, Boat Carry, Rare Entity Styles. Not one per file. When a node grows past comfortable, split it and link the parts.
- File names start with the project name, like `Sea Hunter Hit Marker.md`, because note names must be unique across the whole vault and every project has a hit marker somewhere.
- Frontmatter needs `type: code-node`, `project: <Project Name>`, and tags `code-graph` plus the kebab-case project tag.
- Body: two or three sentences on what the system does and what an agent most needs to know before touching it - the trap, the invariant, the entry point. Then a `## Links` section.
- Link every system it genuinely interacts with, and say how in a few words: `- feeds hit events to [[Sea Hunter Damage Popups]] through the EntityDamaged remote`. Both directions matter, so add the backlink in the other node's Links section when you create one.
- vault_lint fails on broken links, so only link notes that exist. Write the missing node at the same time or leave the mention as plain text.
- Keep prose in line with [[Unslop]] and the vault rules in [[Compound Memory]].

## Keeping it current

- When you change how two systems connect, update both nodes in the same session.
- When you delete or merge a system, update the nodes that linked to it so links never rot.
- When you learn something the graph gets wrong, fix it on the spot instead of carrying the correction in your head.
- Nodes are short on purpose. If a fact only matters inside one repo and is cheap to rediscover, it belongs in that repo's `AGENTS.md`, not here.

## Related

- [[Compound Memory]]
- [[Writing Skills]]
- [[Memory Index]]
