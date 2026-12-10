---
name: github-skill-research
description: "Use when starting any non-trivial task. Research the three most popular task-related GitHub skill repos, extract their useful rules, and use them to shape the plan."
triggers:
  - user
  - model
allowed-tools:
  - read
  - grep
  - glob
  - exec
---
# GitHub skill research

William's rule: before a non-trivial task, look up the three most popular GitHub skills related to the task, learn from them, and pull ideas and an approach from them. Treat this as input to planning, not as permission to copy text or ignore repo rules.

The top public skill repos share useful habits: small composable instructions, plain triggers, explicit assumptions, short plans, narrow edits, verified outcomes, and review before finishing. Use those habits when judging what is worth taking.

## Steps

1. Name the task in two to five words: the domain plus the deliverable. Examples: "roblox interface", "godot procedural generation", "dotnet rendering".
2. Search GitHub for task-specific skill repos:

   ```bash
   gh search repos '<task words> skills' --sort stars --order desc --limit 10 --json fullName,stargazersCount,description,updatedAt
   ```

   Also search the public skill leaderboard or the web when GitHub search returns generic results. Use `https://www.skillleaderboard.com/` for cross-harness skill repos and `https://www.skillleaderboard.com/agent/devin` for Devin-compatible repos.
3. Pick three repos. They must be related to the task, publicly readable, and contain real skill or agent-instruction files such as `SKILL.md`, `CLAUDE.md`, `AGENTS.md`, or a `skills/` directory. Rank by stars first, then break ties by recent updates and fit. Skip generic prompt lists unless the task is prompt writing.
4. Read the actual instructions, not only the README. Use `gh search code` to find files, then read raw files or clone shallowly when several files matter:

   ```bash
   gh search code 'SKILL.md repo:<owner>/<repo>' --limit 10
   git clone --depth 1 --filter=blob:none https://github.com/<owner>/<repo> /tmp/<repo>-skills
   ```

   Keep cloned research out of the project repo.
5. Extract only rules that change the work. Write them as a short working brief with these headings:
   - Task interpretation: assumptions, questions and success criteria.
   - Approach: sequence of steps and any parallel split.
   - Quality bar: verification, review and failure modes.
6. Compare the brief with William's rules, the repo's `AGENTS.md`, and the vault. Those local rules win every conflict. Drop anything that adds scope, abstraction or process the task does not need.
7. Use the brief in the plan. Name the three repos in the plan when their ideas materially shape the approach. Do not paste copied text into the repo. Write original code and docs.
8. If the research reveals a durable lesson or procedure, record it through [[Compound Memory]] or [[Writing Skills]] after the work.

## Quick test

The research is useful when it changes at least one concrete decision: the order of work, the success check, a design constraint, a testing method, or a pitfall to avoid. If it does not, say so in one line and proceed.
