# Study a VFX pack safely

> Paths are relative to the skill folder, the directory two levels above this guide.

Run the commands below from the skill folder. Packs shared online are full of experienced artists' work AND of backdoors: remote
`require(<asset id>)` hidden in rigs behind hundreds of blank lines, `_G.x = getfenv()` plugin-virus markers,
obfuscated scripts under Terrain, Discord webhooks, files ripped from live games with exploit "SaveInstance" tools.
Real findings: `SECURITY.md`.

## Rules
- Unzip into its own new folder, outside any game project. Never open a pack file in Studio and never press Play in
  one before it is scanned and cleaned. Never copy a script out of a pack.
- Read files only with these scripts (pure Python, nothing in the file runs): `kit/scripts/rbxdump.py` decodes
  binary and XML Roblox files (tree, every property, attributes, script sources as text).

## 1. Catalogue + scan
```bash
python3 -I kit/scripts/vfx_catalog.py <pack folder> <out>
```
Writes `effects.jsonl` (every effect: layers, textures, timing, tags), `textures.json`, `stats.json`, and `files.json`
with `suspicious` scripts per file (remote require, getfenv/setfenv, loadstring, escape-string blobs, webhooks). Read
every flagged script as text (`rbxdump.py <file> --scripts <dir>`), and also grep the extracted sources for: blank-line
padding before code, `InsertService`/`GetObjects`, outside URLs, `TeleportService`, purchase prompts, and banners like
"Saved by ...SaveInstance" or "Decompiled with" (ripped from a live game: not open source, leave it out).

## 2. Clean
- Remove one bad script or secret without touching anything else (lossless, binary files):
  `python3 -I kit/scripts/rbxpatch.py <in> <out> --ref <referent> [--ref ...] --note "removed: <why>"` or
  `--replace "https://discord.com/api/webhooks/" "<removed>"`. It verifies the result by decoding it again.
- Or take only the effect: `kit/scripts/rbxcut.py <file> --ref <referent> --out <x>.rbxmx` cuts one effect out with
  every script removed by construction.
- VFX Forge's emit module (inside some packs) is licensed VFX-DL: Roblox games only, keep the licence, never load it
  in a plugin or tool (`LICENSES/VFX-DL.txt`). Effects authored with its attributes are fine to study.

## 3. Look and learn
- Texture vocabulary: `kit/scripts/texture_sheets.py --catalog <out> --out <dir>` (contact sheets of the most shared
  textures; LOOK at them). Layer list of one effect: `kit/scripts/layer_table.py <out> <effect id>`.
- See effects: cut the ones you want with `kit/scripts/rbxcut.py` (every script removed by construction) and look at
  them. The upstream replay helper `archive/kit/studio/VFXLibPlayer.luau`, and the conventions it follows in
  `archive/`, are not bundled here, so there is no bundled player to replay a pack with. Capture frames yourself in
  Studio from effects you have cut or cleaned, checking ONE effect's frames before any batch; motion made by an
  effect's own scripts is missing. `kit/scripts/still_sheet.py` builds a labelled contact sheet from
  `DIR/t<time>.png` stills if you name your captures that way.
- Study per effect type with analyst agents (sheets + layer tables + texture vocabulary); the upstream keeps those
  study notes in `archive/` (`archive/knowledge/archive/categories/<type>.md` and `patterns.md`), which is not bundled
  here. Write what you learn into your own project notes instead, or into those archive files only if you are
  working in a full upstream checkout that has `archive/`.
- To add the pack to this library: catalogue the cleaned copy and rebuild the cards (`library/`) and search index the
  same way (`library/README.md`).
