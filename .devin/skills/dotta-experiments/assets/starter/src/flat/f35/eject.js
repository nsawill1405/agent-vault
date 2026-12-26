// seen(p): where in the picture a place is, [x, y] from -1 to 1, or null from a camera that rides along.
// The pilot of a jet that was hit gets out: the canopy flies off, the seat shoots up on its rocket, falls away, the parachute streams out and snaps open, and he hangs under it, swings and drifts by behind us while the wind takes him. bandit.js shows his face to the same clock.
import * as THREE from 'three/webgpu';
import { clamp, smooth } from '../forge.js';

export const WHEN = { hood: 0.14, seat: 0.3, burnt: 0.72, free: 0.88, chute: 1.1, open: 1.4, over: 6.6 };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rand = (a, b) => a + Math.random() * (b - a), X = V(1), Z = V(0, 0, 1), SIZE = 2.9;
export function createEject({ flight, parts, glow, smoke, tell, seen }) {
  const root = new THREE.Group(), body = new THREE.Group(), hood = new THREE.Group(), seat = new THREE.Group(), A = V(), B = V(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), of = (n) => parts[n].g;
  flight.add(root, hood, seat); root.add(body); for (const n of ['man', 'armR', 'armL', 'legR', 'legL', 'chute']) body.add(of(n)); hood.add(of('hood')); seat.add(of('seat')); root.scale.setScalar(SIZE); hood.scale.setScalar(SIZE); seat.scale.setScalar(SIZE);
  let t = 99, from = null, warm = 3, fired = 0, fire = 0; const p = V(), v = V(), hv = V(), sv = V(), swing = { a: 0, w: 0, b: 0, u: 0 };
  const at = (now, when, dt) => now >= when && now - dt < when;
  function begin(b) { t = 0; from = b; fired = 0; fire = 0; Object.assign(swing, { a: 0, w: 0, b: 0, u: 0 }); p.copy(b.p); }
  function pose(up) { // up: 0 in the seat, 1 hanging with the arms at the lines
    for (const s of ['R', 'L']) { of('arm' + s).quaternion.setFromAxisAngle(Z, -2.3 * (1 - up)); of('leg' + s).quaternion.setFromAxisAngle(Z, 1.35 * (1 - up) + up * 0.16 * Math.sin(t * 2.1 + (s === 'R' ? 0 : 1.6))); }
    if (t > 2.2) of('armR').quaternion.setFromAxisAngle(Z, 0.55 * Math.sin(t * 13) * smooth(2.2, 2.4, t) * smooth(4, 3.7, t)); // he shakes his fist at us
  }
  function step(dt, wind) {
    if (warm > 0) { warm--; for (const g of [root, hood, seat]) g.visible = true; return; } if (t > WHEN.over) { root.visible = hood.visible = seat.visible = false; return; } t += dt; if (!dt) return;
    const out = t >= WHEN.seat; if (!out) { p.copy(from.p); root.visible = false; seat.visible = false; }
    if (at(t, WHEN.hood, dt)) { hood.position.copy(from.p).add(A.set(2.5, 1.2, 0)); hv.set(rand(-6, -2), 24, rand(-5, 5)); for (let i = 0; i < 4; i++) glow.puff(A.copy(hood.position), { kind: 2, size: 0.5, life: 0.35, v: V(rand(-14, 4), rand(4, 18), rand(-9, 9)) }); tell('hood', hood.position); }
    hood.visible = t >= WHEN.hood && t < WHEN.hood + 2; if (hood.visible) { hv.x += (wind.x * 0.6 - hv.x) * dt * 1.1; hv.y -= 22 * dt; hood.position.addScaledVector(hv, dt); hood.quaternion.setFromAxisAngle(A.set(0.3, 0.2, 1).normalize(), (t - WHEN.hood) * 7); hood.scale.setScalar(SIZE * (1 - smooth(1.5, 2, t - WHEN.hood))); }
    if (at(t, WHEN.seat, dt)) { p.copy(from.p).add(A.set(2.2, 1.4, 0)); v.set(-2, Math.max(9, 11 - from.p.y) * 1.4, 0); glow.puff(p, { size: 3.4, life: 0.4, v: V(-10, 6, 0) }); tell('eject', p); }
    if (!out) return; const open = smooth(WHEN.chute, WHEN.open, t);
    if (t < WHEN.burnt) { v.y *= Math.exp(-dt * 14 * smooth(0.36, 0.56, seen(p)?.[1] ?? 0)); v.z += ((-34 - p.z) * 0.6 - v.z) * dt * 2; for (fire -= dt; fire <= 0; fire += 0.02) { A.set(rand(-0.2, 0.2), -1.5 - rand(0, 1.2), rand(-0.2, 0.2)).add(p); glow.puff(A, { size: rand(0.9, 1.7), life: rand(0.12, 0.24), v: V(-6, -26, 0) }); smoke.add(A, { v: V(-14, rand(-10, -2), rand(-2, 2)), from: rand(0.5, 0.8), to: rand(1.3, 2.3), life: rand(0.9, 1.7), kind: 1, heat: 0.6 }); } }
    else { // the air stops him, and more so under the open parachute; he falls back into the distance on the far side, up at the right of the picture, sinks there and gets smaller and smaller. He never crosses over or under one of our jets
      const k = 1 - Math.exp(-dt * (1.6 + 0.8 * open)), calm = 1 + 0.14 * Math.sin(t * 0.9), at = seen(p), low = smooth(WHEN.open + 0.6, WHEN.over, t); if (at) A.set(clamp((0.5 - at[0]) * 80 * calm, -30, 30), clamp((0.5 - 0.16 * low - at[1]) * 60, -26, 12), (-52 - p.z) * 0.6); else A.set(wind.x * 0.3 * calm, -5, (-60 - p.z) * 0.6); v.lerp(A, k); }
    p.addScaledVector(v, dt); root.position.copy(p); root.visible = true; root.scale.setScalar(SIZE * (1 - 0.68 * smooth(WHEN.open + 0.8, WHEN.over, t)) * (1 - smooth(WHEN.over - 0.35, WHEN.over, t)));
    // the seat and he part company
    if (t < WHEN.free) { seat.position.copy(p); seat.quaternion.copy(root.quaternion); sv.copy(v); } else { sv.y -= 24 * dt; sv.x += (wind.x * 0.5 - sv.x) * dt * 0.8; seat.position.addScaledVector(sv, dt); seat.quaternion.multiply(Q2.setFromAxisAngle(A.set(0.4, 0.1, 1).normalize(), dt * 6)); } seat.visible = t < WHEN.free + 1.8; seat.scale.setScalar(SIZE * (1 - smooth(1.2, 1.8, t - WHEN.free)));
    // the parachute: a rag that streams behind him, then it takes the air at once, a little too wide, and breathes
    const c = of('chute'), out2 = smooth(WHEN.free + 0.1, WHEN.chute, t), over = open * (1 + 0.24 * Math.exp(-Math.max(0, t - WHEN.open) * 5) * Math.cos(Math.max(0, t - WHEN.open) * 13)), breath = 1 + 0.03 * Math.sin(t * 5.1); c.visible = t > WHEN.free + 0.1; const wide = Math.max(0.09, over * breath); c.scale.set(wide * (1 + 0.05 * Math.sin(t * 27) * (1 - open)), Math.max(0.02, out2 * (1.12 - 0.12 * open) / Math.sqrt(breath)), wide);
    if (at(t, WHEN.open - 0.1, dt)) { swing.w = 3; swing.u = 1.5; v.y += 5; tell('chute', p); }
    const pull = 5.2; swing.w += (-pull * swing.a - swing.w * 0.55) * dt; swing.a += swing.w * dt; swing.u += (-pull * 1.15 * swing.b - swing.u * 0.5) * dt; swing.b += swing.u * dt; // a pendulum
    const tumble = (1 - smooth(WHEN.burnt, WHEN.open, t)) * 0.4 * Math.sin((t - WHEN.seat) * 6) + smooth(WHEN.free, WHEN.chute, t) * (1 - open) * 1.1; root.quaternion.setFromAxisAngle(Z, tumble + swing.a * 0.55).multiply(Q.setFromAxisAngle(X, swing.b * 0.4)); body.quaternion.setFromAxisAngle(A.set(0, 1, 0), open * -0.7); pose(smooth(WHEN.free, WHEN.open, t));
    if (p.x < -110) t = WHEN.over + 1;
  }
  for (const g of [root, hood, seat]) g.traverse((m) => { m.frustumCulled = false; });
  return { begin, step, place: p, get t() { return t; }, get on() { return t < WHEN.over; }, get ahead() { return t < WHEN.over && p.x > 26; } };
}
