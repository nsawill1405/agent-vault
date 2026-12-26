// The jet, built in metres by stations: s from the nose (0) to the tail (15.7), y up, z to its right. `K` turns metres into units of the scene, where x runs to the nose; along its length it is drawn out a little (`KX`), because slender looks better.
// It is cut from planes: straight lines between few cross sections, each a polygon. Only round the engine it turns round.
// Everything that moves in flight is a group of its own with a hinge: flaps, tailplanes, rudders. The wings themselves bend in the vertex shader (`give`).
import * as THREE from 'three/webgpu';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { ID } from './look.js';
import { K, KX, MID } from './scale.js';

export const NOZZLE = 14.5, TIPS = [9.9, 0.02, 5.36]; // where a wing ends
export const place = (s, y, z, out = new THREE.Vector3()) => out.set((MID - s) * KX, y * K, z * K);
export const TAU = Math.PI * 2; const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k, range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

let part = 0;
export const BEND = { to: 11.9 }; // up to which station things bend with the wing
export class Parts {
  constructor() { this.kinds = {}; }
  next() { part++; return this; }
  // geo in metres (s, y, z). aux(s, y, z, u, v): what the material wants to know
  add(kind, geo, ramp, { bias = 0, aux = null, crease = 0.5 } = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone(); const p = g.attributes.position, uv = g.attributes.uv, n = p.count, A = new Float32Array(n * 3), O = new Float32Array(n * 3), W = new Float32Array(n * 2), v = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const s = p.getX(i), y = p.getY(i), z = p.getZ(i), out = clamp((Math.abs(z) - 1.8) / 3.55, 0, 1.1); O.set([ID[ramp], bias, part % 97], i * 3); A.set(aux ? aux(s, y, z, uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0) : [s, z, 9], i * 3);
      if (s < BEND.to) W[i * 2 + (z > 0 ? 0 : 1)] = out ** 1.8; place(s, y, z, v); p.setXYZ(i, v.x, v.y, v.z);
    }
    for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k);
    g = toCreasedNormals(g, crease); g.setAttribute('aux', new THREE.BufferAttribute(A, 3)); g.setAttribute('tone', new THREE.BufferAttribute(O, 3)); g.setAttribute('give', new THREE.BufferAttribute(W, 2)); (this.kinds[kind] ||= []).push(g); return this;
  }
}

// a skin over rows of points [s, y, z]
export function skin(rows, closed = false) {
  const m = rows[0].length, pos = [], uv = [], idx = [];
  rows.forEach((r, j) => r.forEach((p, i) => { pos.push(...p); uv.push(i / (closed ? m : m - 1), j / (rows.length - 1)); }));
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < (closed ? m : m - 1); i++) { const a = j * m + i, b = j * m + ((i + 1) % m), c = a + m, d = b + m; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
// straight lines through a table whose first column is the station
export const line = (table) => (s) => { let i = 0; while (i < table.length - 2 && s > table[i + 1][0]) i++; const a = table[i], b = table[i + 1], k = clamp((s - a[0]) / (b[0] - a[0])); return a.map((v, c) => (c ? lerp(v, b[c], k) : s)); };
const knots = (table, from = -99, to = 99) => table.map((row) => row[0]).filter((v) => v >= from && v <= to);
// a long body with six sides out of rows [station, height, aside, half width, half height]
export const wedge = (rows, n = [[1, 0], [0.58, 1], [-0.58, 1], [-1, 0], [-0.58, -1], [0.58, -1], [1, 0]]) => skin(rows.map(([a, y, z, w, h]) => n.map(([u, v]) => [a, y + v * h, z + u * w])));
export const FACET = 0.11; // planes that meet at more than this (radians) keep a sharp edge
const ball = (s, y, z, a, b, c, n = 20, m = 12) => new THREE.SphereGeometry(1, n, m).scale(a, b, c).translate(s, y, z);
export const over = (s, y, z) => [s, z, 0], under = (s, y, z) => [s, z, 1];

// fuselage: station, top, bottom, half width, height of its edge
const BODY_T = [[0, -0.15, -0.18, 0.012, -0.165], [0.9, 0.11, -0.44, 0.37, -0.15], [2.2, 0.35, -0.68, 0.66, -0.1], [3.4, 0.54, -0.79, 0.85, -0.04], [4.8, 0.84, -0.86, 1.0, 0.02], [5.9, 1.06, -0.88, 1.2, 0.05], [7.6, 1.06, -0.9, 1.46, 0.07], [9.6, 0.95, -0.88, 1.5, 0.06], [11.35, 0.79, -0.79, 1.14, 0.03], [12.4, 0.71, -0.71, 0.84, 0], [13.2, 0.67, -0.67, 0.68, 0]], BODY = line(BODY_T);
export const UP = [[1, 0], [0.84, 0.42], [0.5, 0.86], [0.17, 1]], DOWN = [[1, 0], [0.86, 0.45], [0.55, 1]]; // the right half of its cross section above and below the edge, as shares of half width and height
export const outline = (half, n = 4) => { const all = [...half, ...half.map(([u, v]) => [-u, v]).reverse()], out = []; all.forEach((a, i) => { const b = all[i + 1]; if (b) for (let k = 0; k < n; k++) out.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); else out.push(a); }); return out; }, OUT = { up: outline(UP), down: outline(DOWN) };
const NACELLE_T = [ // the five corners of an intake as (z, y): top inside, top outside, shoulder, bottom outside, bottom inside
  [4.8, 0.86, 0.48, 1.32, 0.42, 1.64, 0.1, 1.3, -0.6, 0.72, -0.8], [6, 0.88, 0.62, 1.4, 0.5, 1.76, 0.1, 1.4, -0.66, 0.76, -0.87], [7.5, 0.84, 0.68, 1.4, 0.5, 1.8, 0.08, 1.44, -0.66, 0.78, -0.89], [9.5, 0.8, 0.6, 1.34, 0.42, 1.74, 0.05, 1.4, -0.58, 0.74, -0.84], [11.2, 0.76, 0.46, 1.2, 0.3, 1.5, 0.02, 1.24, -0.42, 0.66, -0.72], [12.1, 0.66, 0.32, 1.02, 0.2, 1.22, 0, 1.0, -0.26, 0.56, -0.5]], NACELLE = line(NACELLE_T);
// the lowest skin at a place under the jet
export const BAY = { from: 6.35, to: 10.2, in: 0.1, out: 1.1 }, floorAt = (s, z) => {
  const [, , bot, w, c] = BODY(s), u = z / w, h = u < 0.55 ? 1 : u < 0.86 ? lerp(1, 0.45, (u - 0.55) / 0.31) : lerp(0.45, 0, clamp((u - 0.86) / 0.14)), a = c + (bot - c) * h, n = NACELLE(s), k = (z - n[9]) / (n[7] - n[9]); return k < 0 || k > 1 ? a : Math.min(a, lerp(n[10], n[8], k)); };
const LIP = [0.62, 0.12, 0, 0.26, 0.86]; // how far each corner of the opening lies behind its foremost one
const lead = (z) => 6.3 + (z - 1.6) * 0.675, trail = (z) => 11.75 - (z - 1.6) * 0.23, HINGE = 0.775, THICK = line([[0, 0], [0.13, 0.72], [0.36, 1], [0.66, 0.82], [1, 0]]), thick = (q) => THICK(q)[1]; export { thick, range, lerp, clamp, smooth };
export const wingAt = (z, q, f) => { const a = lead(z), b = trail(z), t = lerp(0.17, 0.05, clamp((z - 1.5) / 3.85)); return [lerp(a, b, q), 0.09 - 0.022 * (z - 1.6) + f * (t * thick(q) + 0.006), z]; };
const tailAt = (z, q, f) => { const a = 11.95 + (z - 1.5) * 0.7, b = Math.min(15.35 - (z - 1.5) * 0.25, 14.45 + (z - 1.5) * 2.1); return [lerp(a, b, q), f * (lerp(0.085, 0.03, (z - 1.5) / 1.95) * thick(q) + 0.005), z]; };
const CANT = 0.43, finAt = (h, q, f) => { const a = 10.55 + h * 0.72, b = 13.85 - h * 0.04, t = f * (lerp(0.085, 0.03, h / 2.42) * thick(q) + 0.006); return [lerp(a, b, q), 0.2 + h * Math.cos(CANT) - t * Math.sin(CANT), 1.3 + h * Math.sin(CANT) + t * Math.cos(CANT)]; };

export const mirror = (g, side) => { if (side < 0) { g.scale(1, 1, -1); } return g; };
// a surface with two faces between two spans; f(span, chord, face)
export const sheet = (Q, at, span, chord, aux, side, opts = {}, ramp = 'coat', kind = 'coat') => {
  for (const f of [1, -1]) Q.add(kind, mirror(skin(span.map((a) => chord.map((q) => at(a, q, f)))), side), ramp, { ...opts, crease: 0.03, aux: aux(f) });
  for (const [list, fixed] of [[span, 'q'], [chord, 'a']]) for (const e of [0, 1]) Q.add(kind, mirror(skin(list.map((x) => [1, -1].map((f) => (fixed === 'q' ? at(x, chord.at(-e), f) : at(span.at(-e), x, f))))), side), ramp, { ...opts, bias: (opts.bias || 0) - 0.03 }); // closes its edges
};

export function forge() {
  const G = {}, on = (name, hinge = null, axis = null) => (G[name] ||= Object.assign(new Parts(), { hinge, axis })), P = on('hull');

  // ---- fuselage, upper and lower half
  const half = (up, at) => at.map((s) => { const [, top, bot, w, c] = BODY(s), h = (up ? top : bot) - c, list = up ? OUT.up : OUT.down, round = smooth(11.4, 13.1, s); return list.map(([u, v], i) => { const t = (i / (list.length - 1)) * Math.PI; return [s, c + h * lerp(v, Math.sin(t), round), w * lerp(u, Math.cos(t), round)]; }); });
  P.next(); for (const [at, crease] of [[knots(BODY_T, 0, 11.35), FACET], [range(11.35, 13.2, 12), 0.4]]) { P.add('coat', skin(half(true, at)), 'coat', { aux: over, crease }); P.add('coat', skin(half(false, at)), 'coat', { aux: under, crease, bias: -0.02 }); }

  // ---- intakes with their bumps and the dark behind them
  for (const side of [1, -1]) {
    const ring = (s, inset = 0) => { const v = NACELLE(Math.max(s, 4.8)), c = [1.2, -0.1], back = 1 - clamp((s - 4.8) / 1.5), pts = LIP.map((l, i) => { const z = v[1 + i * 2], y = v[2 + i * 2], d = Math.hypot(z - c[0], y - c[1]); return [s + l * back, y - ((y - c[1]) / d) * inset, z - ((z - c[0]) / d) * inset]; }); const out = []; pts.forEach((p, i) => { const a = pts[(i + 4) % 5], b = pts[(i + 1) % 5], cut = 0.05, go = (q, k) => q.map((v2, j) => p[j] + (v2 - p[j]) * k), A = go(a, Math.min(0.45, cut)), B = go(b, Math.min(0.45, cut)); for (const t of [0, 0.33, 0.67, 1]) out.push([0, 1, 2].map((j) => (1 - t) ** 2 * A[j] + 2 * t * (1 - t) * p[j] + t * t * B[j])); }); return out; };
    const shell = [4.8, 5.2, 5.7, ...knots(NACELLE_T, 6)].map((s) => ring(s)), upper = (s, y, z) => [s, z, y > 0.1 ? 0 : 1]; // its shoulder parts the sheet seen from above from that seen from below
    P.next().add('coat', mirror(skin(shell, true), side), 'coat', { aux: upper, crease: FACET });
    P.next().add('coat', mirror(skin([ring(4.8), ring(4.77, 0.02), ring(4.78, 0.055), ring(4.9, 0.075)], true), side), 'tape', { bias: 0.05 }); // the lip
    P.next().add('duct', mirror(skin([ring(4.86, 0.07), ring(5.2, 0.1), ring(5.7, 0.15), ring(6.3, 0.22)], true), side), 'dark', { aux: (s) => [clamp((s - 4.9) / 1.1), 0, 0], crease: 1 });
    P.add('duct', mirror(skin([ring(6.25, 0.2), ring(6.25, 0.6)], true), side), 'dark', { aux: () => [1, 0, 0] });
    P.next().add('coat', wedge([[4.05, -0.1, 0.86, 0.02, 0.02], [4.8, -0.1, 0.94, 0.17, 0.3], [5.5, -0.1, 0.98, 0.2, 0.36], [6.1, -0.1, 1, 0.1, 0.3]].map(([a, y, z, w, h]) => [a, y, z * side, w, h])), 'coat', { bias: 0.02, crease: FACET });
  }

  // ---- wings; the flaps hang on hinges of their own
  for (const side of [1, -1]) {
    const flat = (f) => (f > 0 ? over : under), n = side > 0 ? 'R' : 'L', zs = [1.45, 1.7, 1.95, ...range(2.2, 5.1, 12), 5.28, 5.35], qs = [0, 0.012, 0.03, 0.07, 0.14, 0.24, 0.36, 0.5, 0.64, HINGE - 0.004], rear = [HINGE - 0.004, 0.88, 1];
    P.next(); sheet(P, wingAt, zs, qs, flat, side); sheet(P, wingAt, [1.45, 1.7, 2.05], rear, flat, side); sheet(P, wingAt, [4.42, 4.8, 5.28, 5.35], rear, flat, side);
    const A = wingAt(2.08, HINGE + 0.006, 0), B = wingAt(4.39, HINGE + 0.006, 0), F = on(`flap${n}`, [A[0], A[1], A[2] * side], side > 0 ? [B[0] - A[0], B[1] - A[1], B[2] - A[2]] : [A[0] - B[0], A[1] - B[1], B[2] - A[2]]);
    F.next(); sheet(F, wingAt, [2.08, 2.7, 3.3, 3.9, 4.39], [HINGE + 0.006, 0.83, 0.9, 1], flat, side, { bias: 0.015 });
    P.next().add('lamp', mirror(ball(8.98, 0.02, 5.31, 0.2, 0.035, 0.05, 10, 6), side), side > 0 ? 'green' : 'red'); // the lights at the wing tips
    P.next().add('lamp', mirror(skin(range(9.45, 10.3, 3).map((s) => [5.18, 5.27].map((z) => [s, wingAt(z, (s - lead(z)) / (trail(z) - lead(z)), 1)[1] + 0.012, z]))), side), 'strip', { bias: -0.2 });
    // the strake from the shoulder of the intake to the wing
    P.next().add('coat', mirror(skin([[4.95, 1.6, 1.64], [5.7, 1.62, 1.92], [6.5, 1.55, 2.0], [7.1, 1.5, 2.1]].map(([s, a, b]) => [[s, 0.2, a], [s, 0.13, b], [s, 0.03, a]])), side), 'coat', { aux: over });
    // ---- booms, tailplanes, fins
    P.next().add('coat', mirror(wedge([[9.7, 0.06, 1.24, 0.22, 0.05], [10.9, 0.02, 1.33, 0.34, 0.2], [12.4, 0, 1.36, 0.34, 0.24], [13.8, 0, 1.38, 0.28, 0.17], [14.95, 0, 1.38, 0.1, 0.02]]), side), 'coat', { aux: () => [15.9, 0, 0], bias: -0.01, crease: FACET });
    const T = on(`tail${n}`, [13.7, 0, 1.6 * side], [0, 0, 1]); T.next(); sheet(T, tailAt, [1.62, 1.75, 1.92, ...range(2.1, 3.35, 5), 3.45], [0, 0.015, 0.05, 0.14, 0.3, 0.5, 0.75, 1], flat, side);
    const fin = (f) => (s, y, z) => [s, (y - 0.2) / Math.cos(CANT), f * side > 0 ? 2 : 3], hs = [0, 0.2, 0.34, 0.7, 1.1, 1.5, 1.9, 2.06, 2.35, 2.42], TURN = 0.735;
    P.next(); sheet(P, finAt, hs, [0, 0.015, 0.05, 0.14, 0.3, 0.5, TURN - 0.004], fin, side); sheet(P, finAt, [0, 0.2, 0.33], [TURN - 0.004, 0.86, 1], fin, side); sheet(P, finAt, [2.07, 2.35, 2.42], [TURN - 0.004, 0.86, 1], fin, side);
    const a = finAt(0.36, TURN + 0.005, 0), b = finAt(2.04, TURN + 0.005, 0), R = on(`rudder${n}`, [a[0], a[1], a[2] * side], [b[0] - a[0], b[1] - a[1], (b[2] - a[2]) * side]);
    R.next(); sheet(R, finAt, [0.36, 0.9, 1.5, 2.04], [TURN + 0.005, 0.85, 1], fin, side, { bias: 0.015 });
    for (const f of [1, -1]) P.next().add('lamp', mirror(skin(range(0.5, 1.05, 2).map((h) => [0.2, 0.235].map((q) => { const p = finAt(h, q, f); p[2] += f * 0.012; return p; }))), side), 'strip', { bias: -0.2 }); // formation lights
    const nose = (s, k) => { const [, top, bot, w, c] = BODY(s), [u, v] = k > 0 ? UP[1] : DOWN[1], a = Math.abs(k); return [s, c + ((k > 0 ? top : bot) - c) * v * a, w * lerp(1, u, a) + 0.012]; }; // on the plane beside the edge
    P.next().add('lamp', mirror(skin(range(2.35, 3.05, 3).map((s) => [0.3, 0.62].map((k) => nose(s, k)))), side), 'strip', { bias: -0.2 });
    for (const s of [0.95, 1.25]) { const p = nose(s, -0.4); P.next().add('metal', mirror(new THREE.ConeGeometry(0.022, 0.2, 6).rotateZ(Math.PI / 2.4).rotateY(-0.35).translate(p[0] - 0.05, p[1], p[2] + 0.03), side), 'metal', { bias: -0.12 }); } // probes
  }

  // ---- canopy: smoked glass with a breath of gold, its bow, and the pilot, who is worked out in the shader
  const HOOD_T = [[2.1, 0.27, 0.35, 0.03], [2.75, 0.36, 0.76, 0.35], [3.5, 0.46, 1.05, 0.5], [4.5, 0.56, 1.2, 0.54], [5.3, 0.7, 1.17, 0.48], [6, 0.85, 1.06, 0.26]], HOOD = line(HOOD_T), ARCH = outline([[1, 0], [0.9, 0.5], [0.58, 0.9], [0.2, 1]], 2), hood = (s, [u, v], grow = 0) => { const [, b, top, w] = HOOD(s); return [s, b + (top - b + grow) * v, (w + grow) * u]; };
  P.next().add('glass', skin(knots(HOOD_T, 0, 5.3).map((s) => ARCH.map((q) => hood(s, q)))), 'glass', { crease: FACET, aux: () => [0, 0, 0] });
  P.next().add('coat', skin([5.3, 6].map((s) => ARCH.map((q) => hood(s, q)))), 'coat', { crease: FACET, aux: () => [15.9, 0, 0] });
  const strap = (s0, s1, grow, ramp, bias) => P.next().add('metal', skin([s0, s0, s1, s1].map((s, i) => ARCH.map((q) => hood(s, q, i === 0 || i === 3 ? -0.01 : grow)))), ramp, { bias, crease: 0.3 });
  strap(3.1, 3.19, 0.018, 'dark', 0.06); strap(5.26, 5.35, 0.014, 'dark', 0.06);
  for (const side of [1, -1]) P.next().add('metal', mirror(skin([2.12, 2.75, 3.5, 4.5, 5.3].map((s) => [[0, 0.012], [0.16, 0.024], [0.3, 0.004]].map(([k, g]) => hood(s, [1 - 0.1 * k * 2, k], g)))), side), 'dark', { bias: 0.04, crease: 0.2 }); // the sill

  // ---- under the nose the facets of the sensor, on the left shoulder the bulge of the gun
  const gem = [[2.05, -0.65, 0.02, 0.02], [2.28, -0.69, 0.14, 0.13], [2.58, -0.73, 0.17, 0.14], [2.9, -0.76, 0.07, 0.03]].map(([s, y, w, h]) => [[-1, 0.4], [-0.62, -0.55], [0, -0.9], [0.62, -0.55], [1, 0.4]].map(([a, b]) => [s, y + b * h, a * w]));
  P.next().add('gem', skin(gem), 'lens', { crease: 0.05, bias: -0.16 });
  P.next().add('coat', wedge([[5.1, 0.46, -1.1, 0.02, 0.02], [5.55, 0.5, -1.1, 0.2, 0.17], [6.9, 0.54, -1.1, 0.24, 0.2], [8, 0.5, -1.06, 0.04, 0.03]]), 'coat', { bias: 0.015, crease: FACET }); P.next().add('metal', new THREE.CylinderGeometry(0.045, 0.045, 0.4, 8).rotateZ(Math.PI / 2).translate(5.3, 0.5, -1.13), 'dark', { bias: -0.1 });

  // ---- engine: a collar, two rows of petals with pointed ends, a ribbed throat with the fire at its bottom
  const turned = (list, n = 36) => skin(list.map(([s, r]) => range(0, TAU, n).map((a) => [s, Math.sin(a) * r * 0.93, Math.cos(a) * r * 0.93])));
  P.next().add('metal', turned([[13.05, 0.7], [13.12, 0.755], [13.38, 0.75], [13.42, 0.7]]), 'burnt', { bias: -0.02 });
  for (const [row, s0, s1, tip, r0, r1, off] of [[0, 13.3, 14.2, 14.5, 0.725, 0.585, 0], [1, 13.3, 14.05, 14.36, 0.695, 0.565, 0.5]]) for (let k = 0; k < 15; k++) {
    const a0 = ((k + off) / 15) * TAU, w = (TAU / 15) * 0.47, at = (s, d, lift) => { const r = lerp(r0, r1, ((s - s0) / (tip - s0)) ** 1.25) + lift, a = a0 + d * w; return [s, Math.sin(a) * r * 0.93, Math.cos(a) * r * 0.93]; };
    const face = (lift) => [...range(s0, s1, 4).map((s) => [-1, -0.8, 0, 0.8, 1].map((d) => at(s, d, lift + (Math.abs(d) === 1 ? -0.018 : Math.abs(d) < 0.1 ? 0.008 : 0)))), [-0.55, -0.44, 0, 0.44, 0.55].map((d) => at(lerp(s1, tip, 0.5), d, lift)), [-0.1, -0.05, 0, 0.05, 0.1].map((d) => at(tip, d, lift - 0.01))];
    P.next().add('petal', skin(face(0)), 'burnt', { aux: (s, y, z, u, v) => [u * 2 - 1, v, row], bias: row ? -0.12 : 0, crease: 0.6 }); P.add('petal', skin(face(-0.035)), 'burnt', { aux: (s, y, z, u, v) => [u * 2 - 1, v, 2], bias: -0.1 });
  }
  P.next().add('throat', turned([[14.0, 0.53], [13.4, 0.55], [12.9, 0.56], [12.6, 0.52]], 40), 'fire', { aux: (s, y, z, u) => [clamp((14.2 - s) / 1.6), u, 0], crease: 1 }); P.next().add('throat', turned([[12.62, 0.56], [12.6, 0.3], [12.58, 0.02]], 40), 'fire', { aux: (s, y, z, u) => [1, u, 1], crease: 1 });
  return finish(G);
}
// every group with its hinge and its shapes, in units of the scene
export function finish(G) {
  return Object.fromEntries(Object.entries(G).map(([name, Q]) => {
    const hinge = Q.hinge ? place(...Q.hinge) : null, axis = Q.axis ? new THREE.Vector3(-Q.axis[0] * KX, Q.axis[1] * K, Q.axis[2] * K).normalize() : null, all = Object.entries(Q.kinds).map(([kind, list]) => { const g = mergeGeometries(list); if (hinge) g.translate(-hinge.x, -hinge.y, -hinge.z); return [kind, g]; }); return [name, { hinge, axis, all }];
  }));
}
