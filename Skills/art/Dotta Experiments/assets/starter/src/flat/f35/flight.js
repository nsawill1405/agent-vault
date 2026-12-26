// How a jet lies in the air at any time. All of it is worked out from the time alone, so that the threads of air know where a wing tip was a moment ago. x runs to the nose, y up, z to the right wing.
import * as THREE from 'three/webgpu';
import { clamp } from '../forge.js';

const TAU = Math.PI * 2, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), X = V(1), Y = V(0, 1), Z = V(0, 0, 1), Q = new THREE.Quaternion();
const soft = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * u * (u * (u * 6 - 15) + 10); }, hump = (a, b, c, d, t) => soft(a, b, t) * (1 - soft(c, d, t)); // starts and ends without a jerk; there, stay, and back
// The big manoeuvres are drawn as a few corners, [second, value], and then rounded off like something heavy moves: nothing starts, stops or turns round with a jerk. The place follows from where the nose points, a little later, as in the air
const H = 1 / 60, drawn = (time, corners, round) => { // corners: the value runs straight from one to the next, before and after them it stays
  const n = Math.round(time / H) + 1, raw = (t) => { if (t <= corners[0][0]) return corners[0][1]; for (let i = 1; i < corners.length; i++) if (t < corners[i][0]) { const [a, x] = corners[i - 1], [b, y] = corners[i]; return x + ((y - x) * (t - a)) / (b - a); } return corners.at(-1)[1]; }, out = new Float32Array(n), R = Math.ceil((round * 3) / H);
  for (let i = 0; i < n; i++) { let sum = 0, all = 0; for (let k = -R; k <= R; k++) { const w = Math.exp(-0.5 * ((k * H) / round) ** 2); sum += w * raw((i + k) * H); all += w; } out[i] = sum / all; } const a = corners[0][1] - out[0], b = corners.at(-1)[1] - out[n - 1]; for (let i = 0; i < n; i++) out[i] += a + ((b - a) * i) / (n - 1); return out; };
// lines: pitch, roll, orbit, tight and g, as corners; tilt: how much of the pitch the whole formation takes along; rise: how fast they gain height; back: whether the turn goes all the way over
const flown = ({ by = 1, time, round = 0.28, rise = 0, tilt = 0, g = null, ...lines }) => {
  const T = {}; const paced = (c) => c.map(([t, v]) => [t * by, v]); for (const [k, c] of Object.entries(lines)) T[k] = drawn(time, paced(c), round); if (g) T.load = drawn(time, paced(g), 0.2).map((v) => Math.max(0, (v - 1) / 25));
  if (rise) { const n = T.pitch.length; T.y = new Float32Array(n); T.x = new Float32Array(n); let x = 0, y = 0, vx = 0, vy = 0; for (let i = 0; i < n; i++) { const a = T.pitch[i], e = 1 - Math.exp(-H * 5); vx += (rise * (Math.cos(a) - 1) - vx) * e; vy += (rise * Math.sin(a) - vy) * e; x += (vx - x / 2.2) * H; y += (vy - y / 2.2) * H; const k = 1 - soft(time - 2.2, time, i * H); T.x[i] = x * k; T.y[i] = y * k; } }
  if (tilt) T.tilt = T.pitch.map((v) => v * tilt); const names = Object.keys(T), turns = { roll: 1, orbit: 1, z: 1, yaw: 1 };
  return { pace: 1, time, at: (t, s, o) => { const f = Math.min(Math.max(t / H, 0), T[names[0]].length - 1.001), i = Math.floor(f), m = f - i; for (const k of names) o[k] += (T[k][i] * (1 - m) + T[k][i + 1] * m) * (turns[k] ? s : 1); } };
};
// Each manoeuvre adds to the calm flight and ends where it began. s: which way, 1 is to the right. load: how hard the wings are bent
export const MOVES = {
  roll: { pace: 1, time: 2.1, at: (t, s, o) => { o.roll += s * TAU * soft(0, 2.1, t); } }, // the turn at a reset
  snap: flown({ time: 2, round: 0.15, roll: [[0.34, 0], [1.56, TAU]], pitch: [[0.1, 0], [0.45, 0.06], [1.2, -0.03], [1.8, 0]], g: [[0.1, 1], [0.5, 2.2], [1.3, 1.6], [1.8, 1]] }), // the nose comes up a little first, or it would sink through the roll
  barrel: { pace: 1, time: 3.4, at: (() => { const turn = drawn(3.4, [[0.42, 0], [2.95, TAU]], 0.28); return (t, s, o) => { const f = Math.min(t / H, turn.length - 1.001), i = Math.floor(f), a = turn[i] + (turn[i + 1] - turn[i]) * (f - i); o.roll += s * a; o.y += 1.35 * (1 - Math.cos(a)); o.z += s * 1.6 * Math.sin(a); o.pitch += 0.2 * Math.sin(a) + 0.09 * hump(0, 0.5, 0.6, 1.3, t); o.yaw -= s * 0.12 * (1 - Math.cos(a)) * 0.5; o.load += 0.1 * hump(0, 0.6, 2.5, 3.3, t); }; })() }, // round a line in the air, the belly always outwards
  break: { pace: 0.84, time: 3.3, at: (t, s, o) => { o.roll += s * (1.32 * hump(0, 0.42, 1.0, 1.55, t) - 0.5 * hump(1.3, 1.9, 2.2, 3.1, t)); o.yaw -= s * (0.42 * hump(0.2, 0.75, 0.9, 1.7, t) - 0.2 * hump(1.5, 2.1, 2.3, 3.2, t)); o.z += s * 4.4 * hump(0.15, 1.35, 1.5, 3.3, t); o.pitch += 0.1 * hump(0.1, 0.5, 0.9, 1.5, t); o.load += 0.3 * hump(0.15, 0.5, 0.95, 1.6, t); } },
  climb: flown({ by: 0.84, time: 5.04, round: 0.25, rise: 2.3, tilt: 0.88, pitch: [[0.2, 0], [0.45, -0.06], [0.65, -0.04], [2.15, 0.8], [2.9, 0.8], [4.5, -0.15], [4.9, -0.15], [5.6, 0]], tight: [[0.3, 0], [1.6, 0.8], [3.2, 0.8], [5.2, 0]], roll: [[2.7, 0], [3.5, 0.3], [4.1, 0.3], [5.1, 0]], g: [[0.3, 1], [1, 5.4], [1.9, 6.3], [2.5, 3.2], [3.2, 1], [4.3, 0.4], [4.9, 2], [5.5, 1]] }),
  // the great climb: they duck, pull up together until the wings bend, stand on their tails, turn once round their middle as if they were one piece, and float over the top
  zoom: flown({ by: 0.8, time: 8.8, round: 0.32, rise: 2.1, tilt: 0.94, pitch: [[0.45, 0], [0.95, -0.14], [1.25, -0.11], [3.6, 1.16], [6.9, 1.16], [8.7, 0.02], [9.2, -0.2], [9.7, -0.2], [10.4, 0]], tight: [[0.4, 0], [2.4, 0.7], [7, 0.7], [9.9, 0]], roll: [[2.9, 0], [7.2, TAU]], g: [[0.4, 1], [0.95, 0.4], [1.6, 4.5], [2.3, 8.7], [3.9, 9.1], [4.8, 7.9], [6.6, 7.3], [7.3, 3], [8, 0.6], [9.3, 0.6], [9.9, 2], [10.4, 1]] }),
  haul: flown({ by: 0.8, time: 8.8, round: 0.32, rise: 2.1, tilt: 0.94, pitch: [[0.45, 0], [0.95, -0.14], [1.25, -0.11], [3.6, 1.16], [6.9, 1.16], [8.7, 0.02], [9.2, -0.2], [9.7, -0.2], [10.4, 0]], tight: [[0.4, 0], [2.4, 0.7], [7, 0.7], [9.9, 0]], roll: [[2.9, 0], [4.4, 0.16], [6, -0.12], [7.6, 0]], g: [[0.4, 1], [0.95, 0.4], [1.6, 4.5], [2.3, 8.7], [3.9, 9.1], [4.8, 7.9], [6.6, 7.3], [7.3, 3], [8, 0.6], [9.3, 0.6], [9.9, 2], [10.4, 1]] }), // the same for those who follow: only the leader turns round himself on the way up
  dive: { pace: 0.84, time: 3.4, at: (t, s, o) => { o.roll += s * 0.7 * hump(0, 0.5, 0.9, 1.7, t); o.pitch -= 0.4 * hump(0.1, 0.7, 0.8, 1.6, t) - 0.3 * hump(1.4, 2.1, 2.3, 3.3, t); o.y -= 2.3 * hump(0.2, 1.5, 1.6, 3.4, t); o.load += 0.24 * hump(1.3, 1.8, 2.2, 3, t); } },
  // a loop as it is flown: a hard pull at the bottom, slow and light over the top, then gathering speed down the back into the second pull
  loop: { pace: 1, time: 5.8, at: (() => { const T = 5.8, turn = drawn(T, [[0.26, 0], [0.85, 0.52], [2.04, 2.4], [3.19, 3.62], [4.42, 5.6], [5.27, TAU]], 0.33), load = drawn(T, [[0.26, 1], [0.94, 5.9], [1.7, 5.2], [2.55, 1.9], [3.15, 1.3], [3.82, 3.4], [4.42, 6.4], [5.1, 2], [5.52, 1]], 0.22); return (t, s, o) => { const f = Math.min(t / H, turn.length - 1.001), i = Math.floor(f), m = f - i, a = turn[i] + (turn[i + 1] - turn[i]) * m; o.pitch += a; o.tilt += a; o.x += 3.1 * Math.sin(a); o.y += 3.3 * (1 - Math.cos(a)); o.load += Math.max(0, (load[i] + (load[i + 1] - load[i]) * m - 1) / 25); }; })() },
  rock: { time: 1.7, at: (t, s, o) => { o.roll += s * 0.42 * Math.sin((t / 1.7) * TAU * 2) * hump(0, 0.3, 1.2, 1.7, t); } }, // the greeting with the wings
  swoop: { pace: 0.84, time: 3.5, at: (t, s, o) => { o.y += 3.6 * hump(0, 1.2, 1.5, 3.4, t); o.pitch += 0.46 * hump(0, 0.5, 0.6, 1.3, t) - 0.36 * hump(1.5, 2.2, 2.5, 3.4, t); o.roll += s * 0.5 * hump(0.3, 0.9, 1.5, 2.5, t); o.z += s * 1.7 * hump(0.4, 1.5, 1.9, 3.5, t); o.load += 0.22 * hump(0, 0.4, 0.7, 1.3, t); } }, // up over the top and down again
  weave: { pace: 0.84, time: 3.6, at: (t, s, o) => { o.z += s * 2.3 * (hump(0.1, 1.1, 1.2, 2.3, t) - 0.8 * hump(1.5, 2.5, 2.6, 3.6, t)); o.roll += s * (0.8 * hump(0, 0.4, 0.5, 1.1, t) - 0.95 * hump(0.9, 1.5, 1.8, 2.5, t) + 0.6 * hump(2.3, 2.8, 2.9, 3.6, t)); o.yaw -= s * 0.16 * (hump(0, 0.6, 0.7, 1.4, t) - hump(1.1, 1.8, 2, 2.9, t)); o.load += 0.16 * hump(0.1, 0.5, 2.4, 3.2, t); } }, // left, right and back
  surge: { pace: 0.84, time: 2.8, at: (t, s, o) => { o.x += 3.4 * hump(0, 0.9, 1.2, 2.8, t); o.pitch -= 0.08 * hump(0, 0.3, 0.6, 1.2, t) - 0.07 * hump(1.2, 1.7, 1.9, 2.7, t); o.y -= 0.7 * hump(0.1, 0.9, 1.1, 2.6, t); } }, // a push forward
};
const PACE = 1.16; for (const m of Object.values(MOVES)) { const at = m.at, k = m.pace || PACE; m.time /= k; m.at = (t, s, o) => at(t * k, s, o); } // all of them this much faster than they are written
const bank = (t) => 0.06 + 0.085 * Math.sin(t * 0.38); // one slow swing with soft ends; a little more towards the viewer, so that both wings are always seen

// lag: how far behind the leader it swings; place: where it flies beside it
export const createShip = ({ lag = 0, own = 0, place = null, side = 1 } = {}) => ({ lag, own, side, place: place && V(...place), spot: null, moves: [], jolts: [], come: -99, go: 1e9 });
const COMING = 2.7, GOING = 2.6;
// How the one on our right leaves: a small dip, the burner lights and she draws ahead of us while she pulls up, leans a little to the side and flies away along her own nose. She never crosses the picture of the others. Worked out once in small steps, so that place and attitude always belong together
const LEAVE = (() => { const out = [], h = 1 / 60; let x = 0, y = 0, z = 0; for (let i = 0; i <= 260; i++) { const t = i * h, up = 0.95 * soft(0.3, 1.9, t) - 0.07 * hump(0, 0.18, 0.2, 0.45, t), way = 0.22 * soft(1.2, 2.6, t), v = 46 + 48 * soft(0.1, 1.8, t); out.push([x, y, z, up, way, 0.45 * hump(0.7, 1.4, 1.8, 2.7, t)]); x += (v * Math.cos(up) * Math.cos(way) - 46) * h; y += v * Math.sin(up) * h; z -= v * Math.cos(up) * Math.sin(way) * h; } return out; })();
export const gone = (ship, t) => !!ship.place && (t < ship.come || t > ship.go + GOING);
const WIDE = 1.5; // how much farther the manoeuvres carry than they are written: seen from far off they would look small
const NONE = { roll: 0, pitch: 0, yaw: 0, x: 0, y: 0, z: 0, load: 0, tilt: 0, orbit: 0, tight: 0 }; // tilt, orbit, tight: how far the whole formation is tipped, turned round its middle and drawn together
const o = { ...NONE }, part = { ...NONE };
export function manoeuvre(ship, t) {
  o.roll = o.pitch = o.yaw = o.x = o.y = o.z = o.load = o.tilt = o.orbit = o.tight = 0; for (const m of ship.moves) if (t > m.from) { const u = Math.min((t - m.from) * m.tempo, MOVES[m.name].time); if (m.k < 1) { Object.assign(part, NONE); MOVES[m.name].at(u, m.side, part); for (const i in part) o[i] += part[i] * m.k; } else MOVES[m.name].at(u, m.side, o); }
  o.x *= WIDE; o.y *= WIDE; o.z *= WIDE;
  for (const j of ship.jolts) { const u = t - j.from; if (u > 0 && u < 1) { const d = j.hard * Math.exp(-5 * u); o.y -= 0.36 * d * Math.sin(u * 19); o.roll += j.side * 0.17 * d * Math.sin(u * 15); o.pitch += 0.035 * d * Math.sin(u * 23); } } return o;
}
// it is shaken: by a blast close by, by a cloud, by its own flares
export const jolt = (ship, t, hard = 1) => { ship.jolts = ship.jolts.filter((j) => t - j.from < 3).slice(-5); ship.jolts.push({ from: t, hard, side: Math.random() < 0.5 ? 1 : -1 }); };
// to another place in the formation; bow: how far it swings out behind and up on its way, so that two can change sides
export const shift = (ship, to, t, bow = [0, 0], time = 2) => { const a = where(ship, t, V()); ship.spot = { a, from: t, time, bow }; ship.place = V(...to); ship.side = Math.sign(ship.place.z) || 1; };
const where = (ship, t, out) => { const s = ship.spot; if (!s) return out.copy(ship.place); const k = soft(0, s.time, t - s.from), b = 4 * k * (1 - k); out.lerpVectors(s.a, ship.place, k); out.x += s.bow[0] * b; out.y += s.bow[1] * b; return out; }, SEAT = V();
// tempo: how fast this one flies it, everybody has his own. k: how much of it is flown, less when others are close; never less than 1 for a whole turn
export const start = (ship, name, side, t, k = 1, tempo = 1) => { ship.moves = ship.moves.filter((m) => t - m.from < MOVES[m.name].time + 2.5); const free = Math.max(t, ...ship.moves.map((m) => m.from + MOVES[m.name].time / m.tempo - 0.2)); if (free - t > 1.7) return false; ship.moves.push({ name, side, from: free, k, tempo }); return true; }; // one after the other: the next one waits until this one is nearly over
export const busy = (ship, t) => ship.moves.some((m) => t > m.from && t < m.from + MOVES[m.name].time / m.tempo);

export const swing = (ship, t) => bank(t - ship.lag) * (ship.place ? 0.85 : 1) + ship.own * Math.sin(t * 0.4 + ship.lag * 5);
export function lie(ship, t, still, q, p) { // it leans first, then slides and turns that way; the nose lifts a little in the lean
  const b = swing(ship, t), late = swing(ship, t - 0.9), k = still ? 0 : 1, l = ship.lag, m = manoeuvre(ship, t); let { roll, pitch, yaw } = m; const { tilt, orbit, tight } = m;
  p.set(m.x, 0.05 * Math.sin((t + l * 3) * 0.5) * k + m.y, late * 0.75 * k + m.z);
  if (ship.place) {
    where(ship, t, SEAT); if (tight || tilt || orbit) { SEAT.multiplyScalar(1 - 0.2 * tight).applyAxisAngle(X, orbit).applyAxisAngle(Z, tilt); } p.add(SEAT); if (ship.spot) roll += Math.sign(ship.place.z - ship.spot.a.z) * clamp(Math.abs(ship.place.z - ship.spot.a.z) / 6) * (0.85 * hump(0, 0.3, 0.45, 0.62, (t - ship.spot.from) / ship.spot.time) - 0.4 * hump(0.5, 0.75, 0.8, 1.05, (t - ship.spot.from) / ship.spot.time)); p.x += 0.45 * Math.sin(t * 0.21 + l * 7) + 0.2 * Math.sin(t * 0.53 + l * 3); p.y += 0.24 * Math.sin(t * 0.37 + l * 11) + 0.12 * Math.sin(t * 0.83 + l * 5); p.z += 0.26 * Math.sin(t * 0.29 + l * 9); /* holding a place is work, and each does it in his own time */
    const u = clamp((t - ship.come) / COMING), far = (1 - u) ** 3.4, g = clamp((t - ship.go) / GOING), out = g * g * (1.6 - 0.6 * g), s = ship.side; // it shoots up from behind and brakes into its place; it leaves in a steep bank to its own side
    const off = s > 0 && t > ship.go ? LEAVE[Math.min(LEAVE.length - 1, Math.floor((t - ship.go) * 60))] : null, on = off && LEAVE[Math.min(LEAVE.length - 1, Math.floor((t - ship.go) * 60) + 1)], mid = ((t - ship.go) * 60) % 1, L = (i) => (off ? off[i] + (on[i] - off[i]) * mid : 0); p.x += -140 * far + (s > 0 ? L(0) : 66 * out); p.y += -9 * far + (s > 0 ? L(1) : 30 * out); p.z += (s > 0 ? 8 : 4) * far + (s > 0 ? L(2) : -72 * out); // the one on our side goes up and away, not into the viewer's face
    roll += -s * 0.55 * hump(0.1, 0.35, 0.45, 0.95, u) + (s > 0 ? L(5) : s * 1.25 * soft(0, 0.7, t - ship.go)); yaw += s * 0.16 * far + (s > 0 ? L(4) : 0.7 * Math.min(1, out * 2.4)); pitch += 0.16 * far + (s > 0 ? L(3) : 0.2 * Math.min(1, out * 2.4));
  }
  q.setFromAxisAngle(Y, -late * 0.2 * k + yaw).multiply(Q.setFromAxisAngle(Z, (0.008 * Math.sin((t - l) * 0.4 + 0.6) + Math.abs(late) * 0.07) * k + pitch)).multiply(Q.setFromAxisAngle(X, (still ? 0.2 : b) + roll));
}
export const flex = (ship, t, side) => { const load = manoeuvre(ship, t).load, a = o.roll, r = a - manoeuvre(ship, t - 0.4).roll; return 0.1 + load + 0.02 * Math.sin(t * 0.6 + 0.8) + side * (1.5 * (swing(ship, t) - swing(ship, t - 0.55)) + 0.02 * r); }; // how far a wing tip bends up: the wing that goes down stays behind
// what the stick does: ahead of the jet, never past its stops
export function stick(ship, t) {
  const e = 0.05, f = 0.2, rate = (swing(ship, t + e) - swing(ship, t - e)) / (2 * e), push = (swing(ship, t + 0.35) - 2 * swing(ship, t) + swing(ship, t - 0.35)) / 0.1225;
  const r1 = manoeuvre(ship, t + f).roll, r0 = manoeuvre(ship, t).roll, r2 = manoeuvre(ship, t - f).roll, load = manoeuvre(ship, t).load, hard = clamp(((r1 - 2 * r0 + r2) / (f * f)) * 0.035, -0.42, 0.42), spin = (r1 - r2) / (2 * f);
  return { roll: clamp(rate * 0.85 + push * 0.8 + hard, -0.42, 0.42), pull: 0.03 * Math.sin((t - ship.lag) * 0.4 + 1.2) + load * 0.7, foot: clamp(rate * 0.7, -0.3, 0.3), air: Math.min(0.2, Math.max(0, Math.abs(rate) - 0.1) * 1.1 + Math.abs(spin) * 0.12 + load * 0.9) }; // air: how much of the threads at the wing tips is seen
}
