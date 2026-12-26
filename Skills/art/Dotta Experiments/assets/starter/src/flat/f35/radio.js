import { draw, fits } from './emoji.js';
// The pilots in the lower left corner: a picture, a microphone that opens when its owner speaks and is muted again after, and a bubble over it. A click on the microphone keeps that pilot quiet. Pictures are drawn by faces.worker.js, a few a second.
const CREW = { rook: ['Rook', 'F-35'], frost: ['Frost', 'F-22'], ember: ['Ember', 'F-16'] }, SPEED = 42, N = 72; // letters a second; pixels in a picture
const LOUD = /(fox (?:two|three)|flares?|missiles?|bandit|contact|splash(?: one| three)?|locked|guns|bombs away|rifle|up|break|boom|cloud bank|loadout)/gi; // words that light up
const MIC = { body: ['...###...', '...###...', '...###...', '...###...', '...###...', '.#.###.#.', '.#.....#.', '..#####..', '....#....', '....#....', '..#####..'], slash: ['##.......', '.##......', '..##.....', '..##.....', '...##....', '....##...', '.....##..', '.....##..', '......##.', '.......##', '........#'] };
const path = (rows) => rows.flatMap((r, y) => [...r].map((c, x) => (c === '#' ? `M${x} ${y}h1v1h-1z` : ''))).join('');

export function createRadio({ quiet = false, sound = null } = {}) {
  const box = document.createElement('div'); box.className = 'radio sky'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Radio');
  let muted = []; try { muted = JSON.parse(localStorage.getItem('f35-muted')) || []; } catch { /* private window */ }
  let time = 0, off = quiet, talking = null;
  const crew = Object.fromEntries(Object.entries(CREW).map(([id, [name, jet]]) => {
    const el = document.createElement('div'); el.className = `pilot ${id}`; el.innerHTML = `<p class="bubble"><span></span><u class="emoji" aria-hidden="true"></u></p><div class="frame"><canvas width="${N}" height="${N}" aria-hidden="true"></canvas><button type="button" class="mic"><svg viewBox="0 0 9 11" width="18" height="22" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="${path(MIC.body)}"/><path class="slash" d="${path(MIC.slash)}"/></svg><i></i><i></i><i></i></button><b>${name}<em>${jet}</em></b></div>`; box.append(el);
    const worker = new Worker(new URL('./faces.worker.js', import.meta.url), { type: 'module' }); worker.onmessage = ({ data }) => paint(data); // one each, or they would wait for one another in a turn
    const c = { id, el, name, worker, line: el.querySelector('.bubble span'), emoji: el.querySelector('.emoji'), bubble: el.querySelector('.bubble'), mic: el.querySelector('.mic'), g: el.querySelector('canvas').getContext('2d'), here: false, mute: muted.includes(id), mood: 0, moods: 0, stay: 0, text: '', at: 0, until: 0, mouth: 0, sent: -9, busy: false, seed: id.length * 3.1, blink: 1 };
    c.mic.addEventListener('click', () => { c.mute = !c.mute; tag(c); if (c.mute) hush(c); try { localStorage.setItem('f35-muted', JSON.stringify(Object.values(crew).filter((x) => x.mute).map((x) => x.id))); } catch { /* private window */ } c.mic.blur(); }); tag(c); return [id, c];
  }));
  function tag(c) { c.el.classList.toggle('muted', c.mute); c.mic.setAttribute('aria-pressed', c.mute); c.mic.title = `${c.mute ? 'Unmute' : 'Mute'} ${c.name}`; c.mic.setAttribute('aria-label', c.mic.title); }
  function hush(c, over = false) { /* over: another one breaks in; what is being said is heard to its end, softly */ c.el.classList.remove('speaks'); c.until = 0; c.wait = -1; c.text = ''; if (talking === c) { talking = null; if (!over) sound?.hush(); } }
  function paint(data) { const c = crew[data.who]; c.busy = false; c.g.putImageData(new ImageData(data.out, N, N), 0, 0); }
  document.body.append(box); for (const c of Object.values(crew)) { c.busy = true; c.worker.postMessage({ who: c.id, t: c.seed, mouth: 0, blink: false, look: 0, yaw: 0.3, pitch: 0.02, roll: 0, mood: 0, lean: 0, flash: 0 }); } // all three are drawn once beforehand, or the first word would halt the picture
  const enter = (id) => { const c = crew[id]; if (off || c.here) return; c.here = true; c.sent = -9; c.el.classList.add('in'); }, leave = (id) => { const c = crew[id]; c.here = false; c.el.classList.remove('in'); hush(c); };
  // writes the first n letters; the rest stands there unseen, so that the bubble keeps its size
  const write = (c, n) => { let at = 0; c.line.replaceChildren(...c.text.split(LOUD).flatMap((word, i) => { const seen = word.slice(0, Math.max(0, n - at)), rest = word.slice(seen.length); at += word.length; return [[seen, i % 2 ? 'strong' : 'span'], [rest, 's']].filter(([t]) => t).map(([t, tag]) => Object.assign(document.createElement(tag), { textContent: t })); })); };
  // says a line and tells how long it takes; whoever spoke before falls silent
  function say(id, text) {
    const c = crew[id]; const voice = sound?.length(id, text), marks = voice?.[2] || [[0, 0], [text.length, text.length / SPEED]]; let long = voice ? voice[1] + 0.2 : text.length / SPEED + 0.85 + Math.min(0.7, text.length * 0.012); if (off) return long; if (c.mute) { enter(id); return 0.35; } const more = talking === c && sound ? sound.left(id) : 0, late = Math.max(c.here ? 0.06 : 0.3, more < 1.1 ? more : 0); /* nobody cuts off his own word */ enter(id); if (talking && talking !== c) hush(talking, true); talking = c; sound?.say(id, text, late); c.marks = marks; // the letters keep up with the voice
    Object.assign(c, { text, at: time + late, until: time + late + long + 0.45, stay: time + late + long + 7, mood: /!/.test(text) ? 1 : /hungry|butter|looks|ground|lunch|smooth|got it|nice|good|welcome/i.test(text) ? 2 : 0 }); c.shown = -1; const icon = fits(text); c.emoji.innerHTML = icon ? draw(icon) : ''; c.emoji.className = `emoji${icon ? '' : ' none'}`; write(c, 0); // its picture pops up with the last letter
    const wide = c.g.canvas.offsetWidth + 16, left = Object.values(crew).filter((x) => x.here).indexOf(c) * wide + 20; c.el.style.setProperty('--dx', `${Math.min(0, innerWidth - 20 - left - c.bubble.offsetWidth)}px`); // the bubble stays inside the window
    c.el.classList.remove('speaks'); void c.el.offsetWidth; c.wait = late; return long + late;
  }
  function letters(marks, t) { if (!marks || t <= marks[0][1]) return 0; for (let i = 1; i < marks.length; i++) { const [n, b] = marks[i], [m, a] = marks[i - 1]; if (t < b) return m + ((n - m) * (t - a)) / Math.max(b - a, 1e-3); } return marks.at(-1)[0]; }
  // in how many seconds the first of these words of the line that is being said will be heard; without any of them, when it is over
  function when(...words) { const c = talking; if (!c) return 0.3; const low = c.text.toLowerCase(), n = Math.min(...words.map((w) => { const i = low.indexOf(w); return i < 0 ? 1e9 : i; })), M = c.marks; if (n > 1e8) return Math.max(0, M.at(-1)[1] + c.at - time); for (let i = 1; i < M.length; i++) if (n < M[i][0]) { const [m, a] = M[i - 1], [k, b] = M[i]; return Math.max(0, c.at - time + a + ((b - a) * (n - m)) / Math.max(1, k - m)); } return 0; }
  // air: what the flight does to them: how it leans, how hard it pulls, and the light of a blast
  function step(dt, air) {
    time += dt; if (off) return;
    for (const c of Object.values(crew)) {
      if (!c.here) continue; if (c.wait > 0 && (c.wait -= dt) <= 0) c.el.classList.add('speaks');
      const n = Math.max(0, Math.min(c.text.length, Math.floor(letters(c.marks, time - c.at) + 1e-3))); if (n !== c.shown) { c.shown = n; write(c, n); if (n >= c.text.length * 0.7) c.emoji.classList.add('in'); }
      if (c.until && time > c.until) { hush(c); c.mood = 0; } if (time > c.stay && !c.keep) { leave(c.id); continue; }
      const speaks = n < c.text.length && time > c.at, letter = c.text[n] || ' '; c.mouth += ((speaks ? (/[aeiou]/i.test(letter) ? 1 : /[ ,.!?']/.test(letter) ? 0 : 0.45) : 0) - c.mouth) * 0.6; c.blink -= dt; if (c.blink < -0.13) c.blink = 1.4 + Math.random() * 3; c.moods += (c.mood - c.moods) * Math.min(1, dt * 8); if (talking === c) c.el.style.setProperty('--v', c.mouth.toFixed(2));
      const f = air.of[c.id], ease = 1 - Math.exp(-dt * 9), g = Math.min(1, f.load * 2.9 + Math.max(0, f.pitch) * 1.1), hard = Math.max(g, Math.abs(Math.sin(f.roll)) * 0.8, Math.abs(f.pitch), f.shake); c.pull = (c.pull || 0) + (g - (c.pull || 0)) * ease; c.sway = (c.sway || 0) + (Math.max(-1, Math.min(1, ((f.roll - (c.rolled ?? f.roll)) / Math.max(dt, 1e-3)) * 0.28)) - (c.sway || 0)) * ease; c.rolled = f.roll; // pull: how hard they are pressed down; sway: a quick roll throws them to the side
      if (!c.busy && time - c.sent > (speaks || hard > 0.2 || air.flash > 0.05 ? 1 / 15 : 1 / 7)) {
        c.busy = true; c.sent = time; const t = time + c.seed; c.worker.postMessage({ who: c.id, g: Math.round(c.pull * 12) / 12, tilt: f.roll, climb: Math.max(-1, Math.min(1, f.pitch)), side: c.sway, rush: f.rush, shake: f.shake, t: time, mouth: Math.round(c.mouth * 3) / 3, blink: c.blink < 0, mood: c.pull > 0.5 || f.shake > 0.5 ? 1 : Math.round(c.mood), lean: Math.max(-1, Math.min(1, air.lean * 1.4)), flash: Math.round((air.flash || 0) * 5) / 5, look: Math.sin(t * 0.5) > 0.5 ? 1 : Math.sin(t * 0.37) > 0.6 ? -1 : 0, yaw: 0.3 + 0.13 * Math.sin(t * 0.61) + (speaks ? 0.05 * Math.sin(t * 5) : 0), pitch: 0.02 + 0.04 * Math.sin(t * 0.83) + c.pull * 0.22 + (speaks ? 0.05 * Math.sin(t * 7.3) : 0), roll: Math.max(-0.3, Math.min(0.3, -Math.sin(f.roll) * 0.22 - c.sway * 0.2)) + 0.02 * Math.sin(t * 1.1) });
      }
    }
  }
  return { say, when, enter, leave, step, hold(on) { for (const c of Object.values(crew)) { c.keep = on; c.stay = time + 6; } box.classList.toggle('three', on); if (on) enter('rook'); }, get busy() { return !!talking; }, get off() { return off; }, set(on) { off = !on; for (const id in crew) if (off) leave(id); else if (crew[id].keep) enter(id); }, remove() { for (const c of Object.values(crew)) c.worker.terminate(); box.remove(); } };
}
