// A new object that starts as a working copy of the katana, the pistol or the jet:   node new-weapon.mjs <id> "<Name>" [--from=katana|pistol|f35] [--project=<folder>]
import { cpSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SKILL, fits, option, project, words } from './common.mjs';
const [id, name] = words, base = option('from') || 'katana';
if (!fits(id) || !name) { console.error('usage: node new-weapon.mjs <id, small letters> "<Name>" [--from=katana|pistol|f35] [--project=<folder>]'); process.exit(1); }
const dir = project(), flat = join(dir, 'src/flat'), to = join(flat, id), from = [join(flat, base), join(SKILL, 'assets/starter/src/flat', base)].find((d) => fits(base) && existsSync(join(d, 'meta.js')));
if (!from) { console.error(`There is no ${base} to start from`); process.exit(1); }
if (existsSync(to)) { console.error(`${to} is already there`); process.exit(1); }
const orders = readdirSync(flat).map((d) => join(flat, d, 'meta.js')).filter(existsSync).map((f) => +readFileSync(f, 'utf8').match(/order: (\d+)/)?.[1] || 0);
cpSync(from, to, { recursive: true });
const meta = join(to, 'meta.js'); writeFileSync(meta, readFileSync(meta, 'utf8').replace(/id: '[^']*'/, `id: '${id}'`).replace(/name: ('[^']*'|"[^"]*")/, () => `name: ${JSON.stringify(name)}`).replace(/order: \d+/, `order: ${Math.max(0, ...orders) + 1}`));
for (const f of readdirSync(to)) if (f.endsWith('.js')) { const p = join(to, f), t = readFileSync(p, 'utf8'), n = t.replaceAll(`'${base}-`, `'${id}-`); if (n !== t) writeFileSync(p, n); } // what it remembers (style, sound, parts) is its own
for (const s of ['l', 's']) { const at = [join(dir, `public/covers/${base}-${s}.webp`), join(SKILL, `assets/starter/public/covers/${base}-${s}.webp`)].find(existsSync); if (at) cpSync(at, join(dir, `public/covers/${id}-${s}.webp`)); } // until it has a picture of its own: node tools/flat.mjs <id> --cover
console.log(`${to}\nIt still looks like the ${base}. Open #${id}, then go through references/new-weapon.md from step 3.`);
