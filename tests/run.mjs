// npm test [-- <pass> [t,t,t] [query]]   e.g. npm test -- pass-02 0,60,120
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { openHarness, ROOT } from './harness.mjs';

const pass = process.argv[2] ?? 'pass-01';
const times = (process.argv[3] ?? '0,5,12,20,30,40').split(',').map(Number);
const query = process.argv[4] ?? '';
const out = path.join(ROOT, 'proof', pass);
await mkdir(out, { recursive: true });

const h = await openHarness();
let failed = false;
const fail = (m) => { failed = true; console.error(`FAIL  ${m}`); };
// The GPU blends the see-through mist with rounding that varies by one or two levels from draw to draw,
// even inside one page (tests/settle.mjs). That much is allowed; anything larger is a real fault.
const MAX_LEVEL = 2, MAX_SHARE = 0.001;
const compare = async (a, b) => {
  // Compare decoded pixels, not PNG bytes.
  const page = await h.browser.newPage();
  const n = await page.evaluate(async ([x, y]) => {
    const read = async (b64) => {
      const bmp = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob());
      const c = new OffscreenCanvas(bmp.width, bmp.height).getContext('2d');
      c.drawImage(bmp, 0, 0);
      return c.getImageData(0, 0, bmp.width, bmp.height).data;
    };
    const [p, q] = [await read(x), await read(y)];
    let n = 0, m = 0; if (p.length !== q.length) return { n: p.length, m: 255, total: 1 };
    for (let i = 0; i < p.length; i += 4) { const d = Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2])); if (d) n++; if (d > m) m = d; }
    return { n, m, total: p.length / 4 };
  }, [a.toString('base64'), b.toString('base64')]);
  await page.close();
  return n;
};

try {
  const tCheck = times.includes(5) ? 5 : times[Math.min(1, times.length - 1)];
  await h.shot(0, query);                          // warm the dev server once
  const jobs = [...times, tCheck, tCheck], done = new Array(jobs.length); let next = 0;
  const worker = async () => { while (next < jobs.length) { const i = next++; done[i] = await h.shot(jobs[i], query); } };
  await Promise.all([worker(), worker(), worker()]);  // three fresh pages at a time
  const stills = [];
  for (const [i, t] of times.entries()) {
    const s = done[i];
    s.errors.forEach((e) => fail(`browser message at t=${t}: ${e}`));
    await writeFile(path.join(out, `t${String(t).padStart(3, '0')}.png`), s.png);
    stills.push(s);
    console.log(`still t=${t}`, s.info ? JSON.stringify(s.info) : '');
  }
  for (let i = 1; i < stills.length; i++) {
    if ((await compare(stills[i - 1].png, stills[i].png)).m <= MAX_LEVEL) fail(`t=${times[i - 1]} and t=${times[i]} look the same`);
  }
  const [a, b] = done.slice(times.length);
  const { n, m, total } = await compare(a.png, b.png), text = `determinism: t=${tCheck} in two fresh pages, ${n} of ${total} pixels differ, by at most ${m}/255`;
  if (m <= MAX_LEVEL && n <= total * MAX_SHARE) console.log(`PASS  ${text}`); else fail(text);
} finally {
  await h.close();
}
console.log(failed ? 'RESULT: FAIL' : 'RESULT: PASS', `-> ${out}`);
process.exit(failed ? 1 : 0);
