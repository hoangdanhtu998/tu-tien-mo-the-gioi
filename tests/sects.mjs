// node tests/sects.mjs : the sect chooser shows every sect, filters, shows details, and saves the figure it chose.
import { mkdir } from 'node:fs/promises'; import path from 'node:path'; import { openHarness, ROOT } from './harness.mjs';
const out = path.join(ROOT, 'proof', 'sects'); await mkdir(out, { recursive: true });
const h = await openHarness({ port: 5193 }), c = await h.browser.newContext({ viewport: { width: 1440, height: 900 } }), p = await c.newPage(), results = [];
const check = (ok, what) => { results.push(ok); console.log(ok ? 'PASS' : 'FAIL', what); };
try {
  await p.goto(`${h.base}mon-phai.html`); await p.waitForSelector('.card');
  const cards = await p.locator('.card').count(); check(cards === 13, `13 cards (tản tu + 12 sects), found ${cards}`);
  const sent = await p.locator('.card.locked').count(); check(sent === 6, `6 cards marked "Sắp có", found ${sent}`);
  await p.getByRole('button', { name: 'Ma đạo', exact: true }).click(); check(await p.locator('.card').count() === 4, 'Ma đạo filter shows 4');
  await p.getByRole('button', { name: 'Tất cả', exact: true }).click();
  await p.getByRole('button', { name: /Thanh Hư Môn/ }).click();
  check((await p.locator('#detail h2').textContent()) === 'Thanh Hư Môn', 'detail shows the chosen sect');
  check((await p.locator('#detail .pro li').count()) >= 1, 'strengths listed');
  await p.getByRole('button', { name: 'Nam', exact: true }).click();
  await p.waitForTimeout(100); await p.screenshot({ path: path.join(out, 'nam.png') });
  await p.getByRole('button', { name: 'Nữ', exact: true }).click();
  await p.getByRole('button', { name: 'Chọn môn này' }).click(); await p.waitForURL(/index\.html\?p=thuy/);
  check((await p.evaluate(() => localStorage.getItem('person'))) === 'thuy', 'the female figure is saved and the game opens with it');
  const q = await c.newPage(); await q.goto(`${h.base}mon-phai.html?p=loi`); await q.waitForSelector('#detail h2');
  check((await q.locator('#detail h2').textContent()) === 'Cự Kiếm Môn', 'opening with ?p=loi selects its sect');
  await q.screenshot({ path: path.join(out, 'loi.png') });
  const locked = q.getByRole('button', { name: /Ma Diễm Môn/ }); await locked.click();
  check(await q.getByRole('button', { name: 'Sắp có nhân vật' }).isDisabled(), 'a sect without a figure cannot be chosen');
  await q.screenshot({ path: path.join(out, 'khoa.png') });
  const fails = results.filter((x) => !x).length; console.log(fails ? `RESULT: FAIL (${fails})` : 'RESULT: PASS');
} finally { await h.close(); }
