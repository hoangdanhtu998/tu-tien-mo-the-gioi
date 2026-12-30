// node tests/place-stills.mjs [out] [query] : one still of every place, each at a fixed time
import { mkdir, writeFile } from 'node:fs/promises'; import path from 'node:path';
import { openHarness, ROOT } from './harness.mjs'; import { PLACES } from '../src/world/place-list.js';
const out = path.join(ROOT, 'proof', process.argv[2] ?? 'places'), q = process.argv[3] ?? '', T = { square: 110, tea: 60, landing: 100, herbs: 110, array: 75, cave: 70, pavilion: 150, gate: 60 };
await mkdir(out, { recursive: true }); const h = await openHarness(); await h.shot(0); let k = 0, bad = 0;
const work = async () => { while (k < PLACES.length) { const p = PLACES[k++], s = await h.shot(T[p.id], `&place=${p.id}${q}`); await writeFile(path.join(out, `${p.id}.png`), s.png); s.errors.forEach((e) => { bad++; console.log('FAIL', p.id, e.slice(0, 300)); }); console.log(p.id, JSON.stringify(s.info)); } };
await Promise.all([work(), work(), work()]); await h.close(); process.exit(bad ? 1 : 0);
