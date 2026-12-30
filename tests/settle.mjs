// node tests/settle.mjs : same page, same t, drawn again and again. Does the picture change by itself?
import { openHarness } from './harness.mjs';
const h = await openHarness(); await h.shot(0);
const one = async () => {
  const c = await h.browser.newContext({ viewport: { width: 1280, height: 720 } }), p = await c.newPage(); await p.goto(h.base + '?t=60&probe=1'); await p.waitForFunction(() => window.__ready, null, { timeout: 60000 });
  const r = await p.evaluate(async () => {
    const w = window.__world, gl = w.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, seen = []; let prev = null, first = null;
    const grab = () => { w.draw(60); const a = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
    const cmp = (a, b) => { let n = 0, m = 0; for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (d) { n++; m = Math.max(m, d); } } return [n, m]; };
    for (let i = 0; i < 12; i++) { const a = grab(); if (!first) first = a; else { const [n, m] = cmp(a, prev); if (n) seen.push(`draw ${i}: ${n} px, max ${m}`); } prev = a; await new Promise((r) => setTimeout(r, 120)); }
    let x = 2166136261; for (let i = 0; i < prev.length; i++) x = Math.imul(x ^ prev[i], 16777619); return { changes: seen, final: (x >>> 0).toString(16) };
  }); await c.close(); return r;
};
console.log((await Promise.all([one(), one(), one()])).concat(await Promise.all([one(), one(), one()])).map((r) => JSON.stringify(r)).join('\n')); await h.close();
