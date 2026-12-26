# How things move

All objects share these movements, so that they feel like one family. Take these curves and numbers before inventing any. The pistol (`pistol/index.js`, `kit.js`) and the jet (`f35/arsenal.js`, `flight.js`) use them.

## The character in one line
Off at once, nearly there very fast, the last hand's breadth with weight, a small give of the whole body, then quiet. Never even speed, never a second swing, never a tremble.

## Putting on and taking off
```js
// u: 0 far away, 1 in its place. Shoots up to 7 % of the way, waits for nothing, is pushed home
const gap = (u) => (u > 0.74 ? 0.07 * (1 - ((u - 0.74) / 0.26) ** 2.2) : 0.07 + 0.93 * ((0.74 - u) / 0.74) ** 2);
place = home + from * gap(u);   size = smooth(0, 0.4..0.5, u) about `tip`, the end that points where it came from
```
- In 0.40 s, out 0.27 s, the same way back. Heavier things `slow` 1.4 to 2.2.
- A set of several goes on piece by piece, 0.1 s apart (`LAG`): first what holds (rail, pylon), then what hangs on it, right and left in turn. Off in the other order.
- One movement of the hand belongs to it: screwed on (silencer, 8 rad until u = 1), turned a quarter into its rail (missile), hinged (sight). It ends just before u = 1.
- `rail`: two that share a place drive each other out, and the new one waits until the old one is past u = 0.3.
- The moment it is home (u passes 0.985): a kick to the springs below, a glint of 0.2 s at the joint, the sound. Without this it looks weightless.
- Something big under a jet: the way 2.3 times as long and 1.35 times slower, full size after a sixth of it.
- Press again on the way: `u` only turns round. No timers that have to be undone.

## The give of the body: springs
Stepped with at most 4 ms. Position a, speed v: `v += (-K * a - D * v) * h; a += v * h`. All come back without a second swing.

| | K | D | a part snaps in | a shot |
|---|---|---|---|---|
| turn | 150 | 17 | v 0.34 to 0.9 | 3.1 |
| back | 170 | 19 | 1.6 | 5 |
| up and down | 210 | 17 | 1.3 | |

What lets go of a weight jumps up on that side (jet: a missile dropped, 0.55); a magazine struck home pushes the gun up (5.2).

## Big, free movements
- Manoeuvres, trips of the view: `u*u*u*(u*(u*6-15)+10)`, starts and ends without a jerk. There, stay, back: one such curve up times one minus another (`hump` in `flight.js`).
- Arriving: `(1 - u) ** 3.4` of the way still to go, fast and then braking, with a lean in the middle. Leaving: `u * u`, slow and then away.
- A room that widens because more has to be seen: spring `(to - x) * 7 - v * 5.3`.
- A team in flight: 0.1 s after each other, a manoeuvre 1 to 2.7 s, a pause of 0.7 to 2.2 s between two. In between it lies still: one swing of 0.085 rad in 16 s, no bobbing. Seen from far off, manoeuvres have to carry half as far again (`WIDE`). A jolt: `exp(-5 t)` times a sine of 19 rad/s, gone in 0.6 s.
- Several that do the same follow 0.13 s after each other; things that come up one after another in the window 0.06 to 0.16 s.

## What flies away
- Rocket: pushed off (2.6 units a second, 0.2 s), then the motor lights: 42 units/s² up to 30. It turns after its target with a gain that grows with time (`0.8 + 7 t²`), so it starts lazily, bends hard at the end and always arrives.
- Falling: 7 units/s² for 0.8 s, then it slows and shrinks to a fifth, as if going far down.
- Blast 0.95 s: opened in a tenth of it, eaten from inside by its own noise, white, yellow, orange, deep red in whole steps, a few straight sparks. Flash on the wall 0.7 s, `(1 - t) ** 2.4`.

## Buttons and pictures in the window
- Bars and marks `.28s cubic-bezier(.3, .9, .3, 1)`; a pressed button lights and pushes its icon down 4 px, .3 s.
- Something that pops up (a speech bubble) `.3s cubic-bezier(.25, 1.5, .4, 1)` from .7 of its size, out of the point it belongs to. A picture opens from a line in the middle, .3 s, while it slides in 28 px.
