// Builds every place and records what a character can stand on (floors) and bump into (blocks).
// Drawing and walking come from the same calls, so they cannot drift apart.
import { PLACES } from './place-list.js';
import { getSites, heightAt } from './terrain-height.js';
import { rng, mix } from './noise.js';

/** Collects floors and blocks given in a place's own frame. */
export function makeSolids() {
  const floors = [], blocks = [];
  const at = (o) => ({
    /** Level or sloping floor on a rectangle; y(x, z) in local metres above the origin. */
    floor: (x0, x1, z0, z1, y) => floors.push({ ...o, r: Math.hypot(Math.max(Math.abs(x0), Math.abs(x1)), Math.max(Math.abs(z0), Math.abs(z1))), at: (x, z) => (x >= x0 && x <= x1 && z >= z0 && z <= z1 ? o.y + (typeof y === 'number' ? y : y(x, z)) : null) }),
    disc: (cx, cz, r, y) => floors.push({ ...o, r: Math.hypot(cx, cz) + r, at: (x, z) => (Math.hypot(x - cx, z - cz) <= r ? o.y + y : null) }),
    wall: (x0, x1, z0, z1) => blocks.push({ ...o, r: Math.hypot(Math.max(Math.abs(x0), Math.abs(x1)), Math.max(Math.abs(z0), Math.abs(z1))), gap: (x, z) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1)) }),
    post: (cx, cz, r) => blocks.push({ ...o, r: Math.hypot(cx, cz) + r, gap: (x, z) => Math.hypot(x - cx, z - cz) - r }),
  });
  return { floors, blocks, frame: (x, y, z, turn) => at({ x, y, z, c: Math.cos(turn), s: Math.sin(turn) }) };
}

/** Turn a spot given in the place's frame into world terms. */
export function spotAt(place, spot) {
  const site = getSites().pads.find((p) => p.id === place.id), c = Math.cos(place.turn), s = Math.sin(place.turn), [x, z] = spot.at;
  return { x: site.x + x * c + z * s, z: site.z - x * s + z * c, face: spot.face + place.turn };
}

/** The seat that belongs to a spot: top of the bench, stool or mat. */
export function seatAt(place, spot) {
  const site = getSites().pads.find((p) => p.id === place.id), c = Math.cos(place.turn), s = Math.sin(place.turn), [x, y, z] = spot.seat;
  return { x: site.x + x * c + z * s, y: site.y + y, z: site.z - x * s + z * c, face: spot.face + place.turn };
}

export function buildPlaces({ frame, face, box, roof, M }, solids) {
  const R = rng(515), herbs = [], boulders = [], TAU = Math.PI * 2;
  const ring = (n, r, a0 = 0) => Array.from({ length: n }, (_, k) => [Math.cos(a0 + k / n * TAU) * r, Math.sin(a0 + k / n * TAU) * r]);
  /** Upright prism over a ring of points, with a top. */
  const prism = (T, pts, y0, y1, m, id = 0.6, cx = 0, cz = 0) => pts.forEach((p, k) => {
    const q = pts[(k + 1) % pts.length], w = Math.hypot(q[0] - p[0], q[1] - p[1]), u = k * w, a = [cx + p[0], cz + p[1]], b = [cx + q[0], cz + q[1]];
    face(T, [b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]], m, id, [[u + w, y0], [u, y0], [u, y1], [u + w, y1]]);
    face(T, [cx, y1, cz], [b[0], y1, b[1]], [a[0], y1, a[1]], [a[0], y1, a[1]], m, id, [[0, 0], q, p, p]);
  });
  const post = (T, x, z, r, y0, y1, m, id = 0.6, n = 8) => prism(T, ring(n, r, 0.39), y0, y1, m, id, x, z);
  const lantern = (T, S, x, z) => { post(T, x, z, 0.32, 0, 0.22, M.stone); post(T, x, z, 0.13, 0.22, 1.0, M.stone); post(T, x, z, 0.30, 1.0, 1.12, M.stone); post(T, x, z, 0.19, 1.12, 1.46, M.window, 0.9, 4); post(T, x, z, 0.40, 1.46, 1.58, M.stone, 0.5, 4); post(T, x, z, 0.16, 1.58, 1.78, M.stone, 0.5, 4); S.post(x, z, 0.32); };
  const jar = (T, S, x, z, r) => { post(T, x, z, r * 0.7, 0, r * 0.5, M.wood, 0.75, 10); post(T, x, z, r, r * 0.5, r * 1.7, M.wood, 0.7, 10); post(T, x, z, r * 0.72, r * 1.7, r * 2.0, M.wood, 0.6, 10); S.post(x, z, r); };
  const bench = (T, S, x0, x1, z0, z1, h = 0.45) => { box(T, x0, x1, h - 0.08, h, z0, z1, M.wood, 0.8); for (const x of [x0 + 0.12, x1 - 0.12]) box(T, x - 0.06, x + 0.06, 0, h - 0.08, z0 + 0.03, z1 - 0.03, M.wood, 0.5); S.wall(x0, x1, z0, z1); };

  const MAKE = {
    square(T, S) {
      prism(T, ring(28, 11), -1.2, 0.10, M.stone, 0.7); S.disc(0, 0, 11, 0.10);
      prism(T, ring(16, 2.3), 0.1, 0.55, M.stone, 0.55); S.post(0, 0, 2.3);            // ring bench round the old tree
      // well under a small roof
      ring(8, 0.95, 0.39).forEach((p, k, a) => { const q = a[(k + 1) % 8], o = 0.72; face(T, [6 + q[0], 0.1, 6 + q[1]], [6 + p[0], 0.1, 6 + p[1]], [6 + p[0], 0.85, 6 + p[1]], [6 + q[0], 0.85, 6 + q[1]], M.stone, 0.6, [[k + 0.7, 0], [k, 0], [k, 0.8], [k + 0.7, 0.8]]);
        face(T, [6 + p[0], 0.85, 6 + p[1]], [6 + p[0] * o, 0.85, 6 + p[1] * o], [6 + q[0] * o, 0.85, 6 + q[1] * o], [6 + q[0], 0.85, 6 + q[1]], M.stone, 0.8, [[0, 0], [0, 0.3], [0.7, 0.3], [0.7, 0]]); face(T, [6 + p[0] * o, 0.2, 6 + p[1] * o], [6 + q[0] * o, 0.2, 6 + q[1] * o], [6 + q[0] * o, 0.85, 6 + q[1] * o], [6 + p[0] * o, 0.85, 6 + p[1] * o], M.stone, 0.3, [[0, 0], [0.5, 0], [0.5, 0.7], [0, 0.7]]); });
      prism(T, ring(8, 0.7, 0.39), 0.1, 0.32, M.wood, 0.42, 6, 6); S.post(6, 6, 0.95);
      for (const s of [-1, 1]) box(T, 5.92, 6.08, 0.1, 2.3, 6 + s * 1.12 - 0.08, 6 + s * 1.12 + 0.08, M.wood, 0.6);
      { const W = solidsFrameShift(T, 6, 0, 6); roof(W, 1.3, 2.9, 2.25, 0.55, 0.35, 0.4); }
      // notice board
      for (const s of [-1, 1]) box(T, -5.6 + s * 1.05 - 0.07, -5.6 + s * 1.05 + 0.07, 0.1, 2.2, -6.55, -6.41, M.wood, 0.55);
      box(T, -6.6, -4.6, 0.85, 1.95, -6.52, -6.44, M.wood, 0.95); for (const [x, y, w, h] of [[-6.3, 1.15, 0.5, 0.62], [-5.65, 1.25, 0.42, 0.5], [-5.1, 1.05, 0.38, 0.7]]) box(T, x, x + w, y, y + h, -6.44, -6.42, M.plaster, 0.4);
      box(T, -6.95, -4.25, 2.2, 2.32, -6.85, -6.11, M.tile, 0.5); box(T, -6.8, -4.4, 2.32, 2.46, -6.6, -6.36, M.tile, 0.4); S.wall(-6.7, -4.5, -6.56, -6.40);
      // stone table and stools
      post(T, 5, -5.4, 0.35, 0.1, 0.78, M.stone); post(T, 5, -5.4, 0.8, 0.78, 0.9, M.stone, 0.7, 12); S.post(5, -5.4, 0.8);
      for (const [x, z] of [[3.75, -5.4], [6.25, -5.4], [5, -4.15], [5, -6.65]]) { post(T, x, z, 0.24, 0.1, 0.52, M.stone); S.post(x, z, 0.22); }
      for (const [x, z] of [[-9.4, -3.2], [-9.4, 5.6], [9.2, -1.5]]) lantern(solidsFrameShift(T, 0, 0.1, 0), S, x, z);
    },
    tea(T, S) {
      box(T, -4.2, 4.2, -1.2, 0.16, -3.4, 3.4, M.stone, 0.6); S.floor(-4.2, 4.2, -3.4, 3.4, 0.16);
      const U = solidsFrameShift(T, 0, 0.16, 0);
      for (const x of [-3.7, 0, 3.7]) for (const z of [-2.95, 2.95]) { if (x === 0 && z > 0) continue; box(U, x - 0.10, x + 0.10, 0, 2.75, z - 0.10, z + 0.10, M.wood, 0.6); S.post(x, z, 0.13); }
      for (const z of [-2.95, 2.95]) box(U, -3.9, 3.9, 2.62, 2.80, z - 0.09, z + 0.09, M.wood, 0.45);
      roof(turned(U), 6.4, 8.6, 2.8, 1.5, 0.7, 0.45);
      box(U, -3.7, 3.7, 0, 2.62, -3.05, -2.97, M.wood, 0.75); S.wall(-3.8, 3.8, -3.1, -2.9);         // plank back wall
      box(U, -2.0, 1.2, 0, 0.95, -1.35, -0.75, M.wood, 0.7); box(U, -2.1, 1.3, 0.95, 1.03, -1.45, -0.65, M.wood, 1.0); S.wall(-2.1, 1.3, -1.45, -0.65);
      for (const x of [-1.5, -1.1, 0.5, 0.95]) post(solidsFrameShift(U, 0, 1.03, 0), x, -1.1, 0.12, 0, 0.26, M.stone, 0.5, 7);
      jar(U, S, 3.2, -2.45, 0.38); jar(U, S, -3.0, -2.3, 0.42); jar(U, S, -2.9, -1.35, 0.30);
      for (const x of [-2.4, 2.4]) { box(T, x - 0.95, x + 0.95, 0.68, 0.76, 5.3, 6.1, M.wood, 0.95); for (const a of [-0.8, 0.8]) for (const b of [5.4, 6.0]) box(T, x + a - 0.05, x + a + 0.05, 0, 0.68, b - 0.05, b + 0.05, M.wood, 0.5); S.wall(x - 0.95, x + 0.95, 5.3, 6.1); bench(T, S, x - 0.85, x + 0.85, 6.55, 6.85); }
      lantern(T, S, -5.0, 4.0);
    },
    landing(T, S) {
      const y = 0.95, x0 = -16.4, x1 = 7;
      for (let x = x0; x < x1; x += 0.36) { const j = (R() - 0.5) * 0.10; box(T, x, x + 0.33, y - 0.07, y + (R() - 0.5) * 0.02, -1.15 + j, 1.15 + j, M.wood, 0.88 + 0.12 * R()); }
      for (const z of [-0.95, 0.95]) box(T, x0, x1, y - 0.24, y - 0.07, z - 0.08, z + 0.08, M.wood, 0.78);
      for (let x = x0 + 0.3; x < 4; x += 3.2) for (const z of [-1.1, 1.1]) { box(T, x - 0.1, x + 0.1, -3.4, y + (x < x0 + 1 || R() < 0.35 ? 0.75 : 0.05), z - 0.1, z + 0.1, M.wood, 0.86); }
      S.floor(x0, x1, -1.12, 1.12, y); S.wall(x0 - 0.3, x0 + 0.05, -1.15, 1.15);
      lantern(solidsFrameShift(T, 0, heightHere(T, 5.6, 2.4), 0), S, 5.6, 2.4);
      // two flat boats, one tied on each side
      for (const [bx, bz, a, s] of [[-13.2, 2.55, 0.06, 1], [-7.5, -2.5, 3.2, 0.92]]) {
        const w0 = T(bx, 0, bz), B = frame(w0[0], 0.02, w0[2], a), hull = (u) => 0.78 * Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.6), 0.6) + 0.06, sheer = (u) => 0.34 + 0.42 * u * u, n = 12;
        for (let k = 0; k < n; k++) {
          const a0 = k / n * 2 - 1, b0 = (k + 1) / n * 2 - 1, X0 = a0 * 3.1 * s, X1 = b0 * 3.1 * s;
          for (const e of [1, -1]) {
            const A = [X0, -0.25, e * hull(a0) * 0.7], Bb = [X1, -0.25, e * hull(b0) * 0.7], Cc = [X1, sheer(b0), e * hull(b0)], D = [X0, sheer(a0), e * hull(a0)], uv = [[X0, 0], [X1, 0], [X1, 0.6], [X0, 0.6]];
            face(B, A, Bb, Cc, D, M.wood, 0.6, uv);
          }
          face(B, [X0, 0.02, hull(a0) * 0.8], [X1, 0.02, hull(b0) * 0.8], [X1, 0.02, -hull(b0) * 0.8], [X0, 0.02, -hull(a0) * 0.8], M.wood, 0.5, [[X0, 0], [X1, 0], [X1, 1], [X0, 1]]);
        }
        for (const x of [-1.2, 0.9]) box(B, x * s - 0.14, x * s + 0.14, 0.26, 0.32, -0.7, 0.7, M.wood, 0.85);
      }
    },
    herbs(T, S) {
      for (const [z, sg] of [[-3.0, -1], [3.0, 1]]) for (const x of [-4.2, 0.2]) {
        const x0 = x - 1.9, x1 = x + 1.9, z0 = z - 0.85, z1 = z + 0.85; box(T, x0, x1, -0.5, 0.34, z0, z1, M.stone, 0.45); box(T, x0 + 0.14, x1 - 0.14, 0.34, 0.37, z0 + 0.14, z1 - 0.14, M.soil, 0.42); S.wall(x0, x1, z0, z1);
        for (let k = 0; k < 46; k++) { const p = T(x0 + 0.3 + R() * 3.2, 0.36, z0 + 0.25 + R() * 1.2); herbs.push([p[0], p[1], p[2], 0.24 + 0.24 * R(), sg > 0 ? 0 : 1]); }
      }
      // fence with an opening to the west, where the lane arrives
      const F = 7.4, G = 5.6, rail = (xa, za, xb, zb) => { const n = Math.max(1, Math.round(Math.hypot(xb - xa, zb - za) / 1.9)); for (let k = 0; k <= n; k++) { const x = mix(xa, xb, k / n), z = mix(za, zb, k / n); box(T, x - 0.06, x + 0.06, -0.6, 1.05, z - 0.06, z + 0.06, M.wood, 0.7); }
        for (const y of [0.42, 0.86]) box(T, Math.min(xa, xb) - 0.04, Math.max(xa, xb) + 0.04, y, y + 0.08, Math.min(za, zb) - 0.04, Math.max(za, zb) + 0.04, M.wood, 0.85); S.wall(Math.min(xa, xb) - 0.05, Math.max(xa, xb) + 0.05, Math.min(za, zb) - 0.05, Math.max(za, zb) + 0.05); };
      rail(-F, -G, F, -G); rail(F, -G, F, G); rail(F, G, -F, G); rail(-F, G, -F, 1.3); rail(-F, -1.3, -F, -G);
      // drying shed
      box(T, 4.4, 7.0, -0.5, 0.12, -4.9, -0.9, M.stone, 0.5); for (const x of [4.6, 6.8]) for (const z of [-4.7, -1.1]) box(T, x - 0.08, x + 0.08, 0.12, 2.3, z - 0.08, z + 0.08, M.wood, 0.6);
      box(T, 6.72, 6.80, 0.12, 2.3, -4.7, -1.1, M.wood, 0.8); box(T, 5.6, 6.7, 0.8, 0.88, -4.5, -1.3, M.wood, 0.9); box(T, 5.6, 6.7, 1.45, 1.53, -4.5, -1.3, M.wood, 0.9); S.wall(4.4, 7.0, -4.9, -0.9);
      roof(solidsFrameShift(T, 5.7, 0, -2.9), 2.4, 4.6, 2.3, 0.85, 0.45, 0.4);
      jar(T, S, 4.6, 4.2, 0.45); jar(T, S, 5.7, 4.5, 0.36);
    },
    array(T, S) {
      prism(T, ring(32, 7.2), -1.4, 0.32, M.stone, 0.5); prism(T, ring(28, 4.7), 0.32, 0.64, M.stone, 0.75); S.disc(0, 0, 7.2, 0.32); S.disc(0, 0, 4.7, 0.64);
      prism(T, ring(16, 0.95), 0.64, 0.86, M.stone, 0.95); S.disc(0, 0, 0.95, 0.86); post(solidsFrameShift(T, 0, 0.86, 0), 0, 0, 0.42, 0, 0.09, M.wood, 0.95, 12);
      for (const [x, z] of ring(4, 3.4)) post(T, x, z, 0.40, 0.64, 0.73, M.wood, 0.9, 12);
      ring(8, 6.1, 0.3927).forEach(([x, z], k) => { const h = 2.5 + 0.35 * (k % 2); post(T, x, z, 0.44, 0.32, 0.58, M.stone); post(T, x, z, 0.27, 0.58, 0.32 + h, M.stone, 0.65); post(T, x, z, 0.40, 0.32 + h, 0.5 + h, M.stone, 0.5); post(T, x, z, 0.2, 0.5 + h, 0.8 + h, M.stone, 0.8, 5); S.post(x, z, 0.44); });
      // inlaid rings and spokes, cut a finger deep, lighter stone
      for (const r of [2.1, 4.25]) ring(40, r).forEach((p, k, a) => { const q = a[(k + 1) % 40], o = (r + 0.12) / r; face(T, [p[0], 0.65, p[1]], [q[0], 0.65, q[1]], [q[0] * o, 0.65, q[1] * o], [p[0] * o, 0.65, p[1] * o].map((v) => v), M.plaster, 0.55, [[0, 1], [0.2, 1], [0.2, 1.1], [0, 1.1]]); });
    },
    cave(T, S) {
      prism(T, ring(10, 2.1), -0.6, 0.18, M.stone, 0.6, 0.6, 0); S.disc(0.6, 0, 2.1, 0.18); post(T, 0.6, 0, 0.42, 0.18, 0.27, M.wood, 0.95, 12);
      for (let x = -6; x < 6.6; x += 1.15) { const w = 0.5 + 0.12 * R(); if (Math.abs(x + 0.5 - 0.6) < 2.4) continue; box(T, x, x + 0.95, -0.5, 0.07, -w - 0.35, w + 0.35, M.stone, 0.4 + 0.5 * R()); }
      // rock-cut door: jambs, lintel, dark passage behind
      box(T, -6.8, -6.0, -0.6, 3.1, -2.0, -1.2, M.stone, 0.55); box(T, -6.8, -6.0, -0.6, 3.1, 1.2, 2.0, M.stone, 0.55); box(T, -6.95, -5.8, 3.1, 3.75, -2.35, 2.35, M.stone, 0.6); box(T, -6.7, -5.5, 3.75, 3.95, -2.6, 2.6, M.tile, 0.5);
      // two leaves of dark stone, shut; a sunk ring across the seam
      for (const s of [-1, 1]) { box(T, -6.72, -6.5, -0.4, 3.1, s < 0 ? -1.2 : 0.02, s < 0 ? -0.02 : 1.2, M.slab, 0.5); ring(12, 0.55).forEach((p, k, a) => { const q = a[(k + 1) % 12]; if ((p[0] + q[0]) * s <= 0) return; const v = (e, o) => [-6.48, 1.45 + e[1] * o, e[0] * o]; face(T, v(p, 1), v(p, 0.84), v(q, 0.84), v(q, 1), M.stone, 0.9, [[0, 0], [0, 0.1], [0.3, 0.1], [0.3, 0]]); }); }
      box(T, -9.5, -6.75, -0.4, 3.3, -1.3, 1.3, M.stone, 0.1); S.wall(-10, -5.95, -12, 12);
      for (const z of [-2.9, 2.9]) lantern(T, S, -4.6, z);
      const rock = (x, y, z, s) => { const p = T(x, y, z); boulders.push([p[0], p[1], p[2], s]); if (x > -6 + s) S.post(x, z, s * 0.85); };
      for (const [x, y, z, s] of [[-9.4, 1.4, -5.2, 4.3], [-9.6, 1.2, 5.4, 4.5], [-10.8, 6.0, -1.8, 4.6], [-11.2, 5.6, 3.0, 4.2], [-8.3, 0.4, -9.6, 3.1], [-8.6, 0.6, 9.8, 3.3], [-13.4, 8.6, 0.6, 5.2], [-6.9, 0.2, 4.0, 1.5], [-6.7, 0.1, -3.9, 1.4], [5.4, 0.1, -6.0, 0.9], [2.2, 0.0, 7.4, 1.2]]) rock(x, y, z, s);
    },
    pavilion(T, S) {
      const hex = (r) => ring(6, r, Math.PI / 6); prism(T, hex(5.0), -2.6, 0.24, M.stone, 0.5); prism(T, hex(4.4), 0.24, 0.48, M.stone, 0.7); S.disc(0, 0, 4.45, 0.24); S.disc(0, 0, 3.95, 0.48);
      const P = hex(3.55); P.forEach(([x, z], k) => { const q = P[(k + 1) % 6]; post(T, x, z, 0.26, 0.48, 0.66, M.stone); post(T, x, z, 0.15, 0.66, 3.35, M.wood, 0.55); S.post(x, z, 0.22);
        const beam = (y0, y1, t, m, id, a = 0, b = 1) => { const px = mix(x, q[0], a), pz = mix(z, q[1], a), qx = mix(x, q[0], b), qz = mix(z, q[1], b), l = Math.hypot(qx - px, qz - pz), nx = (qz - pz) / l * t, nz = -(qx - px) / l * t, c = [[px + nx, pz + nz], [qx + nx, qz + nz], [qx - nx, qz - nz], [px - nx, pz - nz]];
          c.forEach((e, i) => { const f = c[(i + 1) % 4], w = Math.hypot(f[0] - e[0], f[1] - e[1]); face(T, [e[0], y0, e[1]], [f[0], y0, f[1]], [f[0], y1, f[1]], [e[0], y1, e[1]], m, id, [[0, y0], [w, y0], [w, y1], [0, y1]]); }); face(T, [c[3][0], y1, c[3][1]], [c[2][0], y1, c[2][1]], [c[1][0], y1, c[1][1]], [c[0][0], y1, c[0][1]], m, id, [[0, 0], [l, 0], [l, t], [0, t]]); };
        beam(3.05, 3.35, 0.08, M.wood, 0.5);
        const mx = (x + q[0]) / 2; if (mx < -2.5) return;                          // open side, toward the stairs
        beam(0.88, 0.96, 0.24, M.wood, 0.85); beam(0.48, 0.88, 0.05, M.wood, 0.5, 0.06, 0.94); beam(1.28, 1.36, 0.05, M.wood, 0.7);
        for (const t of [0.16, 0.33, 0.5, 0.67, 0.84]) S.post(mix(x, q[0], t), mix(z, q[1], t), 0.28); });
      const prof = [[5.1, 3.30], [4.3, 3.52], [3.2, 4.0], [2.0, 4.72], [0.9, 5.6], [0.14, 6.35]];
      for (let k = 0; k < 6; k++) for (let j = 0; j + 1 < prof.length; j++) {
        const a = Math.PI / 6 + k / 6 * TAU, b = a + TAU / 6, lift = (r) => (r > 4 ? (r - 4) * 0.42 : 0), p = (g, [r, y], e) => [Math.cos(g) * r, y + (e ? lift(r) : 0), Math.sin(g) * r];
        const m = (g1, g2, q) => { const u = p(g1, q, true), v = p(g2, q, true); return [(u[0] + v[0]) / 2, q[1], (u[2] + v[2]) / 2]; }, lo = prof[j], hi = prof[j + 1], w0 = lo[0] / 2, w1 = hi[0] / 2;
        face(T, m(a, b, lo), p(a, lo, true), p(a, hi, true), m(a, b, hi), M.tile, 0.45, [[0, 6 - lo[0]], [-w0, 6 - lo[0]], [-w1, 6 - hi[0]], [0, 6 - hi[0]]]);
        face(T, p(b, lo, true), m(a, b, lo), m(a, b, hi), p(b, hi, true), M.tile, 0.45, [[w0, 6 - lo[0]], [0, 6 - lo[0]], [0, 6 - hi[0]], [w1, 6 - hi[0]]]);
      }
      post(T, 0, 0, 0.24, 6.3, 6.6, M.tile, 0.5); post(T, 0, 0, 0.13, 6.6, 7.1, M.tile, 0.5);
      post(T, 0, 0, 0.26, 0.48, 1.16, M.stone); post(T, 0, 0, 0.62, 1.16, 1.26, M.stone, 0.7, 12); S.post(0, 0, 0.62);
      post(T, 2.4, 0, 0.36, 0.48, 0.55, M.wood, 0.95, 12);
    },
    gate(T, S) {
      box(T, -7.4, 7.4, -1.2, 0.14, -4.2, 4.2, M.stone, 0.55); box(T, -6.9, 6.9, 0.14, 0.42, -2.6, 2.6, M.stone, 0.7); S.floor(-7.4, 7.4, -4.2, 4.2, 0.14); S.floor(-6.9, 6.9, -2.6, 2.6, 0.42);
      const U = solidsFrameShift(T, 0, 0.42, 0);
      for (const [x, h] of [[-5.4, 5.0], [-2.3, 6.9], [2.3, 6.9], [5.4, 5.0]]) {
        box(U, x - 0.62, x + 0.62, 0, 0.75, -1.05, 1.05, M.stone, 0.6); box(U, x - 0.32, x + 0.32, 0.75, h, -0.32, 0.32, M.stone, 0.75); S.wall(x - 0.62, x + 0.62, -1.05, 1.05);
        for (const s of [-1, 1]) face(U, [x - 0.16, 0.75, s * 1.0], [x + 0.16, 0.75, s * 1.0], [x + 0.16, 2.1, s * 0.32], [x - 0.16, 2.1, s * 0.32], M.stone, 0.5, [[0, 0], [0.3, 0], [0.3, 1.5], [0, 1.5]]);
      }
      const beam = (x0, x1, y0, y1, t, m, id) => box(U, x0, x1, y0, y1, -t, t, m, id);
      beam(-2.3, 2.3, 4.3, 4.75, 0.2, M.stone, 0.7); beam(-2.6, 2.6, 6.1, 6.6, 0.24, M.stone, 0.7); beam(-1.5, 1.5, 4.9, 5.95, 0.10, M.wood, 0.42);  // the board stays blank until the owner names it
      for (const s of [-1, 1]) { const a = s < 0 ? -5.7 : 2.3, b = s < 0 ? -2.3 : 5.7; beam(a, b, 3.1, 3.5, 0.17, M.stone, 0.65); beam(a, b, 4.4, 4.85, 0.2, M.stone, 0.65); beam(a + 0.5, b - 0.5, 3.5, 4.4, 0.06, M.plaster, 0.4); }
      roof(turned(U), 1.5, 6.0, 6.95, 0.75, 0.55, 0.5); for (const s of [-1, 1]) roof(turned(solidsFrameShift(U, s * 4.1, 0, 0)), 1.3, 3.8, 5.05, 0.6, 0.45, 0.5);
      box(T, 7.3, 9.1, -0.4, 0.45, 3.0, 3.9, M.stone, 0.5); box(T, 7.6, 8.8, 0.45, 2.6, 3.28, 3.62, M.stone, 0.95); box(T, 7.45, 8.95, 2.6, 2.85, 3.18, 3.72, M.stone, 0.6); S.wall(7.3, 9.1, 3.0, 3.9);
      for (const x of [-3.6, 3.6]) for (const z of [6.2, 10.4]) lantern(T, S, x, z);
    },
  };
  /** Same frame, moved. */
  function solidsFrameShift(T, dx, dy, dz) { return (x, y, z) => T(x + dx, y + dy, z + dz); }
  /** Quarter turn, so a roof's ridge runs along local x. */
  function turned(T) { return (x, y, z) => T(z, y, -x); }
  function heightHere(T, x, z) { const p = T(x, 0, z); return heightAt(p[0], p[2]) - p[1]; }

  const { pads, stairs } = getSites();
  for (const p of PLACES) { const s = pads.find((q) => q.id === p.id); MAKE[p.id](frame(s.x, s.y, s.z, p.turn), solids.frame(s.x, s.y, s.z, p.turn)); }
  // stone stairs with a landing every eighteen steps
  for (const s of stairs) {
    const turn = Math.atan2(-s.uz, s.ux), T = frame(s.x0, 0, s.z0, turn), S = solids.frame(s.x0, 0, s.z0, turn), y1 = s.y1 + 0.02, n = Math.ceil((y1 - s.y0) / 0.29), rests = Math.floor(n / 18), tread = (s.len - rests * 1.4) / n; let x = 0; const steps = [];
    for (let k = 0; k < n; k++) { const w = tread + (k % 18 === 17 && rests ? 1.4 : 0), x1 = Math.min(s.len + 0.6, x + w), y = s.y0 + (k + 1) / n * (y1 - s.y0); steps.push([x, x1, y]); box(T, x, x1 + 0.05, y - 0.75, y, -s.w / 2 + (R() - 0.5) * 0.08, s.w / 2 + (R() - 0.5) * 0.08, M.stone, 0.45 + 0.5 * R()); x = x1; }
    S.floor(0, s.len + 0.6, -s.w / 2, s.w / 2, (q) => { for (const e of steps) if (q < e[1]) return e[2]; return steps.at(-1)[2]; });
  }
  return { herbs, boulders };
}
