// node tests/fx-look.mjs : press a move in the game for three elements and save what is on screen while the effect plays.
import { openHarness } from './harness.mjs';
const h = await openHarness({ port: 5193 });
const shots = [['thuy', 'KeyJ', 'thuy'], ['loi', 'KeyJ', 'loi'], ['tho', 'KeyU', 'tho']];
let bad = 0; const check = (ok, what) => { if (!ok) bad++; console.log(ok ? 'PASS' : 'FAIL', what); };
try {
  for (const [who, key, name] of shots) {
    const c = await h.browser.newContext({ viewport: { width: 1280, height: 720 } }), p = await c.newPage();
    const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(`${h.base}index.html?p=${who}&q=low`); await p.waitForFunction(() => window.__play, null, { timeout: 90000 });
    await p.waitForTimeout(500);
    await p.keyboard.press(key);
    await p.waitForTimeout(1100);
    await p.screenshot({ path: `proof/fx/${name}.png` });
    check(errs.length === 0, `${name}: no page errors while the effect plays (${errs.join(' | ')})`);
    await c.close();
  }
} finally { await h.close(); }
console.log(bad ? `RESULT: FAIL (${bad})` : 'RESULT: PASS'); process.exit(bad ? 1 : 0);
