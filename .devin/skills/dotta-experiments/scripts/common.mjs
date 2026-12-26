import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
export const SKILL = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const words = process.argv.slice(2).filter((a) => !a.startsWith('--'));
export const option = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
export const fits = (id) => /^[a-z][a-z0-9-]*$/.test(id || '');
export const BASES = ['katana', 'pistol', 'f35'];
// the project: --project=..., else the folder this is run from or one above it
export function project() {
  for (let d = resolve(option('project') || '.'); ; d = dirname(d)) { if (existsSync(join(d, 'src/flat/stage.js'))) return d; if (dirname(d) === d) break; }
  console.error('No project with src/flat here. Run this inside one, pass --project=<folder>, or start one with new-project.mjs.'); process.exit(1);
}
export async function needServer(dir) {
  const port = readFileSync(join(dir, 'package.json'), 'utf8').match(/--port (\d+)/)?.[1];
  try { await fetch(`http://localhost:${port}/`); } catch { console.error(`The dev server is not running: npm run dev in ${dir}`); process.exit(1); }
}
