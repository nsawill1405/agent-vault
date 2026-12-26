// A new project with the katana, the pistol and the jet, the menu, the tools and the desktop shell:
//   node new-project.mjs <new or empty folder> "<Name>" [--with=katana,pistol,f35] [--port=5210]     --with: only these of the three
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { BASES, SKILL, option, words } from './common.mjs';
const [folder, given] = words, to = folder && resolve(folder), port = option('port') || '5210', keep = (option('with') || BASES.join()).split(','), name = given || 'Dotta Experiments', slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
if (!to || (existsSync(to) && readdirSync(to).length) || !/^\d+$/.test(port) || keep.some((k) => !BASES.includes(k))) { console.error('usage: node new-project.mjs <new or empty folder> "<Name>" [--with=katana,pistol,f35] [--port=5210]'); process.exit(1); }
if (/["\\<>&]/.test(name) || !/^[a-z]/.test(slug)) { console.error('The name has to begin with a letter from a to z, without " \\ < > &'); process.exit(1); }
cpSync(join(SKILL, 'assets/starter'), to, { recursive: true }); mkdirSync(join(to, 'notes'), { recursive: true }); cpSync(join(SKILL, 'assets/notes'), join(to, 'notes'), { recursive: true });
for (const id of BASES) if (!keep.includes(id)) { rmSync(join(to, 'src/flat', id), { recursive: true }); for (const s of ['l', 's']) rmSync(join(to, `public/covers/${id}-${s}.webp`), { force: true }); }
if (!keep.includes('f35')) for (const f of readdirSync(join(to, 'tools'))) if (/^(jet-|f35\.)/.test(f)) rmSync(join(to, 'tools', f));
if (!keep.includes('pistol')) rmSync(join(to, 'tools/gun-sounds.py'));
writeFileSync(join(to, '.gitignore'), 'node_modules/\ndist/\nshots/\nsrc-tauri/target/\nsrc-tauri/gen/\n');
// the desktop app looks for dist in the folders above it: from the desktop by this path
const way = relative(join(homedir(), 'Desktop'), to).replaceAll('\\', '/'), live = way.startsWith('..') || /^[a-z]:/i.test(way) ? 'dist' : `${way}/dist`;
for (const f of ['package.json', 'index.html', 'vite.config.js', 'src-tauri/tauri.conf.json', 'src-tauri/Cargo.toml', 'src-tauri/Cargo.lock', 'src-tauri/src/main.rs']) {
  const p = join(to, f); let t = readFileSync(p, 'utf8').replaceAll('LIVE/dist', () => live).replaceAll('app.dottaexperiments.desktop', `app.${slug.replaceAll('-', '')}.desktop`).replaceAll('dotta-experiments-project', slug).replaceAll('Dotta Experiments', () => name);
  if (f === 'package.json') t = t.replace(/--port \d+/, `--port ${port}`);
  writeFileSync(p, t);
}
console.log(`${to}\nnext, in that folder: npm install, npm run dev, then open http://localhost:${port}/`);
