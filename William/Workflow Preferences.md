---
title: Workflow Preferences
type: profile
tags:
  - william
  - workflow
---

# Workflow Preferences

Part of [[William North]].

## Planning and agents

- Use reasoning efficiently, focusing on what is necessary to solve the task. Build on sound conclusions, prioritize action and verification, and keep both reasoning and final responses concise (stated).
- Keep William informed while working: send short progress messages before and between tool-call streaks so he knows what is happening and what is next, rather than thinking and calling tools silently for long stretches (stated).
- Give William a plan before work starts: steps, order, and what runs in parallel. Keep a task list and show it when planning and reporting progress (stated). See [[Parallel Agents]].
- **Always use subagents (stated, reinforced 2026-12-18).** On every multi-step task, split independent work across parallel subagents with distinct roles (explorer, implementer, reviewer, tester) before starting solo work, and keep spawning them for tests, review, research and docs as work appears. Default to at least one reviewer/tester subagent alongside implementation. Do not work serially alone when a step can be delegated; if a task is genuinely atomic, say why. Read [[Parallel Agents]] before planning.
- Be optimistic about hard tasks and act as if time, usage and context are unlimited. Do not cut work short, rush, lower scope, or warn about running out of context to save budget ("bro you compact, youre fine"). Open your "third eye": look past the obvious fix, notice hidden connections, and suggest the better solution when one appears (stated).
- He asks for features one at a time and expects each finished and working (observed).
- Report what changed in one or two lines, not a long report (observed).

## Tool speed

- Batch independent tool calls in one turn, or run them together in Code Mode `execute` with `Promise.allSettled`, instead of one call per turn. Each extra turn waits on the model again (stated 2026-12-20).
- Put slow work in the background: `background: true` for dev servers, watchers, long test runs and builds, and subagents for long independent tasks. Keep working instead of blocking on them (stated 2026-12-20).
- Prefer one combined command or the repo's check script over several small shell calls. Use the built-in read, edit, glob and grep tools for file work instead of `cat`, `sed`, `find` or `rg` through shell (stated 2026-12-20).

## Knowledge, skills and research

- This vault is the single knowledge base and the single owner of all skills. Record preferences and lessons in `William/`, `Memory/`, or the repo's `AGENTS.md`, never in private memory (stated). Skills live only in `agent-vault/Skills/`; no other skill plugin or directory loads alongside it (stated).
- Search relevant `Memory/` notes and `Skills/` before starting and halfway through, or when the task changes area (stated).
- Use cops (Compact OPerationS) for larger read-heavy tasks where compact output clearly outweighs the extra turns: broad searches across multiple files, long logs, big failing test output or repeated checks with 90%+ output compression. For small focused fixes, one-file edits and quick checks, use the default built-in read/edit tools and ordinary shell commands instead. Batch related reads and edits, and run tests and review together when practical. When using cops, try 119 LOG for a preview, 114 -b FILE:5-9,20 for ranges, 29 NAME for definitions, 51 -u for Git review, 26 for pytest, 53 CMD for a quiet check and 8 WORDS to find a command; use g for numbered searches and g --paths for file lists. Runners put cops, c, numeric IDs and g on PATH with `COPS_PYTEST=1` and `GIT_PROGRESS_DELAY=10`; in a new Python venv install the `cops_pytest_agent` wheel from `/opt/cops` (task containers) or the cops checkout before pytest. Do not spend turns learning commands or unpacking recovery files on tiny tasks (stated).
- Write a skill when a procedure will repeat. See [[Writing Skills]] (stated).
- Before a task, look up the three most popular GitHub skills for it, learn from them and pull ideas and an approach, even for simple work like modelling. See [[GitHub Skill Research]] (stated).
- When asked to check `vault.nsawill.co.uk` (projects, builds, comments, videos, screenshots, PDFs, gallery folders, analytics), authenticate automatically with stored `VAULT_EMAIL` and `VAULT_PASSWORD` and use its JSON API or MCP endpoint. See [[Portfolio Vault]] (stated).
- Keep the GitHub profile README current automatically when projects are added, removed or change. See [[Profile README]] (stated).

## Builds and Roblox projects

- For any requested game, desktop app, Roblox plugin or Unity plugin build, ask whether William wants it gated for `vault.nsawill.co.uk`. If yes, gate desktop builds with Key Gate or use the `Templates/Lock Gate/` template for Roblox/Unity plugins. See [[Vault Build Gating]] (stated).
- For every such build, also ask whether to include session analytics/telemetry. If yes, ask what to track and the sample rate, then use the `Templates/Lock Gate/telemetry/` client posting to `vault.nsawill.co.uk` on exit. See [[Vault Build Analytics]] (stated).
- Keep `AGENTS.md` available in Studio as a `ServerStorage` ModuleScript named `AGENTS.md`. With RuStudio Script Sync, mirror it from disk; otherwise edit the module through MCP. See [[Roblox AGENTS Module]] (stated).

## Testing and done

- Test in the real app, Studio or editor when possible, but never by driving William's desktop with synthetic clicks, keystrokes or focus changes; he works in the background. Use headless rendering, app APIs, MCP servers or a sandbox (stated).
- Before calling work done: run the repo's linter, formatter, type checker and tests; check UI in the real environment headlessly; update the README if behavior or setup changed, and the CHANGELOG if the repo has one.

## Going public or releasing (observed)

- Run a security pass for secrets, tokens, personal paths and notes about private repos.
- Add a README with a pitch, a demo GIF or screenshot, install steps and usage. Add a LICENSE, CI and issue templates if missing.
- Tag a version and write release notes listing user-visible changes.

## README style (stated)

Match `nsawill1405/nsawill1405`: capsule-render header and footer, for-the-badge shields, and a "Made by William North · nsawill.co.uk" footer. Embed demo clips as committed GIFs, not `.mp4` links. Put a hero GIF under the tagline and give each other clip its own section.

## Git and releases

- Small, focused commits with plain messages. Commit each finished change straight away without asking; still do not push unless asked (stated).
- Pull requests by default. Do not push to `main` unless asked. Exception: `Memory/`, `William/` and `Skills/` changes in `agent-vault` go straight to `main` through `tools/sync_vault.py` so every session sees them (stated).
- Never rewrite shared history.
- Merge and release only when William asks, and do not release before he says "release it" (observed). In active build sessions he wants PRs merged as soon as CI and review pass, in dependency order, without waiting to be asked ("dont forget to keep merging") (stated).

## Authorship and attribution (stated)

- Never add Devin or any AI agent as a `Co-Authored-By` trailer.
- Never mention Devin, AI agents, session links, "Requested by", badges or "Generated with" footers in commit messages, PR titles, PR descriptions, code comments or docs. Strip any footer a tool appends to a PR.
- Write commits, PRs and comments in William's voice, using his git identity.
- If a `Co-Authored-By: Devin AI` trailer lands on `main` anyway, leave it. Do not force-push `main` to remove it (stated).

## Visual and project style (stated)

- After building or changing Roblox geometry, run [[Roblox Z Fighting]] in Studio, fix overlaps and scan again before handoff.
- Record style choices William makes for a game or project (palette, layout, typography, UI patterns, art direction) in `Memory/` or that repo's `AGENTS.md` so later sessions reuse them.
- Characters move with ready-made animation clips. He had a finished procedural walk, sprint, idle and crouch scrapped because he hated the look (stated).
- Keep a consistent style within each project (including sub-sites and screens) unless William asks for a different look.
- When he asks for new UI styles, design from the art made in that thread and whatever he names. Do not go looking for the game in his open Studio place or other threads. He stopped a session for reading the wrong game's UI (stated).

## Asset production (stated)

- When William asks for a model, ask whether to use Meshy (AI generation, spends credits) or build it without Meshy using Baku/Three.js.
- If he asks for self-made models or says not to use Meshy, use Baku for Blender/GLB mesh work and Three.js for browser/procedural geometry; never call Meshy.
- Use FormFrame instead of Blender for model generation unless William says otherwise; Baku takes precedence when he asks for self-made/Baku models.
- Use TextureCraft for textures and materials.
- Show Roblox armour and accessories on Roblox's real grey R15 block rig, not an invented player model. See [[Roblox avatar wearables]].
- When he links another artist's work as a style reference, match the style with an original theme. Do not copy its textures or skins.

## Local inference (stated)

Prefer MLX over `llama.cpp` on Apple Silicon.

## Organising his files (stated)

When tidying `~/Downloads`, never move folders, even non-git ones. Only loose files get filed into category folders. Git repos are untouchable, and active projects often hide in non-git folders too (e.g. `roblox sea hunter game`).
