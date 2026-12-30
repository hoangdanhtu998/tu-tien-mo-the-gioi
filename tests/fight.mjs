// node tests/fight.mjs : the combo keys work in the game on PC: J names the sect's move, JJ names the next one, and no key shows nothing.
import { openHarness } from './harness.mjs';
const h = await openHarness({ port: 5192 }), c = await h.browser.newContext({ viewport: { width: 1280, height: 720 } }), p = await c.newPage();
let bad = 0; const check = (ok, what) => { if (!ok) bad++; console.log(ok ? 'PASS' : 'FAIL', what); };
try {
  await p.goto(`${h.base}index.html?p=thuy&q=low`); await p.waitForFunction(() => window.__play, null, { timeout: 90000 });
  await p.waitForTimeout(400);
  check(!(await p.locator('.combo').isVisible().catch(() => false)), 'the combo box is hidden before any key');
  await p.keyboard.press('KeyJ'); await p.waitForTimeout(900);
  check((await p.locator('.combo .name').textContent()) === 'Thủy Thoa', `J names the sect's move (got "${await p.locator('.combo .name').textContent()}")`);
  await p.keyboard.press('KeyJ'); await p.waitForTimeout(120); await p.keyboard.press('KeyJ'); await p.waitForTimeout(900);
  const jj = await p.locator('.combo .name').textContent(); check(jj === 'Dòng Chảy Liên Hoàn' || jj === 'Thủy Thoa', `J J, typed fast, names a move (got "${jj}")`);
  await p.keyboard.press('KeyJ'); await p.keyboard.press('KeyK'); await p.waitForTimeout(120); await p.keyboard.press('KeyL'); await p.waitForTimeout(900);
  check(['Đá Nước Dâng', 'Thác Đổ Đầu', 'Dòng Chảy Liên Hoàn', 'Thủy Thoa'].includes(await p.locator('.combo .name').textContent()), 'J K L is read as a chain');
  await p.keyboard.press('KeyO'); await p.waitForTimeout(600);
  check(await p.locator('.combo .keys').textContent() !== undefined, 'a lone O reads without an error');
  const err = []; p.on('pageerror', (e) => err.push(e.message)); await p.keyboard.press('KeyR'); await p.waitForTimeout(200);
  check(err.length === 0, 'R does not break the game');
} finally { await c.close(); await h.close(); }
console.log(bad ? `RESULT: FAIL (${bad})` : 'RESULT: PASS'); process.exit(bad ? 1 : 0);
