// The shape of the land. Everything (mesh, trees, houses, water, player) asks heightAt().
import { PLACES, STAIRS } from './place-list.js';
import { noise, fbm, ridged, clamp, mix, smooth, rng } from './noise.js';

export const REALM = 500;                    // half size of the walkable realm
export const VILLAGE = { z0: -78, z1: 84, x0: 34, x1: 128 };   // metres east of the river

export const riverX = (z) => 62 * Math.sin(z * 0.0056 + 0.5) + 24 * Math.sin(z * 0.0137 + 2.1);
const riverSlope = (z) => 62 * 0.0056 * Math.cos(z * 0.0056 + 0.5) + 24 * 0.0137 * Math.cos(z * 0.0137 + 2.1);
const riverCurve = (z) => -62 * 0.0056 ** 2 * Math.sin(z * 0.0056 + 0.5) - 24 * 0.0137 ** 2 * Math.sin(z * 0.0137 + 2.1);
export const riverHalf = (z) => 19 + 3.5 * Math.sin(z * 0.021 + 1) + 2 * Math.sin(z * 0.053);
/** Signed distance from the river centre, positive east. */
export const riverDist = (x, z) => (x - riverX(z)) / Math.sqrt(1 + riverSlope(z) ** 2);

// Named peaks give the skyline a composition that noise alone does not.
const PEAKS = [
  [-150, -1500, 560, 300], [130, -1880, 760, 380], [420, -1420, 470, 260], [-520, -1250, 430, 300],
  [-60, -2600, 820, 520], [820, -900, 400, 340], [-820, -520, 330, 300], [-700, 420, 300, 300],
  [860, 260, 330, 330], [700, 1100, 380, 360], [-760, 1300, 420, 400], [1500, -1700, 640, 500], [-1500, -1500, 600, 520],
];

function base(x, z) {
  const rd = riverDist(x, z), d = Math.abs(rd), side = rd > 0 ? 1 : -1;
  const wx = x + 90 * noise(x * 0.0016 + 5, z * 0.0016), wz = z + 90 * noise(x * 0.0016, z * 0.0016 + 9);
  // Valley floor width, wider at the village, closing to a gorge in the north.
  let floor = 105 + 45 * noise(z * 0.0032, side * 7.7);
  if (side > 0) floor = mix(floor, 150, smooth(260, 60, Math.abs(z)));
  floor *= mix(1, 0.42, smooth(-420, -1000, z));
  const out = Math.max(0, d - floor);
  const rise = smooth(0, 620, out);
  const foot = smooth(0, 200, out);

  const r = ridged(wx * 0.00165, wz * 0.00165, 6);
  const fine = fbm(wx * 0.011, wz * 0.011, 4);
  let h = 2.6 + clamp((d - 20) / 130) * 3.2 + 0.7 * noise(x * 0.02, z * 0.02) * smooth(24, 60, d);
  h += foot * (18 + 20 * noise(wx * 0.004, wz * 0.004)) + out * 0.045;
  h += rise * (60 + 330 * r) * mix(1, 1.25, smooth(0, -1500, z));
  h += foot * fine * mix(5, 34, rise);
  if (rise > 0.12) h += 30 * smooth(0.12, 0.5, rise) * (ridged(wx * 0.0105 + 21, wz * 0.0105, 3) - 0.42);   // gullies every 60 to 120 m

  let p = 0;
  for (const [px, pz, ph, pr] of PEAKS) {
    const q = Math.sqrt(((wx - px) ** 2 + (wz - pz) ** 2) / (pr * pr) + 0.05) - 0.08;
    if (q > 3.2) continue;
    p = Math.max(p, ph * Math.exp(-Math.pow(q, 1.25) * 1.15));
  }
  if (p > 1) {
    const cut = 0.66 + 0.52 * ridged(wx * 0.0034 + 3, wz * 0.0034, 5);
    h += p * cut * smooth(0, 170, out);
  }
  return h;
}

/** River bed and banks, carved last so that erosion never blocks the water. */
function carve(x, z, h) {
  const rd = riverDist(x, z), d = Math.abs(rd), half = riverHalf(z);
  if (d > half + 60) return h;
  const inner = clamp(-riverCurve(z) * Math.sign(rd) * 900, -1, 1);      // +1 on the inside of a bend
  const bar = 9 + 20 * Math.max(0, inner);
  const rough = 0.35 * noise(x * 0.09, z * 0.09) + 0.18 * noise(x * 0.31, z * 0.31);
  if (d < half) { const q = d / half; return -2.7 * (1 - q * q) - 0.12 + rough * (0.6 + q); }
  const b = smooth(half, half + bar, d);
  return mix(-0.12 + rough * 1.6, h, b);
}

/** 0..1, where rice terraces are cut. */
function terraceZone(x, z) {
  const rd = riverDist(x, z);
  const east = smooth(140, 175, rd) * smooth(430, 350, rd) * smooth(-330, -230, z) * smooth(330, 230, z);
  const wr = rd + 60 * noise(x * 0.009, z * 0.009 + 7), wz = z + 70 * noise(x * 0.008 + 13, z * 0.008);     // ragged outline
  const west = smooth(-160, -195, wr) * smooth(-350, -290, wr) * smooth(-230, -150, wz) * smooth(120, 50, wz);
  return Math.max(east, west) * smooth(-0.35, -0.05, noise(x * 0.006 + 40, z * 0.006));
}
export const TERRACE_STEP = 2.1;

// Erosion result, stored as a difference from base().
const N = 512, HALF = 1600, CELL = (HALF * 2) / (N - 1);
let delta = null;
let terrainTier = 'medium';
/** Call before first heightAt() so weak-PC (`potato`) skips the 5.6s synchronous erosion freeze! */
export function setTerrainTier(t) { terrainTier = t || 'medium'; }

function erode() {
  if (terrainTier === 'potato') {
    // Village, river & all 8 pads have lock=0 anyway; skipping distant erosion cuts startup by ~5.5s!
    delta = new Float32Array(N * N);
    return;
  }
  const droplets = terrainTier === 'low' ? 28000 : 130000;
  const maxSteps = terrainTier === 'low' ? 32 : 46;
  const h = new Float32Array(N * N), h0 = new Float32Array(N * N), lock = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = -HALF + i * CELL, z = -HALF + j * CELL, k = j * N + i;
    h[k] = h0[k] = base(x, z);
    lock[k] = smooth(120, 260, Math.abs(riverDist(x, z)));
  }
  const r = rng(4711), R = 2;
  const brush = [];
  let bw = 0;
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    const w = Math.max(0, R + 0.5 - Math.hypot(dx, dy)); if (w > 0) { brush.push([dy * N + dx, w]); bw += w; }
  }
  brush.forEach((b) => { b[1] /= bw; });
  for (let n = 0; n < droplets; n++) {
    let x = 4 + r() * (N - 9), y = 4 + r() * (N - 9), dx = 0, dy = 0, v = 1, water = 1, sed = 0;
    for (let s = 0; s < maxSteps; s++) {
      const i = x | 0, j = y | 0, k = j * N + i, fx = x - i, fy = y - j;
      const a = h[k], b = h[k + 1], c = h[k + N], d = h[k + N + 1];
      const gx = (b - a) * (1 - fy) + (d - c) * fy, gy = (c - a) * (1 - fx) + (d - b) * fx;
      const here = a * (1 - fx) * (1 - fy) + b * fx * (1 - fy) + c * (1 - fx) * fy + d * fx * fy;
      dx = dx * 0.08 - gx * 0.92; dy = dy * 0.08 - gy * 0.92;
      const l = Math.hypot(dx, dy); if (l < 1e-6) break;
      dx /= l; dy /= l; x += dx; y += dy;
      if (x < 4 || y < 4 || x > N - 5 || y > N - 5) break;
      const i2 = x | 0, j2 = y | 0, k2 = j2 * N + i2, ux = x - i2, uy = y - j2;
      const next = h[k2] * (1 - ux) * (1 - uy) + h[k2 + 1] * ux * (1 - uy) + h[k2 + N] * (1 - ux) * uy + h[k2 + N + 1] * ux * uy;
      const dh = next - here;
      const cap = Math.max(-dh, 0.06) * v * water * 5;
      if (sed > cap || dh > 0) {
        const put = dh > 0 ? Math.min(dh, sed) : (sed - cap) * 0.28;
        sed -= put;
        h[k] += put * (1 - fx) * (1 - fy); h[k + 1] += put * fx * (1 - fy); h[k + N] += put * (1 - fx) * fy; h[k + N + 1] += put * fx * fy;
      } else {
        const take = Math.min((cap - sed) * 0.3, -dh);
        for (const [o, w] of brush) h[k + o] -= take * w;
        sed += take;
      }
      v = Math.sqrt(Math.max(0.01, v * v - dh * 0.12)); if (v > 5) v = 5;
      water *= 0.985;
    }
  }
  delta = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, e = Math.min(i, j, N - 1 - i, N - 1 - j) / 28;
    delta[k] = (h[k] - h0[k]) * lock[k] * clamp(e);
  }
}
function deltaAt(x, z) {
  const u = (x + HALF) / CELL, v = (z + HALF) / CELL, i = Math.floor(u), j = Math.floor(v);
  if (i < 0 || j < 0 || i > N - 2 || j > N - 2) return 0;
  const fx = u - i, fy = v - j, k = j * N + i;
  return (delta[k] * (1 - fx) + delta[k + 1] * fx) * (1 - fy) + (delta[k + N] * (1 - fx) + delta[k + N + 1] * fx) * fy;
}

/** The land before people changed it. */
const wild = (x, z) => base(x, z) + deltaAt(x, z);

// ---- places and stairs cut into the land ----
let sites = null;
function layOut() {
  if (!delta) erode();
  const pads = PLACES.map((p) => { const x = riverX(p.z) + p.dx; return { id: p.id, x, z: p.z, r: p.pad, hill: !!p.hill, y: p.pad ? Math.max(3, wild(x, p.z)) : 0 }; });
  const stairs = STAIRS.map((s) => {
    const to = pads.find((p) => p.id === s.to), x0 = riverX(s.from[1]) + s.from[0], z0 = s.from[1], x1 = to.x + s.end[0], z1 = to.z + s.end[1], len = Math.hypot(x1 - x0, z1 - z0);
    return { to: s.to, w: s.w, x0, z0, x1, z1, len, ux: (x1 - x0) / len, uz: (z1 - z0) / len, y0: wild(x0, z0), y1: to.y };
  });
  sites = { pads, stairs };
}
export const getSites = () => { if (!sites) layOut(); return sites; };
/** Calls fn(distance to the site's edge, target height, is it on a hill) for each site near (x, z). */
function nearSites(x, z, fn) {
  const { pads, stairs } = getSites();
  for (const p of pads) { if (!p.r) continue; const dx = x - p.x, dz = z - p.z, q = p.r + 24; if (dx * dx + dz * dz < q * q) fn(Math.hypot(dx, dz) - p.r, p.y, p.hill); }
  for (const s of stairs) {
    const dx = x - s.x0, dz = z - s.z0, a = dx * s.ux + dz * s.uz, b = Math.abs(dx * s.uz - dz * s.ux); if (a < -24 || a > s.len + 24 || b > 26) continue;
    const c = clamp(a, 0, s.len); fn(Math.hypot(b, a - c) - s.w / 2 - 0.5, mix(s.y0, s.y1, c / s.len), true);
  }
}
function shaped(x, z) {
  let h = wild(x, z); nearSites(x, z, (d, y, hill) => { h = mix(h, y, smooth(hill ? 5 : 8, 0.4, d)); }); return h;
}

// ---- rice terraces: a smoothed height, so each step runs unbroken along the hill ----
export const TER = { x0: -520, z0: -340, nx: 217, nz: 137, cell: 5, h: null, m: null };
function cutTerraces() {
  getSites();
  const { x0, z0, nx, nz, cell } = TER; let h = new Float32Array(nx * nz); const m = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) h[j * nx + i] = wild(x0 + i * cell, z0 + j * cell);
  for (let pass = 0; pass < 5; pass++) {
    const o = h.slice();
    for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i; o[k] = h[k] * 0.36 + (h[k - 1] + h[k + 1] + h[k - nx] + h[k + nx]) * 0.16; }
    h = o;
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, x = x0 + i * cell, z = z0 + j * cell; let v = terraceZone(x, z); if (v <= 0) continue;
    v *= smooth(6.5, 9.5, h[k]) * smooth(80, 70, h[k]); nearSites(x, z, (d, y, hill) => { v *= smooth(hill ? 7 : 1, hill ? 13 : 9, d); });
    const s = i && j && i < nx - 1 && j < nz - 1 ? Math.hypot(h[k + 1] - h[k - 1], h[k + nx] - h[k - nx]) / (2 * cell) : 9; m[k] = v * smooth(0.85, 0.6, s);
  }
  TER.h = h; TER.m = m;
}
const grid = (a, x, z) => {
  const u = (x - TER.x0) / TER.cell, v = (z - TER.z0) / TER.cell, i = Math.floor(u), j = Math.floor(v), k = j * TER.nx + i, fx = u - i, fy = v - j;
  return (a[k] * (1 - fx) + a[k + 1] * fx) * (1 - fy) + (a[k + TER.nx] * (1 - fx) + a[k + TER.nx + 1] * fx) * fy;
};
/** 0..1, where rice terraces are cut. */
export function terraceMask(x, z) {
  if (!TER.h) cutTerraces();
  return x <= TER.x0 || z <= TER.z0 || x >= TER.x0 + (TER.nx - 1) * TER.cell - 1 || z >= TER.z0 + (TER.nz - 1) * TER.cell - 1 ? 0 : grid(TER.m, x, z);
}
/** How far the coarse hillside is sunk so that finer pieces laid on top cover it. */
const SINK = 4;
function under(x, z) {
  const m = terraceMask(x, z), h = shaped(x, z); if (m <= 0.5) return [h, 0, h];
  const L = smooth(0.5, 0.82, m), t = grid(TER.h, x, z); return [mix(h, t, L) - SINK * L, Math.floor(t / TERRACE_STEP) * TERRACE_STEP, h];
}
/** Ground height in metres above the water: what feet stand on. */
export function heightAt(x, z) {
  const [g, step] = under(x, z); return carve(x, z, step ? Math.max(g, step) : g);
}
/** 1 where a hill site has its own fine ground, fading to 0 at its edge. */
export function siteMask(x, z, grow = 0) { let m = 0; nearSites(x, z, (d, y, hill) => { if (hill) m = Math.max(m, smooth(8 + grow, 3 + grow, d)); }); return m; }
/** Height of the coarse ground mesh. */
export function landAt(x, z) { return carve(x, z, under(x, z)[0]) - SINK * siteMask(x, z); }
export function slopeAt(x, z, e = 3) {
  return Math.hypot(heightAt(x + e, z) - heightAt(x - e, z), heightAt(x, z + e) - heightAt(x, z - e)) / (2 * e);
}
