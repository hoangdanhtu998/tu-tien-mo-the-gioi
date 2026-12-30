// node tests/tho-video.mjs : capture Băng Thứ (ice spikes test) as numbered PNG frames at 30 fps.
// The page is held (?hold), so every frame is drawn at an exact time. Assemble with ffmpeg afterwards.
import { openHarness } from './harness.mjs';
import { mkdirSync } from 'node:fs';
const MODE = 'bang', FPS = 30, SECONDS = 2.6, OUT = `proof/video/bang-frames`;
mkdirSync(OUT, { recursive: true });
const h = await openHarness({ port: 5198 });
let bad = 0; const check = (ok, what) => { if (!ok) bad++; console.log(ok ? 'PASS' : 'FAIL', what); };
try {
  const c = await h.browser.newContext({ viewport: { width: 1280, height: 720 } }), p = await c.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`${h.base}index.html?p=hoang-phong-coc&q=low&hold`); await p.waitForFunction(() => window.__play, null, { timeout: 90000 });
  await p.evaluate(() => window.__play.frame(10));
  await p.evaluate(() => window.__play.spawn('hoang-phong-coc', { name: 'Băng Thứ', dmg: 2, vfx: 'bang' }));
  // Draw calls of this effect: drawable objects under its group (design: 5).
  const drawn = await p.evaluate(() => { let k = 0; window.__play.scene.traverse((o) => { if (o.parent?.userData?.fx === 'bang' && (o.isMesh || o.isPoints || o.isLineSegments)) k++; }); return k; });
  check(drawn === 5, `ice spikes draw calls = ${drawn} (design 5; budget +45 desktop, +20 mobile)`);
  const n = Math.round(FPS * SECONDS);
  for (let i = 0; i < n; i++) {
    await p.evaluate((t) => window.__play.frame(10 + t), i / FPS);
    await p.screenshot({ path: `${OUT}/f${String(i).padStart(4, '0')}.png` });
  }
  check(errs.length === 0, `no page errors (${errs.join(' | ')})`);
  check(n === 78, `captured ${n} frames`);
  await c.close();
} finally { await h.close(); }
console.log(bad ? `RESULT: FAIL (${bad})` : 'RESULT: PASS'); process.exit(bad ? 1 : 0);
