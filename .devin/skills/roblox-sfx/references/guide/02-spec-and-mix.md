## Writing a spec

One entry per thing the game needs a sound **for**, never per sound you imagine.

```json
{
 "name": "farm",
 "roles": [
  { "name": "sheep_bleat", "query": "sheep bleat", "kind": "SoundEffect",
    "min_len": 0.3, "max_len": 4.0, "volume": 0.5 },
  { "name": "ambience",    "query": "countryside ambience", "kind": "Music",
    "min_len": 20, "max_len": 300, "volume": 0.2, "looped": true }
 ]
}
```

- `kind` is `SoundEffect` or `Music`. It is a real field on the asset and a
  mismatch is scored down hard, because a Music track answering a `SoundEffect`
  role is the classic way a nine-minute remix ends up as a footstep.
- The band is the design decision. A footstep over 1.5s is not a footstep, and
  writing that down is what lets the machine reject without hearing anything.
- `volume` and `looped` travel through to the emitted bank.

### Takes and the mix (all optional; old specs and manifests still work)

Standing rule: **never ship one take for a one-shot that fires often.** The same
sound back to back reads as cheap even to players who cannot say why. So a role keeps several verified takes and
`Sfx.play` rotates them with no immediate repeat, plus a small pitch and level
wobble.

| Role field | Default | What it does |
|---|---|---|
| `takes` | 3 for one-shots, 1 for `Music` / `looped` | How many gate-passing candidates `pick.py` keeps (best score first). Ask `find_sfx.py --per-role` for at least twice this. |
| `group` | inferred: `ui_*` UI, `vo_*` Voice, `Music` kind Music, `amb*` or looped Ambience, else SFX | The SoundGroup the role plays through |
| `ducks` | `false` | While it plays, Music dips (use for big hits, stingers, announcer lines). Everything in `Voice` ducks anyway |
| `vary` | 0.06 for one-shots, 0 for loops / Music / Voice | Pitch half-range when the caller passes no `pitchVary`. ±6% is about ±1 semitone. Level wobbles ±1.5 dB with it. Set 0 for stingers |
| `pitch` | 1.0 | Base PlaybackSpeed (now actually applied by `Sfx.luau` and `install.lua`) |

A top-level `mix` block sets slider levels and the duck:

```json
"mix": { "levels": { "Master": 1, "Music": 0.7, "SFX": 1, "UI": 0.9, "Ambience": 0.8, "Voice": 1 },
         "duck":   { "db": -12, "attack": 0.08, "release": 0.4 } }
```

Levels are **slider positions**, and gain is `v * v` (a raw linear slider does
almost nothing over most of its travel; 0.5 is about -12 dB). The duck defaults
(-12 dB, fast attack, 300-500 ms release) are the audio-design starting values
from awesome-gamedev-agent-skills (Apache-2.0). If the music pumps after every
line, lengthen `release`.

`pick.py` prints `only N/M takes passed` when a role came up short. That is a
repeat waiting to happen: raise `--per-role`, widen the query, re-probe.

Ready-made: `examples/spec.example.json` (8 roles, the run this skill was proven on). Copy it and edit the roles.

---
