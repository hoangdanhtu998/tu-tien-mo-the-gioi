// Finds a way on foot: across open ground to the nearest lane, along the lanes, then to the spot.
import { LANES } from '../world/layout.js';
import { getSites } from '../world/terrain-height.js';

const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
class Heap {
  constructor() { this.a = []; }
  push(k, v) { const a = this.a; let i = a.push([k, v]) - 1; while (i) { const p = (i - 1) >> 1; if (a[p][0] <= a[i][0]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } }
  pop() { const a = this.a, top = a[0], end = a.pop(); if (a.length) { a[0] = end; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= a.length) break; if (c + 1 < a.length && a[c + 1][0] < a[c][0]) c++; if (a[i][0] <= a[c][0]) break; [a[c], a[i]] = [a[i], a[c]]; i = c; } } return top; }
  get size() { return this.a.length; }
}

export function makeRoutes(walk) {
  const ok = (a, b) => walk.canWalk(a.x, a.z, b.x, b.z);
  /** Search over a square grid centred on `from` until one of the goals is in reach. */
  function local(from, goals, cell, cap) {
    if (!goals.length) return null;
    const S = 8192, key = (i, j) => (i + 4096) * S + j + 4096, at = (i, j) => ({ x: from.x + i * cell, z: from.z + j * cell }), guess = (p) => { let m = 1e9; for (const g of goals) m = Math.min(m, far(p, g)); return m; };
    const cost = new Map([[key(0, 0), 0]]), back = new Map(), done = new Set(), heap = new Heap(); heap.push(guess(from), [0, 0]); let n = 0;
    while (heap.size && n < cap) {
      const [i, j] = heap.pop()[1], k = key(i, j); if (done.has(k)) continue; done.add(k); n++;
      const p = at(i, j), c = cost.get(k);
      for (const g of goals) if (far(p, g) <= cell * 1.5 && ok(p, g)) { const pts = [g]; let q = k; while (q !== undefined) { pts.push(at(Math.floor(q / S) - 4096, (q % S) - 4096)); q = back.get(q); } return { pts: pts.reverse(), goal: g }; }
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        if (!a && !b) continue; const q = key(i + a, j + b); if (done.has(q)) continue; const r = at(i + a, j + b), e = c + cell * Math.hypot(a, b) * (walk.room(r.x, r.z) < 0.6 ? 1.6 : 1);
        if (e >= (cost.get(q) ?? 1e9) || !ok(p, r)) continue; cost.set(q, e); back.set(q, k); heap.push(e + guess(r), [i + a, j + b]);
      }
    }
    return null;
  }
  // ---- the lane network ----
  const nodes = [], join = (a, b) => { if (a === b || !a || !b) return false; let pts = ok(a, b) ? [a, b] : far(a, b) < 30 ? local(a, [b], 0.5, 3000)?.pts : null; if (!pts) return false; const len = far(a, b); a.next.push({ to: b, len, pts }); b.next.push({ to: a, len, pts: [...pts].reverse() }); return true; };
  const add = (x, z) => { const n = { x, z, next: [] }; nodes.push(n); return n; }, ends = [], gaps = [];
  const chain = (pts, step) => {
    const mine = []; for (let k = 0; k + 1 < pts.length; k++) { const [a, b] = [pts[k], pts[k + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let i = k ? 1 : 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n; if (walk.canStand(x, z) && Math.abs(x) < 495 && Math.abs(z) < 495) mine.push(add(x, z)); } }
    for (let k = 1; k < mine.length; k++) if (!join(mine[k - 1], mine[k])) gaps.push([mine[k - 1], mine[k]]);
    ends.push([mine[0], mine], [mine.at(-1), mine]);
  };
  LANES.forEach((l) => chain(l.pts, 4)); for (const s of getSites().stairs) chain([[s.x0, s.z0], [s.x1, s.z1]], 3);
  for (const [e, own] of ends) {
    const other = nodes.filter((n) => !own.includes(n)).sort((a, b) => far(a, e) - far(b, e))[0]; if (far(other, e) < 6) join(e, other);
    for (const [f, o2] of ends) if (o2 !== own && far(e, f) < 80 && far(e, f) > 6 && ok(e, f) && !e.next.some((n) => n.to === f)) join(e, f);      // the bridge
  }
  const near = (p) => nodes.map((n) => [far(n, p), n]).filter((e) => e[0] < 160).sort((a, b) => a[0] - b[0]).slice(0, 10).map((e) => e[1]);
  const toNet = (p) => { const g = near(p); return local(p, g, 0.5, 5000) ?? local(p, g, 1.1, 30000); };
  function along(a, b) {
    const cost = new Map([[a, 0]]), back = new Map(), heap = new Heap(), done = new Set(); heap.push(0, a);
    while (heap.size) { const n = heap.pop()[1]; if (done.has(n)) continue; done.add(n); if (n === b) break; for (const e of n.next) { const c = cost.get(n) + e.len; if (c < (cost.get(e.to) ?? 1e9)) { cost.set(e.to, c); back.set(e.to, [n, e]); heap.push(c, e.to); } } }
    if (!done.has(b)) return null; const out = []; for (let n = b; n !== a;) { const [p, e] = back.get(n); out.unshift(...e.pts.slice(1)); n = p; } return [a, ...out];
  }
  /** Cut needless corners, but never more than a few strides at a time, so the lanes are still followed. */
  function pull(pts) {
    const out = [pts[0]]; let i = 0;
    while (i < pts.length - 1) { let j = i + 1; for (let k = i + 2; k < pts.length && far(pts[i], pts[k]) < 9; k++) if (ok(pts[i], pts[k])) j = k; out.push(pts[j]); i = j; }
    return out;
  }
  function find(from, to) {
    if (far(from, to) < 40) { const d = local(from, [to], 0.5, 6000); if (d) return pull(d.pts); }
    const a = toNet(from), b = toNet(to); if (!a || !b) return null; const m = along(a.goal, b.goal); if (!m) return null;
    return pull([...a.pts, ...m.slice(1), ...b.pts.reverse().slice(1)].map((p) => ({ x: p.x, z: p.z })));
  }
  return { find, nodes, gaps };
}
