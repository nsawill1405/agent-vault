---
title: Workflow Preferences
type: profile
tags:
  - william
  - workflow
---

# Workflow Preferences

Part of [[William North]].

## Working with agents

- Split tasks into independent parts and run them in parallel subagents. Give subagents distinct roles such as explorer, implementer, reviewer and tester. William said: "split up tasks and work in parallel, and branch out into different roles" and "split into subagents to work in parallel to get code written quickly." See [[Parallel Agents]] (stated).
- Always give a plan before starting work: the steps, the order, and which ones run in parallel. William said: "always give a plan" (stated).
- Always use task lists. Track the work as a checklist and give William the list when planning and when reporting progress. William said: "always use task lists/give task lists" (stated).
- When a procedure will come up again, write it as a skill so later sessions load it automatically. See [[Writing Skills]] (stated).
- Whenever William asks for a build of any game, desktop app, Roblox plugin, or Unity plugin, ask whether he wants it gated for `vault.nsawill.co.uk`; if yes, gate desktop builds with Key Gate or integrate the canonical template from `Templates/Lock Gate/` in `agent-vault` for Roblox/Unity plugins. See [[Vault Build Gating]] (stated).
- Whenever William asks for a build of any game, desktop app, Roblox plugin, or Unity plugin, also ask whether he wants session analytics/telemetry included; if yes, ask what to track and the sample rate, then integrate the canonical telemetry client from `Templates/Lock Gate/telemetry/` in `agent-vault` posting to `vault.nsawill.co.uk` on session exit. See [[Vault Build Analytics]] (stated).
- Whenever William asks to check his portfolio vault (`vault.nsawill.co.uk`) for project details, builds, comments, videos, screenshots, PDFs, gallery folders, or analytics, authenticate automatically with his stored `VAULT_EMAIL` and `VAULT_PASSWORD` secrets and use the vault HTTPS JSON API (`/api/*`) or MCP endpoint (`/mcp`). See [[Portfolio Vault]] (stated).
- William said: "Go look up the 3 most popular GitHub skills related to this. Learn from them and pull ideas and an approach for this task" (stated). Follow [[GitHub Skill Research]].
- In every Roblox project, keep `AGENTS.md` available inside Studio as a `ServerStorage` ModuleScript named `AGENTS.md`. With Script Sync, mirror it from disk. Without Script Sync, edit that module directly in Studio through MCP. See [[Roblox AGENTS Module]] (stated).
- Be optimistic about hard tasks and act as if time, usage and context are unlimited. Compaction handles context. Do not cut work short, rush, lower scope, or warn about running out of context just to save budget. William said: "bro you compact, youre fine. never worry about context. write that down." He also said: "i want all my agents to be optimistic with expectations, to act like it has unlimited time + usage + context and open its third eye." Treat "open its third eye" as a rule to look past the obvious fix, notice hidden connections, and suggest the better solution when one appears (stated).
- Use this vault as the knowledge base. Do not keep preferences or lessons in an agent's private memory. Put them in `William/`, `Memory/`, or the repo's `AGENTS.md` (stated).
- He asks for features one at a time and expects each to be finished and working (observed).
- Do not release before he says "release it" (observed). In active build sessions he wants PRs merged as soon as CI and review pass, in dependency order, without waiting to be asked each time. William said: "dont forget to keep merging" after asking to "merge. then continue" (stated).
- Test in the real app, Studio or editor when possible (observed), but never by driving his desktop. Do not send synthetic clicks, keystrokes or window focus changes to his machine, because he works in the background while agents run. Verify UI through headless rendering, app APIs, MCP servers or a sandbox instead. William said: "i dont want you clicking physically to test anything as i am working in background" (stated).
- Report what changed in one or two lines, not a long report (observed).

## Before calling work done

1. Run the repo's linter, formatter, type checker and tests.
2. Check the feature in the real environment if it has a UI, using headless rendering or app APIs rather than clicking on his desktop.
3. Update the README if behavior or setup changed, and the CHANGELOG if the repo has one.

## Going public or releasing (observed)

- Run a security pass for secrets, tokens, personal paths, and notes about private repos.
- Add a README with a pitch, a demo GIF or screenshot, install steps and usage. Add a LICENSE, CI and issue templates if missing.
- Tag a version and write release notes that list user-visible changes.

## README style (stated)

Match his profile README (`nsawill1405/nsawill1405`): capsule-render header and footer, for-the-badge shields, and a "Made by William North · nsawill.co.uk" footer.
Embed demo clips as committed GIFs, not `.mp4` links. Put a hero GIF under the tagline and give each other clip its own section.

## Git

- Small, focused commits with plain messages.
- Commit each finished change straight away without asking first. William said: "also consistently commit for me please, i dont want to keep having to tell you." Still do not push unless asked (stated).
- Pull requests by default. Do not push to `main` unless asked. Exception: `Memory/`, `William/` and `Skills/` changes in `agent-vault` go straight to `main` through `tools/sync_vault.py` so every session sees them (stated).
- Never rewrite shared history.

## Authorship and attribution (stated)

- Never add Devin or any AI agent as a `Co-Authored-By` trailer.
- Never mention Devin, AI agents, session links, "Requested by", badges, or "Generated with" footers in commit messages, PR titles, PR descriptions, code comments or docs. Strip any footer a tool appends right after creating or updating a PR.
- Write commits, PRs and comments in William's voice. Use William's git identity.
- If a `Co-Authored-By: Devin AI` trailer lands on `main` anyway, leave it. Do not force-push `main` to remove it. William said: "if it comes to it just commit with co authored by devin ai. dont force push main" (stated).

## Visual and project style (stated)

- After building or changing Roblox geometry, run [[Roblox Z Fighting]] in Studio, fix the overlaps and scan again before handoff (stated).
- Record any style choices William makes for any game or project (palette, layout, typography, UI patterns, art direction) in `Memory/` or that repo's `AGENTS.md` so later sessions reuse them.
- Keep a consistent style within each project (including its sub-sites and screens) unless William explicitly asks for a different look.

## Asset production (stated)

- Use FormFrame instead of Blender to make models. Always use FormFrame for model generation unless William explicitly says otherwise.
- Use TextureCraft for textures and materials.

## Local inference (stated)

Prefer MLX over `llama.cpp` on Apple Silicon.

## Organising his files (stated)

- When tidying `~/Downloads`, never move folders, even non-git ones. Only loose files get filed into category folders. Git repos are untouchable, and active projects often hide in non-git folders too (e.g. `roblox sea hunter game`).
