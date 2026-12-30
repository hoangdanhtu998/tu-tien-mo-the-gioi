// node tests/follow.mjs [tier] [open] : 'open' ignores walls and must FAIL, which proves the check can see them.
// the camera behind a traveller stays above ground, out of walls, and does not jump.
import * as THREE from 'three';
import { PLACES } from '../src/world/place-list.js';
import { openGround } from './ground.mjs';
import { makeRoutes } from '../src/player/route.js';
import { makeMover } from '../src/player/mover.js';
import { makeFollow, solidCells } from '../src/player/follow.js';
import { HOUSES } from '../src/world/layout.js';
import { findSpot } from '../src/player/player.js';
const name = process.argv[2] ?? 'medium', { walk, drawn, village } = openGround(name), routes = makeRoutes(walk), solid = process.argv[3] === 'open' ? new Set() : solidCells(village.mesh.geometry, walk);
const mesh = new THREE.Mesh(village.mesh.geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), cam = new THREE.PerspectiveCamera(50, 16 / 9, 0.5, 100), prev = new THREE.Vector3(), dir = new THREE.Vector3(), head = new THREE.Vector3(), ray = new THREE.Raycaster();
// A small grid of triangles so that each ray looks only at walls near the traveller.
const P = mesh.geometry.attributes.position.array, I = mesh.geometry.index.array, G = new Map(), CELL = 8, v = [0, 1, 2].map(() => new THREE.Vector3()), hit = new THREE.Vector3();
for (let i = 0; i < I.length; i += 3) { const xs = [0, 1, 2].map((k) => P[I[i + k] * 3]), zs = [0, 1, 2].map((k) => P[I[i + k] * 3 + 2]); for (let x = Math.floor(Math.min(...xs) / CELL); x <= Math.floor(Math.max(...xs) / CELL); x++) for (let z = Math.floor(Math.min(...zs) / CELL); z <= Math.floor(Math.max(...zs) / CELL); z++) { const k = `${x},${z}`; (G.get(k) ?? G.set(k, []).get(k)).push(i); } }
const blocked = (a, b) => { dir.copy(b).sub(a); const d = dir.length(); ray.ray.set(a, dir.normalize()); const seen = new Set(); for (const p of [a, b]) for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) for (const i of G.get(`${Math.floor(p.x / CELL) + x},${Math.floor(p.z / CELL) + z}`) ?? []) seen.add(i); for (const i of seen) { v.forEach((q, k) => q.fromArray(P, I[i + k] * 3)); if (ray.ray.intersectTriangle(v[0], v[1], v[2], false, hit) && hit.distanceTo(a) < d) return true; } return false; };
let n = 0, close = 0, hidden = 0, under = 0, jump = 0, where = '', run = 0, longest = 0, at = ''; const worst = new Map();
const order = PLACES.map((p) => p.id); order.push(order[0]);
for (let k = 0; k + 1 < order.length; k++) {
  const m = makeMover(walk, routes, findSpot(order[k]).at), s = m.state, f = makeFollow(walk, solid); f.state.yaw = s.face; f.update(0, s, 1.42, false); f.pose(cam); prev.copy(cam.position); m.go(findSpot(order[k + 1]).at); run = 0;
  for (let i = 0; i < 60 * 300 && m.travelling; i++) {
    m.tick(null); f.update(1 / 60, s, 1.42, true); f.pose(cam); const e = cam.position, step = e.distanceTo(prev) - s.v / 60; n++;
    if (step > jump) { jump = step; where = `${order[k]} -> ${order[k + 1]} at ${s.x.toFixed(0)}, ${s.z.toFixed(0)}`; } prev.copy(e); if (f.tooClose) close++; if (e.y < Math.max(drawn(e.x, e.z), walk.groundAt(e.x, e.z)) + 0.1) under++;
    if (i % 6 === 0) { head.set(s.x, s.y + 1.5, s.z); if (blocked(e, head)) { hidden += 6; run += 0.1; if (run > longest) { longest = run; at = `${order[k]} -> ${order[k + 1]} at ${s.x.toFixed(0)}, ${s.z.toFixed(0)}`; } } else run = 0; }
  }
}
// Standing close to walls and looking every way.
let views = 0, lost = 0, lostAt = ''; { const f = makeFollow(walk, solid); for (const h of HOUSES) for (let a = 0; a < 16; a++) for (const r of [5, 6.5, 8]) { const x = h.x + Math.sin(a * Math.PI / 8) * r, z = h.z + Math.cos(a * Math.PI / 8) * r; if (!walk.canStand(x, z)) continue; const s = { x, z, y: walk.feetAt(x, z), v: 0, face: 0 }; for (let b = 0; b < 12; b++) { Object.assign(f.state, { yaw: b * Math.PI / 6, pitch: b % 2 ? 0.17 : 0.4 }); f.update(0, s, 1.42, false); f.pose(cam); views++; head.set(s.x, s.y + 1.5, s.z); if (blocked(cam.position, head)) { lost++; lostAt = `${x.toFixed(1)}, ${z.toFixed(1)}`; } } } }
const pc = (x) => `${(100 * x / n).toFixed(2)}%`, bad = under > 0 || longest > 1.5 || jump > 0.6 || lost / views > 0.02;
console.log(`${bad ? 'FAIL' : 'PASS'}  ${name}: ${(n / 60).toFixed(0)} s of travel; head behind a wall, roof or post ${pc(hidden)}, longest ${longest.toFixed(1)} s (${at}); camera too near ${pc(close)}; under the ground ${pc(under)}; largest jump beyond the walking speed ${(jump * 100).toFixed(0)} cm a tick (${where}); beside houses ${lost} of ${views} views blocked (${lostAt})`);
process.exit(bad ? 1 : 0);
