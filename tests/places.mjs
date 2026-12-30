// node tests/places.mjs [tier] : can a character reach and use every spot? Runs without a browser.
import { PLACES } from '../src/world/place-list.js';
import { spotAt } from '../src/world/place-build.js';
import { makeVillage } from '../src/world/village.js';
import { plantForest } from '../src/world/forest.js';
import { placeRocks } from '../src/world/details.js';
import { heightAt } from '../src/world/terrain-height.js';
import { makeWalk } from '../src/world/walk.js';
import { onTrack } from '../src/render/camera-path.js';
import { TIERS } from '../src/quality.js';
let bad = 0; const v = makeVillage(), maps = { normalData: new Uint8Array(4 * 64 * 64), size: 64, normal: {} };
for (const [name, q] of Object.entries(TIERS)) {
  if (process.argv[2] && process.argv[2] !== name) continue;
  const { trees } = plantForest({ ...q, clumpStep: 400 }, maps, onTrack, heightAt), walk = makeWalk({ ...v, trees, rocks: placeRocks(q.rocks, v.boulders) });
  const start = spotAt(PLACES[0], PLACES[0].spots[0]), C = 1, key = (i, j) => i * 8192 + j, dist = new Map([[key(0, 0), 0]]), queue = [[0, 0]], at = (i, j) => [start.x + i * C, start.z + j * C];
  for (let n = 0; n < queue.length; n++) { const [i, j] = queue[n], [x, z] = at(i, j), d = dist.get(key(i, j)); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(i + a, j + b); if (dist.has(k) || !walk.canWalk(x, z, ...at(i + a, j + b))) continue; dist.set(k, d + C); queue.push([i + a, j + b]); } }
  const lines = []; let far = 0;
  for (const p of PLACES) for (const s of p.spots) {
    const w = spotAt(p, s), i0 = Math.round((w.x - start.x) / C), j0 = Math.round((w.z - start.z) / C); let best = null;
    if (walk.canStand(w.x, w.z)) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const d = dist.get(key(i0 + a, j0 + b)); if (d !== undefined && (best === null || d < best) && walk.canWalk(...at(i0 + a, j0 + b), w.x, w.z)) best = d; }
    if (best === null) { bad++; lines.push(`FAIL  ${p.id}/${s.id}: ${walk.canStand(w.x, w.z) ? 'cannot be reached' : `cannot stand (room ${walk.room(w.x, w.z).toFixed(2)} m, ground ${walk.groundAt(w.x, w.z).toFixed(2)} m)`}`); } else far = Math.max(far, best);
  }
  console.log(`${lines.length ? 'FAIL' : 'PASS'}  ${name}: ${PLACES.reduce((n, p) => n + p.spots.length, 0) - lines.length} of ${PLACES.reduce((n, p) => n + p.spots.length, 0)} spots reachable on foot, farthest ${far.toFixed(0)} grid metres, ${(queue.length * C * C / 10000).toFixed(1)} ha open to walk`); lines.forEach((l) => console.log(l));
}
process.exit(bad ? 1 : 0);
