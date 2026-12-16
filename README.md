# agent-vault

A public Obsidian vault that is the single knowledge base and the single owner of all skills for William North's coding agents: his rules, cross-project lessons, and skills that load automatically.

## What is in it

- `William/`: how William codes, writes and ships. Short, and overrides everything else.
- `Memory/`: topic hubs (Unity, Roblox, Godot, local inference, agent tooling and more), each linking short notes of tested rules. Facts about one repo live in that repo's `AGENTS.md` instead.
- `Skills/`: every skill, grouped into `agent/`, `vault/`, `code/`, `roblox/` and `art/`. Each skill is a note `Skills/<category>/<Title>.md` with an optional companion folder `Skills/<category>/<Title>/` for scripts, references and assets. Large skills are a short router plus numbered `references/guide/` files loaded only when needed. All of them are exported to `.devin/skills/`.
- `tools/`: vault linter, code style linter, authorship check, skill exporter and GitHub vault sync.

Open the folder in Obsidian and start at `Home.md`.

## How agents use it

OpenCode loads `.devin/skills` through the `skills` entry in `~/.config/opencode/opencode.json`, plus the vault `AGENTS.md` and `William/*.md` through `instructions`. The vault is also a Devin plugin (`.devin-plugin/plugin.json`). At session start the best-effort hook pulls the vault, exports skills and tells the agent where the rules are; the stop hook commits and pushes changes in `Memory/`, `William/` and `Skills/` while the checkout is on `main`.

`agent-vault` owns all skills. No other skill plugin, symlink or folder should be loaded as a second owner.

For other agents, add this to a repo's `AGENTS.md` or `CLAUDE.md`:

```text
Before working, read ../agent-vault/AGENTS.md and follow ../agent-vault/William/.
```

## Adding or editing a skill

Write `Skills/<category>/<Title>.md` with `name` and `description` frontmatter (description at most 150 characters, starting with the trigger). Put any helpers in the companion folder of the same name. Link the note from `Home.md`, then export:

```bash
python3 tools/sync_skills.py
python3 tools/sync_skills.py --check
```

See `Skills/agent/Writing Skills.md`. Never edit files under `.devin/skills/` by hand.

## Imported skills

All Roblox skills live in `Skills/roblox/`. Imported packs keep their upstream licence files in their companion folders and are credited in `Skills/roblox/_sources.md`:

- [EL4CTEO/roblox-skills](https://github.com/EL4CTEO/roblox-skills) (MIT): 23 engine reference skills.
- [SyphoDev-yt/roblox-ai-skills](https://github.com/SyphoDev-yt/roblox-ai-skills) (free licence, no resale, link the source): 8 creation skills. The large bodies are split into routers and guides.
- [zriptic/roclicks-skills](https://github.com/zriptic/roclicks-skills) (MIT): pipeline, music, trailer, UI maker, VFX and studify skills.
- [TemporaryLooker22/Stud-UI-Clean-Roblox](https://github.com/TemporaryLooker22/Stud-UI-Clean-Roblox) (MIT): the Stud UI style and Luau kit.
- [Frxctured/roblox-vfxmith](https://github.com/Frxctured/roblox-vfxmith) (MIT): VFX reference library and kit, one skill.

## Style linter

`tools/style_lint.py` flags code that is hard to explain or debug: nested ternaries, nested comprehensions, long method chains, swallowed errors and overlong lines. It reads Python, TypeScript, JavaScript, C# and Luau, and warns (without failing) about files over 700 lines.

```bash
python3 tools/style_lint.py path/to/repo/src
```

Silence a single line with a `style-lint: ignore` comment that says why. See `Skills/code/Style Linter.md`.

## Checks

```bash
ael --no-daemon check
python3 tools/vault_lint.py
python3 tools/sync_skills.py --check
python3 tools/style_lint.py tools
python3 -m unittest discover -s tools/tests
```

## Credit

`Skills/code/Unslop.md`, `Skills/code/ADR Writing.md` and `Skills/agent/PR Review Loop.md` are adapted from [Robbie Palmer's hq](https://github.com/Robbie-Palmer/hq). Each links to its source.

## License

[AGPL-3.0](LICENSE) for the vault notes and tools. The hq-derived skills come from an AGPL-3.0 project. Imported Roblox skills keep their own licences (MIT except SyphoDev's free licence), with the upstream licence text in each companion folder.
