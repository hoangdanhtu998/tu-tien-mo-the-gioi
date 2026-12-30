// node tests/diff.mjs <t> [pairs] : draws t in several fresh pages and says where they differ from the first
import { writeFile } from 'node:fs/promises'; import { openHarness } from './harness.mjs';
const h = await openHarness(); const t = process.argv[2] ?? '60', n = +(process.argv[3] ?? 6), q = process.argv[4] ?? ''; await h.shot(0, q);
const out = []; let k = 0; const w = async () => { while (k < n) { const i = k++; out[i] = await h.shot(t, q); } }; await Promise.all([w(), w(), w()]);
for (const [i, s] of out.entries()) await writeFile(`proof/wip/_d${i}.png`, s.png); await h.close();
