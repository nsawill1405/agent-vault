---
name: writing-skills
description: "Use when a repeatable workflow appears or William asks for one: write a vault skill so later sessions load it."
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
# Writing skills

Agents may add their own skills to this vault when they judge one is worth having (stated by William). See [[Workflow Preferences]].

## When to write one

- You followed the same multi-step procedure twice, or expect to.
- A task needed setup or ordering that is easy to get wrong.
- William described a workflow he wants repeated.

Do not write a skill for a single fact. Put facts in `Memory/` or the repo's `AGENTS.md` through [[Compound Memory]]. Before writing, check `Skills/` for an existing skill to extend instead.

## Layout and loading

`agent-vault` is the single owner of all skills. Nothing else loads skills from another folder or plugin.

- A skill note is `Skills/<category>/<Title>.md` with `name` and `description` frontmatter. Categories are `agent`, `vault`, `code`, `roblox` and `art`.
- Optional companion files live next to the note in `Skills/<category>/<Title>/`: `references/`, `scripts/`, `templates/`, `assets/`. `tools/sync_skills.py` copies them into the exported folder.
- Every note becomes `.devin/skills/<name>/SKILL.md` (with its companion files beside it). OpenCode loads them through the `skills` entry in `~/.config/opencode/opencode.json`. Never edit `.devin/skills/` by hand.
- Large procedures use a short router note plus numbered files in `references/guide/`. Load the guide only when that step needs it.

## Steps

1. Create `Skills/<category>/<Title>.md` with this frontmatter:

   ```markdown
   ---
   name: lower-kebab-name
   description: "Use when <trigger>. <What it does in one sentence>."
   type: skill
   tags:
     - skill
   ---
   ```

   Start the description with the trigger. Keep it at most 150 characters: the whole skill index loads into every session. For an imported skill add `source` and `license` fields and keep its upstream licence file in the companion folder.
2. Write the body as numbered steps with exact commands. Keep the router under about 550 words and follow [[Unslop]]. Move long detail and examples into `references/guide/`.
3. Put any scripts, references, templates or assets the skill needs in the companion folder, and point to them relative to the skill folder (`scripts/foo.py`, `references/guide/01-setup.md`).
4. Link the note from [[Home]]. `tools/vault_lint.py` fails if any skill note is not linked there.
5. Sync and push from the vault root, with the vault on `main`:

   ```bash
   cd <vault> && python3 tools/sync_vault.py push "Add <name> skill"
   ```

   In a cloud session without push rights to `main`, open a PR instead.
