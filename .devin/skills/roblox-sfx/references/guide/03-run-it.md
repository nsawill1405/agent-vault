## Run it

```bash
# Run every command from this skill folder (the folder holding SKILL.md, scripts/ and examples/).
python scripts/find_sfx.py spec examples/spec.example.json --out work/candidates.json --per-role 6
python scripts/emit_probe.py work/candidates.json --out work
# execute_luau work/probe.lua      -> "created N sounds across M roles"
# execute_luau work/report.lua     -> save the return value verbatim to work/report.txt
python scripts/pick.py work/candidates.json work/report.txt --out work/manifest.json
# execute_luau work/cleanup.lua    -> removes SoundService.SFXProbe BEFORE the place is saved
python scripts/emit_bank.py work/manifest.json --out work
# execute_luau work/install.lua    -> SoundService.SFX, audible in this place
# execute_luau work/tour.lua       -> plays the whole bank in order, so a human can judge it
```

A one-off lookup, no spec needed:

```bash
python scripts/find_sfx.py search --query "wolf howl" --kind SoundEffect --limit 20
```

---
