// node tests/fx-families.mjs : play every effect family once at the feet of the character and save a picture of each.
import { openHarness } from './harness.mjs';
import { FAMILY } from '../src/fx/families.js';
const names = Object.keys(FAMILY);
const h = await openHarness({ port: 5195 });
let bad = 0; const check = (ok, what) => { if (!ok) bad++; console.log(ok ? 'PASS' : 'FAIL', what); };
try {
  const c = await h.browser.newContext({ viewport: { width: 1280, height: 720 } }), p = await c.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`${h.base}index.html?p=tan-tu&q=low`); await p.waitForFunction(() => window.__play, null, { timeout: 90000 });
  await p.waitForTimeout(400);
  for (const fam of names) {
    await p.evaluate((f) => window.__play.effects.forEach((e) => e.dispose?.()), fam);
    await p.evaluate((f) => window.__play.spawn('tan-tu', { dmg: 4, vfx: f }), fam);
    await p.waitForTimeout(800);
    await p.screenshot({ path: `proof/fx/fam-${fam}.png` });
  }
  check(errs.length === 0, `no page errors while playing ${names.length} families (${errs.join(' | ')})`);
  await c.close();
} finally { await h.close(); }
console.log(bad ? `RESULT: FAIL (${bad})` : 'RESULT: PASS'); process.exit(bad ? 1 : 0);
