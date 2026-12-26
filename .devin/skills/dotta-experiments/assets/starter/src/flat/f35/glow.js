// Everything that is made of light and air: the flames of the engines and rockets, the thin threads of air at the wing tips, the trails of missiles and flares, tracers, sparks and blasts. It only adds light and is drawn on the art grid in whole, dithered steps.
// Every kind has one material and a few meshes that are handed out and given back, so nothing has to be prepared in the middle of a fight.
import * as THREE from 'three/webgpu';
import { Fn, Loop, abs, atan, attribute, cameraPosition, cameraViewMatrix, cross, dot, exp, float, floor, fract, length, max, min, mix, modelWorldMatrix, modelWorldMatrixInverse, mx_noise_float, normalize, positionGeometry, positionView, screenCoordinate, screenUV, select, sin, smoothstep, step, uniform, varying, vec2, vec3, vec4 } from 'three/tsl';
import { NOZZLE, place } from './model.js';

const LONG = 4.6, WIDE = 0.5, STREAKS = 34, TRAILS = 36, DASHES = 26, PUFFS = 240;
export const REACH = 46, AIR = 26, NOSE = place(NOZZLE, 0, 0).x + 0.36; // points in each thread; how fast the air goes by, units a second; where the flame of the first jet begins
export function createGlow() {
  const G = { time: uniform(0), unit: uniform(0.01), burn: uniform(1), way: uniform(new THREE.Vector3(-1, 0, 0)), gone: uniform(new THREE.Vector3()), rush: uniform(0.3), wide: uniform(1) }, SEA = [190, 74, 74], scene = new THREE.Scene(), flight = new THREE.Group(), craft = new THREE.Group(); for (const o of [flight, craft]) { o.matrixAutoUpdate = false; scene.add(o); }
  const buffer = (n, index, sizes) => { const g = new THREE.BufferGeometry(), out = { g }; for (const [name, size] of Object.entries(sizes)) { const a = new THREE.BufferAttribute(new Float32Array(n * size), size); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, a); out[name] = a; } g.setIndex(index); return out; };
  const strip = Array.from({ length: REACH - 1 }, (_, i) => [i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3]).flat(), quads = (n) => Array.from({ length: n }, (_, i) => [0, 1, 2, 2, 1, 3].map((k) => i * 4 + k)).flat(), BAND = { position: 3, way: 4, kind: 4 }; // a band that always shows its face. way: its direction and how hot its start is; kind: how far along, which side, strength, width
  const threads = Array.from({ length: 2 + TRAILS }, () => ({ ...buffer(REACH * 2, strip, BAND), mesh: null, free: true, at: new Float32Array(REACH * 3), wait: 0, strong: 0, want: 0, wide: 0.05, hot: 0 })), dashes = buffer(DASHES * 4, quads(DASHES), BAND), shots = Array.from({ length: DASHES }, () => ({ t: 9, p: new THREE.Vector3(), d: new THREE.Vector3(), far: 0 }));
  const puffs = buffer(PUFFS * 4, quads(PUFFS), { position: 3, corner: 3, life: 3 }), list = Array.from({ length: PUFFS }, () => ({ t: 9, life: 1, p: new THREE.Vector3(), v: new THREE.Vector3(), size: 1, seed: 0, kind: 0 })); // corner: which one, and the size; life: age 0..1, seed, kind (0 spark, 1 blast, 2 flare, 3 only its light)
  const streaks = buffer(STREAKS * 4, quads(STREAKS), { position: 3, corner: 3 }); for (let i = 0; i < STREAKS; i++) { const p = [Math.random(), Math.random(), Math.random()], k = Math.random(); for (let j = 0; j < 4; j++) { streaks.position.setXYZ(i * 4 + j, ...p); streaks.corner.setXYZ(i * 4 + j, j >> 1, (j & 1) * 2 - 1, k); } } // corner: which end, which side, its own number
  const flames = []; let box = null, fire = null;
  function fill(dist) { // dist(at): how far away the jet is there
    const finish = (c) => { const two = (v) => { const a = floor(v); return fract(a.x.mul(0.5).add(a.y.mul(a.y).mul(0.75))); }, s = floor(screenCoordinate.xy), d = two(s.mul(0.5)).mul(0.25).add(two(s)), m = max(max(c.x, c.y), c.z).max(1e-4).toVar(); return vec4(c.div(m).mul(floor(m.min(1.2).mul(8).add(d.mul(0.8).add(0.1))).div(8)), 0); }; // steps of brightness only, so that no colour drifts off
    const paint = (position, colour, side = THREE.DoubleSide) => { const m = new THREE.NodeMaterial(); Object.assign(m, { transparent: true, depthWrite: false, depthTest: false, side, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }); if (position) m.positionNode = Fn(position)(); m.fragmentNode = Fn(() => finish(colour()))(); return m; };
    const show = (home, geo, m) => { const mesh = new THREE.Mesh(geo, m); mesh.frustumCulled = false; home.add(mesh); return mesh; }, open = () => step(positionView.z.negate(), dist(screenUV).add(0.02)), eyeIn = () => modelWorldMatrixInverse.mul(vec4(cameraPosition, 1)).xyz;
    const facing = (c, x, y) => { const f = normalize(cameraPosition.sub(c)), right = normalize(cross(vec3(0, 1, 0), f)), up = cross(f, right); return modelWorldMatrixInverse.mul(vec4(c.add(right.mul(x)).add(up.mul(y)), 1)).xyz; };

    // ---- a flame, followed step by step along the line of sight, so that it has a body from every side, also from straight behind. It begins at 0 and runs to -LONG; made smaller it serves a rocket
    box = new THREE.BoxGeometry(LONG, WIDE * 2, WIDE * 2).translate(-LONG / 2, 0, 0); fire = paint(null, () => {
      const eye = eyeIn().toVar(), d = normalize(varying(positionGeometry).sub(eye)).toVar(), lo = vec3(-LONG, -WIDE, -WIDE), hi = vec3(0, WIDE, WIDE), a = lo.sub(eye).div(d), b = hi.sub(eye).div(d), t0 = max(max(min(a.x, b.x), min(a.y, b.y)), min(a.z, b.z)).toVar(), t1 = min(min(max(a.x, b.x), max(a.y, b.y)), max(a.z, b.z)).toVar(), STEPS = 18, h = t1.sub(t0).max(0).div(STEPS).toVar();
      const sum = vec3(0).toVar(), wall = dist(screenUV).toVar(), jump = fract(dot(floor(screenCoordinate.xy), vec2(0.7548, 0.5698))).toVar();
      Loop(STEPS, ({ i }) => {
        const p = eye.add(d.mul(t0.add(h.mul(float(i).add(jump))))).toVar(), z = cameraViewMatrix.mul(modelWorldMatrix).mul(vec4(p, 1)).z.negate(), u = p.x.negate().div(LONG).toVar(), r = length(p.yz).toVar();
        const lick = mx_noise_float(vec3(p.x.mul(2.2).add(G.time.mul(15)), p.y.mul(5), p.z.mul(5))).toVar(), reach = float(0.345).mul(u.mul(-0.62).add(1)).mul(lick.mul(0.16).mul(u.mul(3).add(0.35).min(1.4)).add(1)), body = smoothstep(reach, reach.mul(0.35), r).mul(smoothstep(1, 0.12, u.add(lick.mul(0.12))));
        const beat = fract(u.mul(6.2).add(0.12)), knot = float(1).sub(abs(beat.mul(2).sub(1))), core = smoothstep(0.05, -0.05, r.sub(knot.mul(0.2).mul(u.mul(-0.75).add(1)))).mul(smoothstep(0.86, 0.3, u)); // the row of bright diamonds in it
        const hot = smoothstep(0.24, 0, u), c = mix(vec3(0.34, 0.3, 1), vec3(1, 0.42, 0.13), smoothstep(0.62, 0.05, u.add(r.mul(0.7)))).mul(body).mul(hot.mul(0.9).add(0.75)).add(vec3(1, 0.74, 0.42).mul(core).mul(2.1)).add(vec3(1, 0.86, 0.6).mul(hot).mul(smoothstep(0.3, 0.1, r)).mul(1.4));
        sum.addAssign(c.mul(h).mul(step(z, wall.add(0.03))));
      });
      return sum.mul(1.75).mul(G.burn);
    }, THREE.BackSide);
    show(craft, box, fire).position.x = NOSE;
    // the light round the nozzle, which also falls on the tail
    show(craft, new THREE.PlaneGeometry(2, 2), paint(() => facing(modelWorldMatrix.mul(vec4(NOSE - 0.35, 0, 0, 1)).xyz, positionGeometry.x.mul(1.7), positionGeometry.y.mul(1.7)), () => { const r = length(varying(positionGeometry.xy)); return vec3(1, 0.45, 0.2).mul(exp(r.mul(-4.4)).sub(0.014).max(0)).mul(0.42).mul(G.burn).mul(smoothstep(1.15, 0.45, varying(positionView.z.negate()).sub(dist(screenUV)))); })); // what stands well in front of the engine hides it

    // ---- bands: threads of air, trails, tracers. They start thin, widen, fray and are gone
    const kind = () => varying(attribute('kind', 'vec4')), band = paint(() => { const p = positionGeometry, k = attribute('kind', 'vec4'), side = cross(attribute('way', 'vec4').xyz, eyeIn().sub(p)); return p.add(side.div(max(length(side), 1e-4)).mul(k.y).mul(k.x.pow(0.6).mul(k.w).add(max(G.unit.mul(0.6), k.w.mul(0.27))))); }, () => {
      const k = kind(), hot = varying(attribute('way', 'vec4').w).mul(smoothstep(0.16, 0, k.x)), fray = mx_noise_float(vec3(k.x.mul(13).sub(G.time.mul(2.1)), k.y.mul(1.4), G.time.mul(0.5).add(k.w.mul(90)))).mul(k.x).mul(0.95);
      return mix(vec3(0.72, 0.87, 1), vec3(1, 0.6, 0.26), hot).mul(smoothstep(1, 0.15, abs(k.y)).mul(smoothstep(1, 0.1, k.x)).mul(smoothstep(0, 0.02, k.x)).sub(fray.max(0)).max(0)).mul(k.z).mul(hot.mul(2).add(1)).mul(open());
    });
    for (const t of threads) t.mesh = show(flight, t.g, band);
    show(flight, dashes.g, paint(() => { const p = positionGeometry, k = attribute('kind', 'vec4'), side = cross(attribute('way', 'vec4').xyz, eyeIn().sub(p)); return p.add(side.div(max(length(side), 1e-4)).mul(k.y).mul(max(G.unit.mul(0.62), 0.022))); }, () => { const k = kind(); return mix(vec3(1, 0.42, 0.12), vec3(1, 0.93, 0.7), k.x).mul(k.x.mul(0.9).add(0.25)).mul(k.z).mul(open()); }));

    // ---- the air itself: thin lines that shoot by the way the wind goes, so one sees how fast and where to they fly. rush: how many of them and how strong
    { const seat = () => fract(positionGeometry.add(G.gone.div(vec3(...SEA)))).sub(0.5).mul(vec3(...SEA)); show(flight, streaks.g, paint(() => { const c = attribute('corner', 'vec3'), p = seat().add(G.way.mul(c.x.sub(0.5)).mul(c.z.mul(9).add(5)).mul(G.wide).mul(G.rush.mul(0.9).add(0.4))).toVar(), side = cross(G.way, eyeIn().sub(p)); return p.add(side.div(max(length(side), 1e-4)).mul(c.y).mul(G.unit.mul(0.5))); }, () => { const c = varying(attribute('corner', 'vec3')), k = varying(abs(positionGeometry.x.add(G.gone.x.div(SEA[0])).fract().sub(0.5))); return vec3(0.62, 0.64, 0.66).mul(sin(c.x.mul(3.1416))).mul(smoothstep(0.5, 0.36, k)).mul(step(c.z, G.rush.mul(0.75).add(0.25))).mul(G.rush.mul(0.32).add(0.06)).mul(smoothstep(16, 30, varying(positionView.z.negate()))).mul(open()); })); }

    // ---- sparks, flares and blasts: one square each that faces the viewer
    show(flight, puffs.g, paint(() => { const c = attribute('corner', 'vec3'); return facing(modelWorldMatrix.mul(vec4(positionGeometry, 1)).xyz, c.x.mul(c.z), c.y.mul(c.z)); }, () => {
      const q = varying(attribute('corner', 'vec3')).xy.toVar(), l = varying(attribute('life', 'vec3')).toVar(), a = l.x, r = length(q).toVar(), n = mx_noise_float(vec3(q.mul(2.6).add(l.y), a.mul(1.6).add(l.y))).mul(0.7).add(mx_noise_float(vec3(q.mul(6.5).sub(l.y), a.mul(3))).mul(0.4)).toVar();
      // the blast: a ball that opens fast, is eaten from inside by its own noise and cools from white over yellow to a deep red
      const edge = float(1).sub(exp(a.mul(-9))).mul(0.62), ball = step(r.add(n.mul(0.2)), edge), left = step(a.mul(1.5).sub(0.34), n.mul(0.6).add(0.36).sub(r.mul(0.12))), heat = float(1.12).sub(a.mul(1.45)).add(n.mul(0.42)).sub(r.mul(0.42)).toVar();
      const tint = select(heat.greaterThan(0.82), vec3(1, 0.96, 0.82), select(heat.greaterThan(0.6), vec3(1, 0.78, 0.32), select(heat.greaterThan(0.36), vec3(0.98, 0.42, 0.13), select(heat.greaterThan(0.14), vec3(0.5, 0.12, 0.08), vec3(0.13, 0.1, 0.12)))));
      const w = atan(q.y, q.x).mul(17 / 6.2832).add(l.y), cell = floor(w), h1 = fract(sin(cell.mul(91.7).add(l.y)).mul(437.5)), out = float(1).sub(float(1).sub(a).pow(2.6)).mul(h1.mul(0.55).add(0.42)), ray = step(abs(fract(w).sub(0.5)).mul(r), 0.05).mul(step(abs(r.sub(out)), float(0.075).mul(a.oneMinus()))).mul(step(0.3, h1)).mul(step(a, h1.mul(0.4).add(0.4)));
      const flash = exp(r.mul(-4)).mul(smoothstep(0.16, 0, a)).mul(1.6), blast = tint.mul(ball).mul(left).mul(smoothstep(1, 0.72, a)).add(vec3(1, 0.8, 0.45).mul(ray)).add(vec3(1, 0.85, 0.6).mul(flash));
      const glow = exp(r.mul(-5)).sub(0.012).max(0), flick = sin(G.time.mul(43).add(l.y.mul(7))).mul(0.16).add(0.9), flare = vec3(1, 0.62, 0.3).mul(glow.mul(1.5)).add(vec3(1, 0.94, 0.8).mul(step(r, 0.13)).mul(step(l.z, 2.5))).mul(flick).mul(smoothstep(1, 0.6, a)).mul(smoothstep(0, 0.05, a));
      const cross4 = max(step(abs(q.x), 0.09).mul(step(abs(q.y), a.oneMinus())), step(abs(q.y), 0.09).mul(step(abs(q.x), a.oneMinus()))), spark = vec3(0.8, 0.92, 1).mul(max(cross4, exp(r.mul(-6)).mul(a.oneMinus())));
      return select(l.z.greaterThan(1.5), flare, select(l.z.greaterThan(0.5), blast, spark)).mul(smoothstep(1.2, 0.2, varying(positionView.z.negate()).sub(dist(screenUV))));
    }));
  }
  const D = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3();
  const write = (o, j, p, d, hot, along, side, strong, wide) => { o.position.setXYZ(j, p.x, p.y, p.z); o.way.setXYZW(j, d.x, d.y, d.z, hot); o.kind.setXYZW(j, along, side, strong, wide); }, touch = (o, ...names) => { for (const n of names) o[n].needsUpdate = true; };
  // at(i, out): where point i of a thread lies; strong: how strong it is
  const band = (t, at, strong, wide, hot) => { t.mesh && (t.mesh.visible = strong > 0.004); if (strong <= 0.004) return; for (let i = 0; i < REACH; i++) { at(i, A); at(Math.min(i + 1, REACH - 1), B); at(Math.max(i - 1, 0), D); D.subVectors(B, D); const l = D.length(); if (l > 1e-6) D.divideScalar(l); for (const e of [0, 1]) write(t, i * 2 + e, A, D, hot, i / (REACH - 1), e * 2 - 1, strong, wide); } touch(t, 'position', 'way', 'kind'); };
  // a trail that something in flight leaves behind: move(p) while it flies, end() when it is over; it stays in the air, which goes by, and fades
  const trail = (p, { wide = 0.05, strong = 0.5, hot = 1 } = {}) => { const t = threads.slice(2).find((x) => x.free); if (!t) return null; Object.assign(t, { free: false, wide, strong, want: strong, hot, wait: 0 }); for (let i = 0; i < REACH; i++) p.toArray(t.at, i * 3); return { move: (q) => q.toArray(t.at, 0), end: () => { t.want = 0; t.hot = 0; } }; };
  const jet = (home = flight, size = 1, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(box, fire); m.frustumCulled = false; m.position.set(x, y, z); m.scale.setScalar(size); home.add(m); flames.push(m); return m; };
  const layer = () => { const g = new THREE.Group(); g.matrixAutoUpdate = false; scene.add(g); return g; }; // for the flames of another jet
  let turn = 0; const puff = (p, { size = 1, life = 0.8, kind = 1, v = null } = {}) => { const o = list[turn = (turn + 1) % PUFFS]; o.t = 0; o.k = 1; o.hang = 1; o.led = false; o.life = life; o.size = size; o.kind = kind; o.seed = Math.random() * 40; o.p.copy(p); if (v) o.v.copy(v); else o.v.set(-AIR * 0.55, 0, 0); return o; };
  let next = 0; const dash = (p, d, far = 40) => { const s = shots[next = (next + 1) % DASHES]; s.t = 0; s.p.copy(p); s.d.copy(d); s.far = far; };
  let warm = 3; const wind = new THREE.Vector3(-75, 0, 0), blow = (v, dt) => { wind.copy(v); G.way.value.copy(v).normalize(); const g = G.gone.value.addScaledVector(v, dt); g.set(g.x % SEA[0], g.y % SEA[1], g.z % SEA[2]); }; // everything is drawn in the first pictures
  function step2(dt) {
    warm--;
    for (const t of threads.slice(2)) {
      if (t.free) { if (t.mesh) t.mesh.visible = warm > 0; continue; } t.strong += (t.want - t.strong) * (1 - Math.exp(-dt * (t.want ? 9 : 4.6))); if (!t.want && t.strong < 0.02) { t.free = true; t.strong = 0; }
      t.wait += dt; while (t.wait > 1 / 40) { t.wait -= 1 / 40; t.at.copyWithin(3, 0, (REACH - 1) * 3); } for (let i = t.want ? 1 : 0; i < REACH; i++) { t.at[i * 3] += wind.x * 0.21 * dt; t.at[i * 3 + 1] += wind.y * 0.21 * dt; t.at[i * 3 + 2] += wind.z * 0.21 * dt; } band(t, (i, out) => out.fromArray(t.at, i * 3), t.strong, t.wide, t.hot);
    }
    shots.forEach((s, i) => { s.t += dt; const far = s.t * 62, on = far < s.far ? 1 : 0; for (const e of [0, 1]) { A.copy(s.p).addScaledVector(s.d, Math.max(0, far - (e ? 0 : 1.9)) * on); for (const f of [0, 1]) write(dashes, i * 4 + e * 2 + f, A, s.d, 0, e, f * 2 - 1, on, 0); } }); touch(dashes, 'position', 'way', 'kind');
    list.forEach((o, i) => { o.t += dt; const a = o.t / o.life, on = a < 1; if (on) { o.p.addScaledVector(o.v, dt); if (o.kind === 2 && !o.led) { o.v.y -= 5 * dt; o.v.x += (-AIR * 0.8 * o.hang - o.v.x) * dt * 1.4; } } }); seat();
  }
  // k: how much smaller something far off is drawn, see crash.js, which moves its fires after everything else has found its place and calls this once more
  function seat() { list.forEach((o, i) => { const a = o.t / o.life; for (let k = 0; k < 4; k++) { const j = i * 4 + k; puffs.position.setXYZ(j, o.p.x, o.p.y, o.p.z); puffs.corner.setXYZ(j, (k & 1) * 2 - 1, (k >> 1) * 2 - 1, a < 1 ? o.size * (o.k ?? 1) : 0); puffs.life.setXYZ(j, Math.min(1, a), o.seed, o.kind); } }); touch(puffs, 'position', 'corner', 'life'); }
  const follow = (a, b, more = []) => { flight.matrix.copy(a.matrixWorld); craft.matrix.copy(b.matrixWorld); for (const [g, from] of more) g.matrix.copy(from.matrixWorld); scene.updateMatrixWorld(true); };
  return { G, scene, fill, thread: (n, at, strong) => band(threads[n], at, strong, 0.03, 0), trail, jet, layer, puff, seat, dash, step: step2, blow, follow };
}
