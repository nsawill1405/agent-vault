## Traps

**The listing duration is wrong.** Covered above. It is the single most likely
thing to make this pipeline ship a bad sound if someone "optimises" the Studio
round trip away.

**Do not search audio through the MCP.** The retired third-party MCP's search
tool returned HTTP 403 `Scope not authorized` whatever the parameters. The
official Studio MCP's `search_asset` has not been measured for audio by this
skill. The toolbox endpoints need no auth at all and are the route this skill
was proven on, so it goes straight to them.

**You cannot hear anything, and neither can the model.** `assetdelivery` is 401
without a cookie, so there is no waveform, no spectrogram, no loudness figure.
Everything this skill claims about a sound comes from the listing or from
`TimeLength`. When taste matters, run `tour.lua` and let a human judge. For an
unattended run, the gates plus the score are the honest ceiling, and that is a
finding worth saying out loud rather than papering over.

**Free packs are not the same as free audio.** A free Creator Store *pack* is not
loadable until a human takes it into the account (learned the hard way on the VFX
library). Individual audio assets used by id have no such step, which is exactly
why this skill works by id and never asks anyone to take anything.

**Volume 0 during probing is deliberate.** 40 candidate sounds resolving at once
in an open Studio would be unpleasant. `probe.lua` sets `Volume = 0`;
`audition.lua`, `install.lua` and `tour.lua` set the real volume.

**Roblox's own stock library scores a deliberate bonus.** Creator id 1 assets
(the `91207…`-shaped ids) are consistent, always permitted and never deleted. If
a run must be reproducible months later, prefer them.

---
