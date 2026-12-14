# Instructions for coding agents

This repo is an Obsidian vault and the single knowledge base for William North's agents. Agents working in his other repos read it, and write lessons back to it.

## Mandatory startup checklist (do this immediately, before planning or editing)

1. Read **every file in `William/`** (`William North.md`, `Coding Principles.md`, `Language Conventions.md`, `Projects and Interests.md`, `Workflow Preferences.md`, `Writing and Communication.md`), not just `William/William North.md`. Notes in `William/` override everything else.
2. Read the current repo's own `AGENTS.md`. Follow `Skills/AEL Architecture.md`. AEL is mandatory, so use the repo's `.ael/` spec before planning or editing, or bootstrap one before substantive work when the repo or project folder lacks it.
3. **Immediately read the repo's `Code Graph/` folder** if present (or bootstrap it when missing). Follow `Skills/Code Graph.md`. AEL owns machine-checked architecture; Code Graph owns judgement, behavior, traps, and debugging context.
4. Check `Memory/Memory Index.md` and read every `Memory/*.md` note relevant to the task.
5. Check `Skills/` and invoke every skill that fits the task (including `Skills/AEL Architecture.md`, `Skills/Ponytail.md`, `Skills/GitHub Skill Research.md`, `Skills/Code Graph.md`, `Skills/Parallel Agents.md`, `Skills/Style Linter.md`, `Skills/Unslop.md`, `Skills/PR Review Loop.md`, `Skills/Compound Memory.md`, `Skills/Writing Skills.md`, and any domain skills).

## Mid-task checks (re-check halfway through)

- Every Roblox geometry change requires [[Roblox Z Fighting]] before handoff. Run `tools/ZFightCheck.luau` in Studio, fix confirmed overlaps, rerun and report remaining pairs and unsupported geometry. If Studio is unavailable, mark the check as pending.
- **Re-check `Skills/` halfway through** or whenever the task shifts to a new area (e.g. moving from code to UI, docs, Roblox, or PR prep) and apply any skill that has become relevant.
- **Re-check `Memory/` halfway through** whenever new technologies, repos, or debugging questions appear.
- Update the current repo's `Code Graph/` nodes for every system you touch.
- Apply `William/Coding Principles.md` and `Skills/Ponytail.md` to every code change, and run `Skills/Style Linter.md` (`tools/style_lint.py`) on changed code.
- Apply `Skills/Unslop.md` to READMEs, docs, commit messages, PR text, vault notes, and UI copy.
- **Record style choices and stay consistent within each project**: whenever William chooses a visual or UI style for a game or project, record it in `Memory/` or the repo's `AGENTS.md`, and keep a consistent style within that project unless he states otherwise.
- Follow `Skills/PR Review Loop.md` when finishing work, and record lessons with `Skills/Compound Memory.md` (or write a reusable skill with `Skills/Writing Skills.md`).

Do not keep William's preferences or lessons in an agent's private memory. They belong in this vault or in the repo's `AGENTS.md`.

## Authorship rule

Never add Devin or any AI agent as a `Co-Authored-By` trailer on commits or pull requests. Never mention Devin, AI agents, session URLs, or "Generated with" lines in commit messages, PR titles, PR descriptions, code comments, or documentation. Write all commits, PRs, and comments so they read as William's own work.

## Editing the vault

- Treat the vault as public. Never write secrets, tokens, email addresses, or full home paths (use `~`). `tools/vault_lint.py` blocks them, and the sync refuses to push while it fails.
- Use Obsidian `[[wikilinks]]` between notes. Link by note name, not path.
- Every note needs YAML frontmatter with `type` and `tags`.
- Put facts about William in `William/`. Mark each as stated (William said it) or observed (inferred from his repos).
- Put cross-project lessons in the topic notes in `Memory/` as one-line rules. Put facts about a single repo in that repo's `AGENTS.md`.
- Every `Skills/*.md` note is exported to `.devin/skills/` by `python3 tools/sync_skills.py`. Commit both.
- Automatic stop-time sync is conservative: it runs only when the rest of the vault checkout is clean, commits only memory-sync paths, and refuses to push pre-existing local `main` commits. Review those commits before running `python3 tools/sync_vault.py push` manually.

## Checks

Run before committing. They run in CI and in the pre-commit hook.

```bash
ael --no-daemon check
python3 tools/vault_lint.py
python3 tools/sync_skills.py --check
python3 tools/style_lint.py tools
python3 -m unittest discover -s tools/tests
```

The tools use only the Python standard library. Python 3.10 or newer.
