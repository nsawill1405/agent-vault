// Ends a round: draws menu pictures that are older than their object, opens every object and looks for errors, and notes the change in the project's notes/changelog.md.
//   node finish.mjs "<what changed>" [--project=<folder>]     needs the dev server; without a text it only checks
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { needServer, project, words } from './common.mjs';
const note = words[0], dir = project(), flat = join(dir, 'src/flat'); await needServer(dir); process.chdir(dir);
const ids = readdirSync(flat).filter((d) => existsSync(join(flat, d, 'meta.js'))), time = (d) => Math.max(...readdirSync(d).filter((f) => f.endsWith('.js')).map((f) => statSync(join(d, f)).mtimeMs));
for (const id of ids) { const c = `public/covers/${id}-l.webp`; if (!existsSync(c) || statSync(c).mtimeMs < time(join(flat, id))) { mkdirSync('public/covers', { recursive: true }); console.log(execFileSync(process.execPath, ['tools/flat.mjs', id, '--cover'], { encoding: 'utf8' }).trim()); } }
const { launch, URL } = await import(pathToFileURL(join(dir, 'tools/browser.mjs'))), b = await launch(['--mute-audio']); let bad = 0;
for (const id of ids) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errors = []; p.on('pageerror', (e) => errors.push(String(e))); p.on('console', (m) => m.type() === 'error' && errors.push(m.text())); p.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await p.goto(`${URL}#${id}`); await p.waitForSelector('canvas.flat.ready', { timeout: 60000 }).catch(() => errors.push('it never got ready')); await p.waitForTimeout(2500);
  console.log(`${id}: ${errors.length ? errors.slice(0, 5).join('\n  ') : 'opens without errors'}`); bad += errors.length; await p.close();
}
await b.close(); if (bad) { console.error('\nFix this first; nothing was noted.'); process.exit(1); }
if (note) { mkdirSync('notes', { recursive: true }); appendFileSync('notes/changelog.md', `- ${new Date().toLocaleDateString('sv')}: ${note}\n`); console.log('\nnoted in notes/changelog.md. Wishes go into notes/taste.md by hand.'); }
