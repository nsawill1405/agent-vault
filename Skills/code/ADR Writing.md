---
name: adr-writing
description: "Use when writing, reviewing, splitting or superseding an ADR: keep one decision, its context and consequences compact."
type: skill
tags:
  - skill
  - architecture
source: "https://github.com/Robbie-Palmer/hq/blob/main/.agents/skills/adr-writing/SKILL.md"
author: Robbie Palmer
---

# ADR writing

Record one architecturally significant choice and why it fit this project at
the time. A choice may adopt a group of technologies as one cohesive solution
when the parts have little value on their own.

Current ADR guidance favors a short, immutable record of one decision, its
context, and its consequences. Put the outcome and decisive reasons before
supporting detail. See
[Martin Fowler's 2026 summary](https://martinfowler.com/bliki/ArchitectureDecisionRecord.html)
and the [ADR GitHub organization](https://adr.github.io/).

## Core rules

- Record one architecturally significant choice and why it fit this project at that time. Lead with the outcome and decisive reasons.
- Inspect the project's local ADR contract first (index, existing ADRs, schema, commands). Follow its naming, statuses, links and task runner; use the next monotonic number.
- Keep product vision, generic technology explanations and routine implementation steps out of the ADR. Keep one decision per ADR unless parts are delivered, assessed or reversed together.
- Use the shortest record that preserves the decision logic: `Context`, `Decision`, `Consequences`, plus `Alternatives` or acceptance criteria only when they add real value. Link volatile facts to current primary sources.
- `tech_stack` lists only catalogable technologies newly introduced to this project's stack, not existing dependencies, incidental tools or rejected options.
- Links point backward in time only. Never rewrite an accepted ADR; supersede it with a later record and `supersedes` metadata.
- Run the repository's prescribed content validation before finishing.

## Guide map

| File | Read when |
| --- | --- |
| `references/guide/01-contract-and-boundary.md` | Inspecting the local contract, deciding what belongs in an ADR, scope and boundary rules. |
| `references/guide/02-write-record-and-tech-stack.md` | Choosing sections, writing the record, `tech_stack` adoption metadata rules and an example. |
| `references/guide/03-time-order-and-checklist.md` | Ordering a batch, superseding old ADRs, backward link rules and the draft checklist. |
