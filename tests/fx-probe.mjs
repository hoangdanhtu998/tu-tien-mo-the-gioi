import { openHarness } from './harness.mjs';
const h = await openHarness({ port: 5194 });
try {
  const c = await h.browser.newContext({ viewport: { width: 1280, height: 720 } }), p = await c.newPage();
  await p.goto(`${h.base}index.html?p=loi&q=low`); await p.waitForFunction(() => window.__play, null, { timeout: 90000 });
  await p.waitForTimeout(500); await p.keyboard.press('KeyJ'); await p.waitForTimeout(1100);
  console.log(JSON.stringify(await p.evaluate(() => {
    const P = window.__play; const fx = P.effects.length; const pts = P.scene.children.filter((o) => o.type === 'Points');
    return { fx, feet: P.feetOf(), pts: pts.map((o) => ({ vis: o.visible, pos: o.position.toArray(), n: o.geometry.attributes.position.count })) };
  })));
  await c.close();
} finally { await h.close(); }
