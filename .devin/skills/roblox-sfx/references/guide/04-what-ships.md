## What ships

| File | Goes to | What it is |
|---|---|---|
| `SoundBank.luau` | `src/shared/Config/` | Data only: role -> id + length (first take, for old readers), `takes`, volume, looped, pitch, vary, group, ducks, credit |
| `SoundMix.luau` | `src/shared/Config/` | Data only: slider levels per group and the duck (db, attack, release). Optional at run time: without it `Sfx` uses the same defaults |
| `Sfx.luau` | `src/shared/` | `Sfx.play(role, parent, pitchVary)`, `Sfx.preload()`, `Sfx.stop()`, plus `Sfx.setVolume(group, 0..1)`, `Sfx.getVolume(group)`, `Sfx.duck(seconds)` |
| `install.lua` | `execute_luau` | Builds `SoundService.SFX/<role>` (extra takes `<role>@2`, `@3`) and the groups `SoundService.Master/<group>`, for a place with no Rojo sync |
| `tour.lua` | `execute_luau` | Plays every take in order, spaced by its real length |

**How the mix is built.** `Sfx` makes a `SoundGroup` named `Master` under
SoundService with `Music`, `SFX`, `UI`, `Ambience` and `Voice` SoundGroups inside,
and routes each role's Sounds to its group. Each group's `Volume` is set
explicitly to `master² × slider²` (× the duck, for Music); `Master` itself stays
at 1. That is deliberate: Roblox's SoundGroup reference page (read 2026-12-02)
does not document nested groups multiplying, so nothing here relies on it. A
settings menu calls `Sfx.setVolume("Music", v)`; persisting the choice is the
game's job. Ducking is a counted tween on the Music group: overlapping ducks hold
the dip until the last ends.

**Backward compatible.** A manifest from before takes (one `id` per sound) emits a
one-take bank and `emit_bank.py` lists those roles as repeat risks. Gameplay code
calling `Sfx.play(role, parent, pitchVary)` is unchanged; passing `pitchVary = 0`
now means "play it straight", `nil` means "use the role's `vary`".

Proven 2026-12-02 without Studio: the farm manifest re-picked from its saved
Studio report gave 8 roles × 3 measured takes; the emitted SoundBank, SoundMix
and Sfx pass `luau-lsp analyze` (strict, Roblox definitions) and `stylua --check`
in a roblox-code scaffold, as does the old one-take bank; the rotation code ran
20,000 picks under lune with zero immediate repeats. **Not yet heard in Studio**:
the SoundGroup routing, the duck and `install.lua` still want one `tour.lua` run
by ear.

Two rules the emitted code keeps:

- **Nothing outside the bank ever names an asset id.** Gameplay code says
  `Sfx.play("wolf_howl", head)`. Retuning volume or swapping an asset is a data
  edit, never a code edit.
- **Sound can never break gameplay.** Every entry point in `Sfx.luau` is
  pcall-isolated and returns nil on failure. A missing sound must not stop a shot
  from firing or a sheep from moving.

`tour.lua` schedules with `task.delay` rather than looping with `task.wait`, for
the same reason the probe is split in two: a yielding script loses its output.

---
