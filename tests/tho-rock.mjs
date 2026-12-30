// node tests/tho-rock.mjs : play Thổ Bật (solid rock version) at the character's feet and save stills at fixed times.
// The page is held (?hold) so each frame is drawn at an exact time; nothing depends on the real clock.
import { openHarness } from './harness.mjs';
const TIMES = [0.05, 0.2, 0.4, 0.7, 1.1, 1.8];
const h = await openHarness({ port: 5196 });
let bad = 0; const check = (ok, what) => { if (!ok) bad++; console.log(ok ? 'PASS' : 'FAIL', what); };
try {
  const c = await h.browser.newContext({ viewport: { width: 1280, height: 720 } }), p = await c.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`${h.base}index.html?p=hoang-phong-coc&q=low&hold`); await p.waitForFunction(() => window.__play, null, { timeout: 90000 });
  await p.evaluate(() => window.__play.frame(10));
  await p.evaluate(() => window.__play.spawn('hoang-phong-coc', { name: 'Thổ Bật', dmg: 2, vfx: 'tho' }));
  for (const tau of TIMES) {
    await p.evaluate((t) => window.__play.frame(10 + t), tau);
    await p.waitForTimeout(150);
    await p.screenshot({ path: `proof/fx/tho-rock-${String(tau).replace('.', '_')}.png` });
  }
  check(errs.length === 0, `no page errors (${errs.join(' | ')})`);
  await c.close();
} finally { await h.close(); }
console.log(bad ? `RESULT: FAIL (${bad})` : 'RESULT: PASS'); process.exit(bad ? 1 : 0);
