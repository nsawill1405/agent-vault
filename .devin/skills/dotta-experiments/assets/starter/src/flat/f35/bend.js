// The buttons, the pilots and the dial stand behind the same curved glass as the picture: each is moved and slanted the way the glass bends its corner, its colours part a little towards the rim, and what shakes the jet shakes them. Real transforms, so a click still hits what one sees.
import { clamp } from '../forge.js';
import { unbend } from './post.js';

const NS = 'http://www.w3.org/2000/svg', MORE = 1.5; // MORE: small flat things need a little more of it than the picture, or nobody would see it
// what, the place where the glass is measured (from the left or right edge, from the top or bottom edge, in pixels), and the filter it already has
const PARTS = [['.scenes', 30, 44], ['.views', 200, 44], ['.hush', 426, 44], ['.radio', 170, -120], ['.alarm', -120, 44], ['.channel', -170, 130], ['.bandit', -130, 440], ['.gauge', -90, -60, ' drop-shadow(0 0 1px #0c1016) drop-shadow(0 2px 0 #0c1016a0)']];
export function createBend() {
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.setAttribute('aria-hidden', 'true'); svg.style.cssText = 'position:fixed;pointer-events:none';
  const layer = (n, k) => `<feColorMatrix in="SourceGraphic" result="${n}0" values="${[0, 1, 2].map((i) => [0, 1, 2].map((j) => +(i === j && i === k)).join(' ') + ' 0 0').join(' ')} 0 0 0 1 0"/><feOffset in="${n}0" result="${n}"/>`;
  svg.innerHTML = PARTS.map((_, i) => `<filter id="glass${i}" filterUnits="userSpaceOnUse" x="-300" y="-600" width="1500" height="1700" color-interpolation-filters="sRGB">${layer('r', 0)}${layer('g', 1)}${layer('b', 2)}<feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b" mode="screen"/></filter>`).join(''); document.body.append(svg);
  const parts = PARTS.map(([name, x, y, had = ''], i) => { const f = svg.children[i], [r, , b] = f.querySelectorAll('feOffset'); return { name, x, y, had, i, r, b, el: null, was: '', split: -1, box: [0, 0] }; }), seen = new ResizeObserver(() => { stale = true; }); let stale = true, t = 0, sag = 0, v = 0;
  const glass = (x, y) => { const W = innerWidth / 2, H = innerHeight / 2, u = x / W - 1, w = y / H - 1, [a, b] = unbend(u, w); return [(u + (a - u) * MORE + 1) * W, (w + (b - w) * MORE + 1) * H]; };
  const wake = () => { stale = true; }; addEventListener('resize', wake);
  // hit: how much something shakes us, 0 to 1; g: how hard the first jet pulls
  function step(dt, hit, g) {
    t += dt; v += ((clamp((g - 1) / 8, -0.4, 1) * 7 - sag) * 150 - v * 15) * Math.min(dt, 0.03); sag += v * Math.min(dt, 0.03); // under load everything sinks a little on a spring
    for (const p of parts) {
      if (!p.el?.isConnected) { p.el = document.querySelector(p.name); p.was = ''; p.split = -1; if (!p.el) continue; seen.observe(p.el); p.el.style.transformOrigin = '0 0'; p.el.style.filter = `url(#glass${p.i})${p.had}`; stale = true; }
      if (stale) p.box = [p.el.offsetLeft, p.el.offsetTop];
      const px = p.x < 0 ? innerWidth + p.x : p.x, py = p.y < 0 ? innerHeight + p.y : p.y, /* on a narrow window some stand elsewhere */ cx = p.box[0] - px > 60 || px - p.box[0] > 330 ? p.box[0] + 30 : px, cy = Math.abs(p.box[1] - py) > 130 && p.y > 0 ? p.box[1] + 24 : py, o = glass(cx, cy), a = glass(cx + 20, cy), b = glass(cx, cy + 20), J = [(a[0] - o[0]) / 20, (a[1] - o[1]) / 20, (b[0] - o[0]) / 20, (b[1] - o[1]) / 20], dx = p.box[0] - cx, dy = p.box[1] - cy;
      const wild = hit * 5, sx = wild * Math.sin(t * 61 + p.i * 2.1), sy = wild * 0.8 * Math.sin(t * 73 + p.i * 1.3) + sag, turn = hit * 0.012 * Math.sin(t * 47 + p.i), m = `matrix(${[J[0], J[1] + turn, J[2] - turn, J[3], o[0] + J[0] * dx + J[2] * dy - p.box[0] + sx, o[1] + J[1] * dx + J[3] * dy - p.box[1] + sy].map((n) => +n.toFixed(4)).join(',')})`;
      if (m !== p.was) { p.was = m; p.el.style.transform = m; } const split = Math.round((0.7 + hit * 4.5 + Math.max(0, g - 5) * 0.35) * 5) / 5; if (split !== p.split) { p.split = split; const s = (cx < innerWidth / 2 ? -1 : 1) * split; p.r.setAttribute('dx', s); p.b.setAttribute('dx', -s); }
    } stale = false;
  }
  return { step, remove() { removeEventListener('resize', wake); seen.disconnect(); svg.remove(); for (const p of parts) if (p.el) Object.assign(p.el.style, { transform: '', transformOrigin: '', filter: '' }); } };
}
