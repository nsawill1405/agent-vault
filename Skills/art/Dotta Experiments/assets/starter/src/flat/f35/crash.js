// A jet that was hit falls out of the sky and breaks on the mountains below. The land is only a picture that sky.js works out sight by sight, so there is nothing to fall on; here the fall is reckoned in the measure of that land (its points, seen from where the camera stands over it) and brought back to where it has to stand among the jets to be seen at the same place and in the same size.
// Everything below counts from that eye: x and z along the ground, y the height over the sea. The ground goes by under it with the wind.
import * as THREE from 'three/webgpu';
import { clamp, smooth } from '../forge.js';
import { FIELD, HIGH, PACE } from './sky.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rand = (a, b) => a + Math.random() * (b - a), X = V(1), UP = V(0, 1), DEEP = 340; // nothing is drawn farther off than this: from there on it gets smaller instead
export function createCrash({ camera, flight, smoke, glow, tell, ours }) {
  const A = V(), B = V(), C = V(), E = V(), Q = new THREE.Quaternion(), pose = new THREE.Quaternion(), back = new THREE.Quaternion(), M = new THREE.Matrix4(), drift = V(), falls = [], sites = [], pins = [], view = { k: 1, tan: 1, high: 1 }; let sky = null, watch = 0, still = 9;
  const ground = (x, z) => sky.height(x, z); // under a place that counts from the eye
  // a place over the ground -> in the world of the jets, and how large a unit is there
  function toWorld(p, out) { out.set(p.x, p.y - sky.U.alt.value, p.z).applyQuaternion(pose); const s = Math.max(4, -out.z), far = s / (PACE * view.k), d = Math.min(far, DEEP); out.set((out.x / s) * view.k * d + camera.position.x, (out.y / s) * view.k * d + camera.position.y, camera.position.z - d); return d / far / PACE; }
  function toGround(w, out) { out.copy(w).sub(camera.position); out.multiplyScalar(PACE); out.z *= view.k; out.applyQuaternion(back); out.y += sky.U.alt.value; return out; }
  // the place in the picture (-1 to 1) where the ground will be seen after `time` seconds
  function look(nx, ny, time, out) {
    const f = view.high / 2 / sky.U.half.value * FIELD, alt = 210 + (sky.U.alt.value - 210) * Math.exp(-0.8 * time); A.set(nx * camera.aspect * f, ny * f, -1).applyQuaternion(back).normalize(); if (A.y > -0.1) return null; const near = (alt - HIGH) / -A.y, far = alt / -A.y;
    for (let i = 0; i <= 44; i++) { const t = near + ((far - near) * i) / 44, x = A.x * t, z = A.z * t, h = ground(x - drift.x * time, z - drift.z * time); if (alt + A.y * t <= h + 0.05) return out.set(x, h, z); } return null;
  }
  // how badly its way to that place would cross our own jets in the picture
  function crosses(a, v, end, time) {
    let bad = 0; const us = ours(); for (let j = 2; j <= 8; j++) { const u = j / 8, u2 = u * u, u3 = u2 * u, h0 = 2 * u3 - 3 * u2 + 1, h1 = u3 - 2 * u2 + u, h2 = 3 * u2 - 2 * u3, h3 = u3 - u2, ex = end.x - drift.x * time, ez = end.z - drift.z * time;
      E.set(a.x * h0 + v.x * time * h1 + ex * h2 + (ex - a.x) * 0.75 * h3 + drift.x * time * u, a.y + v.y * time * u + (end.y - a.y - v.y * time) * u2, a.z * h0 + v.z * time * h1 + ez * h2 + (ez - a.z) * 0.75 * h3 + drift.z * time * u); toWorld(E, E); E.project(camera); for (const [x, y] of us) bad += Math.max(0, 0.42 - Math.hypot((E.x - x) * 1.4, E.y - y)); if (E.x > 0.72) bad += (E.x - 0.72) * 2; }
    return bad;
  }
  const from = (p, out) => toGround(flight.localToWorld(out.copy(p)), out);

  // ---- it is hit: somewhere in the picture a slope is chosen where it will come down, best a high one that it can reach
  function begin(b) {
    const time = rand(3, 3.5), p = from(b.p, V()), v = drift.clone().multiplyScalar(-0.86).setY(12); let best = null, most = -99; C.copy(p).addScaledVector(v, time * 0.8).addScaledVector(drift, time);
    for (let ny = -0.42; ny < 0.5; ny += 0.09) for (let nx = -0.6; nx < 0.7; nx += 0.08) { const q = look(nx, ny, time, B); if (!q) continue; const h = q.y / HIGH, good = Math.min(1, h * 2.2) * 1.5 + (h < 0.02 ? -1.5 : 0) - Math.hypot(q.x - C.x, q.z - C.z) / 420 - Math.abs(nx - 0.3) * 0.3 - Math.abs(ny - 0.1) * 0.3 - 2.4 * crosses(p, v, q, time) + Math.random() * 0.15; if (good > most) { most = good; best = V().copy(q); } }
    best ||= V(C.x, 0, C.z); best.x -= drift.x * time; best.z -= drift.z * time; // counted from the ground as it lies now
    falls.push({ b, t: 0, time, a: p, v, end: best, gone: V(), p: p.clone(), was: p.clone(), d: V(1, 0, 0), fire: 0, soot: 0, spin: 0, turn: rand(3.6, 5.2) * (Math.random() < 0.5 ? -1 : 1), side: rand(0, 6) }); still = 0;
  }
  function fall(f, dt) {
    f.t += dt; f.gone.addScaledVector(drift, dt); const u = Math.min(1, f.t / f.time), T = f.time, u2 = u * u, u3 = u2 * u, h0 = 2 * u3 - 3 * u2 + 1, h1 = u3 - 2 * u2 + u, h2 = -2 * u3 + 3 * u2, h3 = u3 - u2, wild = 5 * Math.sin(Math.PI * u); f.was.copy(f.p).add(B.set(drift.x * dt, 0, drift.z * dt));
    for (const k of ['x', 'z']) f.p[k] = f.a[k] * h0 + f.v[k] * T * h1 + f.end[k] * h2 + (f.end[k] - f.a[k]) * 0.75 * h3 + f.gone[k]; f.p.y = f.a.y + f.v.y * T * u + (f.end.y - f.a.y - f.v.y * T) * u2; f.p.y += wild * Math.sin(f.t * 5 + f.side); f.p.z += wild * (Math.cos(f.t * 5 + f.side) - Math.cos(f.side)); // forward as it flew, faster and faster down, in a loose screw
    if (dt > 0) { A.subVectors(f.p, f.was); if (A.lengthSq() > 1e-6) f.d.lerp(A.normalize(), 1 - Math.exp(-dt * 5)).normalize(); } f.spin += f.turn * dt * Math.min(1, f.t * 2);
    const g = f.b.g, k = toWorld(f.p, E); g.position.copy(flight.worldToLocal(E)); g.scale.setScalar(k * PACE * (1 + 0.75 * smooth(0.25, 1, u))); // a little larger than it would be, or nobody would see what falls there
    B.crossVectors(f.d, UP).normalize(); C.crossVectors(B, f.d); M.makeBasis(f.d, C, B); Q.setFromRotationMatrix(M); g.quaternion.slerp(Q.multiply(new THREE.Quaternion().setFromAxisAngle(X, f.spin)), 1 - Math.exp(-dt * (3 + 9 * u))); f.b.p.copy(g.position); g.updateMatrixWorld(true);
    // it burns, and leaves a rope of smoke that stays where it is while the land goes by
    if ((f.fire -= dt) <= 0) { f.fire = 0.026 + 0.026 * u; pin(A.copy(f.p).addScaledVector(f.d, -rand(1, 7)), { size: rand(3.4, 6.2) * (0.5 + 0.7 * u), life: rand(0.28, 0.5) }); }
    for (f.soot -= dt; f.soot <= 0; f.soot += 0.019) { // taken off once only: in the condition of a while it never ended when a picture took longer than this
      A.copy(f.p).addScaledVector(f.d, -rand(3, 8)); smoke.add(A, { ground: true, v: B.set(rand(-2, 2) - drift.x * 0.05, rand(-1, 4), rand(-2, 2)), from: rand(2, 3.1) * (0.95 + 0.65 * u), to: rand(5.5, 9.5) * (0.7 + 0.7 * u), life: rand(2.2, 3.8), heat: rand(0.5, 1.1) }); }
    return u >= 1 || (f.t > 0.6 && f.p.y <= ground(f.p.x, f.p.z) + 0.6);
  }

  // ---- on the ground: a ball of fire that runs on the way the jet came, a ring of dust, burning pieces that fly in arcs, then a column of smoke over what goes on burning. On the sea a column of water, and only a short fire
  const pin = (p, how) => { const o = glow.puff(A, { v: V(), ...how }), q = { o, seed: o.seed, p: V().copy(p), v: how.v || null, drop: how.drop || 0 }; o.pin = q; pins.push(q); return q; };
  function hit(f) {
    const h = ground(f.p.x, f.p.z), wet = h < 0.4, at = V(f.p.x, h, f.p.z), way = V(f.d.x, 0, f.d.z).normalize(), on = (along, aside, out) => { out.set(at.x + way.x * along - way.z * aside, 0, at.z + way.z * along + way.x * aside); out.y = ground(out.x, out.z); return out; };
    pin(on(0, 0, B).setY(h + 6), { size: wet ? 18 : 25, life: 1.15 }); pin(B, { kind: 3, size: 56, life: 0.4 }); if (!wet) for (let i = 0; i < 7; i++) { const a = rand(-1, 1); pin(on(rand(2, 12), a * 13, B).setY(B.y + 5 + 15 * (1 - Math.abs(a)) * Math.random()), { size: rand(8, 17), life: rand(0.7, 1.2), v: V(way.x * 14 - way.z * a * 22, rand(10, 30) * (1.2 - Math.abs(a)), way.z * 14 + way.x * a * 22) }); } // a heap of them that bursts upward, never one round ball
    const site = { t: 0, at, wet, on, next: wet ? [] : [[0.07, 13, 26], [0.16, 24, 21], [0.3, 33, 15], [0.42, -8, 17], [0.75, 6, 13]], fires: wet ? [] : [[0, 0, 1], [9, 3, 0.75], [19, -2, 0.85], [29, 2, 0.6], [-6, -5, 0.5]].map(([a, s, k]) => ({ a, s, k, wait: rand(0, 0.1) })), soot: 0, bits: [], long: wet ? 1.2 : 8 }; sites.push(site);
    const ring = () => { for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.283 + rand(-0.1, 0.1), v = rand(26, 38); on(Math.cos(a) * 5, Math.sin(a) * 5, A); smoke.add(A.setY(A.y + 1.5), { ground: true, kind: wet ? 1 : 2, v: B.set(Math.cos(a) * v, rand(1, 5), Math.sin(a) * v), from: 2.2, to: rand(5, 8), life: rand(0.9, 1.5) }); } }; if (wet) ring(); else site.ring = ring; // the dust comes after the flash
    if (wet) for (let i = 0; i < 26; i++) smoke.add(on(rand(-4, 8), rand(-4, 4), A), { ground: true, kind: 1, v: B.set(rand(-6, 6), rand(14, 62), rand(-6, 6)), from: rand(2, 4), to: rand(4, 8), life: rand(0.9, 1.7) });
    else for (let i = 0; i < 8; i++) { const v = V(way.x * rand(4, 40), rand(22, 46), way.z * rand(4, 40)).add(V(rand(-24, 24), 0, rand(-24, 24))); site.bits.push({ q: pin(on(rand(-3, 12), rand(-3, 3), A).setY(A.y + 3), { kind: 2, size: rand(3.5, 5.5), life: rand(1.1, 1.8), v, drop: 46 }), wait: 0 }); }
    if (f.b) { f.b.dead = 0; f.b.g.visible = false; f.b.g.scale.setScalar(1); } watch = 1.7; tell('crash', V().copy(flight.worldToLocal((toWorld(at, E), E))), wet ? 2 : 4);
  }
  function burn(s, dt) {
    s.t += dt; s.at.addScaledVector(drift, dt); const left = 1 - smooth(s.long * 0.55, s.long, s.t); if (s.ring && s.t > 0.2) { s.ring(); s.ring = null; } if (!s.wet && left > 0.05 && (s.glow = (s.glow || 0) - dt) <= 0) { s.glow = 0.3; pin(s.on(10, 0, B).setY(B.y + 4), { kind: 3, size: rand(38, 48) * (0.4 + 0.6 * left), life: 0.75 }); } // one light for all of the fires
    while (s.next.length && s.t > s.next[0][0]) { const [, a, size] = s.next.shift(); pin(s.on(a, rand(-4, 4), B).setY(B.y + size * 0.25), { size, life: rand(0.8, 1.1) }); }
    for (const e of s.fires) if (left > 0 && (e.wait -= dt) <= 0) { e.wait = rand(0.05, 0.13) / (0.4 + left); s.on(e.a + rand(-2, 2), e.s + rand(-2, 2), B); pin(B.setY(B.y + 2), { size: rand(2.6, 8) * e.k * (0.45 + 0.55 * left), life: rand(0.3, 0.65), v: V(rand(-3, 3), rand(9, 20), 0) }); }
    if (!s.wet && left > 0.02) for (s.soot -= dt; s.soot <= 0; s.soot += 0.062 / (0.35 + 0.65 * left)) { const young = smooth(1.6, 0, s.t); s.on(rand(-3, 16), rand(-4, 4), A); smoke.add(A.setY(A.y + rand(2, 5)), { ground: true, v: B.set(-drift.x * 0.06 + rand(-3, 3), rand(20, 31) + 14 * young, rand(-3, 3)), from: rand(3, 4.5) + 3 * young, to: rand(11, 17) * (0.5 + 0.5 * left) + 4 * young, life: rand(2.2, 3.6), heat: rand(0.5, 1) * (0.5 + 0.5 * left) }); }
    for (const c of s.bits) if (c.q.o.seed === c.q.seed && c.q.o.t < c.q.o.life && (c.wait -= dt) <= 0) { c.wait = 0.045; smoke.add(c.q.p, { ground: true, from: 1.1, to: 2.6, life: rand(0.6, 1.1), heat: 0.9 }); }
    return s.t > s.long + 1;
  }

  // after the camera and the land have found their place
  function step(dt, land, way, wind, high) {
    sky = land; pose.copy(way); back.copy(way).invert(); view.tan = 1 / camera.projectionMatrix.elements[5]; view.high = high; view.k = ((sky.U.half.value * 2) / high) * view.tan / FIELD; drift.set(wind.x * PACE, 0, wind.z * PACE); still += dt; watch = Math.max(0, watch - dt);
    for (let i = falls.length - 1; i >= 0; i--) if (fall(falls[i], dt)) { hit(falls[i]); falls.splice(i, 1); }
    for (let i = sites.length - 1; i >= 0; i--) if (burn(sites[i], dt)) sites.splice(i, 1);
    for (let i = pins.length - 1; i >= 0; i--) { const q = pins[i], o = q.o; if (o.seed !== q.seed || o.t >= o.life) { if (o.pin === q) o.pin = null; pins.splice(i, 1); continue; } q.p.addScaledVector(drift, dt); if (q.v) { q.p.addScaledVector(q.v, dt); q.v.y -= q.drop * dt; } o.k = toWorld(q.p, E) ; o.p.copy(flight.worldToLocal(E)); o.v.set(0, 0, 0); }
    if (pins.length) glow.seat(); smoke.step(dt, drift, (o, out) => { if (o.ground) return toWorld(o.p, out); flight.localToWorld(out.copy(o.p)); return 1; }, pose);
  }
  // where the last one came down, in the space of the jets, for the light it throws
  const light = (out) => { const s = sites.at(-1); if (!s) return null; toWorld(s.at, E); return out.copy(flight.worldToLocal(E)); };
  return { begin, step, light, look: (x, y, time) => look(x, y, time, V()), get on() { return falls.length > 0 || watch > 0; }, get falling() { return falls[0] || null; }, sites };
}
