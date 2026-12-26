// Putting weapons on and taking them off, firing them, what they hunt and what hunts us. Whatever flies by itself lives in the space of `flight`, where the jet stands still and the air goes by.
import * as THREE from 'three/webgpu';
import { clamp, smooth } from '../forge.js';
import { AIR } from './glow.js';
import { place } from './model.js';
import { COMES, DOORS, GOES, KIT, LAG, RACK } from './arms.js';

const PASS = 3.8, BACK = 4.6, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), X = V(1), rand = (a, b) => a + Math.random() * (b - a);
// drop: how fast it is pushed off; wait: when its motor lights; fall: has none
const SPEC = { aim9: { drop: 0, wait: 0.03, acc: 120, top: 92, tail: 1.16, flame: 0.27 }, aim120: { drop: 2.6, wait: 0.2, acc: 120, top: 96, tail: 1.43, flame: 0.32 }, cruise: { drop: 2.4, wait: 0.42, acc: 85, top: 80, tail: 1.55, flame: 0.36 }, rocket: { drop: 2, wait: 0.14, acc: 120, top: 92, tail: 1.08, flame: 0.28 }, foe: { drop: 0, wait: 0, acc: 40, top: 60, tail: 1.32, flame: 0.4 }, bomb: { fall: 1 }, tank: { fall: 1, tumble: 1 } };
const kindOf = (id, g) => (id === 'bay' ? (g.startsWith('bayM') ? 'aim120' : 'bomb') : id);
const gap = (u) => (u > 0.74 ? 0.07 * (1 - ((u - 0.74) / 0.26) ** 2.2) : 0.07 + 0.93 * ((0.74 - u) / 0.74) ** 2); // a part shoots up to a hand's breadth from its place and is pushed home; the same curve as on the pistol

export function createArsenal({ flight, craft, hung, look, glow, prey, bits, mates, still, seen, shown, where, tell, crash, smoke }) {
  const A = V(), B = V(), C = V(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), kits = Object.fromEntries(KIT.map((k) => { const pieces = k.pieces.map((p) => ({ ...p, u: 0, wait: 0, gone: false })); return [k.id, { ...k, want: false, open: 0, load: 0, pieces, shots: (k.shots || []).map((g) => pieces.find((p) => p.g === g) || { g, u: 1, wait: 0, gone: false, inside: true }) }]; }));
  const thump = { roll: 0, v: 0, dip: 0, w: 0 }, air = [], jets = Array.from({ length: 10 }, () => glow.jet()), burning = [], guns = { on: null, until: 0, wait: 0, left: 1, side: 1 }; let time = 0, warm = 3; // warm: everything is drawn in the first pictures, or its first use would halt them
  for (const j of jets) j.userData.free = true;
  const inFlight = (v) => v.applyQuaternion(craft.quaternion).add(craft.position), left = (k) => k.shots.filter((p) => !p.gone).length, ready = (k) => k.shots.filter((p) => !p.gone && p.u > 0.97 && (!p.inside || k.open > 0.97));
  const kick = (side, hard) => { thump.v += side * hard * 0.45; thump.w -= hard * 0.27; };

  // ---- on and off. A set goes on piece by piece: first what holds, then what hangs on it; off in the other order
  const queue = (k, on) => { const n = k.pieces.length; k.pieces.forEach((p, i) => { p.wait = (on ? i : n - 1 - i) * LAG; }); };
  function fit(id, want, now = false) {
    const k = kits[id]; if (want && k.rail) for (const o of Object.values(kits)) if (o.rail === k.rail && o !== k && o.want) fit(o.id, false, now);
    if (want !== k.want || now) { queue(k, want); if (want) { k.load = 0; for (const p of [...k.pieces, ...k.shots]) { p.gone = false; if (p.inside) p.u = 1; } } } k.want = want; if (now || still) { for (const p of k.pieces) { p.u = +want; p.wait = 0; } if (id === 'bay') k.open = +want; } tell('fit', id, want);
  }
  function dress(dt) {
    const all = Object.values(kits);
    for (const k of all) {
      const blocked = k.want && k.rail && all.some((o) => o !== k && o.rail === k.rail && (o.open > 0.25 || o.pieces.some((p) => !p.away && p.u > 0.3)));
      if (k.load > 0 && !k.shots.some((p) => p.away) && (k.load -= dt) <= 0) { let n = 0; for (const p of k.shots) if (p.gone) { p.gone = false; p.u = 0; p.wait = n++ * LAG * 1.6; } tell('ammo', k.id); }
      for (const p of k.pieces) {
        const m = hung[p.g], was = p.u, home = m.hinge; if (p.away) continue; if (!blocked) { if (p.wait > 0) p.wait -= dt; else p.u = clamp(p.u + (k.want && !p.gone ? dt / COMES : -dt / GOES) / (home ? 1.35 : 1)); }
        const side = Math.sign(p.tip[2]); if (was < 0.985 && p.u >= 0.985 && dt && warm <= 0) { kick(side, home ? 0.34 : 0.16); tell('snap', m.g.getWorldPosition(C), home ? 1 : 0.6); if (home) glow.puff(inFlight(place(...p.tip, A)), { kind: 0, size: 0.26, life: 0.2, v: V() }); } // it snaps in: the jet gives way a little, a glint at the rail
        const f = gap(p.u) * (home ? 2.3 : 1), size = smooth(0, home ? 0.16 : 0.4, p.u); /* a weapon is brought from well below in its full size; only the pylon grows out of the wing */ m.g.visible = p.u > 0.01 || warm > 0; place(...p.tip, A); if (home) A.sub(home); place(7.7 + p.from[0] * f, p.from[1] * f, p.from[2] * f, m.g.position).addScaledVector(A, 1 - size); if (home) m.g.position.add(home); m.g.scale.setScalar(Math.max(size, 1e-3));
        if (home) { const turn = smooth(0.42, 0.97, p.u); m.g.quaternion.setFromAxisAngle(A.set(0, 0, 1), 0.1 * f).multiply(Q.setFromAxisAngle(X, side * 1.57 * (1 - turn))); } // it comes nose up and is turned into its rail by a quarter
      }
    }
    const bay = kits.bay; if (!(bay.want && all.some((o) => o !== bay && o.rail === 'belly' && o.pieces.some((p) => p.u > 0.3)))) bay.open = clamp(bay.open + (bay.want ? dt : -dt * 1.4) / 0.92); const u = bay.open, show = u > 0.01 || warm > 0; look.U.bay.value = u > 0.01 ? 1 : 0; hung.bayBox.g.visible = show; const low = -0.16 * smooth(0.55, 1, u);
    DOORS.forEach(([n, far], i) => { const { g, axis } = hung[n], k = clamp(u * 1.5 - (i % 2 ? 0.12 : 0)); g.visible = show; g.quaternion.setFromAxisAngle(axis, far * (k * k * (3 - 2 * k) + 0.05 * Math.sin(Math.PI * clamp(k * 2 - 1)))); }); for (const n of RACK) { hung[n].g.visible = show; hung[n].g.position.y = low; }
    for (const p of bay.shots) { if (p.away) continue; const m = hung[p.g]; if (p.wait > 0) p.wait -= dt; else p.u = p.gone ? 0 : Math.min(1, p.u + dt / COMES); m.g.visible = (show && !p.gone && p.u > 0.01) || warm > 0; m.g.position.copy(m.hinge); m.g.position.y += low + 0.3 * (1 - smooth(0, 1, p.u)); m.g.scale.setScalar(Math.max(0.01, smooth(0, 0.6, p.u))); }
    const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n; for (let i = 0; i < n; i++) { thump.v += (-150 * thump.roll - 17 * thump.v) * h; thump.roll += thump.v * h; thump.w += (-210 * thump.dip - 17 * thump.w) * h; thump.dip += thump.w * h; } // the recoil springs of the pistol
  }

  // ---- what flies
  const light = (size) => { const j = jets.find((x) => x.userData.free); if (j) { j.userData.free = false; j.scale.setScalar(size); } return j; }, out = (o) => { if (o.flame) { o.flame.userData.free = true; o.flame.visible = false; o.flame = null; } o.trail?.end(); o.trail = null; };
  function launch(part, home, piece, kind, target) { // out of its place into the open air, without a jump
    const g = part.g; flight.attach(g); g.visible = true; if (piece) piece.away = true; const o = { g, home, piece, kind, spec: SPEC[kind], t: 0, speed: 0, d: V(1).applyQuaternion(g.quaternion), v: V(0, -(SPEC[kind].drop || 0), 0), target, flame: null, trail: null, size: g.scale.x }; air.push(o); tell('launch', g.position, o.spec); return o;
  }
  const land = (o) => { out(o); o.g.visible = false; o.home.add(o.g); o.g.quaternion.identity(); o.g.scale.setScalar(1); if (o.shot) o.shot.u = 0; if (o.part) o.g.position.copy(o.part.hinge); if (o.piece) { o.piece.away = false; o.piece.u = 0; } };
  const blast = (p, size, life = 0.95) => { glow.puff(p, { size, life, kind: 1 }); tell('blast', p, size); };
  function fire(id, target = null) {
    const k = kits[id], p = ready(k)[0]; if (!k.want || !p) return false; const kind = kindOf(id, p.g), part = hung[p.g], list = id === 'tank' ? ready(k) : [p];
    for (const q of list) { const o = launch(hung[q.g], craft, q, kind, target); o.part = hung[q.g]; q.gone = true; kick(Math.sign(o.g.position.z) || 1, kind === 'aim9' ? -0.35 : 0.55); } // rid of its weight, that wing jumps up
    if (!left(k)) k.load = 0.7; tell('ammo', id); return part && kind;
  }
  function mateFire(i, target = null) { const m = mates[i], p = m.shots.find((q) => !q.gone); if (!p) return false; p.gone = true; const o = launch(p, m.craft, null, 'rocket', target); o.part = p; o.shot = p; return true; }
  function fly(dt) {
    for (let i = air.length - 1; i >= 0; i--) {
      const o = air[i], s = o.spec, g = o.g, p = g.position; o.t += dt; let over = false;
      if (s.fall) {
        o.v.y = o.t < 0.8 ? o.v.y - 13 * dt : o.v.y * Math.exp(-0.7 * dt); o.v.x -= 11 * dt; p.addScaledVector(o.v, dt); g.scale.setScalar(o.size * (1 - 0.82 * smooth(0.7, 2.5, o.t))); // it falls away from us: slower and smaller
        if (s.tumble) g.quaternion.multiply(Q.setFromAxisAngle(A.set(0.3, 0.2, 1).normalize(), dt * 2.2 * smooth(0.1, 0.8, o.t))); else g.quaternion.slerp(Q.setFromUnitVectors(X, A.set(1, -0.75 * smooth(0.2, 1.8, o.t), 0).normalize()), 1 - Math.exp(-dt * 5));
        if (o.t > 2.5) { over = true; if (!s.tumble) { blast(p, 1.25, 1.1); tell('ground'); } }
      } else {
        if (!o.flame && o.t > s.wait && !o.lit) { o.lit = true; o.flame = light(s.flame); o.trail = glow.trail(A.copy(p).addScaledVector(o.d, -s.tail), { wide: o.kind === 'foe' ? 0.16 : o.kind === 'cruise' ? 0.11 : 0.08, strong: 0.6 }); }
        if (o.lit) o.speed = Math.min(o.ahead ? 78 : s.top, o.speed + s.acc * dt); o.v.multiplyScalar(Math.exp(-dt * 3.2));
        if (o.plan) { over = along(o); } const aim = o.plan ? null : o.target; if (aim && aim.alive !== false && o.lit) { A.subVectors(aim.p, p); const far = A.length(); A.normalize(); const past = far < 3.5 && far > (o.near ?? 99) + 0.02; o.near = far; /* it never circles: close by it goes straight in, and passing is as good as a hit */ o.d.lerp(A, 1 - Math.exp(-dt * (far < 6 ? 45 : 0) - dt * Math.min(o.kind === 'foe' ? 3 : 99, 0.8 + 7 * o.t * o.t))).normalize(); if (past || far < Math.max(o.kind === 'foe' ? 0.45 : 0.75, o.speed * dt * 1.3)) { over = true; if (aim.hit) aim.hit(o); else blast(p, 1.7); } }
        if (!o.plan) p.addScaledVector(o.d, o.speed * dt).addScaledVector(o.v, dt); if (o.kind === 'foe') for (o.puff = (o.puff || 0) - dt; o.puff <= 0; o.puff += 0.016) smoke.add(C.copy(p).addScaledVector(o.d, -s.tail * 2.6 - rand(0, 1.2)), { kind: 1, v: B.set(rand(-1, 1) - 6, rand(-1, 1), rand(-1, 1)), from: 0.34, to: rand(0.9, 1.3), life: rand(0.8, 1.2) }); /* a white line in the sky, or nobody would see it come */ g.quaternion.slerp(Q.setFromUnitVectors(X, o.d), 1 - Math.exp(-dt * 14)); A.copy(p).addScaledVector(o.d, -s.tail); if (o.flame) { o.flame.visible = true; o.flame.position.copy(A); o.flame.quaternion.copy(g.quaternion); } o.trail?.move(A);
        if (!over && (o.t > (o.kind === 'foe' ? 10 : 4.5) || (o.t > 0.6 && o.kind !== 'foe' && !seen(p)))) { over = true; tell('lost', o.kind); }
      }
      if (over) { land(o); if (o.shot) { const q = o.shot; setBack.push({ q, t: 1.6 }); } if (o.kind === 'foe') tell('foe', 'gone'); air.splice(i, 1); }
    }
    for (let i = setBack.length - 1; i >= 0; i--) if ((setBack[i].t -= dt) <= 0) { setBack[i].q.gone = false; setBack.splice(i, 1); }
    for (const m of mates) for (const q of m.shots) if (!air.some((o) => o.shot === q)) { q.g.visible = (!q.inside && !q.gone) || warm > 0; if (q.gone || q.u === 1) continue; q.u = Math.min(1, (q.u ?? 1) + dt / 0.54); const f = 2.3 * gap(q.u); q.g.position.copy(q.hinge).add(A.set(-0.7 * f, -1.5 * f, 0)); q.g.scale.setScalar(Math.max(0.01, smooth(0, 0.16, q.u))); } // a new one is brought from below, as under the first jet
  }
  const setBack = [];

  // ---- the hunted. Jets, of which there is never more than one: it comes head on, turns away in front of us, weaves, dodges what is after it and falls apart. Missiles that come at us, each in a lane of its own
  const bogeys = prey.map(({ g, jet, shots }, i) => ({ g, i, jet, shots, p: V(), was: V(), alive: false, t: 0, hurt: 0, out: 0, seed: 0, dead: 0, get there() { return this.alive || this.dead > 0; }, hit(o) { this.alive = false; if (jet) { this.dead = 1e-3; paint(this, look.kinds); shatter(this.p); crash.begin(this); } else this.g.visible = false; blast(this.p, jet ? 2.6 : 2.1, 1.05); this.trail?.forEach((x) => x?.end()); this.trail = null; tell('kill', i, o); } })), pieces = bits.map((g) => ({ g, t: 9, v: V(), w: V() })); let turn = 0;
  const call = (kind, quick = false) => { // quick: called by hand it comes from behind at once, or somebody would wait for a target
     const jet = kind === 'jet', list = bogeys.filter((b) => b.jet === jet), there = jet && list.find((b) => b.alive), free = list.filter((b) => !b.there); if (there) return there.i; if (!free.length) return list[0].i; const b = jet ? free[turn++ % free.length] : free[0], lane = list.indexOf(b) - (list.length - 1) / 2; Object.assign(b, { alive: true, t: jet ? (quick ? BACK - 0.35 : -0.15) : -0.15, open: !jet, by: false, by2: false, heard: jet && quick ? 1 : 0, back: false, way: null, hurt: 0, out: 0, dodge: 0, lean: 0, lift: 0, seed: rand(0, 6), lane }); if (jet) paint(b, look.foes); for (const q of b.shots) q.g.visible = !q.inside; b.p.set(170, 20, -160); b.trail?.forEach((x) => x?.end()); b.trail = null; return b.i; };
  const shatter = (p) => pieces.forEach((q, i) => { q.t = 0; q.g.position.copy(p).add(A.set(rand(-1, 1), rand(-0.4, 0.4), rand(-1, 1))); q.v.set(rand(-7, 5), rand(-1.5, 5), rand(-5, 5)); q.w.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize(); q.spin = rand(5, 11); q.trail = i < 2 ? glow.trail(q.g.position, { wide: 0.04, strong: 0.4 }) : null; });
  // One that is hit does not vanish: it loses pieces, burns and falls until it breaks on the land below, see crash.js
  const paint = (b, kinds) => b.g.traverse((m) => { if (m.isMesh) m.material = kinds[m.userData.kind]; }); // the red line round it goes with its life
  function hunted(dt) {
    for (const b of bogeys) {
      if (b.jet && warm > 0) paint(b, warm === 2 ? look.kinds : look.foes); /* both once before the start, or the first hit would halt everything */ if (b.dead) { b.dead += dt; continue; }
      b.g.visible = (b.alive && b.t > 0) || warm > 0; if (!b.alive) continue; b.t += dt; if (b.t < 0) continue; if (b.jet && b.heard < 2 && b.t > [2.4, 5.02][b.heard]) { b.heard++; if (b.t < [2.9, 5.5][b.heard - 1]) tell('near', b.p, b.heard); } if (b.t > (b.jet ? 30 : 8.6) || b.out) b.out += dt; const t = b.t + b.seed, near = air.some((o) => o.target === b) ? 1 : 0; b.dodge += (near - b.dodge) * (1 - Math.exp(-dt * 4)); b.was.copy(b.p);
      if (b.jet) { // 1: from very far ahead right at us and past, between us and the camera, so that it grows from a dot to more than our size. 2: out of sight it turns round. 3: it overtakes us at full speed. 4: it flies ahead of us in wide swings
        b.g.scale.setScalar(0.05 + 0.95 * smooth(-0.1, 0.9, b.t)); /* it grows out of the haze */ if (b.t < PASS) { const u = b.t / PASS, k = 0.45 * u + 0.55 * u * u; b.p.set(340 - 470 * k, 26 + 2 * k, -165 + 175 * k); if (!b.by && b.p.x < 12) { b.by = true; tell('pass'); } }
        else { const u = clamp((b.t - BACK) / 1.9), far = (1 - u) ** 2.4, calm = smooth(0.7, 1, u); if (b.t > BACK && !b.back) { b.back = true; b.was.set(-120, 30, -80); b.trail?.forEach((x) => x?.end()); b.trail = null; } if (u > 0.55 && !b.by2) { b.by2 = true; tell('pass'); } if (u >= 1) b.open = true;
          b.p.set(96 - 216 * far + 10 * calm * Math.sin(t * 0.8) + 150 * b.out ** 2, -4 + 34 * far + 5 * Math.sin(Math.PI * u) + calm * (8 * Math.sin(t * 1.25) + 5 * b.dodge * Math.sin(t * 2.3)) + 26 * b.out, -26 - 54 * far - 60 * b.out ** 2 + calm * (20 * Math.sin(t * 0.9) + 8 * b.dodge * Math.sin(t * 1.9 + 1))); } }
      else { const step = smooth(2 + 0.5 * b.lane, 3.1 + 0.5 * b.lane, b.t); /* dead straight and always equally fast, each in its lane; once on the way it moves over into another one */ const go = 420 - 40 * b.t, wide = clamp(go / 420); b.p.set(go - 40 * b.out, 4 + 3 * Math.abs(b.lane) + 14 * wide + 30 * b.out ** 2, b.lane * (13 + 20 * wide) - 165 * wide + 6 * (step - 0.5) + 3 * b.dodge); }
      if (b.t < 0.05) b.was.copy(b.p); if (dt) { C.subVectors(b.p, b.was).divideScalar(dt); if (C.lengthSq() < 9e4) { b.lean += (clamp(C.z * 0.13, -1.25, 1.25) - b.lean) * (1 - Math.exp(-dt * 5)); C.x += b.jet ? (b.back ? 60 : 26) : 40; if (!b.jet) C.x = -90; if (!b.way) b.way = V().copy(C); b.way.lerp(C, 1 - Math.exp(-dt * (b.t < 0.2 ? 90 : 7))); } } b.g.position.copy(b.p);
      A.copy(b.way || C.set(-1, 0, 0)).normalize(); B.crossVectors(A, C.set(0, 1, 0)).normalize(); C.crossVectors(B, A); M.makeBasis(A, C, B); b.g.quaternion.setFromRotationMatrix(M).multiply(Q.setFromAxisAngle(X, b.jet ? b.lean + (b.back ? 0 : 0.9) : b.t * 1.4)); // its nose points where it flies through the air
      if (b.jet && dt) { b.trail ||= [1, -1].map(() => glow.trail(b.p, { wide: 0.045, strong: 0.34, hot: 0 })); b.trail.forEach((x, n) => x?.move(A.set(-1.6, 0, n ? -3.4 : 3.4).applyQuaternion(b.g.quaternion).add(b.p))); } if (b.out > 1.6) { b.alive = false; b.g.visible = false; b.trail?.forEach((x) => x?.end()); b.trail = null; tell('fled', b.i); }
    }
    for (const q of pieces) { q.t += dt; const u = q.t / 1.5; q.g.visible = u < 1 || warm > 0; if (u >= 1) { q.trail?.end(); q.trail = null; continue; } q.v.y -= 6 * dt; q.v.x += (-AIR * 0.8 - q.v.x) * dt * 0.9; q.g.position.addScaledVector(q.v, dt); q.g.quaternion.premultiply(Q.setFromAxisAngle(q.w, q.spin * dt)); q.g.scale.setScalar(Math.max(0.01, 1 - smooth(0.6, 1, u))); q.trail?.move(q.g.position); }
  }
  const mark = () => bogeys.find((b) => b.alive && b.open && b.t > 0.6 && !air.some((o) => o.target === b)) || bogeys.find((b) => b.alive && b.open && b.t > 0.6) || null;

  // ---- the gun: in the pod under the belly, or the one built in at the shoulder
  const MUZZLE = { pod: [4.95, -1.02, 0], gun: [5.05, 0.5, -1.13] };
  function shoot(dt) {
    const id = guns.on || (time < guns.until ? guns.id : null), full = guns.left; guns.firing = !(!id || (id === 'pod' && !kits.pod.pieces[0].u) || guns.dry); if (!guns.firing) { guns.left = Math.min(1, guns.left + dt / 2.4); if (guns.left > 0.35) guns.dry = false; if (full < 1) tell('ammo', id || guns.id); guns.wait = 0; return; }
    guns.id = id; guns.left -= dt / 3.4; if (guns.left <= 0) { guns.left = 0; guns.dry = true; } tell('ammo', id); guns.wait -= dt;
    while (guns.wait <= 0) {
      guns.wait += 0.045; const b = mark(); inFlight(place(...MUZZLE[id], A)); if (b) B.subVectors(b.p, A).normalize(); else B.copy(X).applyQuaternion(craft.quaternion); const far = b ? A.distanceTo(b.p) : 60; B.add(C.set(0, rand(-0.02, 0.02), rand(-0.02, 0.02))).normalize(); glow.dash(A, B, far); glow.puff(A.addScaledVector(B, 0.2), { kind: 2, size: rand(0.28, 0.5), life: 0.06, v: V() }); kick(rand(-1, 1), 0.07);
      if (b && Math.random() < 0.34) { glow.puff(C.copy(b.p).add(A.set(rand(-1.2, 1.2), rand(-0.3, 0.4), rand(-0.8, 0.8))), { kind: 0, size: 0.6, life: 0.18, v: V() }); if (++b.hurt > 9) b.hit(null); }
    }
  }
  const trigger = (id, on) => { guns.on = on ? id : null; if (on) { guns.id = id; guns.until = time + 0.32; } }, burst = (id, long) => { guns.id = id; guns.until = time + long; };

  // ---- flares, and what they are for: everybody who flies along drops them, and the missile really flies into one
  // Where they meet is settled the moment the flares go: a place in the picture that is far enough from all of us, and the time until then. The missile bends towards it in one curve, and of the flares, which are all thrown to that side, one burns exactly there when it comes
  const FLARES = 14, OUT = 0.5, spill = { left: 0, wait: 0 }; let foe = null; const tail = (s, out) => inFlight(place(13, -0.5, 0.9 * s, out)), droppers = () => [{ tail, q: craft.quaternion, one: 1 }, ...mates.filter((m) => m.lies.visible && warm <= 0).map((m) => ({ tail: m.tail, q: m.lies.quaternion }))];
  const clear = (q) => Math.min(...[craft.position, ...mates.filter((m) => m.lies.visible && warm <= 0).map((m) => m.lies.position)].map((c) => c.distanceTo(q)));
  function settle() {
    const p = foe.g.position, far = p.distanceTo(craft.position), long = clamp(far / (foe.ahead ? 92 : 74), 1.2, 2.5), to = V(), q = V(), us = [craft, ...mates.filter((m) => m.lies.visible).map((m) => m.lies)].map((c) => where(c.position)); let most = -99;
    for (let x = 4; x <= 46; x += 6) for (let z = -48; z <= 24; z += 6) for (let y = -18; y <= 18; y += 4) { q.set(foe.ahead ? x : 8 - x, y, z).add(craft.position); const near = clear(q); if (near < 25 || near > 52) continue; const [nx, ny] = where(q), open = Math.min(...us.map(([a, b]) => Math.hypot((nx - a) * 1.5, ny - b))), good = -3 * Math.max(0, 0.6 - open) - Math.abs(near - 32) * 0.015 - 1.6 * Math.max(0, Math.abs(nx) - 0.5) - 1.6 * Math.max(0, Math.abs(ny) - 0.5) - 0.35 * Math.hypot(nx, ny - 0.1) - (z > 0 ? 0.2 : 0); if (good > most) { most = good; to.copy(q); } }
    if (most < -90) to.set(foe.ahead ? 20 : -20, -6, -30).add(craft.position); const span = p.distanceTo(to); foe.plan = { from: p.clone(), out: foe.d.clone().multiplyScalar(span), to, into: V().subVectors(to, p).normalize().add(foe.ahead ? A.set(-0.1, 0.1, -0.95) : A.set(0, 0.12, 0)).multiplyScalar(span) /* it swings out and comes in aslant; straight out of the depth it only hung there */, at: time + long, t0: time, long, bait: null };
  }
  // the missile on its curve; says when it is there
  function along(o) {
    const c = o.plan, u = Math.min(1, (time - c.t0) / c.long), u2 = u * u, u3 = u2 * u, p = o.g.position; A.copy(p); if (u > 0.45) foe.lured ??= o.t; p.set(0, 0, 0).addScaledVector(c.from, 2 * u3 - 3 * u2 + 1).addScaledVector(c.out, u3 - 2 * u2 + u).addScaledVector(c.to, 3 * u2 - 2 * u3).addScaledVector(c.into, u3 - u2); B.subVectors(p, A); if (B.lengthSq() > 1e-6) o.d.copy(B.normalize());
    if (u < 1) return false; if (c.bait) c.bait.o.t = 99; blast(A.copy(c.to), 5.2, 1.15); for (const b of burning) { const l = b.o.p.distanceTo(c.to); if (l < 16) { b.led = null; b.o.v.subVectors(b.o.p, c.to).normalize().multiplyScalar(30 * (1 - l / 20)); } } for (let i = 0; i < 6; i++) glow.puff(A.copy(c.to), { kind: 2, size: 0.7, life: rand(0.4, 0.9), v: V(rand(-14, 8), rand(-8, 13), rand(-12, 12)) }); return true;
  }
  const flares = () => { if (foe && air.includes(foe) && !foe.plan) settle(); if (spill.left) return false; spill.left = FLARES; spill.wait = 0; spill.n = 0; tell('flares'); return true; };
  function burn(dt) {
    const plan = foe && air.includes(foe) ? foe.plan : null;
    if (spill.left && (spill.wait -= dt) <= 0) { spill.wait += plan ? 0.06 : 0.085; const n = FLARES - spill.left--, u = n / (FLARES - 1); for (const d of droppers()) if (d.one || n % 2 === 0) for (const s of [1, -1]) { // left and right at once
        d.tail(s, A); let v, to = null, first = false;
        if (plan) { first = d.one && n === 1 && s > 0; const side = Math.sign(plan.to.z - craft.position.z) || 1; to = V().copy(plan.to); if (!first) { B.subVectors(plan.to, craft.position); const wide = (s === side ? 1 : 0.8) * rand(5, 12), turn = (n * 2 + (s > 0 ? 1 : 0)) * 2.4; to.copy(craft.position).addScaledVector(B, rand(0.62, 1.08)).add(C.set(Math.cos(turn) * wide, Math.sin(turn) * wide * 0.75, Math.cos(turn * 1.7) * wide * 0.6)); } v = V(); } // a loose heap of them round the one that is meant
        else v = V(rand(-6, 4), -15 + 24 * u + rand(-1.5, 1.5), s * (30 * Math.cos((u - 0.35) * 1.5) + rand(-2, 2))); // without a missile: the first pairs fly low and wide, each later one higher, so that they open like a fan
        const o = glow.puff(A, { kind: 2, size: first ? 2.3 : rand(1.15, 1.6), life: plan ? Math.max(0.6, plan.at - time) + (first ? 1 : rand(0.5, 1.5)) : rand(1.9, 2.6), v }), b = { o, wait: rand(0, 0.07), smokes: d.one || n % 4 === 0, trail: null, seed: o.seed, led: to ? { from: A.clone(), to, t: 0, long: Math.max(0.6, plan.at - time) } : null }; if (to) o.led = true; if (first) plan.bait = b; burning.push(b); } }
    for (let i = burning.length - 1; i >= 0; i--) { const b = burning[i], o = b.o; if (o.seed !== b.seed || o.t > o.life) { b.trail?.end(); burning.splice(i, 1); continue; }
      if (b.led) { const l = b.led; l.t += dt; const f = (1 - Math.exp(-l.t / OUT)) / (1 - Math.exp(-l.long / OUT)), arc = 2.2 * Math.sin(Math.PI * Math.min(1, l.t / l.long)); A.lerpVectors(l.from, l.to, Math.min(1.15, f)); A.y += arc - 1.4 * Math.max(0, l.t - l.long) ** 2 * 3; o.v.subVectors(A, o.p).divideScalar(Math.max(dt, 1e-3)).multiplyScalar(dt ? 1 : 0); o.p.copy(A); o.v.multiplyScalar(0); if (l.t > l.long) { b.led = null; o.v.set(-5, -2, 0); } } else if (o.led) { o.v.multiplyScalar(Math.exp(-dt * 1.4)); o.v.x -= 12 * dt; o.v.y -= 7 * dt; }
      if (b.smokes && (b.wait -= dt) <= 0) { b.wait += 0.036; smoke.add(o.p, { v: C.set(-5, 0, 0), kind: 1, from: 0.2, to: 0.75, life: rand(0.55, 0.9) }); } } // a thin white thread behind each
    if (!foe || !air.includes(foe) || foe.plan) return; foe.target.p.copy(craft.position).add(C.set(0, foe.ahead ? -3 : -7, foe.ahead ? 4 : -14)); /* straight at us, always equally fast */ if (clear(foe.g.position) < (foe.ahead ? 105 : 82) && foe.t > 0.3) { flares(); if (!foe.plan) settle(); } // whoever forgets it is helped
  }
  // from: which of the hunted jets fired it; without, it comes from behind
  const threat = (from = null) => {
    if (foe && air.includes(foe)) return false; const m = hung.foe, b = from === null ? null : bogeys[from]; flight.add(m.g); if (b) { m.g.position.copy(b.p).add(A.set(-2, -0.7, 0)); m.g.quaternion.setFromAxisAngle(A.set(0, 1, 0), Math.PI); const q = b.shots.find((x) => x.g.visible); if (q) q.g.visible = false; } else { m.g.position.set(-300, rand(-14, -8), rand(-150, -130)); m.g.quaternion.identity(); } m.g.scale.setScalar(2.6);
    foe = launch(m, craft, null, 'foe', { p: craft.position.clone(), alive: true, hit: () => blast(A.copy(foe.g.position), 1.6) }); foe.part = m; foe.speed = b ? 48 : 36; foe.ahead = !!b; tell('foe', 'here'); return true;
  };

  function step(dt) { time += dt; dress(dt); fly(dt); hunted(dt); shoot(dt); burn(dt); if (!air.includes(foe)) hung.foe.g.visible = warm > 0; for (const j of jets) if (j.userData.free) j.visible = warm > 0; warm--; }
  return {
    fit, fire, mateFire, trigger, burst, flares, threat, call, mark, step, thump, bogeys, on: (id) => kits[id].want, left: (id) => (id === 'gun' || id === 'pod' ? guns.left : left(kits[id])), of: (id) => kits[id]?.shots.length || 0, ready: (id) => ready(kits[id]).length > 0,
    firing: () => air.length > 0, best: () => ['aim120', 'aim9', 'bay', 'cruise'].find((id) => kits[id].want && ready(kits[id]).some((p) => !p.g.startsWith('bayB'))) || null, get foe() { return foe && air.includes(foe) ? foe : null; }, get ahead() { return !!foe?.ahead; }, get shooting() { return !!guns.firing; }, get lured() { return !!foe?.lured; }, air: () => air.length, hunting: () => air.some((o) => o.target && o.kind !== 'foe'), falling: () => air.some((o) => o.spec.fall && !o.spec.tumble),
  };
}
