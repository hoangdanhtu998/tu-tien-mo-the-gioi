// node tests/built.mjs : the built game in dist/ starts, on a phone-shaped touch screen held upright and sideways.
import { preview } from 'vite'; import { chromium } from 'playwright-core'; import { mkdir, writeFile } from 'node:fs/promises'; import path from 'node:path'; import { ROOT } from './harness.mjs';
const s = await preview({ root: ROOT, logLevel: 'error', preview: { host: '127.0.0.1', port: 5210 } }), out = path.join(ROOT, 'proof', 'play'); await mkdir(out, { recursive: true }); let b, bad = 0;
for (const channel of ['chrome', 'msedge']) try { b = await chromium.launch({ channel, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }); break; } catch { /* next */ }
for (const [n, width, height] of [['upright', 390, 844], ['sideways', 844, 390]]) {
  const c = await b.newContext({ viewport: { width, height }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }), p = await c.newPage(), errors = []; p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(m.text().slice(0, 300)); });
  await p.goto(s.resolvedUrls.local[0]); await p.waitForFunction(() => window.__ready === true, null, { timeout: 60000 }); await p.getByRole('button', { name: 'Đi tới' }).tap(); await p.getByRole('button', { name: 'Cổng sơn môn' }).tap(); await p.waitForTimeout(3000); await writeFile(path.join(out, `built-${n}.png`), await p.screenshot());
  const going = await p.evaluate(() => window.__play.me.mover.travelling); if (errors.length || !going) bad++; console.log(errors.length || !going ? 'FAIL ' : 'PASS ', n, going ? 'walking' : 'not walking', errors.join(' | ')); await c.close();
}
await b.close(); await s.close(); process.exit(bad ? 1 : 0);
