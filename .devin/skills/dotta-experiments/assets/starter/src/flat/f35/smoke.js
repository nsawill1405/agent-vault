// Smoke, dust and shreds of cloud: balls of it, each one square that is drawn as a lump with light on one side and dithered edges, in few steps of tone. They live among the clouds, so whatever is behind them is hidden, the fire as well.
// Two kinds of place: in the air round the jets, where everything goes by with the wind, or over the ground, see crash.js, which also says where on the picture that is.
import * as THREE from 'three/webgpu';
import { Discard, Fn, If, attribute, clamp, dot, float, floor, fract, length, max, mix, mx_noise_float, normalize, positionGeometry, positionView, screenCoordinate, screenUV, select, smoothstep, sqrt, varying, vec3, vec4 } from 'three/tsl';

const N = 900, tones = (list) => list.split(' ').map((c) => { const q = new THREE.Color(`#${c}`); return vec3(q.r, q.g, q.b); }), SOOT = tones('0b0c0f 181b20 2b3138 454e57 66717a 8b969d'), WHITE = tones('28333d 3a4853 566671 7f8f99 b2bfc5 d3dcdf'), DUST = tones('14181c 20262b 30373c 474f54 646c6f 868d8e'), FIRE = tones('4a1510 8f3214 e0702a ffc45c');
export function createSmoke(scene) {
  const g = new THREE.BufferGeometry(), make = (n) => { const a = new THREE.BufferAttribute(new Float32Array(N * 4 * n), n); a.setUsage(THREE.DynamicDrawUsage); return a; }, at = make(3), corner = make(3), life = make(4), pull = make(3); g.setAttribute('pull', pull); g.setAttribute('position', at); g.setAttribute('corner', corner); g.setAttribute('life', life); g.setIndex(Array.from({ length: N }, (_, i) => [0, 1, 2, 2, 1, 3].map((k) => i * 4 + k)).flat());
  const list = Array.from({ length: N }, () => ({ t: 9, life: 1, p: new THREE.Vector3(), v: new THREE.Vector3(), from: 1, to: 1, kind: 0, heat: 0, seed: 0, ground: false })), P = new THREE.Vector3(), D = new THREE.Vector3(); let turn = 0;
  function fill(dist) {
    const m = new THREE.NodeMaterial(); m.positionNode = Fn(() => { const c = attribute('corner', 'vec3'); const l = attribute('pull', 'vec3'); return positionGeometry.add(vec3(l.x.mul(c.x).mul(l.z).sub(l.y.mul(c.y)), l.y.mul(c.x).mul(l.z).add(l.x.mul(c.y)), 0).mul(c.z)); })(); // pull: which way it is drawn out in the picture, and how much longer than wide it is
    m.fragmentNode = Fn(() => {
      const q = varying(attribute('corner', 'vec3')).xy.toVar(), l = varying(attribute('life', 'vec4')).toVar(), a = l.x, r = length(q).toVar(), two = (v) => { const e = floor(v); return fract(e.x.mul(0.5).add(e.y.mul(e.y).mul(0.75))); }, s = floor(screenCoordinate.xy), grid = two(s.mul(0.5)).mul(0.25).add(two(s)).add(0.03).toVar();
      const n = mx_noise_float(vec3(q.mul(2.1).add(l.y), a.mul(1.3).add(l.y))).mul(0.62).add(mx_noise_float(vec3(q.mul(5).sub(l.y), a.mul(2.2))).mul(0.3)).toVar(), body = float(0.8).sub(r).add(n.mul(0.55)).sub(a.mul(a).mul(0.75)).toVar(); // it goes by being eaten from its rim, not by getting faint
      const sunk = smoothstep(-0.1, 0.9, dist(screenUV).sub(positionView.z.negate()));
      If(smoothstep(0, 0.26, body).mul(sunk).lessThan(grid), () => { Discard(); });
      const up = normalize(vec3(q.x, q.y, sqrt(max(float(1).sub(r.mul(r)), 0.04))).add(vec3(n, n.mul(0.8), 0).mul(0.9))).toVar(), lit = dot(up, normalize(vec3(-0.42, 0.78, 0.46))).mul(0.36).add(0.46).add(n.mul(0.16)).toVar(), i = clamp(floor(lit.mul(6).add(grid.sub(0.5).mul(0.7))), 0, 5).toVar(), of = (ramp, v) => { let c = ramp[0]; for (let k = 1; k < ramp.length; k++) c = select(v.greaterThan(k - 0.5), ramp[k], c); return c; };
      const c = select(l.z.greaterThan(1.5), of(DUST, i), select(l.z.greaterThan(0.5), of(WHITE, i), of(SOOT, i))).toVar(), hot = l.w.mul(float(1).sub(a.mul(1.7)).max(0)).add(q.y.mul(-0.3).mul(l.w)).add(n.mul(0.5).mul(l.w)).toVar(); // fire from below in what is still young
      return vec4(select(hot.greaterThan(0.34), of(FIRE, clamp(floor(hot.sub(0.34).mul(5.2).add(grid.sub(0.5).mul(0.7)).add(0.5)), 0, 3)), c), 1);
    })();
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; scene.add(mesh);
  }
  // long: drawn out along its way by so much
  // p: where; from, to: its size at first and at the end; kind: 0 soot, 1 cloud, 2 dust; heat: how much fire is in it; ground: p counts over the ground, as in crash.js
  const add = (p, { v = null, from = 1, to = 2, life = 1, kind = 0, heat = 0, ground = false, long = 1 } = {}) => { const o = list[turn = (turn + 1) % N]; Object.assign(o, { t: 0, life, from, to, kind, heat, ground, long, seed: Math.random() * 60 }); o.p.copy(p); if (v) o.v.copy(v); else o.v.set(0, 0, 0); return o; };
  // place(o, out): where in the world it is now; gives how much larger or smaller it is drawn there. drift: how the ground goes by
  function step(dt, drift, place, turned) { // turned: how the jets' space lies before the camera
    list.forEach((o, i) => { o.t += dt; const a = o.t / o.life; let size = 0; if (a < 1) { o.p.addScaledVector(o.v, dt); if (o.ground) { o.p.x += drift.x * dt; o.p.z += drift.z * dt; o.v.multiplyScalar(Math.exp(-dt * 0.7)); } size = (o.from + (o.to - o.from) * (1 - (1 - a) ** 2.2)) * place(o, P); } let lx = 1, ly = 0; if (size && o.long > 1) { D.copy(o.v).applyQuaternion(turned); const n = Math.hypot(D.x, D.y); if (n > 1e-3) { lx = D.x / n; ly = D.y / n; } } if (!size && !life.array[i * 16 + 3] && !corner.array[i * 12 + 2]) return; for (let k = 0; k < 4; k++) { const j = i * 4 + k; at.setXYZ(j, P.x, P.y, P.z); corner.setXYZ(j, (k & 1) * 2 - 1, (k >> 1) * 2 - 1, size); pull.setXYZ(j, lx, ly, o.long || 1); life.setXYZW(j, Math.min(1, a), o.seed, o.kind, o.heat); } });
    at.needsUpdate = pull.needsUpdate = corner.needsUpdate = life.needsUpdate = true;
  }
  return { fill, add, step, clear() { for (const o of list) o.t = 99; } };
}
