# The pistol: moving parts, attachments, light, sound

Read [engine.md](engine.md) first. Keys: 1 to 4 views, 0 back, R reload, D take apart, T colours, V sound, Space or a click on it fires.

- `forge()` in `pistol/model.js` returns named groups (`slide`, `barrel`, `frame`, `trigger`, `pad`, `mag`, `holo`, `laser`, `light`, `can`), and `assemble` in `index.js` makes the same groups for every look. A movement is written once, for `all`.
- `KIT`: each part has `at(u)`, how it lies on its way from far (0) to in place (1): it shoots up to a hand's breadth, then is pushed home (`gap`), 0.4 s in and 0.27 s out. It grows out of and shrinks to its `tip`, the end that points where it leaves to; a scale round the origin looks as if it were sucked into the gun. Parts with `rail` drive each other out; the rail has to be free first. What is on is remembered.
- What sits on a moving part moves with it: the sight goes back with the slide.
- `glow.js` only ever adds light. It is drawn on the art grid with ordered dither for the pixel look (its own pass, hidden behind the gun through `hide`), and inside the scenes of the other looks. Steps are taken from the brightness, never per colour, or the hues drift to green and violet.
- The wall is at `WALL_Z` for the laser and the lamp; `post.U.window` tells which part of it is seen, so the dot meets the end of the beam from every side.
- `shot` drives slide, trigger, flash, case and recoil by the time since the shot. The case appears only when the port stands open.
- Everything is shown in the first pictures (`warm`) and never drawn with a count of none, or the first shot stands still while the graphics card prepares.
- The gun is never spun. Reset, opening and views only glide (`leave(0.95)`, `leave(0.6)`), by the shortest way.
- `AXIS`, `FREE`: the magazine has to go 2.9 units straight along the well before its top has left the grip. Until then it may neither turn nor go aside, in the change of magazines and when taken apart (`drop`); otherwise it cuts through the grip. Check new paths by numbers in the frame of the grip.
- `finger`, `squeeze`: the trigger. Pressing the button already takes up the slack (safety blade first), the shot slams it to its stop, it stays there until the slide is home and comes back in two steps. One straight pull together with the flash was not readable.
- `slug`: the bullet in flight, a clone of the `bullet` piece in every look, with a thin trail (`streak` in `glow.js`). At the wall it ends in sparks and dust (`pierce`). Towards the viewer it is placed by `toEye` as if seen from a closer eye, or the long lens would cut it off before it had grown.
- `reload` (key R; reset is 0): the slide locks open, the empty magazine (`o.spare`, a clone, because old and new look the same) falls, the full one is struck home, the slide slams at `SLAM`. It shares the timing of the magazine change (`swap`, `swap.same`). A shot meanwhile only clicks.
- `wave.js`: the pressure wave of a shot, a rippled ball of air ahead of the muzzle drawn into its own pass; it is never seen itself. It gives an offset in art pixels (r, g) and light (b), and the last step of `post.js` bends the picture with it: whole art pixels in the pixel look, smoothly in the others. The depth of the pixel gun hides it, so that gun is drawn while a wave lives (`wave.busy`), whichever look is seen.
- `swap` changes the magazine: the old one drops along `AXIS` and tumbles away, the new one is brought from the front (`hand`), waits at the well and is struck home (`COME`, `WELL`, `HOME`), then the slide is drawn. Pressed again on the way, the changes follow one another.
- `apart` / `spread` / `APART` take the gun apart (key D) into 80 pieces, every one a group of its own: how far, when, `dip`, `from`, `round` (a screw that turns). `PARENT` in model.js says what holds a piece; its way is counted from there. It runs after `dress` and `shoot` and adds to their places; `DRIVEN` groups are moved by those as well. `INSIDE` pieces are only drawn while it is open, `TINY` ones throw no shadow: with all of them drawn all the time the frame rate fell from 240 to 190. `apart.u` makes the view ready before the pieces arrive. Firing and the reset put it together first. A new piece needs a group in model.js, the same name in `build` of blocks.js, a line in `APART` and room in `see(...)`.
- The light on the metal knows where a piece has gone (`look.away`, filled for each object), so it crosses the opened gun from the back to the front. Stars are given in the space of the part they sit on (`star(i, p, size, holder)`), never of the whole body.
- Sounds are files, `sounds/<name>-<take>.ogg`, made by `python tools/gun-sounds.py` from CC0 recordings in `tools/foley` (Kenney) laid over each other; only the blast and the gas of the silencer are synthesised. `--sheet` draws waves and spectra. `master` sets loudness, weight (`light`) and pitch (`up`) of all. `sound.js` only plays them: `say` for one, `sound.tick` for many pieces at once, never the same take twice in a row. Nothing sounds before the first press. Button and key V switch it off, remembered.
- Looking at one moment: `__flat.wear([...], apart)`, then `__flat.play('reset' | 'mag' | 'apart' | view, seconds)`.
- `blocks.js` here has `slab` (any outline, painted in the measure of the model), `bar` and `tube`; grey faces get a light upper edge by themselves.

## Colour themes, fire and heat (pistol)
- `themes.js` holds every theme: seven tones a ramp, the tones of the blocks, wall, light shafts, colour of the fire, colours of the buttons. `createDots` in `src/flat/switch.js` picks one, key T, remembered. A new theme is one more line there. `post.dye` and `Kit.dye` recolour; both keep the last colours too, so that old and new can be on the gun at once.
- `spill.js` is the change: the old coat burns off from the middle of the gun in 0.7 s, in the gun's own space (`toGun`, `fromView`), while the wall fades. A second one asked for meanwhile waits and hurries the first.
- `film` in `look.js` is the thin film of the theme Prism: a hue from the angle and the place. The pixel look carries it in the fraction of the ramp's number, which must stay positive: the target cuts off what is below zero and whole faces turn one flat colour.
- A theme with `decals: true` shows the second set (`nameB`, stickers in `model.js`; second colours per texel in `blocks.js`).
- Holding fires on with the long magazine (`spray` in `index.js`, off with reduced motion). Shots warm the barrel (`warmth`); `heat.js` colours the metal, `glow.js` draws the light and the stars, `wave.js` the trembling air.
- `noise.js` is soft noise from a small 3D picture. Use it in anything many materials share.

## Traps
- Light fainter than one step of brightness (a ninth) falls into a checker pattern: smoke gets one whole step and goes by shrinking, not by fading.
- `python tools/gun-sounds.py` makes every sound anew and the old ones come out slightly different. `--only=slide,mark` makes just those and leaves the approved ones alone.
- What makes sounds bad can be seen in their spectra (`--sheet`): a tail of noise over all of them, nothing over 5 kHz, and the same wood and punch at 100 to 700 Hz under every part.
- Two things that take each other's place must never share a path: the old and the new magazine crossed until the new one came from another side, and it has to be in line before its top reaches the grip, or it shows through.
- The AudioContext is made at the start and only resumed at the first press; made at that press it cost the shot 60 ms.
