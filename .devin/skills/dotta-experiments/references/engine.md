# How it works

What all objects share, with `katana` as the example. The pistol has [pistol.md](pistol.md), the jet [jet.md](jet.md).

## Picture
Art pixels are 2 CSS px (`PIXEL`), the same at every zoom; the renderer runs at full screen resolution. Materials write a tone (0 to 1), a ramp and a part number instead of a colour. `post.js` looks the colour up in seven hand-picked tones, draws outlines between part numbers and depths, and has these layers:

| Layer | Size | Holds |
|---|---|---|
| `front` | art pixels | the object, its outline, the stars |
| `next` | art pixels | the finished `front`, drawn once a frame, read by all that follows |
| `back` | art pixels | wall, light shafts, shadow; its alpha is how bright the shafts are |
| `petals` | screen pixels | loose petals, see below |
| `main` | screen pixels | puts them together, adds the dust, moves the object by `U.off` |

The shadow on the wall is two `gaussianBlur` passes of the picture's alpha, one close and one wide. `paintBackdrop(w, h, WALL)` tints one scene's wall without touching `studio.js`. The shafts are noise over the angle seen from a place beyond the upper left corner, times mist; `U.time` multipliers there set how fast they drift. `U.cut` is 1 for the menu picture without a wall.

## Motion: smooth and sharp at once
"Low FPS" never was the frame rate (it ran at 240). Slow things that move in whole pixels change place only a few times a second.

- **Floating.** The object is drawn on the art grid; what is left over (`U.off`, below one art pixel) moves the finished layer. Only the seams between its pixels are blended, one screen pixel wide, so at rest it glides.
- **While it is turned, zoomed or moved** (`busy`, `firm` in `index.js`) the leftover is rounded to whole screen pixels. Every pixel is then perfectly sharp, and the steps cannot be seen because everything moves anyway. The nearer the view, the sooner this starts.
- **Petals.** Not meshes: each is a card whose shader draws a petal on a grid of art pixels of its own, and the grid travels. The two axes of the petal are projected in `petals.js`; seen from the side it keeps a least width. Hidden behind the object by its depth.
- **Dust.** One art pixel each, worked out in `main`, placed freely in screen pixels.
- **Nothing of the last picture is mixed in**, however soft it makes a turn: it shows as motion blur from close by.

## Light on metal
`dash(uniform, clock, start, seconds, from, to, power, tail)` in `index.js` moves a light; its three numbers are place, length of the tail (longer when faster) and strength. `run(s, g)` in `look.js` turns them into glow, core, leading glint and streaks; `shine` is the same for fittings and follows their form. Resting steel stays in the middle tones or the light vanishes on it. `stars` puts four-pointed sparks where a light arrives. `ROUND` is 13 seconds: big shimmer 0 to 2.5, small ones from 6.2.

## Turning
Untouched, it rolls slowly round its own length (`free`); that must not count as being turned by hand, or the floating hops again (`motion.mjs` checks it).
A goal quaternion is turned by every drag (2.4 radians for the shorter side of the window, up and down multiplied by the window's aspect up to 1.8, so the same share of the window turns equally far). The pose follows on a spring without overshoot (`PULL`). Let go, it keeps its speed, at most 2.6, and runs out.

## Parts
`P.next().add(kind, geometry, ramp, { bias, aux, crease, curved, keep, give })` in `model.js`. `kind` is a material from `createLook`; `aux` tells the shader where on the part it is. Drawings on a surface are worked out in the shader; a texture gets blocks of the wrong size up close. What grows on the object bends with `attribute('flex')` and one offset per twig.

## The second look: blocks
Blockbench style: few flat faces, square texels that stick to the surface, **one texel size everywhere** (`TEXEL`, 20 to a unit), no outlines, smooth edges at full resolution.

- `blocks.js` is a scene of its own with its own model. Everything that moves (blossoms, chain, twigs, petals, lights, floating) is worked out once in `index.js` and used by both looks. Only what is seen is drawn (`post.seen`).
- `Kit.paint(w, h, painter)` puts a piece into the one texture; a painter returns ramp, tone and gloss for a texel. `Mesh` has `box`, `tower` (rings with cut corners), `limb` (sticks) and `quad`, all in the straight space of `model.js`.
- Painting: large calm planes, a light upper and a dark lower edge, a few odd texels. Noise on every texel looked like camouflage, a repeating step like tartan.
- Texels on a slanted rim make saw teeth when they come from a flat map. Give each piece of the rim its own `quad`, so that they run along it.
- Two boxes of the same layer that overlap must not share a height, or their faces fight.
- The sampling in `paint` gives a texel an edge of one screen pixel at any size; plain nearest filtering crawls.
- The change: `post.U.look` and `axis` run a line of light from cap to point (`change` in `index.js`), and the choice is kept in `localStorage`.

## The third look: cel
`cel.js` takes shapes and movement from the pixel look and gives every part a new surface and a line: light in two steps with a brushed edge, shade tinted violet instead of black, warm rim, ink `#2b1420`.

- The line is the same surface pushed outwards and seen from behind (`hullOf`). At an edge all faces must push the same way, each direction counted **once**. Counted per corner, the push leaned to one side at the cutting edge and the ink covered half of the blade.
- Its thickness (`ink`) follows the screen, not the sword; it grows only a little with the zoom.
- Drawn lines on a surface are widened by `fwidth`, so they never break from afar.
- Repeating stripes go through `again`: `fwidth` of a `fract` jumps at the seam and draws a dotted line there.
- Glints on the blade take their place from how the whole sword lies, not from the normal of each facet, or the groove breaks them to pieces. Gold gets an amber shade; with the violet one it looks like wood.
- Petals are two sided lenses here, because a line cannot go round a flat sheet.
- A look in screen pixels is a scene with the handles `sword, body, dangle, air, begin, petal, end, hang`; put it into `more()` in `index.js` and its name into `createSwitch`, and change, shadow and speed follow.

## Views and reset
`SHOTS` in `index.js` holds the views of the bar in the upper left corner (keys 1 to 4, R puts back): how the sword lies, which place on it comes to the middle, how many units are seen round it. That fits every window. A trip (`leave`, `travel`) moves turn, size and place on one soft curve from wherever the sword is, and a hand on it ends the trip on the spot (`settle`). The great light and the opening blossoms are timed to the arrival. The reset adds two turns round the sword's own length (`flair`). To try views: `__flat.shot(n)`.

## Traps
- A local function called `step`, `mix` or `noise` hides the one of TSL, and the error only says that something undefined has no `mul`.
- In TSL `positionLocal` is overwritten by `positionNode`. A varying that needs the shape as it was built takes `positionGeometry`.
- `ExtrudeGeometry` loses holes whose edges lie exactly in one line. Set them a hair askew.
- Thin bright parts and small letters fall apart at the normal distance: a letter needs about three art pixels a stroke.
- A line drawn in a shader breaks into dashes from afar. Give it a least width of one pixel through `fwidth`.
- Anything that follows a swinging chain must not move the chain's own hook.
- A short cord is three linked pendulums (directions only) with the links on the curve through them. Points held together by constraints whipped, folded and trembled however they were tuned.
- White added to light steel makes a white slab. The core is narrow, the glow takes one tone more, and only the core is white.
- `const next = ...` for a layer that is read by two passes: reading the `rtt` directly from both draws it twice.
- `EBUSY` when a cover is written: the dev server is copying it into `dist` at that moment. Run it again.
- A pattern whose steps are smaller than one tone pops as the gun turns (the honeycomb on the grip). Give each cell one whole tone, and keep its walls a fixed tone darker.
- `texture.clone()` shares the picture: writing to one changes both. Make a new `DataTexture` for a copy.
- `mx_noise_float` in the materials of every part made the first start take 14 s instead of 6: each material compiles it again. `noise.js` cured it.
- Reloading several times in a row crashes the headless Chrome of the tests ("Target crashed"), the katana as well. In the app's own browser it does not happen. Test with a new page instead of a reload, and do not save files while a test runs.
- `exe.mjs` builds in the same folder for every object and lays name, icon and page over `tauri.conf.json` through `TAURI_CONFIG`; it touches `main.rs` before and after, or cargo would keep the last one's name.
- A test that runs longer than a few seconds breaks when a file is saved meanwhile, because vite loads the page anew. Switch the page's WebSocket off, as `tools/f35.mjs` does.
- Never let a test lock the real mouse (`requestPointerLock`): an unseen Chrome traps the owner's cursor. Pretend the lock.
- A scene that borrows from another must not change its lists. Test the way there and back through the menu, not only each scene alone.
