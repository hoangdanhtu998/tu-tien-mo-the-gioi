// node tests/feet.mjs : does the drawn ground match the ground a character stands on?
import { PLACES } from '../src/world/place-list.js';
import { spotAt } from '../src/world/place-build.js';
import { makeGround, patchReach } from '../src/world/ground.js';
import { makeTerraces } from '../src/world/terraces.js';
import { makeVillage } from '../src/world/village.js';
import { makeWalk } from '../src/world/walk.js';
import { heightAt, getSites, siteMask, terraceMask } from '../src/world/terrain-height.js';
import { LANES } from '../src/world/layout.js';
import { TIERS } from '../src/quality.js';
let bad = 0; const v = makeVillage(), walk = makeWalk(v), { pads, stairs } = getSites();
for (const [name, q] of Object.entries(TIERS)) {
  // drawn ground: the coarse mesh, or the fine patch where one lies on top
  const g = makeGround(q.grid), coarse = g.userData.heightOn, reach = patchReach(q.grid), on = (x, z) => (siteMask(x, z, reach) > 0.04 && terraceMask(x, z) <= 0.5 ? Math.max(coarse(x, z), heightAt(x, z)) : coarse(x, z));
  // 1. coarse hillside must stay below the fine ground of hill places
  let poke = 0, n = 0, worst = 0; const test = (x, z) => { n++; const e = coarse(x, z) - heightAt(x, z); if (e > (siteMask(x, z) > 0.99 ? 0.03 : 0.35)) { poke++; worst = Math.max(worst, e); } };
  for (const p of pads) if (p.hill) for (let a = -p.r - 9; a <= p.r + 9; a += 0.5) for (let b = -p.r - 9; b <= p.r + 9; b += 0.5) if (Math.hypot(a, b) < p.r + 9) test(p.x + a, p.z + b);
  for (const s of stairs) for (let a = 0; a <= s.len; a += 0.5) for (const b of [-2, -1, 0, 1, 2]) test(s.x0 + s.ux * a - s.uz * b, s.z0 + s.uz * a + s.ux * b);
  // the terrace mesh must stay off the sites as well
  const P = makeTerraces(q.terrace).geometry.attributes.position.array; let field = 0, high = 0;
  const near = (x, z) => pads.some((p) => p.hill && Math.hypot(x - p.x, z - p.z) < p.r + 1.5) || stairs.some((s) => { const a = (x - s.x0) * s.ux + (z - s.z0) * s.uz; return a > 0 && a < s.len && Math.abs((x - s.x0) * s.uz - (z - s.z0) * s.ux) < s.w / 2 + 0.3; });
  for (let i = 0; i < P.length; i += 9) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [0.5, 0], [0, 0.5], [0.5, 0.5], [0.33, 0.33]]) {
    const c = 1 - a - b, at = (k) => P[i + k] * c + P[i + 3 + k] * a + P[i + 6 + k] * b, x = at(0), z = at(2); if (!near(x, z)) continue; const e = at(1) - walk.groundAt(x, z); if (e > 0.03) { field++; high = Math.max(high, e); }
  }
  // 2. on level ground: spots and lanes
  const gap = []; for (const p of PLACES) for (const s of p.spots) { const w = spotAt(p, s), y = walk.groundAt(w.x, w.z); if (y > heightAt(w.x, w.z) + 0.01) continue; gap.push([Math.abs(on(w.x, w.z) - y), `${p.id}/${s.id}`]); }
  const lane = []; for (const L of LANES) { const P = L.pts ?? L; for (let k = 0; k + 1 < P.length; k++) for (let t = 0; t < 1; t += 0.05) { const x = P[k][0] + (P[k + 1][0] - P[k][0]) * t, z = P[k][1] + (P[k + 1][1] - P[k][1]) * t; if (terraceMask(x, z) > 0.5 || walk.groundAt(x, z) > heightAt(x, z) + 0.01) continue; lane.push(Math.abs(on(x, z) - heightAt(x, z))); } }
  gap.sort((a, b) => b[0] - a[0]); lane.sort((a, b) => b - a);
  const ok = poke === 0 && field === 0 && gap[0][0] <= 0.1 && lane[0] <= 0.25;      // the character is drawn with walk.feetAt, so this only bounds how far rules and picture may differ
  if (!ok) bad++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}: hill ground pokes through at ${poke} of ${n} points (worst ${worst.toFixed(2)} m), terraces at ${field} (worst ${high.toFixed(2)} m); open spots off by at most ${gap[0][0].toFixed(2)} m (${gap[0][1]}); lanes off by at most ${lane[0]?.toFixed(2)} m, middle value ${lane[lane.length >> 1]?.toFixed(3)} m`);
}
process.exit(bad ? 1 : 0);
