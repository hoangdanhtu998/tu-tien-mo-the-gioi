// Where people have shaped the valley: lanes, houses, bridge, fields.
import { riverX, riverHalf, heightAt, getSites } from './terrain-height.js';

import { PLACES } from './place-list.js';

export const BRIDGE_Z = 40;
const R = (dx, z) => [riverX(z) + dx, z];

export const LANES = [
  { w: 1.9, pts: [R(60, -400), R(62, -330), R(66, -210), R(64, -140), R(70, -76), R(66, -30), R(68, 10), R(62, BRIDGE_Z), R(65, 78), R(74, 130), R(70, 230), R(80, 340)] },
  { w: 1.6, pts: [R(30, BRIDGE_Z), R(62, BRIDGE_Z)] },
  { w: 1.5, pts: [R(-28, BRIDGE_Z), R(-52, 30), R(-76, -10), R(-100, -60), R(-104, -140), R(-112, -220), R(-134, -262)] },
  { w: 1.2, pts: [R(66, -27), R(100, -27), R(132, -18), R(152, -12)] },
  { w: 1.1, pts: [R(30, -37), R(66, -37)] },
  { w: 1.3, pts: [R(32, 3), R(68, 3)] },
  { w: 1.2, pts: [R(67, -64), R(104, -64)] },
  { w: 1.2, pts: [R(-100, -62), R(-70, -66)] },
  { w: 1.3, pts: [R(66, 57), R(78, 57), R(98, 55)] },
];

// dx east of the river, z, footprint, floors, facing (radians, 0 faces the river side = west)
export const HOUSES = [
  { dx: 47, z: -46, w: 11, d: 8.4, floors: 2, turn: 0.10 },
  { dx: 46, z: -28, w: 11.5, d: 8.2, floors: 1, turn: 1.50 },
  { dx: 45, z: -8,  w: 12, d: 8.6, floors: 2, turn: 0.07 },
  { dx: 47, z: 13,  w: 11, d: 8.0, floors: 1, turn: 1.64 },
  { dx: 82, z: -37, w: 10, d: 7.8, floors: 1, turn: 0.18 },
  { dx: 84, z: -17, w: 12, d: 9.0, floors: 2, turn: 0.03 },
  { dx: 83, z: 5,   w: 13, d: 8.6, floors: 2, turn: 1.52 },
  { dx: 84, z: 24,  w: 9, d: 7.2, floors: 1, turn: 0.14 },
].map((h) => ({ ...h, x: riverX(h.z) + h.dx, y: 0 }));
for (const h of HOUSES) h.y = heightAt(h.x, h.z);

export function segDist(px, pz, a, b) {
  const vx = b[0] - a[0], vz = b[1] - a[1], t = Math.max(0, Math.min(1, ((px - a[0]) * vx + (pz - a[1]) * vz) / (vx * vx + vz * vz)));
  return Math.hypot(px - a[0] - vx * t, pz - a[1] - vz * t);
}
export function laneDist(x, z) {
  let m = 1e9;
  for (const l of LANES) for (let i = 1; i < l.pts.length; i++) m = Math.min(m, segDist(x, z, l.pts[i - 1], l.pts[i]) - l.w);
  return m;
}
export function houseDist(x, z) {
  let m = 1e9;
  for (const h of HOUSES) m = Math.min(m, Math.hypot(x - h.x, z - h.z) - Math.max(h.w, h.d) * 0.6);
  return m;
}
export const BRIDGE = { z: BRIDGE_Z, x0: riverX(BRIDGE_Z) - riverHalf(BRIDGE_Z) - 11, x1: riverX(BRIDGE_Z) + riverHalf(BRIDGE_Z) + 11, w: 3.4 };

/** Distance to the nearest place or stair, negative inside. */
export function placeDist(x, z) {
  const { pads, stairs } = getSites(); let m = 1e9;
  for (const p of pads) m = Math.min(m, Math.hypot(x - p.x, z - p.z) - (p.r || 5));
  for (const p of PLACES) if (p.arm) { const o = pads.find((e) => e.id === p.id); m = Math.min(m, segDist(x, z, [o.x + p.arm[0], o.z], [o.x + p.arm[1], o.z]) - p.arm[2]); }
  for (const s of stairs) m = Math.min(m, segDist(x, z, [s.x0, s.z0], [s.x1, s.z1]) - s.w / 2 - 0.4);
  return m;
}
