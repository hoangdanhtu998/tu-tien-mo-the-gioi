// node tests/hash.mjs [pages] : fingerprints of the baked data in several fresh pages; all columns must match
import { openHarness } from './harness.mjs';
const h = await openHarness(), n = +(process.argv[2] ?? 8), rows = []; await h.shot(0); let k = 0;
const one = async () => {
  const c = await h.browser.newContext({ viewport: { width: 640, height: 360 } }), p = await c.newPage(); await p.goto(h.base + '?t=60&probe=1'); await p.waitForFunction(() => window.__ready, null, { timeout: 60000 });
  const r = await p.evaluate(() => {
    const w = window.__world, hash = (a) => { const b = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let x = 2166136261; for (let i = 0; i < b.length; i++) x = Math.imul(x ^ b[i], 16777619); return (x >>> 0).toString(16); }, out = {};
    for (const [k, u] of Object.entries(w.U)) if (u.value?.isTexture && u.value.image?.data) out[k] = hash(u.value.image.data);
    const b = w.baked, a = new Uint16Array(b.width * b.height * 4); w.renderer.readRenderTargetPixels(b, 0, 0, b.width, b.height, a); out.baked = hash(a);
    w.scene.traverse((o) => { if (o.geometry) { let s = ''; for (const n in o.geometry.attributes) s += hash(o.geometry.attributes[n].array); out.geometry = hash(new TextEncoder().encode((out.geometry ?? '') + s)); } });
    return out;
  }); await c.close(); return r;
};
const w = async () => { while (k < n) { const i = k++; rows[i] = await one(); } }; await Promise.all([w(), w(), w()]); await h.close();
for (const key of Object.keys(rows[0])) console.log(key.padEnd(10), new Set(rows.map((r) => r[key])).size === 1 ? 'same' : 'DIFFERS ' + rows.map((r) => r[key]).join(' '));
