// node tests/probe.mjs <t> <x> <y> : which layer paints this pixel? (1280x720)
import { createServer } from 'vite'; import { chromium } from 'playwright-core';
const [t, x, y] = process.argv.slice(2); const s = await createServer({ server: { port: 5300 + Math.floor(Math.random() * 90) }, logLevel: 'error' }); await s.listen();
const o = { args: ['--use-angle=d3d11'] }, b = await chromium.launch({ channel: 'chrome', ...o }).catch(() => chromium.launch({ channel: 'msedge', ...o })), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
await p.goto(s.resolvedUrls.local[0] + `?t=${t}&probe=1`); await p.waitForFunction(() => window.__ready, null, { timeout: 60000 });
console.log(t, x, y, await p.evaluate(([t, x, y]) => {
  const w = window.__world, gl = w.renderer.getContext(), out = {}, P = w.renderer.getPixelRatio();
  const read = () => { w.draw(t); const a = new Uint8Array(4 * 81); gl.readPixels(x * P - 4, gl.drawingBufferHeight - y * P - 4, 9, 9, gl.RGBA, gl.UNSIGNED_BYTE, a); let m = 999; for (let i = 0; i < 81; i++) m = Math.min(m, a[i * 4] + a[i * 4 + 1] + a[i * 4 + 2]); return m; };
  out.all = read(); const items = [];
  w.scene.children.forEach((c, i) => { if (c.isGroup) c.children.forEach((d, j) => items.push([`${i}.${j}`, d])); else if (c.isMesh) items.push([`${i}`, c]); });
  for (const [n, o] of items) { const l = o.layers.mask; o.layers.mask = 0; const m = read(); o.layers.mask = l; if (Math.abs(m - out.all) > 12) out[n + ':' + (o.material.customProgramCacheKey?.() ?? '').slice(0, 24)] = m; }
  return JSON.stringify(out);
}, [+t, +x, +y]));
await b.close(); await s.close();
