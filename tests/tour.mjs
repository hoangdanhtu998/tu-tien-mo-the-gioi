// node tests/tour.mjs [tier] [person] : walks round all eight places in the browser; counts triangles and draw calls on the way and looking every way at each stop.
import { mkdir, writeFile } from 'node:fs/promises'; import path from 'node:path'; import { openHarness, ROOT } from './harness.mjs';
const tier = process.argv[2] ?? 'medium', LIMIT = { low: [150000, 50], medium: [450000, 110], high: [1200000, 160] }[tier], h = await openHarness({ port: { low: 5201, medium: 5202, high: 5203 }[tier] }), out = path.join(ROOT, 'proof', `tour-${tier}`); await mkdir(out, { recursive: true });
const page = await h.browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 }), errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(m.text().slice(0, 400)); });
await page.goto(`${h.base}?hold&q=${tier}&p=${process.argv[3] ?? 'tan-tu'}`); await page.waitForFunction(() => window.__ready === true, null, { timeout: 90000 });
let most = [0, 0], where = ['', ''], n = 0, over = 0, km = 0, bad = 0, t = 60; const note = (i, at) => { n++; if (i.triangles > LIMIT[0] || i.calls > LIMIT[1]) over++; if (i.triangles > most[0]) { most[0] = i.triangles; where[0] = at; } if (i.calls > most[1]) { most[1] = i.calls; where[1] = at; } };
const ids = await page.evaluate(() => window.__play.PLACES.map((p) => p.id)), order = [...ids.slice(1), ids[0]];
await page.evaluate((s) => window.__play.frame(s), t);
for (const id of order) {
  await page.evaluate((p) => { const w = window.__play; w.travel(w.PLACES.find((q) => q.id === p)); }, id);
  for (let k = 0; k < 60; k++) {
    t += 0.05; const r = await page.evaluate((s) => { const w = window.__play; w.me.skip(5); w.frame(s); const m = w.me.mover; return { ...window.__info, go: m.travelling, x: m.state.x, z: m.state.z }; }, t); note(r, `to ${id} at ${r.x.toFixed(0)}, ${r.z.toFixed(0)}`);
    if (k === 1) await writeFile(path.join(out, `way-${id}.png`), await page.screenshot()); if (!r.go) break;
  }
  const end = await page.evaluate(() => window.__play.me.mover.travelling); if (end) { bad++; console.log('FAIL ', tier, `did not reach ${id}`); }
  await writeFile(path.join(out, `at-${id}.png`), await page.screenshot());
  for (let k = 0; k < 12; k++) { t += 0.05; note(await page.evaluate(([s, y]) => { const w = window.__play; w.me.follow.state.yaw = y; w.me.follow.state.rest = 0; w.frame(s); return window.__info; }, [t, k * Math.PI / 6]), `at ${id}, looking ${k * 30}°`); }
}
for (const e of new Set(errors)) { bad++; console.log('FAIL ', tier, e); } if (over) bad++;
console.log(`${bad ? 'FAIL' : 'PASS'}  ${tier}: ${order.length} places reached, ${n} frames, ${over} over budget; most triangles ${most[0].toLocaleString('en')} of ${LIMIT[0].toLocaleString('en')} (${where[0]}); most draws ${most[1]} of ${LIMIT[1]} (${where[1]})`);
await h.close(); process.exit(bad ? 1 : 0);
