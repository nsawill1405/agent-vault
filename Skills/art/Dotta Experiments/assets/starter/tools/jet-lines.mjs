// Everything the pilots of f35 can say, gathered by playing every scene of story.js many times with nobody listening, and out of CALLS in index.js.   node tools/jet-lines.mjs   -> tools/jet-lines.json: { rook: [...], frost: [...], ember: [...] }
import { readFileSync, writeFileSync } from 'node:fs';
import { createStory } from '../src/flat/f35/story.js';
const all = { rook: new Set(), frost: new Set(), ember: new Set() }, radio = { say: (who, text) => { all[who].add(text); return 0.1; }, when: () => 0.1, busy: false, off: false }; let left = 0;
for (const three of [true, false]) for (const scene of ['hello', 'hunt', 'wave', 'duel', 'flee', 'cloud', 'shuffle', 'tour', 'bombs', 'join', 'part', 'show', 'loop', 'rearm', 'rise', 'talk']) for (let n = 0; n < 160; n++) {
  const lives = Math.floor(Math.random() * 4), act = new Proxy({}, { get: (_, k) => ({ mates: () => three, call: () => 0, alive: () => left-- > 0, open: () => true, foe: () => false, hunting: () => false, busy: () => false, next: () => ['aim9', 'aim120', 'bay', 'cruise', 'gun'][n % 5] })[k] || (() => true) }); left = lives;
  const story = createStory({ radio, act }); story.play(scene); for (let t = 0; t < 400 && story.busy; t++) story.step(0.5);
}
const calls = /const CALLS = (\{.*?\}), talk/s.exec(readFileSync(new URL('../src/flat/f35/index.js', import.meta.url), 'utf8'))[1]; for (const list of Object.values(new Function(`return ${calls}`)())) for (const line of list) all.rook.add(line);
const out = Object.fromEntries(Object.entries(all).map(([who, set]) => [who, [...set].sort()])); writeFileSync(new URL('./jet-lines.json', import.meta.url), JSON.stringify(out, null, 1)); console.log(Object.entries(out).map(([who, l]) => `${who} ${l.length}`).join(', '), 'lines,', Object.values(out).flat().join('').length, 'letters');
