// What the jets have to tell without a word: a warning in the upper right corner that blinks with the two tones of its sound while a missile comes at us, and a small plate over each jet that says what is going on with it.
const PLATES = { missile: ['MISSILE', 'red'], flares: ['FLARES', 'gold'], fox: ['FOX', 'light'], guns: ['GUNS', 'light'], lock: ['LOCK', 'light'], heavy: ['HIGH G', 'gold'], clear: ['CLEAR', 'calm'], kill: ['SPLASH', 'gold'] }, FIRST = ['missile', 'flares', 'kill', 'fox', 'guns', 'lock', 'heavy', 'clear'], TONE = 0.09;
const ICON = '<svg width="36" height="36" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M10 1h1v2h-1v1H9v1H8v1H7v1H6v1H5v1H4v1H3V9H2V8h1V7h1V6h1V5h1V4h1V3h1V2h2z M1 6h2v1H2v1H1z M5 9h1v2H4v-1h1z M0 10h1v1H0z M1 11h1v1H1z"/></svg>';
export function createStatus() {
  const alarm = document.createElement('div'); alarm.className = 'alarm'; alarm.setAttribute('role', 'status'); alarm.innerHTML = `${ICON}<p><b>MISSILE</b><i></i></p>`; document.body.append(alarm); const more = alarm.querySelector('i'), title = alarm.querySelector('b');
  const tags = Array.from({ length: 3 }, () => { const el = document.createElement('div'); el.className = 'tag'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<b></b>'; document.body.append(el); return { el, text: el.firstChild, until: {}, now: '', since: 0, wide: 0, x: 0, y: 0 }; }); let t = 0, was = '', on = false;
  // something happens to one of them and is shown for so many seconds
  const mark = (i, what, long = 1.2) => { if (tags[i]) tags[i].until[what] = Math.max(tags[i].until[what] || 0, t + long); };
  // threat: null, or { count, clock (where it comes from), far (metres), loud }; beat: seconds into the sound of the warning, null when it is not heard; places: for each jet null, or where its plate stands
  function step(dt, { threat, beat, places, states }) {
    t += dt; const lit = threat && (!threat.loud || Math.floor((beat ?? t) / TONE) % 2 === 0); if (!!threat !== on) { on = !!threat; alarm.classList.toggle('in', on); } alarm.classList.toggle('lit', !!lit);
    if (threat) { const text = `${threat.clock} O'CLOCK  ${(threat.far / 1000).toFixed(1)} KM`; if (text !== was) { was = more.textContent = text; } const head = threat.count > 1 ? `${threat.count} MISSILES` : 'MISSILE'; if (title.textContent !== head) title.textContent = head; }
    const put = []; tags.forEach((g, i) => {
      for (const what of states[i] || []) mark(i, what, 0.25); const place = places[i], next = place && FIRST.find((k) => g.until[k] > t), what = place && g.now && next !== g.now && t - g.since < 0.5 && FIRST.indexOf(next || 'clear') >= FIRST.indexOf(g.now) ? g.now : next; // never for a blink only
      if (what !== g.now) { g.now = what; g.since = t; if (what) { g.text.textContent = PLATES[what][0]; g.el.className = `tag ${PLATES[what][1]}`; g.wide = g.el.offsetWidth; void g.el.offsetWidth; g.el.classList.add('in'); } else g.el.classList.remove('in'); }
      if (place) { let x = Math.min(innerWidth - g.wide / 2 - 16, Math.max(g.wide / 2 + 16, place[0])), y = Math.max(innerWidth > 760 ? 96 : 262, place[1]); if (what) { for (const o of put) if (Math.abs(o.x - x) < (o.w + g.wide) / 2 + 6 && Math.abs(o.y - y) < 40) y = o.y - 40; put.push({ x, y, w: g.wide }); } g.x = x; g.y = y; g.el.style.transform = `translate(${Math.round((x - g.wide / 2) / 2) * 2}px, ${Math.round(y / 2) * 2}px)`; } g.el.classList.toggle('dim', what === 'missile' && !lit);
    });
  }
  return { mark, step, get shown() { return { alarm: on ? `${title.textContent} ${more.textContent}` : '', tags: tags.map((g) => g.now || '') }; }, remove() { alarm.remove(); for (const g of tags) g.el.remove(); } };
}
