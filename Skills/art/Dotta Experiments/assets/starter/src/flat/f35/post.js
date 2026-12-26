// From tones to pixel art: colours out of the ramps, outlines, the light laid over it, and what lies behind them, see sky.js. The same steps as in ../katana/post.js, for one look only.
import * as THREE from 'three/webgpu';
import { Fn, If, abs, atan, clamp, cos, dot, exp, float, floor, fract, length, max, min, mix, mrt, mx_noise_float, normalView, output, pass, rtt, sin, smoothstep, step, texture, uniform, uniformArray, uv, vec2, vec3, vec4 } from 'three/tsl';
import { gaussianBlur } from 'three/addons/tsl/display/GaussianBlurNode.js';
import { LIGHT, RAMPS } from './look.js';
import { createSky } from './sky.js';

// The picture lies behind a curved glass, like the visor of a helmet: flat in the middle, bent only towards the corners. x and y from -1 to 1
const BEND = [0.036, 0.046];
export const unbend = (x, y) => { let a = x, b = y; for (let i = 0; i < 5; i++) { a = x / (1 + BEND[0] * a * a * b * b); b = y / (1 + BEND[1] * a * a * b * b); } return [a, b]; }; // where on the glass one sees a point of the picture

export function createPost(renderer, scene, camera, glow, clouds) {
  const rows = Object.values(RAMPS), data = new Uint8Array(8 * 24 * 4);
  rows.forEach((r, j) => { for (let i = 0; i < 8; i++) data.set([...(i < 7 ? r[i] : r[0].map((v) => v * 0.6)), 255], (j * 8 + i) * 4); }); // the eighth is the outline
  const ramps = new THREE.DataTexture(data, 8, 24); ramps.colorSpace = THREE.SRGBColorSpace; ramps.needsUpdate = true;
  const U = { size: uniform(new THREE.Vector2(1, 1)), drop: uniform(new THREE.Vector2(10, 16)), soft: uniform(1), stars: uniformArray(Array.from({ length: 4 }, () => new THREE.Vector4(-99, -99, 0, 0)), 'vec4'), near: uniform(camera.near), grain: uniform(0), time: uniform(0), cut: uniform(0), blow: uniform(new THREE.Vector2(-1, 0)), run: uniform(0), rush: uniform(0.3), hit: uniform(0), show: uniform(1), off: uniform(new THREE.Vector2()), fine: uniform(2), fire: uniform(new THREE.Vector3(-99, -99, 0)), boom: uniform(new THREE.Vector3(-99, -99, 0)), rings: uniformArray(Array.from({ length: 3 }, () => new THREE.Vector4(0, 0, 1, 0)), 'vec4') }; // rings: waves of pressure that run out from a hit: middle, how far they are, how much they bend, all in art pixels
  // off: how far the jet stands beside the grid of the art pixels, in art pixels; fine: screen pixels in one of them; fire: where the flame is, and how strong
  const sky = createSky();
  const view = pass(scene, camera, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); view.setMRT(mrt({ output, normal: vec4(normalView, 1) }));
  const T = view.getTextureNode('output'), Nn = view.getTextureNode('normal'), D = view.getTextureNode('depth'), near = U.near, far = camera.far;
  const shape = new THREE.RenderTarget(4, 4, { depthBuffer: false }), outline = new THREE.NodeMaterial(); outline.fragmentNode = Fn(() => vec4(0, 0, 0, T.sample(uv()).a))(); const cast = new THREE.QuadMesh(outline), shade = texture(shape.texture);
  const close = gaussianBlur(shade, U.soft.div(4), 9, { resolutionScale: 0.5 }).getTextureNode(), wide = gaussianBlur(shade, U.soft.div(4), 16, { resolutionScale: 0.25 }).getTextureNode(); // the shadow on the wall in two parts: a soft one close by, a wide faint one further off
  const dist = (o) => near.mul(far).div(float(far).sub(D.sample(o).r.mul(float(far).sub(near)))), colour = (id, i) => texture(ramps, vec2(i.add(0.5).div(8), floor(id.add(0.5)).add(0.5).div(24))).rgb;
  clouds.fill(dist); const cloudPass = pass(clouds.scene, camera, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), Ct = cloudPass.getTextureNode('output'); const Cd = cloudPass.getTextureNode('depth'), deep = (o) => min(dist(o), near.mul(far).div(float(far).sub(Cd.sample(o).r.mul(float(far).sub(near))))); // what hides a flame: a jet or a cloud
  glow.fill(deep); const lightPass = pass(glow.scene, camera, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), Lt = lightPass.getTextureNode('output');
  const drawn = Fn(() => {
    const at = uv(), px = vec2(1).div(U.size), here = T.sample(at).toVar(), solid = step(0.5, here.a), c = vec3(0).toVar(), alpha = solid.toVar(), marked = float(0).toVar(), L = vec3(...LIGHT.toArray());
    const around = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, y]) => at.add(vec2(x, y).mul(px)));
    If(solid.greaterThan(0.5), () => {
      const n = Nn.sample(at).xyz.toVar(), z = dist(at).toVar(), v = here.r.toVar(), behind = float(0).toVar(), edge = float(0).toVar(), slope = float(0.035).add(float(0.02).div(max(n.z, 0.15))).mul(max(z.mul(U.grain), 1)).toVar(); // seen with a wide lens an art pixel covers more of what is far off
      for (const o of around) {
        const q = T.sample(o).toVar(), m = Nn.sample(o).xyz, dz = z.sub(dist(o)).toVar(), on = step(0.5, q.a), other = step(0.5, abs(q.b.sub(here.b)));
        behind.assign(max(behind, on.mul(max(step(slope.mul(2.4), dz), other.mul(step(0.006, dz))))));
        edge.assign(max(edge, on.mul(step(dot(n, m), 0.86)).mul(step(abs(dz), slope)).mul(step(0.05, dot(n.sub(m), L)))));
      }
      v.subAssign(behind.mul(0.3)); v.addAssign(edge.mul(behind.oneMinus()).mul(0.13));
      c.assign(colour(here.g, clamp(floor(v.mul(7)), 0, 6)));
    }).Else(() => {
      const rim = float(0).toVar(), id = float(0).toVar();
      for (const o of around) { const q = T.sample(o).toVar(), on = step(0.5, q.a); id.assign(mix(id, q.g, on)); rim.assign(max(rim, on)); }
      c.assign(colour(id, float(7))); alpha.assign(rim);
      const foe = float(0).toVar(), wide = float(0).toVar(), of = (o) => { const q = T.sample(o).toVar(); return step(0.5, q.a).mul(step(100, q.b)); }; for (const o of around) foe.assign(max(foe, of(o))); for (const [x, y] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) foe.assign(max(foe, of(at.add(vec2(x, y).mul(px))))); for (const [x, y] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) wide.assign(max(wide, of(at.add(vec2(x, y).mul(px))))); // round an enemy: a bright red line and a dark red one outside of it
      c.assign(mix(c, vec3(0.36, 0.012, 0.014), wide)); c.assign(mix(c, vec3(1, 0.065, 0.045), foe)); alpha.assign(max(alpha, max(foe, wide))); marked.assign(max(foe, wide));
    });
    for (let i = 0; i < 4; i++) { const star = U.stars.element(i); // glints: the canopy, the nose, the wing tips
    const p = abs(floor(at.mul(U.size)).sub(floor(star.xy))).toVar(), r = star.z, arm = max(step(p.x, 0.5).mul(step(p.y, r)), step(p.y, 0.5).mul(step(p.x, r))), core = step(p.x.add(p.y), r.mul(0.42)), on = max(arm, core).mul(step(0.5, r));
    c.assign(mix(c, mix(vec3(0.6, 0.82, 1), vec3(1), max(core, step(p.x.add(p.y), r.mul(0.7)))), on)); alpha.assign(max(alpha, on)); }
    const k = Ct.sample(at).toVar(); k.mulAssign(marked.oneMinus()); /* its colour is already multiplied by how thick it is, for the veils are half clear */ const light = Lt.sample(at).rgb.toVar(); return vec4(c.mul(alpha).mul(k.a.oneMinus()).add(k.rgb).add(light), max(alpha, k.a)); // a cloud lies over what is behind it
  });
  const behind = Fn(() => {
    const at = uv(), px = vec2(1).div(U.size), shift = U.off.mul(px), k = close.sample(at.sub(shift).sub(U.drop.mul(px))).a.mul(0.5).oneMinus().mul(wide.sample(at.sub(shift).sub(U.drop.mul(1.7).mul(px))).a.mul(0.62).oneMinus()).oneMinus().mul(U.show).mul(0.5); /* there is only air behind them: a breath of shadow, so that they stand out */
    const g = floor(at.mul(U.size)).toVar(), grain = fract(g.x.mul(0.754877).add(g.y.mul(0.569840))).sub(0.5).mul(0.0009); // hides the steps in so soft a gradient
    // light in the air behind the jet, see ../katana/post.js
    const q = at.sub(0.5).mul(vec2(U.size.x.div(U.size.y), 1)).toVar(), t = U.time, ray = q.sub(vec2(-1.15, -1.3)).toVar(), a = atan(ray.y, ray.x).toVar(), r = length(ray);
    const mist = mx_noise_float(vec3(q.mul(1.5).add(vec2(t.mul(0.085), t.mul(-0.05))), t.mul(0.1))).mul(0.6).add(mx_noise_float(vec3(q.mul(3.7).sub(vec2(t.mul(0.13), t.mul(0.05))), t.mul(0.15))).mul(0.3)).toVar();
    const bend = a.add(mist.mul(0.045)).add(sin(t.mul(0.21)).mul(0.03)), shaft = smoothstep(-0.35, 0.75, mx_noise_float(vec2(bend.mul(6.5), t.mul(0.13))).mul(0.85).add(mx_noise_float(vec2(bend.mul(17).add(9), t.mul(0.21))).mul(0.3)));
    const beam = smoothstep(0.62, 0.05, abs(a.sub(0.85))).mul(exp(r.mul(-0.85))).mul(shaft.mul(0.85).add(0.15)).mul(mist.mul(1.05).add(0.78)).mul(sin(t.mul(0.37)).mul(0.1).add(1)).toVar();
    const gap = float(0).toVar(), to = vec2(0.36, 0.5).mul(vec2(U.size.y.div(U.size.x), 1)).mul(0.75); for (let i = 0; i < 9; i++) gap.addAssign(wide.sample(at.sub(shift).sub(to.mul((i + 0.6) / 9))).a.mul(1.25 - i / 9));
    beam.mulAssign(float(1).sub(min(gap.mul(0.2), 0.8).mul(U.show)));
    const lit = float(0).toVar(); for (let i = 0; i < 4; i++) { const st = U.stars.element(i), e = length(g.sub(st.xy).sub(U.drop.mul(0.4))).div(st.w.max(1)); lit.addAssign(exp(e.mul(e).mul(-1)).mul(min(st.z.div(14), 1))); }
    const warm = exp(length(g.sub(U.fire.xy)).div(U.size.y).mul(-5.5)).mul(U.fire.z).add(exp(length(g.sub(U.boom.xy)).div(U.size.y).mul(-7)).mul(U.boom.z)); // the flame warms the wall behind it, and for a moment a blast does
    // the wind: long bands of denser air that shoot by and bend and drag along what is seen through them, stronger towards the edges
    const mid = g.add(0.5).sub(U.size.mul(0.5)).mul(vec2(1, -1)).toVar(), p = mid.div(U.size.y.mul(0.5)).toVar(), along = dot(p, U.blow), across = dot(p, vec2(U.blow.y.negate(), U.blow.x)).add(mx_noise_float(vec3(p.mul(0.8), t.mul(0.25))).mul(0.16)).toVar();
    const gust = smoothstep(0.12, 0.62, mx_noise_float(vec3(along.mul(0.55).sub(U.run), across.mul(9), t.mul(0.35)))).toVar(), thread = smoothstep(0.2, 0.7, mx_noise_float(vec3(along.mul(0.8).sub(U.run.mul(1.7)), across.mul(34), t.mul(0.5).add(7)))).toVar(), air = U.rush.mul(smoothstep(0.1, 1.35, length(p)).mul(0.75).add(0.25)).toVar(), pull = gust.mul(0.7).add(thread.mul(0.6)).mul(air).toVar();
    const bent = mid.add(U.blow.mul(pull.mul(U.size.y).mul(-0.05))).add(vec2(U.blow.y.negate(), U.blow.x).mul(gust.sub(thread)).mul(air).mul(U.size.y).mul(0.014)).toVar();
    const deep = sky.colour(mid, bent).add(vec3(0.6, 0.63, 0.66).mul(floor(thread.mul(gust.mul(0.6).add(0.4)).mul(air).mul(5).add(fract(g.x.add(g.y).mul(0.5)))).div(5)).mul(0.05)).mul(exp(dot(at.sub(0.5), at.sub(0.5)).mul(-1.5))).toVar(); // what lies under them, a little darker towards the corners
    return vec4(max(deep.mul(beam.mul(1.2).add(1)).mul(warm.mul(vec3(2.4, 1.1, 0.5)).add(1)).add(vec3(0.7, 0.86, 1).mul(beam).mul(0.055)).mul(mix(vec3(1), vec3(0.09, 0.11, 0.16), k)).add(vec3(0.62, 0.82, 1).mul(lit).mul(0.011)).add(grain), 0), beam);
  });
  const linear = { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }, front = rtt(drawn(), 4, 4, linear), back = rtt(behind(), 4, 4, { ...linear, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const next = new THREE.RenderTarget(4, 4, { type: THREE.HalfFloatType, ...linear }), after = texture(next.texture), copy = new THREE.NodeMaterial(); copy.fragmentNode = Fn(() => front.sample(uv()))(); const quad = new THREE.QuadMesh(copy); // the finished picture of the jet, kept once a frame
  // Put together in screen pixels: the jet may stand between two art pixels, so it floats without a step; only the seams between its pixels are blended.
  const main = Fn(() => {
    const flat = uv().toVar(), v = flat.sub(0.5).mul(2).toVar(), corner = v.x.mul(v.x).mul(v.y).mul(v.y).toVar(), seen = v.mul(vec2(...BEND).mul(corner).mul(U.cut.oneMinus()).add(1)).toVar(), at = seen.mul(0.5).add(0.5).toVar(), crest = float(0).toVar();
    for (let i = 0; i < 3; i++) { const o = U.rings.element(i); If(o.w.greaterThan(0.02), () => { const d = at.mul(U.size).sub(o.xy).toVar(), r = length(d).max(0.5).toVar(), x = r.sub(o.z).div(o.z.mul(0.16).add(5)).toVar(), wall = exp(x.mul(x).negate()).toVar(); at.subAssign(d.div(r).mul(wall).mul(o.w).mul(x.mul(0.8).add(0.75)).div(U.size)); crest.addAssign(exp(x.sub(0.35).mul(2.2).pow2().negate()).mul(o.w)); }); }
    const pos = at.mul(U.size).sub(U.off), seam = floor(pos.add(0.5)).toVar(), seat = seam.add(clamp(pos.sub(seam).mul(U.fine), -0.5, 0.5)).div(U.size).toVar(), s = after.sample(seat).toVar(), w = back.sample(at).toVar(), t = U.time;
    const dust = float(0).toVar(); // dust in the light, a grain the size of one art pixel
    for (const [size, vx, vy, k] of [[38, 2.6, -3.4, 1], [57, -1.7, -5.2, 0.7]]) {
      const g = at.mul(U.size).add(vec2(t.mul(vx), t.mul(vy)).negate()).toVar(), cell = floor(g.div(size)).toVar(), h1 = fract(sin(dot(cell, vec2(12.9, 78.2)).add(size)).mul(4375.5)).toVar(), h2 = fract(h1.mul(91.7)), h3 = fract(h1.mul(337.3));
      const seat = cell.add(0.2).mul(size).add(vec2(h2, h3).mul(size * 0.6)).add(vec2(sin(t.mul(0.6).add(h1.mul(40))), cos(t.mul(0.47).add(h2.mul(40)))).mul(size * 0.12)), d = abs(g.sub(seat)).mul(U.fine), cover = clamp(U.fine.mul(0.5).add(0.5).sub(d), 0, 1);
      dust.addAssign(cover.x.mul(cover.y).mul(step(0.4, h1)).mul(sin(t.mul(0.9).add(h3.mul(30))).mul(0.5).add(0.5)).mul(k).mul(U.rush.mul(1.1).add(0.75)));
    }
    const c = w.rgb.add(vec3(0.72, 0.87, 1).mul(w.a).mul(dust).mul(0.6)).mul(U.cut.oneMinus()).mul(s.a.oneMinus()).add(s.rgb).toVar(), alpha = mix(float(1), max(s.a, max(c.r, max(c.g, c.b)).mul(1.4).min(1)), U.cut);
    // towards its rim the glass splits the light a little, more so when something shoots by; then it ends in a dark frame with a thin gleam on its edge
    const rim = smoothstep(0.55, 1.5, dot(v, v)).mul(U.cut.oneMinus()), part = v.mul(rim).mul(U.hit.mul(1.6).add(1)).mul(vec2(1.5).div(U.size)).toVar(), side = (o) => { const q = after.sample(seat.add(o)); return back.sample(at.add(o)).rgb.mul(q.a.oneMinus()).add(q.rgb); };
    If(rim.greaterThan(0.01), () => { c.r.assign(mix(c.r, side(part).r, 0.85)); c.b.assign(mix(c.b, side(part.negate()).b, 0.85)); });
    c.addAssign(c.mul(0.05).add(vec3(0.0011, 0.0013, 0.0015)).mul(crest)); // the front of a wave catches a little light
    const tall = U.size.x.div(U.size.y), o = abs(seen).sub(vec2(1).sub(vec2(0.085).div(vec2(max(tall, 1), max(float(1).div(tall), 1))))).toVar(), box = length(max(o.mul(vec2(max(tall, 1), max(float(1).div(tall), 1))), 0)).sub(0.085).toVar(), px = float(2).div(U.size.y.mul(U.fine)).mul(tall.max(1).min(1)), glass = smoothstep(px.negate(), px, box).mul(U.cut.oneMinus()).toVar(); // how far outside of the rounded picture
    c.mulAssign(smoothstep(0.02, -0.24, box).mul(0.26).add(0.74).mul(U.cut.oneMinus()).add(U.cut)); c.addAssign(vec3(0.1, 0.12, 0.14).mul(smoothstep(px.mul(-3), px.mul(-1), box)).mul(smoothstep(px.mul(1.5), 0, box)).mul(smoothstep(-0.2, 1, v.y.negate().mul(0.6).add(v.x.negate().mul(0.4)))).mul(U.cut.oneMinus()));
    return vec4(mix(c, vec3(0.0022, 0.0027, 0.0034), glass), max(alpha, glass));
  });
  const pipeline = new THREE.RenderPipeline(renderer, main());
  return { U, sky, render() { renderer.setRenderTarget(shape); cast.render(renderer); renderer.setRenderTarget(next); quad.render(renderer); renderer.setRenderTarget(null); pipeline.render(); }, size(w, h, fine) { U.size.value.set(w, h); U.fine.value = fine; for (const p of [view, lightPass, cloudPass]) p.setResolutionScale(1 / fine + 1e-6); front.setSize(w, h); back.setSize(w, h); next.setSize(w, h); shape.setSize(w, h); } };
}
