// Pixel art out of real geometry. Materials do not write colours: they write a tone (0..1), the ramp it belongs to and the part it is, and post.js looks the colour up. Seven tones a ramp, hard steps, no blending.
import * as THREE from 'three/webgpu';
import { Break, Discard, Fn, If, Loop, abs, attribute, cameraPosition, dot, float, fract, fwidth, length, max, min, mix, modelWorldMatrixInverse, mx_noise_float, normalWorld, normalize, positionGeometry, positionLocal, positionWorld, reflect, select, shadow, sin, smoothstep, step, uniform, vec2, vec3, vec4 } from 'three/tsl';
import { lightning, raptor, sheets, viper } from './panels.js';
import { K, KX, MID } from './scale.js';

const ramp = (s) => s.split(' ').map((c) => [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16)));
export const RAMPS = {
  coat: ramp('11141b 1e242e 303844 465160 616e7d 8794a1 c6d2d9'), tape: ramp('171b22 2a313b 414b58 5b6774 7a8794 a3b0ba dde6ea'), dark: ramp('08090d 111318 1c1f27 2b3039 414853 626b76 9da7af'), metal: ramp('14171d 282d37 454d5a 6b7686 9ba8b6 d0d9e0 ffffff'),
  burnt: ramp('110d11 241c22 40333a 634f51 8d726a bd9c86 f1dcc0'), glass: ramp('0c0a12 1f1820 412d2b 7a5230 bd8636 f0c25c fff4c6'), helmet: ramp('1b1d25 343944 59616d 858f99 b4bdc2 dde2e2 ffffff'), lens: ramp('0a0817 1a1436 342a66 5a4aa6 8b7ede c4bdf8 ffffff'),
  fire: ramp('1c0d16 4a1520 98291c e05a1e ff9c38 ffd982 fffbe4'), red: ramp('2a070e 5a0f1b 971a26 e03338 ff6a56 ffa98e fff0e4'), green: ramp('062019 0b3d2c 127048 20b368 5fe690 b2fbb6 f4fff0'), strip: ramp('1d2418 38452a 5f7240 93a85c c3d480 e6f1a8 fcffdc'),
  white: ramp('1e2229 3b424d 636d7a 8f9aa5 bcc5ca e2e7e6 ffffff'), olive: ramp('11150f 20281a 343f28 4e5b38 6f7c4c 98a36c ccd3a2'), yellow: ramp('2b1a08 5a3a0c 98660f d3981c f3c53e ffe486 fff8d6'),
  rose: ramp('2e1c22 553439 80504f a9716b c79590 ddb8b0 f3e2da'), milk: ramp('23272e 454d57 69737d 8f9a9f b3bcbc d1d6d1 efefe8'),
};
export const ID = Object.fromEntries(Object.keys(RAMPS).map((k, i) => [k, i]));
export const LIGHT = new THREE.Vector3(-0.36, 0.8, 0.62).normalize();

export function createLook(sun) {
  const off = () => uniform(new THREE.Vector3(-99, 1, 0)), U = { sweep: off(), edge: off(), flex: uniform(new THREE.Vector2()), close: uniform(0), burn: uniform(1), time: uniform(0), blink: uniform(0), bay: uniform(0) }, L = vec3(...LIGHT.toArray()), sh = smoothstep(0.08, 0.92, shadow(sun));
  const tone = attribute('tone', 'vec3'), aux = attribute('aux', 'vec3'), p = positionGeometry, N = normalize(normalWorld), V = normalize(cameraPosition.sub(positionWorld)); // tone: ramp, bias, part. aux: where on the part, see model.js
  const day = max(dot(N, L), 0).mul(mix(float(0.2), float(1), sh)).toVar(), under = () => max(N.y.negate(), 0).mul(max(dot(N, V), 0).mul(0.5).add(0.5)).mul(0.2), // light thrown back from below, or the belly and what hangs there would be one dark patch
    matte = () => day.mul(0.52).add(0.2).add(N.y.mul(0.07)).add(under()).add(max(dot(N, V), 0).mul(0.09));
  const metal = () => {
    const R = reflect(V.negate(), N).toVar(), lamp = smoothstep(0.5, 0.86, dot(R, L)), strip = smoothstep(0.16, 0.05, abs(R.x.add(R.y.mul(0.35)).sub(0.42)));
    return R.y.mul(0.2).add(0.3).add(lamp.mul(0.42)).add(strip.mul(0.2)).add(sin(R.x.mul(7).add(R.y.mul(3))).mul(0.07)).mul(mix(float(0.68), float(1), sh)).add(day.mul(0.16));
  };
  // Light that runs over the skin from the tail to the nose: where it is, how long its tail is, how strong. `edge` runs along the wings
  const run = (s, g) => {
    const x = s.sub(g.x).toVar(), back = x.negate().div(g.y).toVar(), line = (at, wide) => smoothstep(wide, wide * 0.6, abs(x.sub(at)));
    return { glow: select(x.greaterThan(0), smoothstep(0.3, 0, x), smoothstep(1, 0, back)).mul(g.z), core: line(-0.04, 0.085).mul(g.z), lead: line(0.3, 0.026).mul(g.z), streaks: max(smoothstep(0.045, 0.025, abs(back.sub(0.3).mul(g.y))), smoothstep(0.03, 0.016, abs(back.sub(0.55).mul(g.y)))).mul(g.z) };
  };
  const shine = (s, g, form, k = 1) => { const q = run(s, g); return q.glow.mul(q.glow).mul(0.24 * k).mul(form.mul(1.3).add(0.15)).add(q.core.mul(0.38 * k).mul(form.mul(0.9).add(0.35))).add(q.lead.mul(0.16 * k)); };
  let foe = false; const make = (fn) => { const red = foe, m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide }); m.positionNode = positionLocal.add(vec3(0, dot(attribute('give', 'vec2'), U.flex), 0)); m.colorNode = Fn(() => { const r = fn(); const v = r[0].add(r[2] ? 0 : tone.y), id = r[1] ?? tone.x; return red ? vec3(v.mul(0.84), select(abs(id.sub(ID.glass)).min(abs(id.sub(ID.strip))).lessThan(0.5), float(ID.red), id), tone.z.add(128)) : vec3(v, id, tone.z); })(); return m; };
  const is = (k) => float(ID[k]), across = () => p.x.add(abs(p.z).mul(0.45));
  // the grey coat: dull, with taped seams a tone lighter and fine lines a tone darker, never thinner than one art pixel
  const coat = (panels, bays = false) => make(() => {
      if (bays) If(U.bay.greaterThan(0.5).and(aux.z.greaterThan(0.5)).and(aux.z.lessThan(1.2)).and(dot(attribute('give', 'vec2'), vec2(1)).lessThan(1.5)).and(aux.x.greaterThan(6.35)).and(aux.x.lessThan(10.2)).and(abs(aux.y).greaterThan(0.1)).and(abs(aux.y).lessThan(1.1)), () => { Discard(); }); // the skin over the open bays
      const m = metal().toVar(), v = day.mul(0.4).add(0.15).add(N.y.mul(0.06)).add(max(dot(N, V), 0).mul(0.07)).add(under()).add(m.mul(0.15)).toVar(), on = step(aux.z, 5).mul(step(aux.x, 15.8)), d = panels(aux).toVar(), pixel = max(fwidth(aux.x), fwidth(aux.y)).min(0.09).toVar(), thin = (w, k = 0.56) => max(float(w), pixel.mul(k));
      const seam = step(d.x, thin(0.024)).mul(on).toVar(), line = step(d.y, thin(0.009)).mul(on), print = step(d.z, 0.004).mul(on), dark = step(d.w, 0).mul(on), wear = mx_noise_float(p.mul(vec3(1.1, 2.4, 2.6)));
      const rivet = step(abs(d.x.sub(0.062)), 0.011).mul(step(fract(aux.x.add(abs(aux.y)).mul(11)), 0.22)).mul(U.close).mul(on), stain = step(0.2, mx_noise_float(vec3(p.x.mul(0.9), p.z.mul(5), 4))).mul(U.close); // from close by: screws along the tape, streaks drawn out by the wind
      v.subAssign(dark.mul(0.09)); v.addAssign(wear.mul(0.03).mul(U.close)); v.subAssign(stain.mul(0.03)); v.subAssign(line.mul(0.15)); v.subAssign(rivet.mul(0.11));
      const q = run(across(), U.sweep), e = run(abs(p.z), U.edge); v.addAssign(q.glow.pow(1.5).mul(0.24).add(q.streaks.mul(0.12)).add(q.core.mul(0.3)).add(q.lead.mul(0.14))); v.addAssign(e.glow.pow(2).mul(0.12).mul(step(1.3, abs(p.z))));
      return [mix(v.add(seam.mul(0.02)), v.mul(0.6).add(0.36), print), select(seam.add(print).greaterThan(0.5), is('tape'), tone.x)];
    });
  const skins = [sheets(lightning), sheets(raptor, { flat: 56, fin: 100, from: 11.8 }), sheets(viper)];
  const all = () => ({
    coat: coat(skins[0], true), coat22: coat(skins[1]), coat16: coat(skins[2]),
    metal: make(() => { const m = metal().toVar(); return [m.add(shine(across(), U.sweep, m, 1.1))]; }),
    duct: make(() => [matte().mul(0.55).mul(aux.x.oneMinus()).add(0.02)]),
    // Smoked glass in planes. It mirrors the sky; behind it one sees the pilot, the seat and the panel, found step by step along the line of sight. All of it in metres (station, height, aside)
    glass: make(() => {
      const metres = (v) => vec3(v.x.div(-KX), v.y.div(K), v.z.div(K)), eye = modelWorldMatrixInverse.mul(vec4(cameraPosition, 1)).xyz, from = metres(p).add(vec3(MID, 0, 0)).sub(vec3(aux.xy, 0)).toVar(), way = normalize(metres(p.sub(eye))).toVar(), m = metal().toVar();
      const egg = (q, c, r) => { const o = q.sub(vec3(...c)).toVar(), a = length(o.div(vec3(...r))), b = length(o.div(vec3(...r.map((x) => x * x)))); return a.mul(a.sub(1)).div(max(b, 1e-3)); }, box = (q, c, h, r) => { const o = abs(q.sub(vec3(...c))).sub(vec3(...h)); return length(max(o, 0)).add(min(max(o.x, max(o.y, o.z)), 0)).sub(r); }, soft = (a, b, k) => { const h = max(float(k).sub(abs(a.sub(b))), 0).div(k); return min(a, b).sub(h.mul(h).mul(k * 0.25)); };
      const big = (q) => q.sub(vec3(4, 0.42, 0)).div(1.16).add(vec3(4, 0.42, 0)), rod = (q, a, b, r) => { const d = vec3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), o = q.sub(vec3(...a)).toVar(); return length(o.sub(d.mul(dot(o, d).div(dot(d, d)).clamp(0, 1)))).sub(r); };
      const parts = [
        (w) => { const q = big(w).toVar(); return soft(egg(q, [3.98, 0.83, 0], [0.165, 0.15, 0.13]), box(q, [3.95, 0.75, 0], [0.09, 0.04, 0.085], 0.03), 0.05); }, // helmet
        (w) => { const q = big(w).toVar(); return soft(egg(q, [3.8, 0.725, 0], [0.065, 0.055, 0.055]), box(q, [3.8, 0.6, 0.035], [0.012, 0.1, 0.012], 0.014), 0.04); }, // mask and hose
        (w) => { const q = big(w).toVar(), m = vec3(q.xy, abs(q.z)).toVar(), body = soft(egg(q, [4.06, 0.46, 0], [0.13, 0.2, 0.17]), egg(m, [4.05, 0.55, 0.15], [0.085, 0.07, 0.1]), 0.1), arm = min(rod(m, [4.03, 0.53, 0.2], [3.84, 0.36, 0.23], 0.05), rod(m, [3.84, 0.36, 0.23], [3.56, 0.44, 0.17], 0.042)); return soft(soft(body, arm, 0.06), egg(q, [4.03, 0.64, 0], [0.07, 0.1, 0.07]), 0.06); }, // chest, round shoulders, arms that reach for stick and throttle
        (q) => min(box(q, [4.33, 0.56, 0], [0.03, 0.34, 0.17], 0.03), box(q, [4.28, 0.93, 0], [0.05, 0.07, 0.12], 0.03)), // seat with its headrest
        (q) => min(box(q, [3.12, 0.46, 0], [0.2, 0.08, 0.24], 0.03), box(q, [3.34, 0.42, 0], [0.02, 0.09, 0.2], 0.01)), // panel under its hood
      ];
      const near = (q) => parts.map((f) => f(q)).reduce((a, b) => min(a, b)), t = float(0).toVar(), hit = float(0).toVar();
      Loop(26, () => { const d = near(from.add(way.mul(t))).toVar(); If(d.lessThan(0.006), () => { hit.assign(1); Break(); }); t.addAssign(d); If(t.greaterThan(2.4), () => { Break(); }); });
      const q = from.add(way.mul(t)).toVar(), e = 0.008, n = normalize(vec3(near(q.add(vec3(e, 0, 0))).sub(near(q.sub(vec3(e, 0, 0)))), near(q.add(vec3(0, e, 0))).sub(near(q.sub(vec3(0, e, 0)))), near(q.add(vec3(0, 0, e))).sub(near(q.sub(vec3(0, 0, e)))))).toVar(), lit = max(dot(n, normalize(vec3(-0.25, 0.85, 0.4))), 0).mul(0.75).add(max(dot(n, way.negate()), 0).mul(0.25)).toVar();
      const at = parts.map((f) => step(f(q), near(q).add(0.004)).mul(hit)), v = float(0.13).add(day.mul(0.1)).toVar(), id = tone.x.toVar(), lay = (on, tone2, name) => { v.assign(mix(v, tone2, on)); id.assign(mix(id, is(name), on)); };
      lay(at[4], lit.mul(0.34).add(0.2), 'dark'); lay(at[4].mul(step(0.53, q.y)), lit.mul(0.3).add(0.5), 'coat'); lay(at[4].mul(step(3.35, q.x)).mul(step(0.36, q.y)), step(fract(q.z.mul(6).add(0.5)), 0.7).mul(0.34).add(0.24), 'green'); // its screens
      lay(at[3], lit.mul(0.4).add(0.3), 'dark'); lay(at[3].mul(step(0.86, q.y)), lit.mul(0.45).add(0.2), 'burnt'); lay(at[2], lit.mul(0.5).add(0.18), 'olive'); lay(at[2].mul(step(abs(abs(q.z).sub(0.09)), 0.022)).mul(step(q.y, 0.66)).mul(step(3.9, q.x)), lit.mul(0.4).add(0.3), 'white'); // belts
      const face = big(q).toVar(), visor = step(face.x, 3.955).mul(step(0.772, face.y)).mul(step(face.y, 0.888)); lay(at[0], lit.mul(0.5).add(0.24), 'white'); lay(at[0].mul(step(abs(q.z), 0.018)).mul(step(0.888, face.y)), lit.mul(0.3).add(0.3), 'dark'); lay(at[0].mul(visor), lit.mul(0.22).add(0.08).add(step(0.9, dot(n, normalize(vec3(-0.62, 0.62, 0.48)))).mul(0.6)), 'metal'); lay(at[1], lit.mul(0.4).add(0.14), 'dark');
      // the glare of the glass lies over all of it but the head, or nobody would find the pilot
      const glare = step(0.5, m).mul(max(at[0], at[1]).oneMinus()); v.assign(mix(v, m.mul(0.6).add(0.12), glare)); id.assign(mix(id, tone.x, glare)); return [v.add(shine(across(), U.sweep, m, 1.3)), id];
    }),
    // painted metal of what hangs under the wings
    paint: make(() => { const m = metal().toVar(); return [matte().mul(0.86).add(m.mul(0.2)).add(shine(across(), U.sweep, m, 1))]; }),
    // the parachute: the light comes through it
    cloth: make(() => [day.mul(0.42).add(0.34).add(N.y.mul(0.12)).add(max(dot(N.negate(), L), 0).mul(0.2))]),
    // the pale inside of the bays with its ribs
    liner: make(() => [matte().mul(0.7).add(0.22).sub(step(fract(aux.x.mul(2.6)), 0.12).mul(0.16))]),
    gem: make(() => { const m = metal().toVar(); return [m.mul(0.8).add(day.mul(0.1)).add(max(dot(N, V), 0).mul(0.28)).add(shine(across(), U.sweep, m, 1.2))]; }),
    // petals of the nozzle: scorched, brighter along the middle, and lit by the fire at their inner side
    petal: make(() => { const m = metal().toVar(), scorch = mx_noise_float(vec3(aux.x.mul(1.5), aux.y.mul(4), tone.z)).mul(0.07), inner = step(1.5, aux.z); return [mix(m.mul(0.85).add(scorch).sub(aux.y.mul(0.07)).add(step(abs(aux.x), 0.09).mul(0.1)).add(shine(across(), U.sweep, m, 1.2)), aux.y.oneMinus().mul(0.4).add(0.12).mul(U.burn), inner), select(inner.greaterThan(0.5), is('fire'), tone.x)]; }),
    // aux.x: how deep in the throat
    throat: make(() => { const rib = step(fract(aux.x.mul(7)), 0.3).mul(0.14), spoke = step(fract(aux.y.mul(20)), 0.24).mul(0.16).mul(aux.z), n = mx_noise_float(vec3(aux.x.mul(3).add(U.time.mul(4)), aux.y.mul(12), U.time.mul(1.5))).mul(0.12); return [aux.x.mul(0.62).add(0.2).sub(rib).sub(spoke).add(n).add(aux.z.mul(0.1)).mul(U.burn)]; }),
    // the lights at the wing tips burn on, the pale strips along the sides glow a little
    lamp: make(() => { const strip = step(abs(tone.x.sub(ID.strip)), 0.5); return [mix(U.blink.mul(0.35).add(0.56).add(N.y.mul(0.1)), float(0.82).add(day.mul(0.1)), strip)]; }),
  }), kinds = all(); foe = true; return { U, kinds, foes: all() }; // foes: a shade darker, red glass, and a part number over 128, by which post.js knows whom to draw a red line around
}
