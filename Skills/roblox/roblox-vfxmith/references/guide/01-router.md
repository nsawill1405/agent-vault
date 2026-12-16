# Roblox VFX (router)

> Paths are relative to the skill folder, the directory two levels above this guide.

The skill folder holds `kit/`, `catalog/` and `library/`. Run commands from there.

vfxmith 1.0.0-alpha8 is a thin, optional kit (`START.md`): an effect clock with an exact freeze and a
posable R15 dummy, textures drawn in code, a short texture list and pro effects as read-only references. The
design is the builder's own, except in replicate mode, where the reference is the target.

| Request | Guide |
|---|---|
| make / build / remake an effect | `references/guide/02-make.md` |
| `/vfx replicate <reference path or description>`, or "copy / match / replicate this" with a reference | `references/guide/03-replicate.md`, experimental (closeness to the reference is the goal; costs several normal runs, warns first) |
| "how do pros make X", find examples | `references/guide/04-find.md` (`kit/scripts/compose.py "<description>"`, read-only) |
| a downloaded pack: is it safe, add it | `references/guide/05-study-pack.md` |
| the user gives their opinion of an effect | `references/guide/06-feedback.md` |
