// node tests/replay.mjs [tier] : the same walk in two fresh pages gives the same picture (see run.mjs for the allowed rounding).
import { mkdir, writeFile } from 'node:fs/promises'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { openHarness, ROOT } from './harness.mjs';
const tier = process.argv[2] ?? 'medium', h = await openHarness({ port: 5206 }), dirs = ['a', 'b'].map((d) => path.join(ROOT, 'proof', 'wip', `replay-${tier}-${d}`)); let states = [];
for (const d of dirs) {
  await mkdir(d, { recursive: true }); const page = await h.browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 }); await page.goto(`${h.base}?hold&q=${tier}`); await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
  states.push(await page.evaluate(() => { const w = window.__play; w.frame(60); w.travel(w.PLACES[2]); for (let k = 1; k <= 240; k++) w.me.update(60 + k / 30, () => null); w.frame(68 + 1 / 30); const s = w.me.mover.state; return JSON.stringify([s.x, s.y, s.z, s.face, s.phase, w.me.follow.state]); })); await writeFile(path.join(d, 'walk.png'), await page.screenshot()); await page.close();
}
await h.close(); const r = spawnSync('python', [path.join(ROOT, 'tests', 'same.py'), ...dirs], { encoding: 'utf8' }), ok = r.status === 0 && states[0] === states[1]; console.log(`${ok ? 'PASS' : 'FAIL'}  ${tier}: same position ${states[0] === states[1]}; ${(r.stdout + r.stderr).trim().split(/\s(?=\d+ px)/).pop()}`); process.exit(ok ? 0 : 1);
