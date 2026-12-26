// What hangs under the jet and what lies in its bays: missiles, bombs, tanks, a gun, and the doors of the bays themselves. Built in the same metres as the jet, each piece where it belongs; `KIT` says how it comes and goes.
import * as THREE from 'three/webgpu';
import { BAY, FACET, Parts, TAU, finish, floorAt, over, skin, under, wedge, wingAt } from './model.js';

// `rail`: only one of these at a time, the next drives the other out. pieces: group, the way it comes from (station, height, aside), the end it grows out of
const both = (name, from, tip) => [1, -1].map((f) => ({ g: name + (f > 0 ? 'R' : 'L'), from: [from[0], from[1], from[2] * f], tip: [tip[0], tip[1], tip[2] * f] }));
export const KIT = [
  { id: 'aim9', name: 'Sidewinder missiles (S)', key: 's', icon: 'aim9', shots: ['aim9R', 'aim9L'], pieces: [...both('aim9p', [0, -1.2, 0.3], [9.4, -0.1, 4.75]), ...both('aim9', [-3.2, -0.5, 0.5], [7.4, -0.26, 4.75])] },
  { id: 'aim120', name: 'AMRAAM missiles (A)', key: 'a', icon: 'aim120', shots: ['aim120AR', 'aim120AL', 'aim120BR', 'aim120BL'], pieces: [...both('aim120p', [0, -1.4, 0.2], [9.2, -0.35, 3.65]), ...both('aim120A', [-2.4, -1.5, 0.5], [7.2, -0.48, 3.86]), ...both('aim120B', [-2.8, -1.5, 0.1], [7.2, -0.48, 3.44])] },
  { id: 'bomb', name: 'Guided bombs (B)', key: 'b', icon: 'bomb', rail: 'wing', shots: ['bombR', 'bombL'], pieces: [...both('bombp', [0, -1.4, 0.2], [8.7, -0.36, 2.6]), ...both('bomb', [-0.8, -2.4, 0.2], [8.4, -0.9, 2.6])] },
  { id: 'cruise', name: 'Cruise missiles (C)', key: 'c', icon: 'cruise', rail: 'wing', shots: ['cruiseR', 'cruiseL'], pieces: [...both('cruisep', [0, -1.4, 0.2], [8.7, -0.34, 2.6]), ...both('cruise', [-1.6, -2.1, 0.2], [8.4, -0.9, 2.6])] },
  { id: 'tank', name: 'Fuel tanks (T)', key: 't', icon: 'tank', rail: 'wing', shots: ['tankR', 'tankL'], pieces: both('tank', [-1, -2.2, 0.2], [8.4, -1.1, 2.6]) },
  { id: 'pod', name: 'Gun pod (G)', key: 'g', icon: 'pod', rail: 'belly', pieces: [{ g: 'pod', from: [-1, -2.2, 0], tip: [7.6, -1.35, 0] }] },
  { id: 'bay', name: 'Weapon bays (W)', key: 'w', icon: 'bay', rail: 'belly', slow: 2.2, shots: ['bayMR', 'bayML', 'bayBR', 'bayBL'], pieces: [] },
], COMES = 0.4, GOES = 0.27, LAG = 0.1; // in and out as for the pistol; one piece after the other, this much apart
export const LOADS = [['aim9', 'aim120', 'bomb'], ['aim9', 'aim120', 'cruise', 'pod'], ['aim9', 'bay', 'tank']], FIRST = LOADS[0]; // whole sets; a button goes from one to the next
export const DOORS = [['doorOR', -1.75], ['doorIR', 1.62], ['doorOL', 1.75], ['doorIL', -1.62]], RACK = ['rackR', 'rackL']; // how far each door swings; what comes down a little once they are open

export function arms() {
  const G = {}, on = (name, hinge = null, axis = null) => (G[name] ||= Object.assign(new Parts(), { hinge, axis }));
  const turned = (list, y, z, n = 12) => skin(list.map(([s, r]) => Array.from({ length: n + 1 }, (_, i) => { const a = ((i + 0.5) / n) * TAU; return [s, y + Math.sin(a) * r, z + Math.cos(a) * r]; })));
  // a fin as a thin plate: root at radius r from s0 over `root`, its tip `span` further out, swept back by `sweep`
  const fin = (P, y, z, r, a, s0, root, span, tip, sweep, ramp, bias = 0) => { const at = (s, q, e) => [s, y + Math.sin(a) * q + Math.cos(a) * e, z + Math.cos(a) * q - Math.sin(a) * e]; P.next(); for (const e of [0.012, -0.012]) P.add('paint', skin([[at(s0, r, e), at(s0 + root, r, e)], [at(s0 + sweep, r + span, e), at(s0 + sweep + tip, r + span, e)]]), ramp, { bias }); };
  const cross = (P, y, z, r, turn, ...rest) => { for (let k = 0; k < 4; k++) fin(P, y, z, r, turn + (k * TAU) / 4, ...rest); };
  const band = (P, y, z, r, s, wide, ramp, bias = 0) => P.next().add('paint', turned([[s, r * 1.02], [s, r * 1.07], [s + wide, r * 1.07], [s + wide, r * 1.02]], y, z), ramp, { bias, crease: 0.7 });
  const plate = (P, pts, z, half, ramp, bias = 0) => { P.next().add('paint', skin([-half, half].map((d) => [...pts, pts[0]].map(([s, y]) => [s, y, z + d]))), ramp, { bias, crease: 0.2 }); for (const d of [-half, half]) P.add('paint', skin([[[pts[0][0], pts[0][1], z + d], [pts[1][0], pts[1][1], z + d]], [[pts[3][0], pts[3][1], z + d], [pts[2][0], pts[2][1], z + d]]]), ramp, { bias }); };
  const pylon = (P, z, s0, s1, low, lean = 0.5) => { const y = wingAt(Math.abs(z), 0.4, -1)[1] + 0.06; plate(P, [[s0, y], [s1, y], [s1 - 0.1, low], [s0 + lean, low]], z, 0.05, 'coat', -0.05); };

  // each thing that can be fired turns round its own middle
  const loose = (name, s, y, z) => on(name, [s, y, z], [0, 0, 1]);
  const sidewinder = (P, s, y, z) => {
    const r = 0.095; P.next().add('paint', turned([[s + 0.16, r * 0.8], [s + 0.26, r], [s + 2.95, r], [s + 3.0, r * 0.7]], y, z), 'white'); P.next().add('gem', turned([[s, 0.012], [s + 0.05, r * 0.5], [s + 0.17, r * 0.8]], y, z), 'lens'); P.next().add('paint', turned([[s + 3.0, r * 0.7], [s + 2.96, 0.01]], y, z), 'dark', { bias: -0.1 });
    cross(P, y, z, r, TAU / 8, s + 0.42, 0.22, 0.13, 0.05, 0.16, 'dark', 0.1); cross(P, y, z, r, TAU / 8, s + 2.55, 0.42, 0.21, 0.24, 0.16, 'white', -0.06); band(P, y, z, r, s + 0.85, 0.07, 'yellow'); band(P, y, z, r, s + 1.7, 0.07, 'burnt', 0.1);
  };
  const amraam = (P, s, y, z, len = 3.65) => {
    const r = 0.112; P.next().add('paint', turned([[s, 0.01], [s + 0.2, r * 0.5], [s + 0.55, r * 0.94]], y, z), 'metal', { bias: 0.02 }); P.next().add('paint', turned([[s + 0.55, r * 0.94], [s + 0.62, r], [s + len - 0.05, r], [s + len, r * 0.75]], y, z), 'white', { bias: -0.03 }); P.next().add('paint', turned([[s + len, r * 0.75], [s + len - 0.05, 0.01]], y, z), 'dark', { bias: -0.1 });
    cross(P, y, z, r, TAU / 8, s + len * 0.5, 0.42, 0.2, 0.06, 0.34, 'white', -0.08); cross(P, y, z, r, TAU / 8, s + len - 0.42, 0.34, 0.24, 0.16, 0.16, 'white', -0.08); band(P, y, z, r, s + 0.95, 0.08, 'yellow'); band(P, y, z, r, s + len * 0.78, 0.08, 'burnt', 0.1);
  };
  const bomb = (P, s, y, z, r = 0.2) => { // a seeker with small wings, the green body, a tail that folds out
    P.next().add('gem', turned([[s, 0.02], [s + 0.05, r * 0.32], [s + 0.16, r * 0.4]], y, z), 'lens', { bias: 0.1 }); P.next().add('paint', turned([[s + 0.16, r * 0.4], [s + 0.3, r * 0.5], [s + 0.85, r * 0.56], [s + 0.9, r * 0.62]], y, z), 'metal', { bias: -0.06 });
    P.next().add('paint', turned([[s + 0.9, r * 0.6], [s + 1.2, r * 0.9], [s + 1.5, r], [s + 2.2, r], [s + 2.65, r * 0.72]], y, z, 14), 'olive', { crease: 0.4 }); P.next().add('paint', turned([[s + 2.65, r * 0.72], [s + 3.25, r * 0.56], [s + 3.25, 0.01]], y, z), 'metal', { bias: -0.1 });
    band(P, y, z, r, s + 1.45, 0.09, 'yellow'); cross(P, y, z, r * 0.5, TAU / 8, s + 0.45, 0.3, 0.17, 0.12, 0.16, 'metal', -0.02); cross(P, y, z, r * 0.6, TAU / 8, s + 2.65, 0.58, 0.32, 0.36, 0.26, 'olive', 0.04);
  };

  for (const f of [1, -1]) {
    const n = f > 0 ? 'R' : 'L'; let P = on(`aim9p${n}`); pylon(P, 4.75 * f, 8.65, 10.3, -0.14, 0.2); P = loose(`aim9${n}`, 8.9, -0.25, 4.75 * f); sidewinder(P, 7.4, -0.25, 4.75 * f);
    P = on(`aim120p${n}`); pylon(P, 3.65 * f, 8.05, 10.2, -0.3); plate(P, [[8.2, -0.27], [10.3, -0.27], [10.15, -0.37], [8.35, -0.37]], 3.65 * f, 0.2, 'dark', 0.08); for (const [k, d] of [['A', 0.21], ['B', -0.21]]) amraam(loose(`aim120${k}${n}`, 9, -0.48, (3.65 + d) * f), 7.2, -0.48, (3.65 + d) * f);
    P = on(`bombp${n}`); pylon(P, 2.6 * f, 7.55, 9.9, -0.36); P = loose(`bomb${n}`, 8.5, -0.55, 2.6 * f); bomb(P, 6.95, -0.55, 2.6 * f);
    P = on(`cruisep${n}`); pylon(P, 2.6 * f, 7.55, 9.9, -0.34); P = loose(`cruise${n}`, 8.5, -0.57, 2.6 * f); { // all planes, a chisel for a nose
      const z = 2.6 * f, y = -0.57, six = [[1, -0.35], [0.7, 1], [-0.7, 1], [-1, -0.35], [-0.6, -1], [0.6, -1], [1, -0.35]]; P.next().add('paint', wedge([[6.6, y - 0.04, z, 0.1, 0.02], [7.15, y, z, 0.24, 0.2], [9.7, y, z, 0.24, 0.22], [10.5, y + 0.02, z, 0.14, 0.12]], six), 'tape', { bias: -0.04, crease: FACET }); P.next().add('gem', skin([[[6.72, y - 0.01, z - 0.07], [6.72, y - 0.01, z + 0.07]], [[7.0, y + 0.13, z - 0.1], [7.0, y + 0.13, z + 0.1]]]), 'lens'); P.next().add('paint', wedge([[10.5, y + 0.02, z, 0.13, 0.11], [10.46, y + 0.02, z, 0.01, 0.01]], six), 'dark', { bias: -0.1 });
      for (const a of [0, Math.PI]) fin(P, y + 0.08, z, 0.2, a, 8.2, 0.5, 0.52, 0.3, 0.5, 'tape', -0.1); cross(P, y, z, 0.16, TAU / 8, 9.95, 0.4, 0.26, 0.2, 0.22, 'tape', -0.1); for (const e of [0.247, -0.247]) P.next().add('paint', skin([[[7.6, y - 0.02, z + e], [7.68, y - 0.02, z + e]], [[7.6, y + 0.1, z + e * 0.93], [7.68, y + 0.1, z + e * 0.93]]]), 'yellow');
    }
    P = loose(`tank${n}`, 8.5, -0.72, 2.6 * f); pylon(P, 2.6 * f, 7.5, 10, -0.42); { const z = 2.6 * f, y = -0.72, r = 0.31; P.next().add('paint', turned([[5.7, 0.01], [6.3, r * 0.52], [7.1, r * 0.9], [7.7, r], [9.3, r], [10.2, r * 0.74], [11.2, 0.03]], y, z, 10), 'coat', { bias: 0.05, crease: 0.2 }); for (const s of [7.7, 9.3]) band(P, y, z, r * 0.96, s, 0.06, 'dark', 0.05); for (const a of [0, Math.PI, -Math.PI / 2]) fin(P, y, z, 0.12, a, 10.15, 0.7, 0.36, 0.3, 0.42, 'coat', 0.02); }

    // the bay on this side: its two doors, the box behind them, a bomb and a missile on their racks
    const zs = [BAY.in, 0.35, 0.6, 0.85, BAY.out], ss = Array.from({ length: 9 }, (_, i) => BAY.from + ((BAY.to - BAY.from) * i) / 8), mid = (BAY.in + BAY.out) / 2, low = (s, z, up = 0) => [s, floorAt(s, z) + up, z * f];
    for (const [side, a, b] of [['O', BAY.out, mid + 0.012], ['I', BAY.in, mid - 0.012]]) { const D = on(`door${side}${n}`, [8.3, floorAt(8.3, a), a * f], [-1, 0, 0]), cut = [0, 1, 2, 3].map((i) => a + ((b - a) * i) / 3); D.next().add('coat', skin(ss.map((s) => cut.map((z) => low(s, z)))), 'coat', { aux: (a, y, z) => { const u = under(a, y, z); return [u[0], u[1], 1.4]; }, crease: FACET }); D.next().add('liner', skin(ss.map((s) => cut.map((z) => low(s, z, 0.045)))), 'white', { bias: -0.1, crease: FACET }); for (const s of [BAY.from, BAY.to]) D.next().add('liner', skin([cut.map((z) => low(s, z)), cut.map((z) => low(s, z, 0.045))]), 'white', { bias: -0.16 }); D.next().add('liner', skin(ss.map((s) => [low(s, b), low(s, b, 0.045)])), 'white', { bias: -0.05 }); }
    const box = on('bayBox'), roof = -0.26; box.next().add('liner', skin(ss.map((s) => [low(s, BAY.in), [s, roof, BAY.in * f], [s, roof, BAY.out * f], low(s, BAY.out)])), 'white', { bias: -0.2, crease: 0.3 }); for (const s of [BAY.from, BAY.to]) box.next().add('liner', skin([zs.map((z) => low(s, z)), zs.map((z) => [s, roof, z * f])]), 'white', { bias: -0.26 });
    const R = on(`rack${n}`); bomb(loose(`bayB${n}`, 8.2, -0.55, 0.4 * f), 6.6, -0.55, 0.4 * f, 0.17); amraam(loose(`bayM${n}`, 8.2, -0.52, 0.88 * f), 6.55, -0.52, 0.88 * f, 3.4); plate(R, [[7.4, -0.24], [9, -0.24], [8.9, -0.38], [7.5, -0.38]], 0.4 * f, 0.05, 'dark', 0.1); plate(R, [[7.2, -0.24], [9.2, -0.24], [9.1, -0.42], [7.3, -0.42]], 0.88 * f, 0.04, 'dark', 0.1);
  }
  { // the gun under the belly
    const P = on('pod'), six = [[1, 0.2], [0.72, 1], [-0.72, 1], [-1, 0.2], [-0.5, -1], [0.5, -1], [1, 0.2]]; P.next().add('coat', wedge([[5.5, -0.98, 0, 0.1, 0.06], [6.3, -1.04, 0, 0.3, 0.2], [8.8, -1.04, 0, 0.32, 0.22], [10.1, -0.92, 0, 0.1, 0.05]], six), 'coat', { bias: 0.02, crease: FACET, aux: () => [15.9, 0, 0] });
    for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + TAU / 8; P.next().add('metal', turned([[5.0, 0.022], [5.0, 0.034], [5.9, 0.034]], -1.02 + Math.sin(a) * 0.055, Math.cos(a) * 0.055, 7), 'metal', { bias: -0.06 }); } P.next().add('metal', turned([[5.42, 0.09], [5.42, 0.115], [5.7, 0.13]], -1.02, 0), 'dark', { bias: 0.05 }); band(P, -1.02, 0, 0.1, 5.2, 0.05, 'dark', 0.1);
  }
  { const E = on('foe', [8.7, 0, 0], [0, 0, 1]); amraam(E, 7, 0, 0, 3.4); } // the one that is fired at us
  return finish(G);
}
