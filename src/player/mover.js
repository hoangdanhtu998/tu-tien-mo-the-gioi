// The character's state, stepped in fixed ticks. No drawing and no clock: the same inputs give the same walk.
import { GAIT } from '../timing.js';
import { STEP_UP } from '../world/walk.js';
import { strideOf } from './gait.js';
import { clamp, mix } from '../world/noise.js';

const DT = GAIT.tick, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function makeMover(walk, routes, start) {
  const s = { x: start.x, z: start.z, y: walk.feetAt(start.x, start.z), face: start.face, v: 0, phase: 0, turnRate: 0, seat: null, sit: 0, t: 0 };
  let old = { ...s }, path = null, leg = 0, end = null, faceTo = null, rising = false, watch = null, tries = 0, waiting = null;

  function go(to) {                                  // to = { x, z, face }
    if (s.seat) { rising = true; waiting = to; return true; }
    const p = routes.find(s, to); if (!p) return false; path = p; leg = 1; end = to; faceTo = null; tries = 0; watch = { x: s.x, z: s.z, n: 0 }; return true;
  }
  const stop = () => { path = null; end = null; waiting = null; };
  function sitOn(seat) { if (s.seat) return; stop(); s.v = 0; s.seat = seat; rising = false; }
  const stand = () => { if (s.seat) rising = true; };
  const left = () => { let d = Math.hypot(path[leg].x - s.x, path[leg].z - s.z); for (let k = leg; k + 1 < path.length && d < 9; k++) d += Math.hypot(path[k + 1].x - path[k].x, path[k + 1].z - path[k].z); return d; };
  const free = (x, z, h) => walk.canStand(x, z) && Math.abs(walk.groundAt(x, z) - h) <= STEP_UP;

  /** One tick. want = { x, z } direction in the world with length 0..1, or null. */
  function tick(want) {
    old = { ...s }; s.t += DT; const pushing = want && Math.hypot(want.x, want.z) > 0.08;
    if (s.seat) {
      if (pushing) { rising = true; waiting = null; }
      s.sit = clamp(s.sit + (rising ? -DT / GAIT.standUp : DT / GAIT.sitDown));
      if (s.sit >= 1 && s.seat.back) { s.x = s.seat.back.x; s.z = s.seat.back.z; s.face = s.seat.back.face; s.y = walk.feetAt(s.x, s.z); s.phase = 0; }
      if (rising && s.sit <= 0) { s.seat = null; rising = false; if (waiting) { const w = waiting; waiting = null; go(w); } } s.v = 0; s.turnRate = 0; return;
    }
    let dir = s.face, speed = 0;
    if (pushing) { stop(); faceTo = null; const m = Math.min(1, Math.hypot(want.x, want.z)); dir = Math.atan2(want.x, want.z); speed = m < 0.6 ? GAIT.walk * Math.max(0.45, m / 0.6) : mix(GAIT.walk, GAIT.run, (m - 0.6) / 0.4); }
    else if (path) {
      while (leg < path.length - 1 && Math.hypot(path[leg].x - s.x, path[leg].z - s.z) < 0.7 && walk.canWalk(s.x, s.z, path[leg + 1].x, path[leg + 1].z)) leg++;
      const p = path[leg], dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz), last = leg === path.length - 1;
      if (last && (d < 0.05 || (d < 0.35 && dx * Math.sin(s.face) + dz * Math.cos(s.face) < 0))) { s.x = p.x; s.z = p.z; s.v = 0; faceTo = end.face; path = null; end = null; }
      else {
        if (!last && d < 0.12) leg++;
        dir = Math.atan2(dx, dz); speed = Math.min(GAIT.run, Math.sqrt(2 * 4.2 * left()) * 0.9 + 0.15);
        if (++watch.n >= 60) { if (Math.hypot(s.x - watch.x, s.z - watch.z) < 0.25) { if (++tries > 3) { stop(); return; } const again = routes.find(s, end); if (again) { path = again; leg = 1; } } watch.x = s.x; watch.z = s.z; watch.n = 0; }
      }
    } else if (faceTo !== null) { dir = faceTo; if (Math.abs(wrap(dir - s.face)) < 0.01) faceTo = null; }

    const diff = wrap(dir - s.face), turn = clamp(diff, -GAIT.turn * DT * (speed ? 1 : 0.45), GAIT.turn * DT * (speed ? 1 : 0.45)); s.face = wrap(s.face + turn); s.turnRate += (turn / DT - s.turnRate) * 0.15;
    const aim = speed * Math.max(0.1, Math.cos(Math.min(Math.abs(diff), 1.5))); s.v += clamp(aim - s.v, -GAIT.slowDown * DT, GAIT.speedUp * DT); if (!speed && s.v < 0.02) s.v = 0;
    if (s.v > 0) {
      const h = walk.groundAt(s.x, s.z); let moved = 0;
      for (const a of [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9, 1.2, -1.2, 1.45, -1.45]) { const m = s.v * DT * Math.cos(a), x = s.x + Math.sin(s.face + a) * m, z = s.z + Math.cos(s.face + a) * m; if (free(x, z, h)) { s.x = x; s.z = z; moved = m; break; } }
      s.v = Math.min(s.v, moved / DT + GAIT.speedUp * DT); s.phase += moved / strideOf(s.v);
    }
    s.y += (walk.feetAt(s.x, s.z) - s.y) * (1 - Math.exp(-DT / 0.085));
  }
  /** State between the last two ticks. */
  function between(k) {
    const o = {}; for (const n of ['x', 'y', 'z', 'v', 'phase', 'turnRate', 'sit', 't']) o[n] = mix(old[n], s[n], k); o.face = old.face + wrap(s.face - old.face) * k; o.seat = s.seat; return o;
  }
  return { state: s, tick, between, go, stop, sitOn, stand, get travelling() { return !!path || !!waiting; }, get path() { return path; } };
}
