// How it moves on the screen:   node motion.mjs <id> [--project=<folder>]      needs the dev server, takes about 30 seconds
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { project, words } from './common.mjs';
const dir = project(), id = words[0] || 'katana'; process.chdir(dir); 
const { launch, URL } = await import(pathToFileURL(join(dir, 'tools/browser.mjs')));
const b = await launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } }), errors = [];
p.on('pageerror', (e) => errors.push(String(e))); p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await p.goto(`${URL}#${id}`); await p.waitForSelector('canvas.turn.ready', { timeout: 20000 }); await p.waitForTimeout(3000);
const live = await p.evaluate(() => new Promise((done) => { const L = [], f = (t) => { L.push(t); if (t - L[0] < 4000) requestAnimationFrame(f); else done({ fps: Math.round((1000 * (L.length - 1)) / (L.at(-1) - L[0])), longest: +Math.max(...L.slice(1).map((v, i) => v - L[i])).toFixed(1) }); }; requestAnimationFrame(f); }));
console.log(`live: ${live.fps} frames a second, longest ${live.longest} ms`);
const glide = (when) => p.evaluate(() => new Promise((done) => { const L = [], t0 = performance.now(), f = () => { L.push(window.__flat.state().place[1]); if (performance.now() - t0 < 2500) requestAnimationFrame(f); else { const d = L.slice(1).map((v, i) => Math.abs(v - L[i])); done({ still: Math.round((100 * d.filter((v) => v < 1e-4).length) / d.length), most: +Math.max(...d).toFixed(2) }); } }; requestAnimationFrame(f); })).then((r) => console.log(`floating live, ${when}: stands still in ${r.still}% of the frames, largest step ${r.most} screen pixels   ${r.still > 25 || r.most > 0.6 ? 'IT HOPS, that looks like a low frame rate' : 'it glides'}`));
await glide('untouched');
// green channel in linear light, worked out in a page of its own
const lab = await b.newPage(); await lab.evaluate(() => { window.L = []; window.read = async (src) => { const i = new Image(); i.src = `data:image/png;base64,${src}`; await i.decode(); const c = new OffscreenCanvas(i.width, i.height), g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, i.width, i.height).data, a = new Float32Array(i.width * i.height); for (let k = 0; k < a.length; k++) { const v = d[k * 4 + 1] / 255; a[k] = v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; } return { a, w: i.width, h: i.height }; }; });
// dragged from close by: a clean edge changes in one screen pixel, a soft one in two or more
await p.mouse.move(960, 540); for (let i = 0; i < 5; i++) { await p.mouse.wheel(0, -240); await p.waitForTimeout(30); } await p.waitForTimeout(1200); await p.mouse.down(); const sharp = [];
for (let i = 0; i < 60; i++) { await p.mouse.move(960 + i * 5, 540 + i * 2); await p.waitForTimeout(8); if (i % 15 === 14 && i < 59) sharp.push(await lab.evaluate(async (s) => { const { a, w, h } = await read(s); let all = 0, soft = 0; for (let y = 60; y < h - 60; y += 3) for (let x = 2; x < w - 3; x++) { const k = y * w + x, d = (n) => Math.abs(a[k + n + 1] - a[k + n]); if (d(0) > 0.12) { all++; if (d(-1) > 0.06 || d(1) > 0.06) soft++; } } return Math.round(100 * (1 - soft / Math.max(all, 1))); }, (await p.screenshot()).toString('base64'))); }
await p.mouse.up(); await p.waitForTimeout(100); console.log(`sharp edges while dragged from close by: ${sharp.join('%, ')}%   (above 80 is good; particles that glide are never quite sharp)`);
await p.waitForTimeout(3500); await glide('after a drag, near');
// floating: 16 pictures, a sixtieth of a second apart; how far did it rise from one to the next?
for (let i = 0; i < 16; i++) { await p.evaluate((t) => window.__flat.at(t, [0, 0, 0.1, 1, 0, 0, 5]), 4 + i / 60); await lab.evaluate(async (s) => { L.push(await read(s)); }, (await p.screenshot({ clip: { x: 1240, y: 80, width: 560, height: 330 } })).toString('base64')); }
const steps = await lab.evaluate(() => L.slice(1).map((B, n) => { const A = L[n], { w, h } = A; let best = [1e9, 0]; for (let s = -1.5; s < 1.51; s += 0.05) { const k = Math.floor(s), f = s - k; let e = 0; for (let y = 5; y < h - 5; y++) for (let x = 0; x < w; x += 2) { const v = A.a[(y - k) * w + x] * (1 - f) + A.a[(y - k - 1) * w + x] * f - B.a[y * w + x]; e += v * v; } if (e < best[0]) best = [e, s]; } return +best[1].toFixed(2); }));
const still = steps.filter((s) => Math.abs(s) < 0.03).length; console.log(`floating, screen pixels per picture: ${steps.join(' ')}\n${still > 5 || steps.some((s) => Math.abs(s) >= 0.95) ? 'it stands still and hops: that looks like a low frame rate' : 'it glides'}`);
console.log(errors.length ? `errors:\n${errors.slice(0, 5).join('\n')}` : 'no errors'); await b.close();
