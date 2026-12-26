// How hard the first jet pulls, in g: a dial of small blocks with the number under it. 1 is calm flight; it turns gold where it gets heavy and red where people faint. A single bright block stays for a moment where the needle was highest.
const W = 72, H = 42, FROM = -2, TO = 9, EACH = 0.5, COUNT = (TO - FROM) / EACH, HEAVY = 5, HARD = 7.5, TURN = 0.3; // pixels; from which g to which; g in one block; how far the ends hang below the middle
const OFF = [48, 59, 71], DIM = [70, 54, 34], REDDISH = [74, 32, 32], CALM = [169, 185, 198], GOLD = [240, 194, 92], RED = [255, 90, 74], PEAK = [255, 255, 255];
export function createGauge() {
  const el = document.createElement('div'); el.className = 'gauge sky'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = `<canvas width="${W}" height="${H}"></canvas><p><b>1.0</b><i>G</i></p>`; document.body.append(el);
  const g = el.firstChild.getContext('2d'), text = el.querySelector('b'), img = g.createImageData(W, H), seat = new Int8Array(W * H).fill(-1); let now = 1, peak = 1, held = 0, was = '';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = x + 0.5 - W / 2, dy = 34.5 - y, r = Math.hypot(dx, dy), a = (Math.PI + TURN - Math.atan2(dy, dx) + Math.PI * 4) % (Math.PI * 2), k = (a / (Math.PI + 2 * TURN)) * COUNT, i = Math.floor(k), heavy = FROM + i * EACH >= HEAVY; if (i < 0 || i >= COUNT || r > 33.5 || r < (heavy ? 24 : 27) || Math.min(k - i, i + 1 - k) * ((Math.PI + 2 * TURN) / COUNT) * r < 0.62) continue; seat[y * W + x] = i; }
  function step(dt, value) {
    now += (value - now) * (1 - Math.exp(-dt * 14)); if (now > peak) { peak = now; held = 1.1; } else if ((held -= dt) < 0) peak += (Math.max(now, 1) - peak) * (1 - Math.exp(-dt * 3));
    const at = (v) => Math.min(COUNT - 1, Math.max(0, Math.floor((v - FROM) / EACH))), one = at(1), top = at(now), mark = at(peak), shown = now.toFixed(1).replace('-0.0', '0.0'), key = `${top} ${mark} ${shown}`; if (key === was) return; was = key;
    for (let n = 0; n < seat.length; n++) { const i = seat[n]; if (i < 0) continue; const v = FROM + i * EACH, on = top >= one ? i >= one && i <= top : i <= one && i >= top, c = i === mark && mark > one + 1 && mark > top ? PEAK : v >= HARD ? (on ? RED : REDDISH) : v >= HEAVY ? (on ? GOLD : DIM) : on ? CALM : OFF; img.data.set([...c, 255], n * 4); }
    g.putImageData(img, 0, 0); text.textContent = shown; el.classList.toggle('heavy', now >= HEAVY); el.classList.toggle('hard', now >= HARD);
  }
  return { step, get now() { return now; }, remove: () => el.remove() };
}
