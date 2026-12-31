// Maps of the realm, baked once from heightAt(): normals, sky openness, sun horizons, ground use.
import * as THREE from 'three';
import { heightAt, terraceMask, riverDist } from './terrain-height.js';
import { laneDist, houseDist, placeDist, HOUSES } from './layout.js';
import { dataTex } from './textures.js';
import { noise, hash2, clamp, smooth } from './noise.js';

export const MAP_HALF = 1280;
export const LOCAL_HALF = 360;   // finer map of lanes and fields around the village

/** Valley-floor paddies, irregular strips along the river: [kind, shape]. Shape is 0 outside, 0.5 on the bank, 1 inside. */
export function fieldAt(x, z, lane = laneDist(x, z)) {
  const rd = riverDist(x, z); if (Math.abs(rd) < 44 || Math.abs(rd) > 260) return [0, 0];
  const h = heightAt(x, z), house = houseDist(x, z), place = placeDist(x, z); if (h > 9.4 || house < 9 || place < 1 || lane < 1.4 || terraceMask(x, z) > 0.4) return [0, 0];
  const u = rd + 7 * noise(z * 0.013, 3) + 3 * noise(x * 0.03, z * 0.03), v = z + 9 * noise(rd * 0.02, 8) + 4 * noise(x * 0.04, z * 0.04);
  const s = u / 23, ai = Math.floor(s), len = 31 + 12 * hash2(ai, 1, 2), b = v / len + hash2(ai, 9), bi = Math.floor(b), kind = hash2(ai, bi, 11);
  const e = Math.min((s - ai) * 23, (1 - s + ai) * 23, (b - bi) * len, (1 - b + bi) * len), inside = smooth(0.25, 1.5, e + noise(x * 0.22, z * 0.22) * 0.25);
  const a = kind < 0.16 ? 0.5 - 0.5 * inside : 0.5 + 0.5 * inside;       // one field in six lies fallow
  return [kind, Math.min(a, smooth(44, 52, Math.abs(rd)), smooth(9, 13, house), smooth(1, 4, place), smooth(1.4, 3.0, lane), smooth(9.4, 8.4, h))];
}

/** Contact shade at the foot of each house: the ground's openness drops next to its walls, about 4.5 m out. Baked once, no triangles added. */
export function shadeHouses(maps, houses = HOUSES, reach = 7) {
  const n = maps.normalData, S = maps.size, cell = MAP_HALF * 2 / S;
  for (const h of houses) {
    const c = Math.cos(h.turn), s = Math.sin(h.turn), hx = h.d / 2 + 0.35, hz = h.w / 2 + 0.35;   // footprint in the house's own frame, eaves included
    const i0 = Math.max(0, Math.floor((h.x - reach + MAP_HALF) / cell)), i1 = Math.min(S - 1, Math.ceil((h.x + reach + MAP_HALF) / cell));
    const j0 = Math.max(0, Math.floor((h.z - reach + MAP_HALF) / cell)), j1 = Math.min(S - 1, Math.ceil((h.z + reach + MAP_HALF) / cell));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const dx = -MAP_HALF + (i + 0.5) * cell - h.x, dz = -MAP_HALF + (j + 0.5) * cell - h.z;
      const lx = dx * c - dz * s, lz = dx * s + dz * c;           // inverse of the village frame
      const qx = Math.abs(lx) - hx, qz = Math.abs(lz) - hz;
      const dist = Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0);
      if (dist >= reach) continue;
      const t = Math.max(0, dist / reach), f = 0.3 + 0.7 * t * t * (3 - 2 * t);   // 0.3 against the wall, 1 at the reach
      const k = (j * S + i) * 4 + 2; n[k] = n[k] * f;
    }
  }
  maps.normal.needsUpdate = true;
}

export function makeMaps(S) {
  const H = new Float32Array((S + 2) * (S + 2)), cell = MAP_HALF * 2 / S, W = S + 2;
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) H[j * W + i] = heightAt(-MAP_HALF + (i - 0.5) * cell, -MAP_HALF + (j - 0.5) * cell);

  // Horizon angle toward 8 compass directions: scales with map tier so potato/low boots ~7x faster (medium/high 100% unchanged).
  const D = S <= 256 ? 96 : S <= 512 ? 160 : 256, hor = new Float32Array(D * D * 8), dc = MAP_HALF * 2 / D;
  const sample = (x, z) => {
    const u = clamp((x + MAP_HALF) / cell, 0, S), v = clamp((z + MAP_HALF) / cell, 0, S);
    return H[(v + 0.5 | 0) * W + (u + 0.5 | 0)];
  };
  for (let j = 0; j < D; j++) for (let i = 0; i < D; i++) {
    const x = -MAP_HALF + (i + 0.5) * dc, z = -MAP_HALF + (j + 0.5) * dc, h = sample(x, z) + 1;
    for (let q = 0; q < 8; q++) {
      const a = q * Math.PI / 4, cx = Math.cos(a), cz = Math.sin(a); let m = 0;
      for (let s = 12; s < 1900; s *= 1.22) {
        const X = x + cx * s, Z = z + cz * s;
        const y = Math.abs(X) < MAP_HALF && Math.abs(Z) < MAP_HALF ? sample(X, Z) : -1e3;
        const t = (y - h) / s; if (t > m) m = t;
      }
      hor[(j * D + i) * 8 + q] = Math.atan(m) / (Math.PI / 2);
    }
  }
  const h0 = new Uint8Array(D * D * 4), h1 = new Uint8Array(D * D * 4);
  for (let k = 0; k < D * D; k++) for (let q = 0; q < 4; q++) { h0[k * 4 + q] = 255 * hor[k * 8 + q]; h1[k * 4 + q] = 255 * hor[k * 8 + 4 + q]; }

  // RG normal, B openness, A forest floor (filled in by the forest)
  const n = new Uint8Array(S * S * 4), hf = new Uint16Array(S * S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const k = (j + 1) * W + i + 1, dx = (H[k + 1] - H[k - 1]) / (2 * cell), dz = (H[k + W] - H[k - W]) / (2 * cell), l = 1 / Math.hypot(dx, 1, dz);
    const c = (4 * H[k] - H[k - 1] - H[k + 1] - H[k - W] - H[k + W]) / cell;
    const di = Math.min(D - 1, i * D / S | 0), dj = Math.min(D - 1, j * D / S | 0); let o = 0;
    for (let q = 0; q < 8; q++) o += Math.sin(hor[(dj * D + di) * 8 + q] * Math.PI / 2) / 8;
    const p = (j * S + i) * 4;
    n[p] = 255 * (0.5 - dx * l * 0.5); n[p + 1] = 255 * (0.5 - dz * l * 0.5);
    n[p + 2] = 255 * clamp((1 - o * 0.95) * (1 + clamp(c * 0.35, -0.45, 0.12))); n[p + 3] = 0;
    hf[j * S + i] = THREE.DataUtils.toHalfFloat(H[k]);
  }

  // R lane, G field kind, B field water, A field shape (scales with tier: 16x faster on potato, medium/high stays 1024).
  const L = S <= 256 ? 256 : S <= 512 ? 512 : 1024, lm = new Uint8Array(L * L * 4), lc = LOCAL_HALF * 2 / L;
  for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) {
    const x = -LOCAL_HALF + (i + 0.5) * lc, z = -LOCAL_HALF + (j + 0.5) * lc, p = (j * L + i) * 4, lane = laneDist(x, z);
    lm[p] = 255 * smooth(0.9, -0.5, lane + noise(x * 0.22, z * 0.22) * 0.5);
    const [kind, a] = fieldAt(x, z, lane); lm[p + 1] = 255 * kind; lm[p + 2] = kind > 0.66 ? 255 : 0; lm[p + 3] = 255 * a;
  }
  const height = dataTex(hf, S, S, { type: THREE.HalfFloatType, format: THREE.RedFormat, repeat: false, mips: false });
  return {
    normal: dataTex(n, S, S, { repeat: false }), normalData: n, size: S, height,
    hor0: dataTex(h0, D, D, { repeat: false, mips: false }), hor1: dataTex(h1, D, D, { repeat: false, mips: false }),
    local: dataTex(lm, L, L, { repeat: false }),
  };
}
