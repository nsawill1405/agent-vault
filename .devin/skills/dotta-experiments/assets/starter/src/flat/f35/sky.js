// What lies under the jets: a coast by night, seen from very high up. Sea with the light of the moon on it, islands and ridges that rise out of it, small towns, a thin layer of mist, and over all of it the haze of the horizon with the stars above. It lies in true perspective, so what is near shoots by and what is far creeps, it swings round with every turn, sinks away in a climb, and the hand can turn it like the jets.
// Every art pixel sends one sight down; it is followed over the heights of sky.worker.js and then drawn in few steps of tone, as everything here is.
import * as THREE from 'three/webgpu';
import { Break, Fn, If, Loop, abs, clamp, dot, exp, float, floor, fract, length, max, mix, normalize, select, sin, smoothstep, step, texture, uniform, vec2, vec3 } from 'three/tsl';

export const HIGH = 46, FIELD = Math.tan(0.4), PACE = 1.05;
const TURN = 65536, WAVE = (k) => (k * Math.PI * 2) / TURN, W1 = WAVE(33), W2 = WAVE(29), W3 = WAVE(118), W4 = WAVE(97), W5 = WAVE(19), W6 = WAVE(23), W7 = WAVE(13); // after so many points everything comes round again: 64 times the map, a quarter of an hour of flight
const N = 1024, ALT = 210, MIST = 74; // points until it repeats; the highest peak; how high they fly, and the mist, all in points; half the field of view; points for one unit of wind
const hex = (list) => list.split(' ').map((c) => { const q = new THREE.Color(`#${c}`); return vec3(q.r, q.g, q.b); }), RAMP = hex('07090d 0b0e13 10141b 161c24 1d252e 26303a 313c47 3f4b56 505d68'), AIR = hex('38444f 2b3640 202932 171e26 10151c 0b0f15'); // the greys of the jets, darker; from the horizon up
export function createSky() {
  const data = new Uint8Array(N * N * 4), map = new THREE.DataTexture(data, N, N); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.magFilter = THREE.LinearFilter; map.minFilter = THREE.LinearMipmapLinearFilter; map.generateMipmaps = true; map.anisotropy = 4; map.needsUpdate = true;
  const U = { right: uniform(new THREE.Vector3(1, 0, 0)), up: uniform(new THREE.Vector3(0, 1, 0)), ahead: uniform(new THREE.Vector3(0, 0, -1)), gone: uniform(new THREE.Vector2()), alt: uniform(ALT), half: uniform(270), time: uniform(0), there: uniform(0), rush: uniform(0) }, T = texture(map), look = (p, l) => T.sample(p.div(N)).level(l);
  // the map repeats, so it is bent by slow waves and the sea stands higher in one place and lower in another: the same island never comes twice
  const bow = (p) => p.add(vec2(sin(p.y.mul(W1).add(1.3)).mul(95).add(sin(p.y.mul(W3)).mul(17)), sin(p.x.mul(W2).add(0.4)).mul(95).add(sin(p.x.mul(W4).add(2)).mul(17)))), flood = (p) => clamp(sin(p.x.mul(W5).add(0.7)).mul(sin(p.y.mul(W6).add(1.9))).mul(0.17).add(sin(p.x.add(p.y).mul(W7)).mul(0.1)).add(0.08), 0, 0.3), dry = (r, s) => max(r.sub(s), 0).div(float(1).sub(s));
  const worker = new Worker(new URL('./sky.worker.js', import.meta.url), { type: 'module' }); worker.onmessage = ({ data: made }) => { data.set(made); map.needsUpdate = true; here = true; worker.terminate(); };
  let here = false; const pick = (ramp, v) => { let c = ramp[0]; for (let i = 1; i < ramp.length; i++) c = select(v.greaterThan(i - 0.5), ramp[i], c); return c; };
  // q: art pixels from the middle of the picture. Gives the colour there
  const colour = Fn(([q, bent]) => { // bent: the same place as the air in between lets it be seen
    const sight = (p) => normalize(U.right.mul(p.x).add(U.up.mul(p.y)).mul(float(FIELD).div(U.half)).add(U.ahead)), plain = sight(q).toVar(), d = normalize(mix(plain, sight(bent), smoothstep(0.03, 0.2, abs(plain.y)))).toVar(), /* the horizon itself stays whole, the wind would cut notches into it */ cell = floor(q).toVar(), two = (v) => { const a = floor(v); return fract(a.x.mul(0.5).add(a.y.mul(a.y).mul(0.75))); }, grid = two(cell.mul(0.5)).mul(0.25).add(two(cell)).sub(0.375).toVar(), out = vec3(0).toVar(), down = max(d.y.negate(), 0.012).toVar();
    If(d.y.lessThan(-0.012), () => {
      const near = U.alt.sub(HIGH).div(down).toVar(), far = U.alt.div(down).toVar(), l = max(far.div(520).log2(), 0).toVar(), t = near.toVar(), before = float(1e3).toVar(), h = float(0).toVar(), pace = far.sub(near).div(22).toVar(), at = (k) => d.xz.mul(k).add(U.gone);
      Loop(23, () => { { const q = at(t).toVar(); h.assign(dry(look(bow(q), l).r, flood(q)).mul(HIGH)); } const over = U.alt.sub(down.mul(t)).sub(h).toVar(); If(over.lessThanEqual(0.02), () => { t.subAssign(pace.mul(over.negate().div(max(before.sub(over), 1e-3))).clamp(0, pace)); Break(); }); before.assign(over); t.addAssign(pace); });
      t.assign(t.min(far)); const here2 = at(t).toVar(), m = look(bow(here2), l).toVar(); m.r.assign(dry(m.r, flood(here2))); m.b.mulAssign(smoothstep(0.004, 0.03, m.r)); const land = step(0.012, m.r), haze = float(1).sub(exp(t.div(-1500))).toVar();
      // the sea: dark, with the moon broken on its waves
      const wave = look(at(t).mul(3.125).add(U.time.mul(7)), l.add(1)).a.toVar(), moon = smoothstep(0.86, 1, dot(normalize(d.xz), normalize(vec2(-0.72, -0.7)))).mul(smoothstep(0.62, 0.12, down)), glint = step(0.62, wave.add(grid.mul(0.5))).mul(moon), sea = float(0.75).add(wave.mul(0.9)).add(glint.mul(3.2));
      const ground = float(1.35).add(m.g.mul(4.1)).add(m.r.mul(2.2)), v = mix(sea, ground, land).toVar(), foam = step(0.002, m.r).mul(step(m.r, 0.045)); v.addAssign(foam.mul(0.9));
      v.assign(mix(v, float(5.2), haze.mul(0.8))); const fog = look(d.xz.mul(U.alt.sub(MIST).div(down)).add(U.gone).mul(0.8125).add(311), l.add(0.5)).a.mul(haze.oneMinus().mul(0.6).add(0.4)).toVar(); v.assign(mix(v, float(5.4), fog.mul(0.6)));
      out.assign(pick(RAMP, clamp(floor(v.add(grid.mul(0.34)).add(0.5)), 0, 8))); const lamp = smoothstep(0.12, 0.6, m.b.mul(l.mul(0.8).add(1))).mul(fog.mul(0.9).oneMinus()).mul(haze.oneMinus()).mul(sin(U.time.mul(2.3).add(cell.x.mul(1.7)).add(cell.y.mul(2.9))).mul(0.12).add(0.88)); out.addAssign(vec3(0.62, 0.34, 0.1).mul(floor(lamp.mul(4).add(grid.mul(0.6)).add(0.5)).max(0).div(4).mul(step(0.05, lamp))));
    }).Else(() => {
      const v = d.y.max(0).pow(0.6).mul(7.4).add(grid.mul(0.4)); out.assign(pick(AIR, clamp(floor(v.add(0.3)), 0, 5))); const s = vec2(d.x.atan(d.z), d.y).mul(130).toVar(), c = floor(s), k = fract(sin(dot(c, vec2(12.98, 78.23))).mul(4375.5)), e = abs(s.sub(c).sub(0.5)).toVar(), own = fract(k.mul(911.3)).toVar(), beat = sin(U.time.mul(own.mul(1.9).add(0.8)).add(own.mul(80))).toVar(); // each star breathes in its own time, and now and then one glints with four short arms; more of them, and more often, the faster they fly
      const glint = beat.max(0).pow(U.rush.mul(-9).add(16)).mul(step(U.rush.mul(-0.5).add(0.72), fract(k.mul(533.7)))).toVar(), arm = glint.mul(0.34).add(0.1), core = step(length(e), 0.2), arms = max(step(e.x, 0.11).mul(step(e.y, arm)), step(e.y, 0.11).mul(step(e.x, arm))).mul(step(0.12, glint)), on = step(0.973, k).mul(smoothstep(0.05, 0.3, d.y));
      out.addAssign(vec3(0.5, 0.56, 0.6).mul(on).mul(k.mul(37).fract().mul(0.7).add(0.2)).mul(core.mul(beat.mul(0.22).add(0.85).add(glint.mul(1.3))).add(arms.mul(glint).mul(0.75))));
    });
    return mix(RAMP[2], out, U.there);
  });
  const Q = new THREE.Quaternion(), gone = new THREE.Vector2(); let sunk = 0;
  // pose: how the hand and the camera hold the scene; high: art pixels in the height of the picture; near: 1 as it is, more when one looks from closer by; wind: how the air goes by
  function follow(pose, high, near, wind, dt) {
    Q.copy(pose).invert(); U.right.value.set(1, 0, 0).applyQuaternion(Q); U.up.value.set(0, 1, 0).applyQuaternion(Q); U.ahead.value.set(0, 0, -1).applyQuaternion(Q); U.half.value = (high / 2) * near; U.time.value += dt; if (here) U.there.value = Math.min(1, U.there.value + Math.max(dt, 0.004) * 1.4); // it comes up softly out of the dark once it is worked out
   
    gone.x = (gone.x - wind.x * PACE * dt) % TURN; gone.y = (gone.y - wind.z * PACE * dt) % TURN; U.gone.value.copy(gone); sunk += (-wind.y * 1.1 - sunk * 0.8) * dt; U.alt.value = ALT + Math.max(-70, Math.min(190, sunk)); // in a climb it sinks away, in a dive it comes up
  }
  // how high the land is under a place that counts from the eye, the same as in the picture
  const height = (x, z) => { const X = x + gone.x, Z = z + gone.y, s = Math.min(0.3, Math.max(0, Math.sin(X * W5 + 0.7) * Math.sin(Z * W6 + 1.9) * 0.17 + Math.sin((X + Z) * W7) * 0.1 + 0.08)), u = X + Math.sin(Z * W1 + 1.3) * 95 + Math.sin(Z * W3) * 17 - 0.5, v = Z + Math.sin(X * W2 + 0.4) * 95 + Math.sin(X * W4 + 2) * 17 - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, at = (p, q) => data[((((q % N) + N) % N) * N + (((p % N) + N) % N)) * 4]; const r = ((at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b) / 255; return (Math.max(0, r - s) / (1 - s)) * HIGH; };
  return { U, height, colour, follow, stop() { worker.terminate(); map.dispose(); } };
}
