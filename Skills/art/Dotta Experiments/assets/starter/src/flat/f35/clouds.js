// Clouds with a body: heaps of balls that melt into each other, real geometry that is passed at full speed. All of them fly by with the same wind; near ones shoot past, far ones creep, only because they are nearer or farther. They come out of the haze far ahead and go into it far behind, so none is ever suddenly there or gone. Hard steps of tone and dithered edges, like everything here.
import * as THREE from 'three/webgpu';
import { Discard, Fn, If, clamp, cos, dot, exp, float, floor, fract, int, length, max, mix, mx_noise_float, normalView, normalWorld, normalize, positionGeometry, positionView, screenCoordinate, screenUV, select, sign, sin, smoothstep, sqrt, uniform, uniformArray, varying, varyingProperty, vec2, vec3, vec4 } from 'three/tsl';
import { createSmoke } from './smoke.js';

const TONES = ['1b232b', '28333d', '3a4853', '566671', '7f8f99', 'b2bfc5'].map((c) => { const q = new THREE.Color(`#${c}`); return vec3(q.r, q.g, q.b); }), rand = (a, b) => a + Math.random() * (b - a);
// where they fly: how many, how deep, how high, half their length and height, how light they are
const LAYERS = [
  { n: 10, z: [-105, -58], y: [-34, 34], w: [13, 24], h: [5, 9], light: [0.42, 0.56] }, { n: 7, z: [-46, -20], y: [-22, 22], w: [7, 13], h: [3, 5.5], light: [0.58, 0.74] },
  { n: 5, z: [-15, 1], y: [6, 15], both: true, w: [3.5, 7.5], h: [1.6, 3.2], light: [0.8, 0.95] }, { n: 4, z: [-16, 3], y: [4, 17], both: true, w: [2.2, 4.2], h: [0.9, 1.5], light: [0.72, 0.9] }, // the last ones are small tufts
  { n: 5, z: [-250, -150], y: [-95, 30], w: [48, 86], h: [17, 30], light: [0.4, 0.52] }, { n: 3, z: [-88, -52], y: [-40, 26], w: [28, 42], h: [11, 17], light: [0.5, 0.64] }, // great ones
  { n: 7, z: [-44, -8], y: [9, 26], both: true, w: [15, 30], h: [1.2, 2.6], light: [0.62, 0.8], thin: 0.6, fast: 1.6 }, { n: 4, z: [7, 17], y: [6, 13], both: true, w: [13, 24], h: [0.8, 1.6], light: [0.75, 0.95], thin: 0.44, fast: 2 }, // veils: drawn out long, half gone, faster than anything else, also between us and the jets
], BANK = 13;
// What a jet does to them: each leaves a lane in the air behind it that goes by with the wind. JETS lanes, known at COLS places over LANE units behind the nose; SPAN: half as wide as the wings
const JETS = 5, COLS = 16, LANE = 90, NOSE = 6.5, SPAN = 3.6;
function heap(seed) { // one shape, about 1 to each side and 1 high
  let s = seed * 7919 + 13; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647), n = 9 + Math.floor(r() * 4), balls = Array.from({ length: n }, (_, i) => { const x = ((i + 0.5) / n) * 2 - 1, e = Math.sqrt(1 - x * x * 0.9), q = (0.24 + 0.2 * r()) * (0.45 + 0.6 * e); return { c: new THREE.Vector3(x * 0.86 + (r() - 0.5) * 0.16, -0.32 + q * 0.75 + r() * 0.62 * e * e, (r() - 0.5) * 0.85 * e), r: new THREE.Vector3(q, q * 1.45, q * 1.2) }; });
  const P = [], N = [], p = new THREE.Vector3(), a = new THREE.Vector3(), g = new THREE.Vector3(), far = (b) => a.subVectors(p, b.c).divide(b.r).length();
  balls.forEach((b) => { const ico = new THREE.IcosahedronGeometry(1, 5).attributes.position, tri = []; for (let i = 0; i < ico.count; i++) {
    p.fromBufferAttribute(ico, i); const lump = 1 + 0.07 * Math.sin(p.x * 7 + b.c.x * 40) * Math.sin(p.y * 6 + b.c.y * 30) + 0.05 * Math.sin(p.z * 11 + p.x * 9); p.multiplyScalar(lump).multiply(b.r).add(b.c); const inside = balls.some((o) => o !== b && far(o) < 0.9);
    g.set(0, 0, 0); for (const o of balls) { const d = far(o); g.addScaledVector(a.divide(o.r).normalize(), Math.exp(-7 * (d - 1))); } g.normalize(); if (p.y < -0.3) { p.y = -0.3 + (p.y + 0.3) * 0.3; } tri.push([p.toArray(), g.toArray(), inside]); // flat below
    if (tri.length === 3) { if (!tri.every((v) => v[2])) for (const v of tri) { P.push(...v[0]); N.push(...v[1]); } tri.length = 0; }
  } });
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return out;
}
export function createClouds() {
  const scene = new THREE.Scene(), home = new THREE.Group(), list = [], smoke = createSmoke(scene), lanes = uniformArray(Array.from({ length: JETS * COLS }, () => new THREE.Vector4(0, 0, 0, 1)), 'vec4'), heads = uniformArray(Array.from({ length: JETS }, () => new THREE.Vector4(0, 0, 100, 0)), 'vec4'), paths = Array.from({ length: JETS }, () => ({ at: [], on: false, wait: 0 })); home.matrixAutoUpdate = false; scene.add(home);
  // lanes: height and depth of the middle, and which way the wings lay; heads: where the nose is, how long the lane is, how fast the air goes by
  const limit = (z) => 125 + Math.abs(z) * 1.7;
  function put(o, x) { const L = o.layer, m = o.mesh, w = rand(...L.w), z = rand(...L.z), y = rand(...L.y) * (L.both && Math.random() < 0.5 ? -1 : 1); m.position.set(x ?? limit(z) + rand(0, 40), y, z); m.scale.set(w, rand(...L.h) * 1.3, w * rand(0.5, 0.8)); m.rotation.y = (L.thin ? 0 : rand(-0.5, 0.5)) + (Math.random() < 0.5 ? Math.PI : 0); m.userData.light = rand(...L.light); m.userData.veil = L.thin || 0; m.userData.blur = L.thin ? 1 : Math.random() < 0.4 ? rand(0.55, 0.85) : rand(0.1, 0.35); o.on = true; }
  function fill(dist) { // dist(at): how far away the jets are there
    const fade = uniform(1).onObjectUpdate(({ object }) => object.userData.fade), light = uniform(1).onObjectUpdate(({ object }) => object.userData.light), veil = uniform(0).onObjectUpdate(({ object }) => object.userData.veil || 0), blur = uniform(0).onObjectUpdate(({ object }) => object.userData.blur || 0), seed = uniform(0).onObjectUpdate(({ object }) => object.userData.seed), size = uniform(new THREE.Vector3(1, 1, 1)).onObjectUpdate(({ object }) => object.scale);
    const seat = uniform(new THREE.Vector3()).onObjectUpdate(({ object }) => object.position), way = uniform(0).onObjectUpdate(({ object }) => object.rotation.y), near = uniform(0).onObjectUpdate(({ object }) => object.userData.near || 0), torn = varyingProperty('vec4', 'vTorn'); // torn: how much of it is ripped here; where in the lane; how wide that is
    const make = (thin) => { const m = new THREE.NodeMaterial(); if (thin) Object.assign(m, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendEquationAlpha: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor /* the thickest of all layers, never their sum, or every lump in it shows */ }); m.positionNode = Fn(() => {
      const local = positionGeometry.toVar(); torn.assign(vec4(0));
      If(near.greaterThan(0.5), () => {
        const s = local.mul(size).toVar(), c = cos(way), n = sin(way), p = vec3(s.x.mul(c).add(s.z.mul(n)), s.y, s.z.mul(c).sub(s.x.mul(n))).add(seat).toVar();
        for (let j = 0; j < JETS; j++) { const head = heads.element(j), back = head.x.sub(p.x).toVar(); If(back.greaterThan(0).and(back.lessThan(head.y)), () => {
          const f = back.div(LANE).mul(COLS - 1).toVar(), i = int(floor(f)).add(j * COLS), lane = mix(lanes.element(i), lanes.element(i.add(1)), fract(f)).toVar(), age = back.div(head.z).toVar(), wing = normalize(lane.zw).toVar(), up = vec2(wing.y, wing.x.negate()).toVar(), v = p.yz.sub(lane.xy).toVar(), a = dot(v, wing).toVar(), b = dot(v, up).toVar();
          const e = a.sub(clamp(a, -SPAN, SPAN)).toVar(), d = length(vec2(e, b)).max(0.05).toVar(), open = smoothstep(0, 8, back).mul(smoothstep(0, 14, head.y.sub(back))).toVar(), wide = open.mul(float(1.1).add(float(1).sub(exp(age.mul(-14))).mul(1.3)).add(age.mul(5))).toVar(), grow = sqrt(d.mul(d).add(wide.mul(wide))).div(d).toVar(); // the air is pushed out of the lane, above and below the wings most
          const na = a.add(e.mul(grow.sub(1))).toVar(), nb = b.mul(grow).toVar(), tip = vec2(na.sub(sign(a).mul(SPAN)), nb).toVar(), spin = sign(a).mul(open).mul(float(1).sub(exp(age.mul(-6)))).mul(5).mul(exp(dot(tip, tip).mul(-0.14))).toVar(), rolled = vec2(tip.x.mul(cos(spin)).sub(tip.y.mul(sin(spin))), tip.x.mul(sin(spin)).add(tip.y.mul(cos(spin)))); // at the wing tips it rolls up, outside upward
          p.x.addAssign(open.mul(7).mul(exp(d.mul(-0.55))).mul(float(1).sub(exp(age.mul(-8))))); p.yz.assign(lane.xy.add(wing.mul(rolled.x.add(sign(a).mul(SPAN)))).add(up.mul(rolled.y))); // and what is close to the jet is dragged along
          const rip = open.mul(exp(d.mul(d).negate().div(age.mul(34).add(3)))).mul(smoothstep(0, 0.3, age.add(0.05))).add(smoothstep(1.35, 2.3, grow).mul(open).mul(1.05)).min(1).toVar(); /* what is drawn out too thin breaks */ torn.assign(select(rip.greaterThan(torn.x), vec4(rip, e.mul(grow), nb, wide), torn));
        }); }
        const q = p.sub(seat).toVar(); local.assign(vec3(q.x.mul(c).sub(q.z.mul(n)), q.y, q.x.mul(n).add(q.z.mul(c))).div(size));
      });
      return local;
    })();
    m.fragmentNode = Fn(() => {
      const born = varying(positionGeometry), at = born.mul(size).toVar(), rough = mx_noise_float(at.mul(0.55).add(seed)).toVar(), fine = mx_noise_float(at.mul(1.7).sub(seed)).toVar(), two = (v) => { const a = floor(v); return fract(a.x.mul(0.5).add(a.y.mul(a.y).mul(0.75))); }, s = floor(screenCoordinate.xy), grid = two(s.mul(0.5)).mul(0.25).add(two(s)).add(0.03).toVar();
      const mine = positionView.z.negate().toVar(), sunk = smoothstep(-0.1, 2.6, dist(screenUV).sub(mine)), rim = smoothstep(0.03, 0.55, dot(normalize(normalView), normalize(positionView.negate())).add(fine.mul(0.45)));
      if (thin) { // a veil: smeared along the flight and really half clear, in a few steps of thickness, so that it goes by like something the eye cannot hold
        const thread = mx_noise_float(vec3(at.x.mul(0.05).add(seed), at.y.mul(0.22), at.z.mul(0.42).add(seed) /* threads by depth only: by height they would follow the lumps across the flight */)).add(mx_noise_float(vec3(at.x.mul(0.09).sub(seed), at.y.mul(0.4), at.z.mul(1.1))).mul(0.45)), ends = smoothstep(1, 0.1, born.x.abs()), soft = smoothstep(0.05, 0.95, dot(normalize(normalView), normalize(positionView.negate())));
        const a = floor(smoothstep(-0.75, 0.95, thread).mul(ends).mul(soft).mul(sunk).mul(fade.min(1)).mul(smoothstep(14, 30, mine)).mul(veil).mul(20).add(grid)).div(20).toVar(); If(a.lessThan(0.03), () => { Discard(); }); return vec4(mix(TONES[3], TONES[4], light).mul(a), a);
      }
      const left = smoothstep(0.05, 0.5, float(1).sub(torn.x.mul(1.35)).add(rough.mul(0.75)).add(fine.mul(0.45))); /* ripped along its own lumps, so shreds stay behind */ const long = mx_noise_float(vec3(at.x.mul(0.07).add(seed), at.y.mul(1.15), at.z.mul(1.15))).toVar(), smear = mix(float(1), clamp(float(1.12).sub(smoothstep(0.45, -0.95, born.x.mul(sign(cos(way)))).mul(0.95)).add(long.mul(1.15)), 0, 1), blur); /* the air draws it out: its rear is gone but for long threads */ If(sunk.mul(rim).mul(smear).mul(fade).mul(left).mul(smoothstep(14, 17, mine)).lessThan(grid).or(length(torn.yz).lessThan(torn.w.mul(0.8))), () => { Discard(); }); // a wing in it is seen through ever fewer pixels, the deeper it is in
      const n = normalize(normalWorld.add(vec3(fine, rough, fine.negate()).mul(0.55))), lit = dot(n, normalize(vec3(-0.4, 0.8, 0.42))).mul(0.34).add(0.5).add(born.y.mul(0.24)).sub(torn.x.mul(0.1)).add(rough.mul(0.08)).mul(light), i = clamp(floor(lit.max(0.17).mul(6).add(grid.sub(0.5).mul(0.6))), 0, 5).toVar();
      let c = TONES[0]; for (let k = 1; k < 6; k++) c = select(i.greaterThan(k - 0.5), TONES[k], c); return vec4(c, 1);
    })(); return m; }, solid = make(false), gauze = make(true);
    const shapes = Array.from({ length: 6 }, (_, i) => heap(i + 1)), add = (layer) => { const mesh = new THREE.Mesh(shapes[list.length % 6], layer?.thin ? gauze : solid); mesh.frustumCulled = false; Object.assign(mesh.userData, { fade: 0, light: 1, seed: rand(0, 90) }); home.add(mesh); const o = { mesh, layer, on: false, wait: 0 }; list.push(o); return o; };
    for (const L of LAYERS) for (let i = 0; i < L.n; i++) { const o = add(L), reach = limit(-40); put(o, -reach + ((i + Math.random()) / L.n) * 2 * reach); } for (let i = 0; i < BANK; i++) add(null); smoke.fill(dist);
  }
  let warm = 3;
  // a whole bank right through the jets, spread out, and out again
  const bank = () => { let i = 0; for (const o of list) if (!o.layer && !o.on) { const k = i++ / BANK, mid = Math.sin(Math.PI * k), z = rand(-13, 1.5), m = o.mesh; m.position.set(150 + k * 150 + rand(-8, 8), rand(-7, 6), z); const w = rand(6, 9) + 5 * mid; m.scale.set(w, rand(3, 4.6) + 2.4 * mid, w * 0.7); m.rotation.y = rand(-0.5, 0.5); m.userData.light = rand(0.82, 0.96); o.on = true; } };
  // jets: where each of them is, how it lies and whether it is there at all, always in the same order
  const A = new THREE.Vector3(), B = new THREE.Vector3();
  function plough(dt, wind, jets) {
    const fast = Math.max(20, -wind.x); jets.forEach((o, j) => {
      const l = paths[j], at = l.at; if (o.on && !l.on) at.length = 0; l.on = o.on; for (const q of at) { q[0] += wind.x * dt; q[1] += wind.y * dt; q[2] += wind.z * dt; }
      if (o.on) { A.set(NOSE, 0, 0).applyQuaternion(o.q).add(o.p); B.set(0, 0, 1).applyQuaternion(o.q); const n = Math.hypot(B.y, B.z) || 1; while (at.length && at[0][0] > A.x - 0.2) at.shift(); at.unshift([A.x, A.y, A.z, B.y / n, B.z / n]); } while (at.length > 2 && at[at.length - 2][0] < at[0][0] - LANE) at.pop();
      const h = heads.array[j]; if (at.length < 3) { h.set(0, 0, fast, 0); return; } h.set(at[0][0], Math.min(LANE * 0.99, at[0][0] - at.at(-1)[0]), fast, 0);
      let i = 0; for (let k = 0; k < COLS; k++) { const x = at[0][0] - (k / (COLS - 1)) * LANE; while (i < at.length - 2 && at[i + 1][0] > x) i++; const a = at[i], b = at[i + 1], u = Math.min(1, Math.max(0, (a[0] - x) / Math.max(1e-4, a[0] - b[0]))); lanes.array[j * COLS + k].set(a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u, a[4] + (b[4] - a[4]) * u); }
      if (o.on && dt && near(o.p, 0.85)) { l.wait -= dt; while (l.wait <= 0) { l.wait += 0.0065; const s = Math.random() < 0.5 ? 1 : -1, out = Math.random(); A.set(-1 - 4 * Math.random(), (Math.random() - 0.5) * 0.8, s * (1 + 3.2 * out)).applyQuaternion(o.q).add(o.p); smoke.add(A, { kind: 1, v: B.set(wind.x * (0.35 + 0.4 * Math.random()), wind.y * 0.5 + (Math.random() - 0.35) * 9, wind.z * 0.5 + s * 7 * Math.random()), from: 0.2 + 0.4 * Math.random(), to: 0.5 + 0.8 * Math.random() ** 2, long: 1.6 + 1.6 * Math.random(), life: 0.25 + 0.4 * Math.random() }); } } // shreds that it pulls out behind it
    });
    for (const o of list) { const p = o.mesh.position, s = o.mesh.scale; o.mesh.userData.near = o.on && heads.array.some((h, j) => h.y > 0 && p.x - s.x * 1.2 < h.x && p.x + s.x * 1.2 > h.x - h.y && paths[j].at.some((q, i) => i % 6 === 0 && Math.abs(q[1] - p.y) < s.y * 1.6 + 7 && Math.abs(q[2] - p.z) < s.z * 1.3 + 9)) ? 1 : 0; }
  }
  function step(dt, wind, jets = []) { // wind: how the air goes by, units a second
    for (const o of list) {
      const m = o.mesh, p = m.position; if (o.on) { p.addScaledVector(wind, dt * (o.layer?.fast || 1)); const L = limit(p.z); if (o.layer) { if (p.x < -L) put(o); else if (p.x > L + 45) put(o, -L); } else if (p.x < -L) o.on = false; m.userData.fade = Math.min(1, Math.max(0, (L - Math.abs(p.x)) / (L * 0.24))) * 1.4; }
      m.visible = (o.on && m.userData.fade > 0) || warm > 0;
    } plough(dt, wind, jets); if (warm > 0) warm--;
  }
  const near = (p, k = 1) => list.some((o) => o.on && !o.layer?.thin && Math.abs(o.mesh.position.x - p.x) < o.mesh.scale.x * k && Math.abs(o.mesh.position.y - p.y) < o.mesh.scale.y * k && Math.abs(o.mesh.position.z - p.z) < o.mesh.scale.z * k);
  return { scene, smoke, fill, step, bank, within: near, follow(a) { home.matrix.copy(a.matrixWorld); scene.updateMatrixWorld(true); }, clear() { for (const o of list) { o.on = false; o.mesh.visible = false; } } };
}
