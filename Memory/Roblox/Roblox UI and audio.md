---
title: Roblox UI and audio
type: memory
tags:
  - memory
  - roblox
  - ui
  - audio
---

# Roblox UI and audio

Interface layout, cooldown display, combat feedback, and sound playback traps.

- BillboardGui defaults to `ZIndexBehavior.Global`, unlike new ScreenGuis set to Sibling. A billboard built from layered frames must set Sibling, or higher-ZIndex parents hide their child text.
- A UIStroke with LineJoinMode Miter on a fully rounded UICorner frame draws square corners. Use Round for circles.
- UIListLayout sorted by Name puts "Item10" before "Item2". Set `SortOrder = LayoutOrder` and give each item a LayoutOrder.
- For cooldown UI driven by variable-length cooldowns, stamp the clock end time on the tool per use instead of a fixed duration lookup: the value always changes so the change signal always fires, and the UI computes the remaining time itself.
- Never gate impact sounds with a voice pool: per-name cooldowns swallow same-frame hits (six of seven scattergun pellets go silent) and maxInstance caps choke sustained fire because voices stay busy for the audio length. Fire-and-forget instead: clone a fresh Sound per play into a throwaway attachment, destroy it on `Ended` with a generous backup timer (`Ended` never fires for sounds that fail to load), keep only distance culling and a high global clone cap as runaway protection.
- Roblox evicts audio data within a second or two of the last sound instance for that asset being destroyed, even if it was once preloaded. First plays of a cold asset start about 0.3s late (measured); replays inside the eviction window start in 0.02s. Keep permanent never-played Sound instances parented in the datamodel per asset to pin audio in memory, and start warming at module load, not first use.
- Damage popups that must combine multi-projectile hits need a server-stamped shot group id in the damage payload, merged per group plus target. Time-window merging chains across independent hits and reads as the weapon's damage changing.
- Roblox HUD auto-scaling works as `TextScaled = true` plus a local `UITextSizeConstraint` per text object, with known labels re-boxed instead of rewritten via a manual fitted `TextSize` loop; this also keeps button labels consistent. Per-car engine audio needs a distinct loop asset and volume/pitch/lope profile per model, not one shared loop pitch-shifted.
- For an offset-pixel HUD driven by `UIScale`, compute one shared scale from the viewport for every group: shrink to a minimum, hold full size through the authored window, then grow above both reference sides so 1080p screens do not look tiny. Never derive each flank's compact scale from its own width or the two readouts drift out of size. `ScreenGui.AbsoluteSize` with `CoreUISafeInsets` already excludes the top bar, and `UIScale` scales size and children but not the object's own position offsets.
- `SurfaceAppearance.ColorMap` and `ColorMapContent` are plugin-security read-only during play, so a runtime script cannot swap them. For dynamic face or skin overlays on a cloned R15/R6 avatar, destroy the catalog `SurfaceAppearance` on the local clone and set `MeshPart.TextureID` (read/write at runtime), or pre-author separate `SurfaceAppearance` instances in the template and toggle which one is parented to the mesh.

- Creator Store recordings often hold several shots and the pump in one file. Find where to cut with an `AudioPlayer` wired to an `AudioAnalyzer` and nothing else: it plays silently, works in Edit mode, and `PeakLevel` per 50 ms shows every bang. Then set `PlaybackRegion`.
- Search the Creator Store with "(SFX)" or "Pro Sound Effects" in the query to get Roblox's licensed library. Plain searches mostly return clips ripped from other games.
- A freshly uploaded texture can log "No asset content representation found" three times and show grey for a second each time it loads. It does load after that.
- Reusable entity voices on the AudioPlayer API: pin each asset with one permanent AudioPlayer under `SoundService`, clone it per play onto an `AudioEmitter` via a `Wire` parented to the clone, set `PlaybackRegion` and `TimePosition`, then clean the clone up with `Debris`. Server-timed client sounds work from `workspace:GetServerTimeNow()` attributes (alert and swipe stamps) so each client works out its own delay; if a swing stamp arrives after the hit frame, still play its voice and sweep immediately instead of returning early. Group a pellet burst into one impact the same way as the hit flash. Per-clip pitch ranges on top of the clip's own speed, plus a small volume jitter each play, make repeated entity sounds vary; voices can take around ±18% while physical impacts stay nearer ±12%.

- UI that fits every screen without a script: size the root by scale with a `UIAspectRatioConstraint`, add `UISizeConstraint.MinSize` so phones get at least 44 pixel buttons (the shape still holds), and place everything inside by scale. Make text boxes 1.215 times the font size with `TextScaled`.
- `SizeConstraint = RelativeYY` keeps a group's size while its parent only gets wider, such as a hotbar slot that opens up. A `UIAspectRatioConstraint` shrinks the group to fit the narrow parent instead.
- Roblox cannot slant a frame. Draw slanted plates with the design's own CSS in headless Chrome with `omitBackground`, spread the edge colours, upload them white and tint them.
- William's pick for his gun game is the Slash look: dark slanted plates with a coloured line under them, the gun in hand on a plate in its skin's colour, and Montserrat Heavy numbers. He kept the hotbar, proximity prompt and damage indicator, and turned down the health, stamina, squad, money and round plates in that style (stated).

## Related

- [[Roblox]]
- [[Roblox]]
