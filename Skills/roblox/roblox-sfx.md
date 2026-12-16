---
name: roblox-sfx
description: "Use for Roblox sound effects, SFX, music and ambience sourced by asset id from the Creator Store and verified in Studio."
type: skill
tags:
  - skill
  - roblox
source: https://github.com/SyphoDev-yt/roblox-ai-skills
license: SyphoDev Roblox Skills free licence
---

# Roblox SFX

Source, verify and wire a Roblox game's sound from the Creator Store by asset id. Free Creator Store audio plays in an unpublished, unsaved place with no API key, no ownership and no upload, so this pipeline needs no Open Cloud audio quota. Use it when the user wants SFX, music or ambience found and wired by role, or asks why a Sound is silent or has no length. When the user explicitly asks for sounds made for the game, see the last guide; that request overrides the library default.

## Core workflow

1. Write `spec.json`: one role per thing the game needs a sound for, with `query`, `kind`, length band and `volume`.
2. Search: `python scripts/find_sfx.py spec <spec.json> --out work/candidates.json --per-role 6` (unauthenticated toolbox endpoints; never search audio through the MCP).
3. Emit probes: `python scripts/emit_probe.py work/candidates.json --out work`.
4. In Studio via `execute_luau`: run `work/probe.lua`, then `work/report.lua` and save its return value verbatim to `work/report.txt`. If anything is still `loaded=false`, run `report.lua` once more.
5. Pick: `python scripts/pick.py work/candidates.json work/report.txt --out work/manifest.json`.
6. In Studio: `execute_luau work/cleanup.lua` before the place is saved, then `python scripts/emit_bank.py work/manifest.json --out work`, then `execute_luau work/install.lua` and `work/tour.lua`.

Run every command from this skill folder (the one holding `SKILL.md`, `scripts/` and `examples/`). `examples/spec.example.json` is a working 8-role spec to copy.

## Rules and defaults

- **A listing is a claim; `Sound.TimeLength` is a measurement. Never gate on a claim.** Search produces candidates, Studio produces facts, only facts choose.
- Three gates, in order: `IsLoaded == true`, `TimeLength > 0`, and `min_len <= TimeLength <= max_len`. Search score only breaks ties.
- An unfilled role is a failure, not a warning; `emit_bank.py` needs an explicit `--allow-holes` to ship a silent event.
- `kind` is `SoundEffect` or `Music`; a mismatch is scored down hard.
- Takes and mix: `takes` defaults to 3 for one-shots and 1 for `Music`/looped; `vary` 0.06 for one-shots and 0 for loops, Music and Voice; `ducks` false; `group` inferred from the role name (`ui_*` UI, `vo_*` Voice, Music kind, `amb*` or looped Ambience, else SFX); `pitch` 1.0.
- Mix levels are slider positions and gain is `v * v`. Duck defaults: -12 dB, 0.08 s attack, 0.4 s release.
- Nothing outside the bank names an asset id: gameplay calls `Sfx.play(role, parent)`. Every `Sfx.luau` entry point is pcall-isolated and fails inert.
- You cannot hear a sound from here (`assetdelivery` is 401). Let a human judge with `tour.lua` when taste matters.

## Guide files

| File | Read when |
|---|---|
| `references/guide/01-overview-measured-rules.md` | You need what was measured, the pipeline diagram, why the probe is two Studio calls, or the three gates in full. |
| `references/guide/02-spec-and-mix.md` | Writing or editing a spec: role fields, the takes/mix table, duck settings, the example spec. |
| `references/guide/03-run-it.md` | Running the commands end to end, including a one-off search with no spec. |
| `references/guide/04-what-ships.md` | Placing the emitted `SoundBank`, `SoundMix`, `Sfx`, `install.lua` and `tour.lua`; how the mix and duck are built. |
| `references/guide/05-traps.md` | Before optimising anything: wrong listing durations, MCP search, why probing is silent, stock audio ids. |
| `references/guide/06-library-vs-generated.md` | The user asks for custom generated audio, or you are tempted to treat the library as a fallback. |
