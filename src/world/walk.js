// Where a character can stand and step. No drawing here, so it also runs in a test without a browser.
import { heightAt, terraceMask, REALM } from './terrain-height.js';

export const BODY = 0.32;        // half width of a character, metres
export const STEP_UP = 0.46;     // highest step in half a metre of walking
const WADE = -0.30, STEEP = 1.0, G = 12;

export function makeWalk({ floors, blocks, trees = [], rocks = [], drawn = heightAt }) {
  const put = (map, o) => { for (let j = Math.floor((o.z - o.r - 1) / G); j <= Math.floor((o.z + o.r + 1) / G); j++) for (let i = Math.floor((o.x - o.r - 1) / G); i <= Math.floor((o.x + o.r + 1) / G); i++) { const k = i * 4099 + j; if (!map.has(k)) map.set(k, []); map.get(k).push(o); } };
  const F = new Map(), B = new Map(), near = (map, x, z) => map.get(Math.floor(x / G) * 4099 + Math.floor(z / G)) ?? [];
  const local = (o, x, z) => { const dx = x - o.x, dz = z - o.z; return [dx * o.c - dz * o.s, dx * o.s + dz * o.c]; };
  floors.forEach((o) => put(F, o)); blocks.forEach((o) => put(B, o));
  const round = (x, z, r) => put(B, { x, z, r, c: 1, s: 0, gap: (a, b) => Math.hypot(a, b) - r });
  for (const t of trees) round(t[0], t[2], [0.42, 0.45, 0.5, 1.6][t[4]] * t[3]);          // trunk, or the whole clump for bamboo
  for (const r of rocks) if (r[3] > 0.45) round(r[0], r[2], r[3] * 0.8);

  /** Built floor under (x, z), or null on open ground. */
  function floorAt(x, z) { let y = null; for (const f of near(F, x, z)) { const v = f.at(...local(f, x, z)); if (v !== null && (y === null || v > y)) y = v; } return y; }
  function groundAt(x, z) { const h = heightAt(x, z), f = floorAt(x, z); return f !== null && f > h ? f : h; }
  /** Where to draw the feet. Rules use groundAt, the same on every device; the picture's ground is a little coarser on weak ones. */
  function feetAt(x, z) { const f = floorAt(x, z), y = terraceMask(x, z) > 0.5 ? heightAt(x, z) : drawn(x, z); return f !== null && f > y ? f : y; }
  /** Room left between a character's middle and the nearest solid thing. */
  function room(x, z) { let m = 9; for (const b of near(B, x, z)) m = Math.min(m, b.gap(...local(b, x, z))); return m; }
  function canStand(x, z) {
    if (Math.abs(x) > REALM || Math.abs(z) > REALM || room(x, z) < BODY) return false;
    const h = heightAt(x, z), f = floorAt(x, z); if (f !== null && f > h - 0.05) return true;
    if (h < WADE) return false;
    const e = 0.5; return Math.hypot(heightAt(x + e, z) - heightAt(x - e, z), heightAt(x, z + e) - heightAt(x, z - e)) / (2 * e) < STEEP;
  }
  /** Straight walk from a to b without a wall, a drop or a step that is too high. */
  function canWalk(ax, az, bx, bz) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.5)); let y = groundAt(ax, az);
    for (let k = 1; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; if (!canStand(x, z)) return false; const h = groundAt(x, z); if (Math.abs(h - y) > STEP_UP) return false; y = h; }
    return true;
  }
  return { groundAt, feetAt, canStand, canWalk, room };
}
