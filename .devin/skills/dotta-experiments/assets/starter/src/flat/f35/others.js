// The other jets, cut from planes like the first one and in the same metres: the twin engined one and the light single engined one that fly along, and the dark dart that is hunted.
// Each gives its groups, where its flames come out (station, height, aside, size) and what it can fire.
import { BEND, FACET, Parts, TAU, UP, finish, line, mirror, outline, range, sheet, skin, thick, wedge } from './model.js';

const HOOD = outline([[1, 0], [0.9, 0.5], [0.58, 0.9], [0.2, 1]], 2), HEX = [[1, 0], [0.58, 1], [-0.58, 1], [-1, 0], [-0.58, -1], [0.58, -1], [1, 0]];
const kit = () => { const G = {}; return { G, on: (name, hinge = null, axis = null) => (G[name] ||= Object.assign(new Parts(), { hinge, axis })) }; };
const flat = (f) => (s, y, z) => [s, z, f > 0 ? 0 : 1], none = () => [15.9, 0, 0];
// a body out of rows [station, top, bottom, half width, height of its edge]
const body = (P, table, kind, ramp, down) => { P.next(); for (const [half, up] of [[outline(UP), 1], [outline(down), 0]]) P.add(kind, skin(table.map(([s, top, bot, w, c]) => half.map(([u, v]) => [s, c + ((up ? top : bot) - c) * v, w * u]))), ramp, { aux: flat(up), crease: FACET, bias: up ? 0 : -0.02 }); };
// a wing or a tail: lead and trail give its edges at a place aside
const plane = (lead, trail, y, t0, t1, z0, z1) => (z, q, f) => { const k = (z - z0) / (z1 - z0), a = lead(z), b = trail(z); return [a + (b - a) * q, y + f * ((t0 + (t1 - t0) * k) * thick(q) + 0.006), z]; };
const CH = [0, 0.13, 0.36, 0.66, 1];
const upright = (P, { s0, s1, sweep, back, h, z, y, cant, kind, ramp, side }) => { // a fin
  const at = (a, q, f) => { const lead = s0 + a * sweep, trail = s1 + a * back, t = f * (0.08 * (1 - a / h) + 0.03 * (a / h)) * thick(q) + f * 0.006; return [lead + (trail - lead) * q, y + a * Math.cos(cant) - t * Math.sin(cant), z + a * Math.sin(cant) + t * Math.cos(cant)]; };
  P.next(); sheet(P, at, [0, h * 0.5, h * 0.96, h], CH, (f) => (s, yy) => [s, (yy - y) / Math.cos(cant), f * side > 0 ? 2 : 3], side, {}, ramp, kind);
};
const canopy = (P, rows, pilot, rear, ramp, kind) => { const at = line(rows), arch = (s, g = 0) => { const [, b, top, w] = at(s); return HOOD.map(([u, v]) => [s, b + (top - b + g) * v, (w + g) * u]); }, ss = rows.map((r) => r[0]); P.next().add('glass', skin(ss.filter((s) => s <= rear).map((s) => arch(s))), 'glass', { crease: FACET, aux: () => pilot }); if (ss.at(-1) > rear) P.next().add(kind, skin(ss.filter((s) => s >= rear).map((s) => arch(s))), ramp, { aux: none, crease: FACET }); return arch; };
const mouth = (P, corners, lean, s, deep) => { const ring = (d, k) => { const cy = corners.reduce((a, c) => a + c[1], 0) / corners.length, cz = corners.reduce((a, c) => a + c[0], 0) / corners.length; return corners.map(([z, y], i) => [s + lean[i] + d, cy + (y - cy) * k, cz + (z - cz) * k]); }; P.next().add('coat', skin([ring(0, 1.0), ring(-0.03, 0.97), ring(0.02, 0.92)], true), 'tape', { aux: none, bias: 0.05 }); P.next().add('duct', skin([ring(0.05, 0.9), ring(deep, 0.75), ring(deep, 0.05)], true), 'dark', { aux: (x) => [Math.min(1, Math.max(0, (x - s) / deep)), 0, 0], crease: 1 }); };
const rocket = (P, s, y, z, r = 0.1, long = 2.9) => { // a missile; the small one hangs at a wing tip
  const ring = (list) => skin(list.map(([a, q]) => range(0, TAU, 10).map((t) => [a, y + Math.sin(t) * q, z + Math.cos(t) * q]))); P.next().add('paint', ring([[s, 0.01], [s + 0.18, r * 0.75], [s + 0.36, r], [s + long, r], [s + long, 0.01]]), 'white'); for (const [a, wide, ramp] of [[s + long * 0.28, 0.09, 'yellow'], [s + long * 0.66, 0.09, 'burnt']]) P.next().add('paint', ring([[a, r], [a, r * 1.08], [a + wide, r * 1.08], [a + wide, r]]), ramp);
  for (const [a, l, h] of [[s + (r > 0.1 ? long * 0.46 : 0.4), r * 2.6, 0.17], [s + long - 0.45, 0.42, 0.24]]) for (let k = 0; k < 4; k++) { const t = TAU / 8 + (k * TAU) / 4, p = (x, q) => [x, y + Math.sin(t) * q, z + Math.cos(t) * q]; P.next().add('paint', skin([[p(a, r * 0.9), p(a + l, r * 0.9)], [p(a + 0.15, r * 0.9 + h), p(a + l, r * 0.9 + h)]]), a > s + long * 0.6 ? 'white' : 'dark'); }
};
const pylon = (P, z, s0, s1, top, low) => { for (const d of [-0.055, 0.055]) P.next().add('paint', skin([[[s0, top, z + d], [s1, top, z + d]], [[s0 + 0.35, low, z + d], [s1 - 0.12, low, z + d]]]), 'coat', { bias: -0.04 }); P.next().add('paint', skin([[[s0, top, z - 0.055], [s0, top, z + 0.055]], [[s0 + 0.35, low, z - 0.055], [s0 + 0.35, low, z + 0.055]], [[s1 - 0.12, low, z - 0.055], [s1 - 0.12, low, z + 0.055]]]), 'dark'); };
// missiles under the wings, each a group of its own that can fly off: [name, station, height, aside, thickness, length]
const hang = (on, P, side, top, list) => { for (const [name, s, y, z, r, long] of list) { pylon(P, z * side, s + long * 0.22, s + long * 0.78, top(z), y + r * 0.8); rocket(on(name + (side > 0 ? 'R' : 'L'), [s + long / 2, y, z * side], [0, 0, 1]), s, y, z * side, r, long); } };

export function raptor() {
  BEND.to = 14.7; const { G, on } = kit(), P = on('hull'), C = 'coat22';
  body(P, [[0, -0.1, -0.14, 0.012, -0.12], [1.1, 0.16, -0.36, 0.38, -0.08], [2.7, 0.42, -0.55, 0.68, -0.04], [4.2, 0.62, -0.66, 0.88, 0], [5.8, 0.9, -0.72, 1.08, 0.03], [7.4, 0.96, -0.78, 1.6, 0.05], [9.4, 0.88, -0.8, 1.98, 0.05], [12.4, 0.68, -0.7, 1.9, 0.02], [14.6, 0.46, -0.48, 1.5, 0], [16.4, 0.3, -0.32, 1.14, 0]], C, 'tape', [[1, 0], [0.88, 0.55], [0.62, 1]]);
  canopy(P, [[2.6, 0.32, 0.42, 0.03], [3.3, 0.4, 0.86, 0.36], [4.2, 0.5, 1.2, 0.5], [5.2, 0.6, 1.28, 0.52], [6.2, 0.7, 1.12, 0.36], [6.9, 0.8, 0.96, 0.12]], [0.75, 0.06, 0], 6.2, 'tape', C);
  for (const side of [1, -1]) {
    const box = [[1.02, 0.36], [1.98, 0.3], [1.9, -0.52], [1.0, -0.66]].map(([z, y]) => [z * side, y]), lean = [0.75, 0, 0.35, 1.1], aft = [[1.2, 0.5], [2.05, 0.2], [1.95, -0.5], [1.1, -0.72]].map(([z, y]) => [z * side, y]);
    P.next().add(C, skin([box.map(([z, y], i) => [5.0 + lean[i], y, z]), aft.map(([z, y]) => [8.4, y, z]), aft.map(([z, y]) => [11.5, y * 0.8, z * 0.96])], true), 'tape', { aux: (s, y, z) => [s, z, y > 0 ? 0 : 1], crease: FACET }); mouth(P, box, lean, 5.0, 1.2);
    P.next(); sheet(P, plane((z) => 6.7 + (z - 1.5) * 0.92, (z) => 14.5 - (z - 1.5) * 0.32, 0.06, 0.17, 0.05, 1.5, 6.4), [1.5, 2.4, 4, 5.6, 6.2, 6.4], CH, flat, side, {}, 'tape', C);
    P.next().add('lamp', mirror(wedge([[11.0, 0.05, 6.36, 0.01, 0.01], [11.3, 0.05, 6.4, 0.05, 0.04], [11.7, 0.05, 6.4, 0.01, 0.01]]), side), side > 0 ? 'green' : 'red');
    const T = on(side > 0 ? 'tailR' : 'tailL', [16.3, 0, 1.7 * side], [0, 0, 1]); T.next(); sheet(T, plane((z) => 14.3 + (z - 1.6) * 0.92, (z) => Math.min(18.6 - (z - 1.6) * 0.42, 17.2 + (z - 1.6) * 2.4), 0, 0.09, 0.03, 1.6, 4.3), [1.6, 2, 3.2, 4.15, 4.3], CH, flat, side, {}, 'tape', C);
    upright(P, { s0: 11.9, s1: 16.0, sweep: 0.62, back: -0.18, h: 2.75, z: 1.72, y: 0.2, cant: 0.48, kind: C, ramp: 'tape', side });
    // flat nozzles, one lip above and one below
    for (const f of [1, -1]) P.next().add('metal', mirror(skin([[16.0, 0.4], [16.9, 0.3], [17.45, 0.16]].map(([s, y]) => [0.24, 1.02].map((z) => [s, y * f, z]))), side), 'burnt', { bias: f > 0 ? 0 : -0.08, crease: 0.1 }); P.next().add('metal', mirror(skin([[16.0, 0.4], [16.9, 0.3], [17.3, 0.2]].map(([s, y]) => [[s, y, 1.03], [s, -y, 1.03]])), side), 'tape', { bias: -0.05 }); P.next().add('metal', mirror(skin([[16.0, 0.4], [16.9, 0.3], [17.3, 0.2]].map(([s, y]) => [[s, y, 0.23], [s, -y, 0.23]])), side), 'dark'); P.next().add('throat', mirror(skin([[-0.26, 0.26].map((y) => [16.7, y, 0.26]), [-0.26, 0.26].map((y) => [16.7, y, 1.0])]), side), 'fire', { aux: () => [0.95, 0.5, 0] });
    const M = on(side > 0 ? 'shotR' : 'shotL', [9.2, -0.95, 0.5 * side], [0, 0, 1]); rocket(M, 7.6, -0.95, 0.5 * side); // out of its bay, seen only when fired
    hang(on, P, side, () => -0.02, [['mid', 8.5, -0.52, 3.3, 0.13, 3.5], ['out', 9.3, -0.42, 4.6, 0.12, 3.3]]);
  }
  BEND.to = 11.9; return { made: finish(G), flames: [[17.2, 0, 0.63, 0.62], [17.2, 0, -0.63, 0.62]], shots: ['midR', 'midL', 'outR', 'outL', 'shotR', 'shotL'], inside: ['shotR', 'shotL'], middle: 8.9, size: 0.9 };
}

export function viper() {
  const { G, on } = kit(), P = on('hull'), C = 'coat16', R = 'coat';
  P.next().add('metal', wedge([[-0.75, -0.1, 0, 0.01, 0.01], [0.1, -0.1, 0, 0.03, 0.03]]), 'metal');
  body(P, [[0, -0.07, -0.13, 0.02, -0.1], [0.8, 0.14, -0.33, 0.25, -0.09], [2.1, 0.36, -0.5, 0.45, -0.05], [3.6, 0.5, -0.58, 0.58, 0], [5.2, 0.84, -0.6, 0.72, 0.02], [6.6, 0.88, -0.62, 0.92, 0.04], [9, 0.78, -0.72, 0.98, 0.04], [11.4, 0.7, -0.68, 0.9, 0.02], [12.9, 0.62, -0.62, 0.7, 0], [13.6, 0.58, -0.58, 0.58, 0]], C, R, [[1, 0], [0.86, 0.6], [0.5, 1]]);
  canopy(P, [[1.95, 0.28, 0.4, 0.05], [2.6, 0.34, 0.82, 0.33], [3.5, 0.42, 1.18, 0.45], [4.4, 0.52, 1.22, 0.46], [5.1, 0.64, 1.06, 0.36], [6, 0.78, 0.9, 0.16]], [-0.15, 0.08, 0], 5.1, R, C);
  { // the intake under the belly
    const box = [[0.62, -0.5], [0.5, -1.12], [-0.5, -1.12], [-0.62, -0.5]], lean = [0, 0.55, 0.55, 0]; P.next().add(C, skin([box.map(([z, y], i) => [4.0 + lean[i], y, z]), box.map(([z, y]) => [6.8, y * 0.98, z * 1.08]), box.map(([z, y]) => [9.6, Math.max(y, -0.86), z]), box.map(([z, y]) => [11.6, Math.max(y, -0.64), z * 0.8])], true), R, { aux: (s, y, z) => [s, z, 1], crease: FACET, bias: -0.02 }); mouth(P, box, lean, 4.0, 1.1);
    for (const side of [1, -1]) P.next().add('paint', mirror(skin([[[10.9, -0.6, 0.42], [12.4, -0.55, 0.42]], [[11.3, -1.15, 0.66], [12.4, -1.08, 0.64]]]), side), R, { bias: -0.08 });
  }
  for (const side of [1, -1]) {
    P.next().add(C, mirror(skin([[3.7, 0.52, 0.55], [5, 0.6, 0.98], [6.2, 0.7, 1.2], [7.1, 0.8, 1.5]].map(([s, a, b]) => [[s, 0.12, a], [s, 0.06, b], [s, -0.04, a]])), side), R, { aux: flat(1) }); // strake
    P.next(); sheet(P, plane((z) => 6.7 + (z - 0.85) * 0.84, (z) => 11.45 - (z - 0.85) * 0.02, 0.05, 0.13, 0.05, 0.85, 4.45), [0.85, 1.8, 3.2, 4.45], CH, flat, side, {}, R, C);
    P.next().add('paint', mirror(wedge([[9.0, 0.05, 4.52, 0.03, 0.03], [9.5, 0.05, 4.52, 0.07, 0.07], [11.6, 0.05, 4.52, 0.06, 0.06]]), side), 'dark', { bias: 0.1 });
    P.next().add('lamp', mirror(wedge([[7.35, -0.02, 1.66, 0.02, 0.02], [7.6, -0.02, 1.7, 0.05, 0.05], [7.9, -0.02, 1.7, 0.01, 0.01]]), side), side > 0 ? 'green' : 'red');
    const T = on(side > 0 ? 'tailR' : 'tailL', [13.1, 0, 0.8 * side], [0, 0, 1]); T.next(); sheet(T, plane((z) => 11.9 + (z - 0.72) * 0.84, (z) => 14.35, 0, 0.07, 0.03, 0.72, 2.75), [0.72, 1.6, 2.6, 2.75], CH, flat, side, {}, R, C);
    const M = on(side > 0 ? 'shotR' : 'shotL', [9.9, 0.05, 4.7 * side], [0, 0, 1]); rocket(M, 8.4, 0.05, 4.7 * side);
    hang(on, P, side, () => 0, [['mid', 8.1, -0.46, 3.5, 0.12, 3.1], ['in', 7.7, -0.54, 2.35, 0.14, 3.4]]);
  }
  P.next().add(C, wedge([[5.9, -1.56, 0, 0.02, 0.02], [6.7, -1.56, 0, 0.27, 0.25], [9.4, -1.56, 0, 0.3, 0.28], [11.3, -1.5, 0, 0.04, 0.04]], HEX), R, { aux: none, crease: FACET, bias: 0.03 }); pylon(P, 0, 7.2, 9.6, -0.8, -1.32); // a tank under the belly
  P.next().add(C, wedge([[7.6, 0.8, 0, 0.03, 0.03], [9.6, 0.84, 0, 0.16, 0.14], [12, 0.76, 0, 0.18, 0.2], [14.4, 0.62, 0, 0.12, 0.14]], HEX), R, { aux: none, crease: FACET });
  upright(P, { s0: 10.1, s1: 14.0, sweep: 0.95, back: 0.2, h: 2.75, z: 0, y: 0.85, cant: 0, kind: C, ramp: R, side: 1 }); for (const f of [1, -1]) P.next().add('paint', skin([[[12.55, 3.22, f * 0.055], [14.54, 3.22, f * 0.05]], [[12.78, 3.46, f * 0.052], [14.58, 3.46, f * 0.045]]]), 'red', { bias: 0.02 }); // a red band across its fin
  const turned = (list, n = 24) => skin(list.map(([s, r]) => range(0, TAU, n).map((a) => [s, Math.sin(a) * r, Math.cos(a) * r])));
  P.next().add('metal', turned([[13.45, 0.56], [13.5, 0.62], [13.75, 0.62], [13.8, 0.56]]), 'burnt', { bias: 0.03 }); for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU, w = (TAU / 24) * 0.92; P.next().add('petal', skin(range(13.7, 14.8, 3).map((s) => [-1, 0, 1].map((d) => { const r = 0.6 - 0.17 * ((s - 13.7) / 1.1) ** 1.3; return [s, Math.sin(a + d * w) * r, Math.cos(a + d * w) * r]; }))), 'burnt', { aux: (s, y, z, u, v) => [u * 2 - 1, v, 0] }); } P.next().add('throat', turned([[14.6, 0.42], [13.4, 0.44], [13.38, 0.02]]), 'fire', { aux: (s, y, z, u) => [Math.min(1, (14.8 - s) / 1.4), u, 0], crease: 1 });
  return { made: finish(G), flames: [[14.6, 0, 0, 0.82]], shots: ['midL', 'midR', 'shotL', 'shotR', 'inL', 'inR'], inside: [], middle: 7.4, size: 1 };
}

// what is hunted when the sky already holds three jets: a heavy missile, black with red bands, that comes towards us
export function inbound() {
  const { G, on } = kit(), P = on('hull'), oct = (list) => skin(list.map(([s, r]) => range(0, TAU, 8).map((a) => [s, Math.sin(a + 0.39) * r, Math.cos(a + 0.39) * r])));
  P.next().add('gem', oct([[0, 0.02], [0.25, 0.2], [0.6, 0.31]]), 'red', { crease: FACET, bias: 0.05 }); P.next().add('paint', oct([[0.6, 0.32], [1.3, 0.42], [5.2, 0.42], [5.7, 0.34], [5.7, 0.02]]), 'dark', { crease: FACET, bias: -0.06 }); for (const s of [1.5, 4.7]) P.next().add('paint', oct([[s, 0.43], [s, 0.45], [s + 0.16, 0.45], [s + 0.16, 0.43]]), 'red', { crease: FACET });
  for (const [s, l, h, k] of [[2.4, 1.2, 0.7, 0.8], [4.6, 0.9, 0.75, 0.45]]) for (let i = 0; i < 4; i++) { const a = TAU / 8 + (i * TAU) / 4, at = (x, r, e) => [x, Math.sin(a) * r + Math.cos(a) * e, Math.cos(a) * r - Math.sin(a) * e]; P.next(); for (const e of [0.02, -0.02]) P.add('paint', skin([[at(s, 0.38, e), at(s + l, 0.38, e)], [at(s + k, 0.38 + h, e), at(s + l, 0.38 + h, e)]]), 'dark', { bias: 0.02 }); }
  return { made: finish(G), flames: [[5.7, 0, 0, 0.7]], shots: [], inside: [], middle: 2.9, size: 0.72 };
}

// what is left of it: five pieces, each round its own middle
export function bits() {
  const { G, on } = kit(); [[1.8, 0.4, 0.22], [1.1, 0.22, 0.36], [1.4, 0.5, 0.1], [0.8, 0.3, 0.2], [1.1, 0.12, 0.42]].forEach(([l, w, h], i) => { const P = on(`bit${i}`, [0, 0, 0], [0, 0, 1]); P.next().add('paint', wedge([[-l / 2, 0, 0.1, w * 0.3, h * 0.4], [-l * 0.1, 0.05, 0, w, h], [l / 2, 0, -0.1, w * 0.5, h * 0.2]], HEX), 'dark', { bias: 0.1, crease: FACET }); P.next().add('throat', wedge([[l / 2, 0, -0.1, w * 0.5, h * 0.2], [l / 2 + 0.04, 0, -0.1, 0.01, 0.01]], HEX), 'fire', { aux: () => [0.8, 0.5, 0] }); });
  return finish(G);
}

// Who has to leave a jet that was hit: its canopy that flies off, the seat on its rocket, the pilot, and the parachute. Each round its own middle; the parachute hangs from the pilot's shoulders. A little larger than life, or nobody would see them.
export function leap() {
  const { G, on } = kit(), O = [0, 0, 0], Z1 = [0, 0, 1], bar = (P, s, y, z, a, b, c, ramp, bias = 0, kind = 'paint') => P.next().add(kind, wedge([[s - a, y, z, 0.01, 0.01], [s - a, y, z, c, b], [s + a, y, z, c, b], [s + a, y, z, 0.01, 0.01]], [[1, -1], [1, 1], [-1, 1], [-1, -1], [1, -1]]), ramp, { crease: FACET, bias });
  const limb = (P, a, b, r, ramp, bias = 0) => { const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d), n = d.map((v) => v / l), u = Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], c = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], e = c(n, u), m = Math.hypot(...e), f = e.map((v) => v / m), g = c(n, f), ring = (p, k) => range(0, TAU, 6).map((t) => p.map((v, i) => v + k * (Math.cos(t) * f[i] + Math.sin(t) * g[i]))); P.next().add('paint', skin([ring(a, 0.01), ring(a, r), ring(b, r * 0.85), ring(b, 0.01)]), ramp, { crease: FACET, bias }); };
  const ball = (P, s, y, z, r, ramp, bias = 0, kind = 'paint') => P.next().add(kind, skin(range(-1, 1, 6).map((k) => range(0, TAU, 8).map((t) => { const q = Math.sqrt(Math.max(0.0004, 1 - k * k)); return [s + r * q * Math.cos(t), y + r * k * 1.05, z + r * q * Math.sin(t)]; }))), ramp, { crease: 0.5, bias });
  { const P = on('hood', O, Z1), ring = (s, h, w) => range(0, Math.PI, 6).map((t) => [s, Math.sin(t) * h, Math.cos(t) * w]); P.next().add('gem', skin([ring(-1.5, 0.1, 0.1), ring(-0.7, 0.62, 0.5), ring(0.5, 0.74, 0.55), ring(1.3, 0.42, 0.36)]), 'glass', { crease: FACET }); P.next().add('paint', skin([ring(-0.76, 0.66, 0.54), ring(-0.6, 0.7, 0.55)]), 'dark'); P.next().add('paint', skin([ring(1.18, 0.5, 0.42), ring(1.34, 0.44, 0.4)]), 'dark'); }
  { const P = on('seat', O, Z1); bar(P, 0.42, 0.35, 0, 0.1, 0.8, 0.34, 'dark', 0.12); bar(P, 0.36, 1.05, 0, 0.12, 0.22, 0.26, 'rose'); bar(P, 0.02, -0.38, 0, 0.42, 0.1, 0.34, 'dark', 0.14); for (const z of [-0.36, 0.36]) bar(P, 0.05, -0.1, z, 0.36, 0.09, 0.03, 'burnt'); bar(P, 0.3, -0.62, 0, 0.16, 0.16, 0.2, 'burnt', 0.1); }
  { const P = on('man', O, Z1); limb(P, [0.05, -0.3, 0], [0.02, 0.42, 0], 0.3, 'olive', 0.08); bar(P, -0.2, 0.18, 0, 0.09, 0.2, 0.2, 'burnt', 0.05); ball(P, 0, 0.86, 0, 0.33, 'dark', 0.14); P.next().add('gem', skin([-0.16, 0.1].map((y) => range(-0.75, 0.75, 4).map((t) => [-Math.cos(t) * 0.36, 0.86 + y, Math.sin(t) * 0.36]))), 'rose', { bias: 0.12 }); bar(P, 0, 1.2, 0, 0.3, 0.05, 0.05, 'rose', 0.1); }
  for (const [name, side] of [['armR', 1], ['armL', -1]]) { const P = on(name, [0.02, 0.38, 0.3 * side], Z1); limb(P, [0.02, 0.38, 0.3 * side], [-0.12, 0.8, 0.52 * side], 0.12, 'olive', 0.1); limb(P, [-0.12, 0.8, 0.52 * side], [-0.02, 1.28, 0.42 * side], 0.1, 'olive', 0.12); ball(P, -0.02, 1.36, 0.42 * side, 0.12, 'dark', 0.2); }
  for (const [name, side] of [['legR', 1], ['legL', -1]]) { const P = on(name, [0.02, -0.28, 0.15 * side], Z1); limb(P, [0.02, -0.28, 0.15 * side], [-0.14, -0.86, 0.2 * side], 0.16, 'olive', 0.04); limb(P, [-0.14, -0.86, 0.2 * side], [0.06, -1.4, 0.2 * side], 0.12, 'olive', 0.02); bar(P, -0.02, -1.5, 0.2 * side, 0.2, 0.09, 0.1, 'dark', 0.1); }
  { const P = on('chute', O, Z1), n = 14, wide = 3.5, at = (u, t) => { const a = (t / n) * TAU, q = Math.sin(u * 1.62), scal = u > 0.99 ? 0.16 * Math.abs(Math.cos(t * Math.PI)) : 0, puff = 1 + 0.05 * Math.sin((t % 1) * Math.PI) * u; return [Math.cos(a) * q * wide * puff, 4.5 + Math.cos(u * 1.62) * 2.3 + scal, Math.sin(a) * q * wide * puff]; };
    for (let i = 0; i < n; i++) P.next().add('cloth', skin([0.1, 0.35, 0.6, 0.82, 1].map((u) => [0, 0.25, 0.5, 0.75, 1].map((k) => at(u, i + k * 0.999)))), i % 2 ? 'milk' : 'rose', { crease: 0.6 });
    P.next(); for (let i = 0; i < n; i += 1) { const a = at(1, i), b = [0, 0.7, 0.3 * Math.sign(a[2] || 1)], w = 0.022, l = Math.hypot(a[0], a[2]), u = [-a[2] / l, 0, a[0] / l]; P.add('cloth', skin([[a.map((v, j) => v - u[j] * w), a.map((v, j) => v + u[j] * w)], [b.map((v, j) => v - u[j] * w), b.map((v, j) => v + u[j] * w)]]), 'milk', { bias: -0.12 }); } }
  return finish(G);
}
