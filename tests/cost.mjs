// node tests/cost.mjs [t] [query] : triangles by layer (main pass / mirror / shadow all counted)
import { openHarness } from './harness.mjs';
const h = await openHarness(), c = await h.browser.newContext({ viewport: { width: 1280, height: 720 } }), p = await c.newPage(), t = +(process.argv[2] ?? 120);
await p.goto(h.base + `?t=${t}&probe=1${process.argv[3] ?? ''}`); await p.waitForFunction(() => window.__ready, null, { timeout: 60000 });
console.log(await p.evaluate((t) => {
  const w = window.__world, out = [], tri = () => { w.draw(t); return window.__info.triangles; }, all = tri(); out.push(`all ${all}`);
  w.scene.children.forEach((o, i) => { const l = o.isGroup ? (o.children.length > 20 ? [['ground', o.children]] : o.children.map((d) => [d.material.customProgramCacheKey().slice(0, 16), [d]])) : o.isMesh ? [[(o.name || o.material.customProgramCacheKey().slice(0, 16)), [o]]] : [];
    for (const [n, m] of l) { const s = m.map((x) => x.layers.mask); m.forEach((x) => { x.layers.mask = 0; }); out.push(`${i} ${n}: ${all - tri()}`); m.forEach((x, k) => { x.layers.mask = s[k]; }); } });
  return out.join('\n');
}, t)); await h.close();
