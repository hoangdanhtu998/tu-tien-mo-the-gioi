// node tests/who.mjs <out> <spec> [spec...] : character stills. spec = name@query, e.g. walk@who=square/spawn&pose=walk
import { mkdir, writeFile } from 'node:fs/promises'; import path from 'node:path'; import { openHarness, ROOT } from './harness.mjs';
const [dir, ...specs] = process.argv.slice(2), out = path.join(ROOT, 'proof', dir), h = await openHarness(); let k = 0, bad = 0; await mkdir(out, { recursive: true });
const work = async () => { while (k < specs.length) { const [name, q] = specs[k++].split('@'), t = new URLSearchParams(q).get('time') ?? 100, s = await h.shot(t, `&${q}`); await writeFile(path.join(out, `${name}.png`), s.png); s.errors.forEach((e) => { bad++; console.log('FAIL', name, e.slice(0, 700)); }); console.log(name, JSON.stringify(s.info)); } };
await Promise.all([work(), work(), work()]); await h.close(); process.exit(bad ? 1 : 0);
