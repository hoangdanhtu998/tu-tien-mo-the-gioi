// Compare the pavilion's scenic framing at a fixed time and quality.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { openHarness } from './harness.mjs';

const out = path.resolve(process.argv[2] ?? 'proof/pavilion-framing/current');
await mkdir(out, { recursive: true });
const harness = await openHarness();
let errors = 0;
try {
  for (const tier of ['medium', 'low']) {
    const shot = await harness.shot(150, `&place=pavilion&q=${tier}`);
    await writeFile(path.join(out, `${tier}.png`), shot.png);
    errors += shot.errors.length;
    console.log(tier, JSON.stringify(shot.info), shot.errors);
  }
} finally {
  await harness.close();
}
if (errors) process.exitCode = 1;
