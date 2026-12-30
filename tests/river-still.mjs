// node tests/river-still.mjs <pass> — fixed-camera water review at two tiers.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { openHarness, ROOT } from './harness.mjs';

const out = path.join(ROOT, 'proof', 'river-optics', process.argv[2] ?? 'current');
await mkdir(out, { recursive: true });
const h = await openHarness({ width: 1280, height: 720 });
let bad = false;
try {
  for (const tier of ['medium', 'low']) {
    const s = await h.shot(100, `&place=landing&q=${tier}`);
    await writeFile(path.join(out, `${tier}.png`), s.png);
    console.log(tier, JSON.stringify(s.info), 'errors', s.errors.length);
    if (s.errors.length) { console.log(s.errors.join('\n')); bad = true; }
  }
} finally { await h.close(); }
if (bad) process.exitCode = 1;
