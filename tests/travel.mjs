// node tests/travel.mjs [tier] : walk every way between the eight places, tick by tick, without a browser.
import { PLACES } from '../src/world/place-list.js';
import { openGround } from './ground.mjs';
import { makeRoutes } from '../src/player/route.js';
import { makeMover } from '../src/player/mover.js';
import { footAt, strideOf } from '../src/player/gait.js';
import { findSpot, seatFor } from '../src/player/player.js';
import { GAIT } from '../src/timing.js';
const name = process.argv[2] ?? 'medium', { walk } = openGround(name);
let t0 = performance.now(); const routes = makeRoutes(walk), built = performance.now() - t0; let bad = 0, longest = 0, plan = 0, jump = 0, slip = 0, stops = 0, n = 0, metres = 0;
const fail = (m) => { bad++; console.log('FAIL ', m); }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
for (const a of PLACES) for (const b of PLACES) {
  if (a === b) continue; const from = findSpot(a.id).at, to = findSpot(b.id).at, m = makeMover(walk, routes, from), s = m.state; n++;
  t0 = performance.now(); const found = m.go(to); plan = Math.max(plan, performance.now() - t0); if (!found) { fail(`${a.id} -> ${b.id}: no way found`); continue; }
  let y = s.y, k = 0, idle = 0, px = s.x, pz = s.z;
  for (; k < 60 * 400 && (m.travelling || Math.abs(wrap(s.face - to.face)) > 0.03); k++) {
    m.tick(null); jump = Math.max(jump, Math.abs(s.y - y)); y = s.y; metres += Math.hypot(s.x - px, s.z - pz); if (m.travelling && Math.hypot(s.x - px, s.z - pz) < 0.002 && k > 30) idle++; px = s.x; pz = s.z;
    if (!walk.canStand(s.x, s.z)) { fail(`${a.id} -> ${b.id}: inside something at ${s.x.toFixed(1)}, ${s.z.toFixed(1)}`); break; }
    if (s.y < walk.feetAt(s.x, s.z) - 0.6) { fail(`${a.id} -> ${b.id}: under the ground`); break; }
  }
  stops += idle; longest = Math.max(longest, k / 60); const miss = Math.hypot(s.x - to.x, s.z - to.z); if (miss > 0.06) fail(`${a.id} -> ${b.id}: ended ${miss.toFixed(2)} m from the spot after ${(k / 60).toFixed(0)} s`);
}
// a bearing foot must stay where it is on level ground
for (const v of [0.8, GAIT.walk, 3, GAIT.run]) { let ph = 0, x = 0, last = null; for (let k = 0; k < 600; k++) { const f = footAt(ph, v), at = x + f.z; if (f.down && last !== null) slip = Math.max(slip, Math.abs(at - last)); last = f.down ? at : null; x += v / 60; ph += v / 60 / strideOf(v); } }
// sit down and get up again everywhere
let seats = 0; for (const p of PLACES) for (const e of p.spots) { const seat = seatFor(`${p.id}/${e.id}`); if (!seat) continue; seats++; const at = findSpot(`${p.id}/${e.id}`).at, m = makeMover(walk, routes, at); m.sitOn(seat); for (let k = 0; k < 90; k++) m.tick(null); if (m.state.sit !== 1) fail(`${p.id}/${e.id}: did not sit`); m.go(findSpot(p.id === 'tea' ? 'square' : 'tea').at); for (let k = 0; k < 120; k++) m.tick(null); if (m.state.seat || Math.hypot(m.state.x - at.x, m.state.z - at.z) < 0.5) fail(`${p.id}/${e.id}: did not leave the seat`); }
if (jump > 0.12) fail(`feet jump ${jump.toFixed(2)} m in one tick`); if (slip > 0.02) fail(`bearing foot slides ${(slip * 1000).toFixed(0)} mm in one tick`);
console.log(`${bad ? 'FAIL' : 'PASS'}  ${name}: ${n} journeys, ${(metres / 1000).toFixed(1)} km walked, longest ${longest.toFixed(0)} s, halted ${(stops / 60).toFixed(1)} s in all; largest height change in a tick ${(jump * 100).toFixed(1)} cm; bearing foot slides at most ${(slip * 1000).toFixed(1)} mm a tick; ${seats} seats used; lanes with a detour ${routes.gaps.length}; on this PC: network ${built.toFixed(0)} ms, slowest plan ${plan.toFixed(0)} ms`);
process.exit(bad ? 1 : 0);
