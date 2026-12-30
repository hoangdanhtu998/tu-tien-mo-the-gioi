// node tests/isolate.mjs : redraws one moment with single layers switched off, to find which one flickers
import { openHarness } from './harness.mjs';
const h = await openHarness(); const c = await h.browser.newContext({ viewport: { width: 1280, height: 720 } }), p = await c.newPage(); await p.goto(h.base + '?t=60&probe=1'); await p.waitForFunction(() => window.__ready, null, { timeout: 60000 });
console.log((await p.evaluate(() => {
  const w = window.__world, gl = w.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, out = [];
  const grab = () => { w.draw(60); const a = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, a); return new Uint32Array(a.buffer); };
  const test = (name) => { const f = grab(); let t = 0; for (let i = 0; i < 12; i++) { const a = grab(); for (let k = 0; k < a.length; k++) if (a[k] !== f[k]) t++; } out.push(name + ': ' + t); };
  const items = []; w.scene.children.forEach((o, i) => { if (o.isMesh) items.push([i + ' ' + (o.material.customProgramCacheKey?.() ?? '').slice(0, 14), [o]]); else if (o.isGroup) { if (o.children.length > 20) items.push([i + ' ground', o.children]); else o.children.forEach((d, j) => items.push([`${i}.${j} ` + d.material.customProgramCacheKey().slice(0, 14), [d]])); } });
  test('everything');
  if (location.search.includes('all')) for (const [n, l] of items) { const m = l.map((o) => o.layers.mask); l.forEach((o) => { o.layers.mask = 0; }); test('without ' + n); l.forEach((o, i) => { o.layers.mask = m[i]; }); }


  return out;
})).join('\n')); await h.close();
