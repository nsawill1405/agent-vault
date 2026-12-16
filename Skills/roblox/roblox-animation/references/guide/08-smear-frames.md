## Smear frames (optional anime technique)

On the one fastest frame of a punch, kick or pose swap, hide the limb and show a flat 2D "strip stack" drawing
where it travels: 1/30 s, on the in-between of a 2-frame wind-up to landed. Tested in a Studio playtest on
2026-11-11. Rules, the Roblox module (`references/SmearFX.luau`, fired from a `Smear` marker, no uploaded image)
and the Studio test (`references/SmearTest.client.luau`, with `references/SmearRigs.server.luau` building the
player's avatar as a test rig) are in `references/smear-frames.md`. Offer it when a move
reads soft or an anime look is wanted; it is never the default.
Which drawing: a THRUST (jab, cross, front kick: the limb travels along itself) gets the streak
(`SmearFX.prepare`); a SWEEP (uppercut, roundhouse, slash, spin, pose swap) gets ghosts of the limb plus arcs
(`SmearFX.stack` mode "ghost" + `SmearFX.arcs`); the frame after any hit gets teeth (`stack` mode "teeth"). Worked
examples to copy from: `references/SmearCombo.client.luau` (M1/M2 combo: jab, cross, hook, kick, uppercut,
roundhouse) and `references/SmearRun.client.luau` (run cycle).
Default to no outline (`ink = 0`); with an outline, pass `cover` so it never paints over the body. Frame-exact
timing needs the script to scrub the track (see the reference); R6 only so far, and it adds no hit detection,
hit-stop or sound.
The streak is built from stretched slices of the limb itself (ViewportFrames), so it matches any avatar's sleeve
and skin. Three traps from the tests: a ViewportFrame draws nothing in a SurfaceGui parented in the world (use
PlayerGui + Adornee), the Studio MCP `screen_capture` does not draw GUIs, and a one-frame effect has to be frozen
on its marker to be looked at.
