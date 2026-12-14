---
name: code-graph
description: "Use when working in any project, and always when the project folder contains a Code Graph vault. Each project gets its own vault of notes per system, wikilinked by how they interact - agents read it for orientation, write it themselves, and maintain it as they work."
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

Every project carries its own Obsidian vault inside its own folder: `<project root>/Code Graph/`. Open that folder as a vault in Obsidian and the graph view shows how the project actually wires together. The notes are systems and features, not files - `Hit Marker`, not `Crosshair.luau` - and they wikilink to each other wherever systems interact.

Agents write these notes themselves. Never generate them with a script: the value is an agent's judgement about what a system is for and which connections matter, and mechanical scans produce noise.

AEL is mandatory alongside the graph, not a replacement for it. Follow [[AEL Architecture]] for `.ael/`. AEL owns machine-checkable ownership, forbidden dependencies, and contracts. Code Graph owns judgement, behavior, traps, debugging knowledge, and cross-system orientation that AEL cannot check mechanically. When architecture changes, update both in the same session.

## Using a graph that exists

Whenever you work inside a project folder, check for `Code Graph/` at its root first. If it is there, use it:

- Read the hub note and the nodes for the systems near your task before reading code. The nodes tell you which connections matter, so you search with a map instead of wandering.
- Trust nodes as orientation, not gospel. When code and a node disagree, the code is right - and you fix the node in the same session.
- Update the nodes for every system you touch. That is not extra work bolted onto the task, it is part of finishing it.

## When a project has no graph yet

Bootstrap it the first time you do real work in that project:

1. Create `Code Graph/` in the project root. Before doing so in a synced or watched folder, check the folder is not going to be picked up by whatever syncs or builds the project.
2. Write the hub note, named after the project, with `type: index`, listing the nodes that exist so far.
3. Write nodes for the systems you actually understand from the work at hand. Five honest nodes beat thirty shallow ones. The graph grows every session after.

## Writing nodes

- One node per system or feature a user would recognise by name: Hit Marker, Boat Carry, Rare Entity Styles. Not one per file. When a node grows past comfortable, split it and link the parts.
- Plain names, no project prefix needed: each project vault stands alone, so names only need to be unique inside it.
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

## Routine maintenance

Per-touch updates drift anyway, so every so often - when a session is quiet, when a node felt wrong, or when the project has had a burst of change - do a maintenance sweep of the whole vault:

1. Check every wikilink still resolves and every link still describes a real connection. Rename or delete what rotted.
2. Compare the node list against the project. Systems added since the last sweep need nodes; systems deleted since need theirs removed and their backlinks cleaned.
3. Read each node's summary against the code it describes. Fix drift on the spot.
4. Split nodes that grew unwieldy, merge ones that turned out to be the same system.
5. Update the hub note's system list last so it matches the final state.

A sweep is small when it happens often. Report what you corrected so the user can see the graph converging instead of just growing.

## Related

- [[Compound Memory]]
- [[Writing Skills]]
- [[Memory Index]]
