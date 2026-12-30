// Serves the project, opens the installed Chrome or Edge, returns PNG buffers for given times.
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));

export async function openHarness({ width = 1280, height = 720, port = 5199, root = ROOT } = {}) {
  const server = await createServer({ root, logLevel: 'error', server: { host: '127.0.0.1', port, hmr: false, watch: null } });
  await server.listen();
  const base = server.resolvedUrls.local[0];
  let browser;
  for (const channel of ['chrome', 'msedge']) {
    try {
      browser = await chromium.launch({ channel, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
      break;
    } catch { /* try the next installed browser */ }
  }
  if (!browser) throw new Error('Neither Chrome nor Edge is installed.');

  /** One fresh browser context per call, so nothing is shared between shots. */
  async function shot(t, query = '') {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    let broke; const broken = new Promise((_, no) => { broke = no; }); broken.catch(() => {}); page.on('pageerror', (e) => { errors.push(e.message); broke(e); });
    page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(m.text()); });
    await page.goto(`${base}?t=${t}${query}`);
    try {
      await Promise.race([page.waitForFunction(() => window.__ready === true, null, { timeout: 90000 }), broken]);      // a script error ends the wait at once
    } catch (e) {
      throw new Error(`Page never became ready at t=${t}:\n${errors.join('\n') || e.message}`);
    }
    const png = await page.screenshot();
    const info = await page.evaluate(() => window.__info ?? null);
    await context.close();
    return { png, errors, info };
  }
  return { shot, browser, base, close: async () => { await browser.close(); await server.close(); } };
}
