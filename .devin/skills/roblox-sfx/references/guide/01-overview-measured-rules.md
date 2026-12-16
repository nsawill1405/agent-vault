# Roblox sound, by id, verified

> **Local settings are optional.** This skill needs nothing machine-specific: it uses
> unauthenticated Creator Store endpoints, no API key, and writes to a `work/` folder next
> to where you run it. If a `LOCAL.md` exists in this skill folder, read it first for your
> preferred Studio MCP server name; if it does not exist, skip it and use any Studio MCP
> that can run `execute_luau`.

The whole skill rests on one fact, measured not assumed:

> **A free Creator Store audio asset plays in an unpublished, unsaved place, with
> no API key, no ownership and no upload.**

So sound does not need the Open Cloud audio quota (100 imports per 30 days unverified,
2,000 ID-verified per Roblox's docs on 2026-10-19, create-only, so every regeneration burns a slot). It needs a
search and a check. That takes the audio stage off the critical path entirely.

```
spec.json  (roles: what the game needs a sound FOR)
  -> find_sfx.py     unauthenticated toolbox search -> candidates.json
  -> emit_probe.py   probe.lua + report.lua
  -> Studio          create the Sounds, then MEASURE them   <- the gate
  -> pick.py         three gates, then score -> manifest.json
  -> emit_bank.py    SoundBank.luau + SoundMix.luau + Sfx.luau + install.lua + tour.lua
```

Search produces **candidates**. Studio produces **facts**. Only facts choose.

---

## What was measured, and when

Verified live against Studio on 2026-08-30, in an unsaved `Place1`
(`placeId 0`) with the third-party `robloxstudio-mcp` connected:

| Question | Answer |
|---|---|
| Does `toolbox-service/v1/marketplace/3` need auth? | **No.** 200, 1000 results for `footstep` |
| Does `items/details` need auth? | **No.** Full metadata including `audioType`, artist, votes, `isFree` |
| Can you download the audio file to analyse it? | **No.** `assetdelivery` v1 and v2 both 401 |
| Does an unowned free audio id load in an unpublished place? | **Yes.** 40 of 40 candidates `IsLoaded = true` |
| Does `Sound:Play()` work in edit mode? | **Yes**, audible in Studio, no playtest needed |
| Is the toolbox `duration` field trustworthy? | **No.** A real 0.500s sound is listed as `0`; 2 of 8 shipped picks had a listing that disagreed with the measurement |

The fourth row is why selection cannot be clever. There is no waveform to
analyse, no spectrogram to look at, nothing to judge by ear from here. What
exists is a listing and a measurement, and the skill is honest about using only
those.

---

## The rule that shapes everything

**A listing is a claim. `Sound.TimeLength` is a measurement. Never gate on a claim.**

`find_sfx.py` deliberately stores the listing's duration under the name
`listed_duration` so that nothing downstream can mistake it for data, and
`pick.py` records `listing_was_wrong` on any pick where the two disagreed by
more than 25%. On the first real run that fired on 2 of 8.

---

## Two Studio calls, never one

`execute_luau` drops all output if the script yields at all, and a Sound does not
resolve its length in the frame you set `SoundId`. So the probe is split:

```
call 1   probe.lua    creates every candidate Sound, returns immediately
         (a beat)
call 2   report.lua   returns role,id,loaded,length as CSV
```

If anything is still `loaded=false` in call 2, run `report.lua` **once more**
before believing it. Only a second failure is a real one, and a real one means
an unresolvable id, a deleted asset, or audio this place is not permitted to use.

---

## The three gates

A candidate is only eligible once Studio says all three, in order:

1. **`IsLoaded == true`** — the id resolves and the place may use it
2. **`TimeLength > 0`** — a zero-length sound is broken, not short
3. **`min_len <= TimeLength <= max_len`** — the role's band

Search score breaks ties, and only ties. A top-ranked listing that fails a gate
always loses to a bottom-ranked one that passes. On the first run this rejected
a 6.55s "wooden gate open" from a role whose band ended at 5s.

**An unfilled role is a failure, not a warning.** `emit_bank.py` refuses to emit
a bank with holes; overriding needs an explicit `--allow-holes`, which means
deliberately shipping a silent event.

---
