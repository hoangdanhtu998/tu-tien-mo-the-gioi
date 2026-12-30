// node tests/load.mjs <tier> <place> <degrees> : what is drawn in one view of the walking camera, largest first.
import { openHarness } from './harness.mjs';
const [tier, place, deg] = process.argv.slice(2), h = await openHarness({ port: tier === 'low' ? 5204 : 5205 }), page = await h.browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.goto(`${h.base}?hold&probe&q=${tier}&who=${place}`); await page.waitForFunction(() => window.__ready === true, null, { timeout: 90000 });
const r = await page.evaluate((y) => {
  const w = window.__play, s = window.__world, f = w.me.follow.state, got = new Map(); w.frame(100); f.yaw = y; f.rest = 0; w.frame(100.05); f.rest = 0; s.scene.updateMatrixWorld();
  const gl = s.renderer.getContext(), list = []; for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const o = gl[n].bind(gl); gl[n] = (...a) => { const inst = n.endsWith('Instanced') ? a.at(-1) : 1, c = n.startsWith('drawE') ? a[1] : a[2]; list.push(c / 3 * inst); return o(...a); }; }
  s.scene.traverse((m) => { if (!m.isMesh) return; for (const k of ['onAfterRender', 'onAfterShadow']) { const old = m[k]; m[k] = function (...a) { const mirror = a[2] !== s.camera && k === 'onAfterRender', key = `${k === 'onAfterShadow' ? 'shadow' : mirror ? 'mirror' : 'view'} ${m.name || m.parent?.name || ''} ${m.material.name || m.material.customProgramCacheKey?.()?.slice(0, 24) || m.material.type}`, e = got.get(key) ?? [0, 0]; e[0]++; e[1] += list.at(-1) ?? 0; got.set(key, e); old.apply(this, a); }; } });
  list.length = 0; w.frame(100.1); return { rows: [...got], total: window.__info };
}, Number(deg) * Math.PI / 180);
console.log(tier, place, deg, JSON.stringify(r.total)); for (const [k, [n, t]] of r.rows.sort((a, b) => b[1][1] - a[1][1])) console.log(String(n).padStart(4), String(Math.round(t)).padStart(8), k); await h.close();
