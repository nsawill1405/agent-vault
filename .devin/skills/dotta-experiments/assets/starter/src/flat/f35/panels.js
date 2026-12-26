// What is drawn on the skin of the jet: taped seams with saw teeth, fine panel lines, darker fields and the number on the fins. All of it is kept as distances (in metres) in one picture, so that lines stay crisp at any zoom.
// Four sheets: 0 seen from above, 1 from below (both by station and distance from the middle, so left and right are the same), 2 and 3 the two faces of a fin (station, height).
import * as THREE from 'three/webgpu';
import { select, texture, vec2, vec4 } from 'three/tsl';

const N = 1024, SPAN = 0.3, UNDER = 0.1;
// draw({ line, field, saw, hatch }) puts the lines in; flat and fin: texels in a metre; from: the station where a fin begins. Gives what a material asks for the distances at a place
export function sheets(draw, { flat: FLAT = 64, fin: FIN = 112, from = 10.2 } = {}) {
const data = new Uint8Array(N * N * 4).fill(255);
const SHEETS = [{ k: FLAT, x: 0, y: 0, s: 0, h: 350 }, { k: FLAT, x: 0, y: 353, s: 0, h: 350 }, { k: FIN, x: 0, y: 708, s: from, h: 300 }, { k: FIN, x: 512, y: 708, s: from, h: 300 }];
const away = (px, py, [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(px - ax - dx * t, py - ay - dy * t); };
const each = (sheet, pts, act) => { // every texel near these points
  const S = SHEETS[sheet], xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), w = sheet > 1 ? 510 : N, r = SPAN - UNDER;
  const x0 = Math.max(0, Math.floor((Math.min(...xs) - r - S.s) * S.k)), x1 = Math.min(w - 1, Math.ceil((Math.max(...xs) + r - S.s) * S.k)), y0 = Math.max(0, Math.floor((Math.min(...ys) - r) * S.k)), y1 = Math.min(S.h, Math.ceil((Math.max(...ys) + r) * S.k));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) act(((S.y + y) * N + S.x + x) * 4, (x + 0.5) / S.k + S.s, (y + 0.5) / S.k);
};
const put = (at, d) => { data[at] = Math.min(data[at], Math.max(0, Math.min(255, Math.round(((d + UNDER) / SPAN) * 255)))); };
const line = (sheet, channel, pts, wide = 0) => { for (let i = 0; i < pts.length - 1; i++) each(sheet, [pts[i], pts[i + 1]], (at, x, y) => put(at + channel, away(x, y, pts[i], pts[i + 1]) - wide)); };
const field = (sheet, pts) => each(sheet, pts, (at, x, y) => { let d = 9, inside = false; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; d = Math.min(d, away(x, y, a, b)); if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside; }); put(at + 3, inside ? -d : d); });
// a seam with n teeth of the given height between two places
const saw = (a, b, n, tall) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), out = [a]; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; out.push([a[0] + dx * t - (dy / l) * tall, a[1] + dy * t + (dx / l) * tall], [a[0] + (dx * (i + 1)) / n, a[1] + (dy * (i + 1)) / n]); } return out; };
// a hatch: straight along its length, teeth at both ends
const hatch = (sheet, s0, s1, a, b, n = 2, c = 0, tall = 0.13) => { line(sheet, c, saw([s0, a], [s0, b], n, tall)); line(sheet, c, saw([s1, b], [s1, a], n, tall)); line(sheet, c, [[s0, a], [s1, a]]); line(sheet, c, [[s0, b], [s1, b]]); };
draw({ line, field, saw, hatch });
const map = new THREE.DataTexture(data, N, N); map.minFilter = map.magFilter = THREE.LinearFilter; map.needsUpdate = true;
// aux: station, distance from the middle or height, sheet. Gives four distances: taped seam, fine line, print, darker field
return (aux) => { const at = (i) => { const S = SHEETS[i]; return vec2(aux.x.sub(S.s).mul(S.k).add(S.x), aux.y.abs().mul(S.k).add(S.y)).div(N); }; return texture(map, select(aux.z.lessThan(0.5), at(0), select(aux.z.lessThan(1.5), at(1), select(aux.z.lessThan(2.5), at(2), at(3))))).mul(SPAN).sub(vec4(UNDER)); };
}

const lead = (z) => 6.3 + (z - 1.6) * 0.675, trail = (z) => 11.75 - (z - 1.6) * 0.23;
export const lightning = ({ line, field, saw, hatch }) => {
  for (const f of [0, 1]) { // the same above and below
    line(f, 0, saw([1.62, 0], [1.62, 1.1], 3, -0.16)); field(f, [[-0.3, -0.3], [1.62, -0.3], [1.62, 1.1], [-0.3, 1.1]]); // radome
    line(f, 0, [[lead(2.02) + 0.5, 2.02], [lead(5.35) + 0.36, 5.5]]); // the flap along the leading edge
    line(f, 0, saw([7.15, 2.06], [11.6, 2.06], 9, 0.09)); // wing root
    line(f, 1, [[lead(3.2) + 0.55, 3.2], [10.35, 3.2]]); line(f, 1, [[lead(4.35) + 0.5, 4.35], [10.3, 4.35]]);
    line(f, 0, [[12.35, 1.62], [13.75, 3.5]]); line(f, 1, [[14.15, 1.8], [14.3, 3.4]]); // tailplane
    line(f, 0, saw([12.62, 0], [12.62, 1.05], 3, 0.13));
  }
  // above
  line(0, 0, [[2.02, 0], [2.42, 0.42], [3.3, 0.66], [5.3, 0.66], ...saw([5.3, 0.66], [6.1, 0], 3, 0.1).slice(1)]); // round the canopy
  line(0, 0, saw([6.75, 0], [6.75, 1.5], 5, 0.12)); line(0, 0, saw([9.3, 0], [9.3, 1.9], 6, 0.12)); line(0, 0, saw([11.35, 0], [11.35, 1.1], 3, 0.12));
  line(0, 1, [[6.75, 0.34], [12.6, 0.34]]); hatch(0, 7.4, 8.7, 0.6, 1.2, 2); hatch(0, 9.85, 10.85, 0.55, 1.05, 2);
  hatch(0, 9.2, 10.1, 2.45, 2.95, 1, 1, 0.12); hatch(0, 9.35, 10.1, 3.5, 4, 1, 1, 0.12);
  for (const z of [2.45, 3.75]) for (let i = 0; i < 4; i++) line(0, 2, [[lead(z) + 0.75 + i * 0.13, z], [lead(z) + 0.8 + i * 0.13, z + 0.16]], 0.014); // small print
  // below: the two weapon bays, the wheels, hatches
  hatch(1, 6.35, 10.2, 0.1, 0.62, 3, 0, 0.16); hatch(1, 6.35, 10.2, 0.66, 1.16, 3, 0, 0.16); hatch(1, 2.95, 4.75, 0.02, 0.36, 2, 0, 0.14); hatch(1, 9.0, 10.6, 1.42, 1.94, 3, 0, 0.12); hatch(1, 10.75, 11.9, 0.15, 0.75, 2, 1); hatch(1, 5.1, 5.9, 0.4, 0.8, 2, 1);
  hatch(1, 9.15, 9.75, 2.4, 2.9, 2, 1, 0.09); field(1, [[12.62, -0.3], [15, -0.3], [15, 1.05], [12.62, 1.05]]);
  field(0, [[12.62, -0.3], [15, -0.3], [15, 1.05], [12.62, 1.05]]);
  // fins
  const digits = { 3: [[0, 1], [0.8, 1], [1, 0.8], [1, 0.62], [0.8, 0.5], [0.3, 0.5], [0.8, 0.5], [1, 0.38], [1, 0.2], [0.8, 0], [0, 0]], 5: [[1, 1], [0, 1], [0, 0.55], [0.75, 0.55], [1, 0.38], [1, 0.18], [0.75, 0], [0, 0]] };
  for (const f of [2, 3]) {
    line(f, 0, [[10.95, 0], [10.95 + 0.7 * 2.42, 2.42]]); line(f, 0, saw([10.4, 0.3], [13.9, 0.3], 8, 0.07)); line(f, 0, saw([11.6, 2.02], [13.9, 2.02], 5, 0.07)); line(f, 1, [[11.55, 0.95], [12.9, 0.95]]);
    const dir = f === 2 ? -1 : 1, x0 = f === 2 ? 13.0 : 12.28; [3, 5].forEach((d, i) => line(f, 2, digits[d].map(([u, v]) => [x0 + dir * (i * 0.42 + u * 0.28), 1.2 + v * 0.5]), 0.042)); // read from left to right on both faces
  }
};

// the twin engined one: large fields of a darker grey, few seams, a number on the fins
export const raptor = ({ line, field, saw, hatch }) => {
  for (const f of [0, 1]) { line(f, 0, saw([1.9, 0], [1.9, 1], 2, -0.18)); field(f, [[-0.3, -0.3], [1.9, -0.3], [1.9, 1.2], [-0.3, 1.2]]); line(f, 0, [[7.9, 1.9], [11.9, 6.2]]); line(f, 0, saw([8.4, 2.0], [14, 2.0], 8, 0.12)); line(f, 1, [[9.9, 3.4], [13.1, 3.4]]); line(f, 1, [[11, 4.7], [12.7, 4.7]]); }
  field(0, [[8.2, 2.6], [10.4, 2.3], [11.6, 3.6], [12.4, 3.4], [13, 4.6], [11.2, 5.2], [10, 3.9]]); field(0, [[6.2, 0], [8.4, 0], [9.2, 0.9], [8, 1.7], [6.8, 1.1]]); field(0, [[11.4, 0], [14.4, 0], [15, 1.4], [13.6, 1.9], [12.2, 1.1]]); field(0, [[15.2, 2.2], [17.4, 2.2], [17.2, 3.4], [16.4, 3.6]]);
  line(0, 0, saw([7.4, 0], [7.4, 1.5], 4, 0.14)); line(0, 0, saw([11, 0], [11, 1.8], 5, 0.14)); hatch(0, 8.6, 10.2, 0.5, 1.2, 2); hatch(0, 12.6, 13.8, 0.45, 1.1, 2); line(0, 1, [[7.4, 0], [15.8, 0]]); hatch(1, 7.6, 11.4, 0.12, 0.72, 2, 0, 0.18); hatch(1, 7.6, 10.8, 1.0, 1.6, 2, 0, 0.18);
  for (const f of [2, 3]) { line(f, 0, [[12.6, 0], [14.2, 2.6]]); line(f, 0, saw([12, 0.4], [16, 0.4], 7, 0.09)); const dir = f === 2 ? -1 : 1, x0 = f === 2 ? 15.05 : 14.35; for (const k of [0, 1]) line(f, 2, [[0, 0.8], [0.12, 1], [0.8, 1], [1, 0.8], [1, 0.6], [0, 0], [1, 0]].map(([u, v]) => [x0 + dir * (k * 0.42 + u * 0.28), 1.25 + v * 0.5]), 0.042); }
};
// the light single engined one: round panels, dots along the seams, one large number
export const viper = ({ line, field, saw, hatch }) => {
  for (const f of [0, 1]) { line(f, 1, [[1.5, 0], [1.5, 1]]); field(f, [[-0.3, -0.3], [1.5, -0.3], [1.5, 1], [-0.3, 1]]); line(f, 0, [[7.5, 1], [10.3, 4.5]]); line(f, 1, [[10.55, 1], [10.55, 3.4]]); line(f, 1, [[10.55, 3.4], [11.4, 3.4]]); line(f, 1, [[8.6, 2.1], [10.5, 2.1]]); line(f, 1, [[9.6, 3.2], [10.5, 3.2]]); }
  field(0, [[5.4, 0], [9.6, 0], [10.6, 0.8], [9.4, 1.9], [8.2, 1.2], [6.2, 1.1]]); field(0, [[9.4, 2.6], [10.6, 2.3], [11.4, 3.3], [11, 4], [10, 3.7]]); line(0, 1, [[6.2, 0.4], [12, 0.4]]); for (const x of [6.2, 8, 9.8, 11.7]) line(0, 1, [[x, 0], [x, 0.95]]); hatch(1, 8.4, 10, 0.1, 0.5, 1, 1); hatch(1, 5.2, 6.8, 0.1, 0.4, 1, 1);
  for (const f of [2, 3]) { line(f, 1, [[10.9, 0.5], [13.9, 0.5]]); line(f, 1, [[13.1, 0.5], [13.4, 2.4]]); const dir = f === 2 ? -1 : 1, x0 = f === 2 ? 12.98 : 12.3; [[[0.3, 0.8], [0.5, 1], [0.5, 0]], [[1, 0.9], [0.7, 1], [0.2, 0.9], [0, 0.55], [0, 0.2], [0.25, 0], [0.8, 0], [1, 0.2], [0.8, 0.5], [0, 0.5]]].forEach((d, k) => line(f, 2, d.map(([u, v]) => [x0 + dir * (k * 0.38 + u * 0.28), 1.1 + v * 0.5]), 0.042)); }
};
