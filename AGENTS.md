# Instructions for coding agents

This repo is an Obsidian vault: the single knowledge base and single owner of all skills for William North's agents. Agents in his other repos read it and write lessons back.

## Mandatory startup checklist (before planning or editing)

1. William's rules live in `William/`. Read every file there if it is not already in context; they override everything else.
2. Read the current repo's `AGENTS.md`. Follow `Skills/code/AEL Architecture.md`: use its `.ael/` spec before editing, or bootstrap one before substantive work.
3. Read the repo's `Code Graph/` folder if present and follow `Skills/code/Code Graph.md`. AEL owns machine-checked architecture; Code Graph owns judgement, behavior, traps and debugging context.
4. Read `Memory/Memory Index.md`, then only relevant memory notes.
5. Check `Skills/` (`agent`, `vault`, `code`, `roblox`, `art`) and invoke every skill that fits the task.
6. **Use subagents on every multi-step task (standing rule).** Before starting work, split independent slices — implementation, tests, review, research, docs, QA — across parallel subagents with distinct roles and non-overlapping files. Keep spawning them as new work appears. Do not work solo through long tool streaks; see `Skills/agent/Parallel Agents.md`.

## Mid-task checks

- Re-check `Skills/` halfway through or when the task shifts area. Re-check `Memory/` when new technologies, repos or debugging questions appear.
- **Roblox geometry:** run the check in `Skills/roblox/Roblox Z Fighting.md` before handoff. Fix confirmed overlaps, rerun if Studio is available, and report remaining pairs and unsupported geometry. If Studio is unavailable, mark it pending.
- Apply `William/Coding Principles.md` and `Skills/code/Ponytail.md` to code changes; run `Skills/code/Style Linter.md` (`tools/style_lint.py`) on changed code.
- Apply `Skills/code/Unslop.md` to READMEs, docs, commit messages, PR text, vault notes and UI copy.
- Update the repo's `Code Graph/` nodes for every system you touch.
- Record style choices William makes in `Memory/` or the repo's `AGENTS.md`, and keep a consistent style within each project unless he says otherwise.
- Follow `Skills/agent/PR Review Loop.md` when finishing. Record lessons with `Skills/agent/Compound Memory.md`, or write a reusable skill with `Skills/agent/Writing Skills.md`.

Never keep William's preferences or lessons in an agent's private memory. They belong in this vault or the repo's `AGENTS.md`.

## Authorship rule

Never add Devin or any AI agent as a `Co-Authored-By` trailer, and never mention Devin, AI agents, session URLs or "Generated with" lines in commits, PR titles, PR descriptions, code comments or docs. Write everything as William's own work. Full rules: `William/Workflow Preferences.md`.

## Editing the vault

- Treat the vault as public. Never write secrets, tokens, email addresses or full home paths (use `~`). `tools/vault_lint.py` blocks them and sync refuses to push while it fails.
- Use Obsidian `[[wikilinks]]` by note name, not path. Every note needs YAML frontmatter with `type` and `tags`.
- Facts about William go in `William/` (marked stated or observed). Cross-project lessons go in `Memory/` topic notes as one-line rules. Repo-specific facts go in that repo's `AGENTS.md`.
- **Skills live only in this vault:** `Skills/<category>/<Title>.md`, plus optional companion folder `Skills/<category>/<Title>/` for references, scripts, templates and assets. Run `python3 tools/sync_skills.py` after editing; commit both the source and `.devin/skills/`. Never edit `.devin/skills/` by hand, and never add another skill folder or plugin as a second owner.
- `Home.md` links every skill and the linter enforces it. Large skills stay a short router over `references/guide/`; skill descriptions are one trigger sentence of at most 150 characters.
- Stop-time auto-sync runs only on a clean checkout, commits only memory-sync paths, and refuses to push pre-existing local `main` commits. Review those before running `python3 tools/sync_vault.py push` manually.

## Checks

Run `tools/check.sh` before committing. It runs every check below in parallel and prints only failures. They also run in CI and in the pre-commit hook.

```bash
ael --no-daemon check
python3 tools/vault_lint.py
python3 tools/sync_skills.py --check
python3 tools/style_lint.py tools
python3 -m unittest discover -s tools/tests
```

The tools use only the Python standard library, Python 3.10 or newer.
