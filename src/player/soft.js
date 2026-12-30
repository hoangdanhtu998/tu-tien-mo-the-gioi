// High-Craft Donghua Cloth & Hair Physics Solver (Multi-Iteration Verlet + Centrifugal Turn Flare + 3-Octave Turbulent Wind).
// Fixed step, deterministic time t (no Date.now, no Math.random). Zero tearing, zero jitter.
import { GAIT, SOFT } from '../timing.js';

const DT = GAIT.tick, TAU = Math.PI * 2, MAX = 64;
//            pullTop, pullBot, airDrag, windGain, gravityLean, aeroLift, flareGain
const KIND = {
  skirt:  [0.16, 0.042, 0.085, 0.85, 0.32, 0.28, 1.35],
  hair:   [0.11, 0.022, 0.055, 1.15, 0.72, 0.22, 1.15],
  lock:   [0.09, 0.022, 0.060, 1.25, 0.70, 0.24, 1.05],
  scarf:  [0.08, 0.016, 0.065, 1.85, 0.50, 0.55, 1.65],
  tail:   [0.09, 0.018, 0.060, 1.45, 0.65, 0.42, 1.50],
  ribbon: [0.07, 0.012, 0.055, 2.25, 0.35, 0.72, 1.85],
  cape:   [0.11, 0.024, 0.075, 1.45, 0.48, 0.48, 1.60],
  sleeve: [0.15, 0.045, 0.070, 0.95, 0.55, 0.34, 1.25],
};
// How freely the lower rows hang from the row above instead of snapping back to bind pose
const HANG = { ribbon: 0.94, scarf: 0.58, cape: 0.52, sleeve: 0.56, tail: 0.48, hair: 0.38, lock: 0.34, skirt: 0.28 };

// Body collision capsules: [boneA, ptA, boneB, ptB, radius]
const HARD = [
  [2, [0, 1.36, -0.01], 0, [0, 0.98, 0], 0.120],
  [3, [0, 1.66, -0.012], 3, [0, 1.61, -0.012], 0.098],
  [8, [0.09, 0.86, 0], 8, [0.09, 0.50, 0], 0.076],
  [11, [-0.09, 0.86, 0], 11, [-0.09, 0.50, 0], 0.076],
  [9, [0.09, 0.47, 0], 9, [0.09, 0.12, 0], 0.058],
  [12, [-0.09, 0.47, 0], 12, [-0.09, 0.12, 0], 0.058],
];

export function makeSoft(groups, bones, uSoft) {
  const L = [], total = groups.reduce((n, g) => n + g.rows * g.cols, 0);
  if (total > MAX) throw new Error(`${total} soft points, room for ${MAX}`);
  for (const g of groups) {
    const [a, b, drag, wind, lean, lift, flare] = KIND[g.kind] ?? KIND.skirt;
    g.pts.forEach((q, i) => {
      const row = Math.floor(i / g.cols), col = i % g.cols;
      const k = row ? (row - 1) / Math.max(1, g.rows - 1) : 0;
      const kPow = k * k;
      L.push({
        rest: q.slice(0, 3), bi: q.slice(3, 7), bw: q.slice(7, 11),
        row, col, k, g, out: row ? g.at + (row - 1) * g.cols + col : -1,
        pull: a + (b - a) * Math.pow(k, 0.78),
        drag,
        wind: wind * (0.35 + 0.85 * k),
        lean,
        lift: lift * (0.25 + 0.75 * k),
        flare: flare * (0.20 + 0.80 * kPow),
        hang: row ? (HANG[g.kind] ?? 0) * (0.45 + 0.55 * k) : 0,
        up: null, side: null,
        p: [0, 0, 0], o: [0, 0, 0], to: [0, 0, 0], was: [0, 0, 0], vel: [0, 0, 0], tip: [0, 0, 0],
      });
    });
    const base = L.length - g.pts.length;
    g.pts.forEach((_, i) => {
      const n = L[base + i];
      if (n.row) n.up = L[base + i - g.cols];
      if (g.cols > 1 && n.row && (g.wrap || n.col + 1 < g.cols)) n.side = L[base + n.row * g.cols + (n.col + 1) % g.cols];
    });
  }

  const spot = (out, p, i, m) => {
    const e = m.elements;
    out[0] += i * (e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12]);
    out[1] += i * (e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13]);
    out[2] += i * (e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14]);
  };
  const hard = HARD.map(([i, a, j, b, r]) => ({ i, a, j, b, r, A: [0, 0, 0], B: [0, 0, 0] }));
  let fresh = true, prevYaw = 0, spinVel = 0;
  const hipPos = [0, 0, 0];

  function aim() {
    for (const n of L) {
      n.was[0] = n.to[0]; n.was[1] = n.to[1]; n.was[2] = n.to[2];
      n.to[0] = n.to[1] = n.to[2] = 0;
      n.tip[0] = n.tip[1] = n.tip[2] = 0;
      for (let k = 0; k < 4; k++) if (n.bw[k] > 0) {
        spot(n.to, n.rest, n.bw[k], bones[n.bi[k]]);
        const e = bones[n.bi[k]].elements;
        n.tip[0] -= n.bw[k] * e[4]; n.tip[1] -= n.bw[k] * e[5]; n.tip[2] -= n.bw[k] * e[6];
      }
    }
    for (const h of hard) {
      h.A[0] = h.A[1] = h.A[2] = h.B[0] = h.B[1] = h.B[2] = 0;
      spot(h.A, h.a, 1, bones[h.i]); spot(h.B, h.b, 1, bones[h.j]);
    }
    // Extract torso yaw angular velocity for real centrifugal silk flare on turns/spins!
    const e0 = bones[0].elements;
    hipPos[0] = e0[12]; hipPos[1] = e0[13]; hipPos[2] = e0[14];
    const yaw = Math.atan2(e0[8], e0[10]);
    if (fresh) { prevYaw = yaw; spinVel = 0; }
    else {
      let dy = yaw - prevYaw;
      if (dy > Math.PI) dy -= TAU;
      if (dy < -Math.PI) dy += TAU;
      spinVel = spinVel * 0.65 + (dy / DT) * 0.35;
      prevYaw = yaw;
    }
  }

  const reach = (h, p, q) => {
    const x = h.B[0] - h.A[0], y = h.B[1] - h.A[1], z = h.B[2] - h.A[2];
    const k = Math.min(1, Math.max(0, ((p[0] - h.A[0]) * x + (p[1] - h.A[1]) * y + (p[2] - h.A[2]) * z) / Math.max(1e-9, x * x + y * y + z * z)));
    q[0] = p[0] - h.A[0] - x * k; q[1] = p[1] - h.A[1] - y * k; q[2] = p[2] - h.A[2] - z * k;
    return Math.hypot(q[0], q[1], q[2]);
  };

  const T = [0, 0, 0], Q = [0, 0, 0];

  function one(f, t, floor, blow) {
    // 3-Octave Turbulent Mountain Wind (steady flow + rolling gust + cross-eddy)
    const g1 = Math.sin(t * TAU / SOFT.gust);
    const g2 = Math.sin(t * TAU / (SOFT.gust * 2.3) + 1.3);
    const g3 = Math.cos(t * 2.4 + 0.7);
    const gust = blow * (0.62 + 0.28 * g1 + 0.18 * g1 * g2 + 0.10 * g3);
    const bearing = 0.68 + 0.45 * Math.sin(t * 0.27) + 0.18 * Math.cos(t * 0.63);
    const wx = Math.sin(bearing) * gust, wz = Math.cos(bearing) * gust;
    const centMag = Math.min(2.8, Math.abs(spinVel) * 0.34);

    for (const n of L) {
      for (let a = 0; a < 3; a++) T[a] = n.was[a] + (n.to[a] - n.was[a]) * f;
      const p = n.p, o = n.o;
      if (!n.row) { p[0] = T[0]; p[1] = T[1]; p[2] = T[2]; continue; }

      const h = n.hang;
      if (h) {
        const u = n.up, l = Math.hypot(n.to[0] - u.to[0], n.to[1] - u.to[1], n.to[2] - u.to[2]);
        T[0] += (u.p[0] - T[0]) * h;
        T[1] += (u.p[1] - l - T[1]) * h;
        T[2] += (u.p[2] - T[2]) * h;
      }

      // Traveling spatial silk wave (different phase per column & row so cloth ripples organically!)
      const phase = t * (TAU / SOFT.flutter) * 0.92 - n.row * 0.95 + n.rest[0] * 7.5 + n.col * 0.85;
      const wave1 = Math.sin(phase) * 0.38;
      const wave2 = Math.sin(phase * 1.9 + n.rest[2] * 9.0) * 0.18;
      const flutter = wave1 + wave2;
      const g = 9.8 * DT * DT * n.lean, w = n.wind;

      let vx = p[0] - o[0], vy = p[1] - o[1], vz = p[2] - o[2];
      // Generous smooth velocity cap (0.046m/step) allows dramatic billowing & spin flare without exploding
      {
        const a = vx - n.vel[0], b = vy - n.vel[1], c = vz - n.vel[2], m = Math.hypot(a, b, c);
        if (m > 0.046) { const k = 0.046 / m; vx = n.vel[0] + a * k; vy = n.vel[1] + b * k; vz = n.vel[2] + c * k; }
        n.vel[0] = vx; n.vel[1] = vy; n.vel[2] = vz;
      }
      o[0] = p[0]; o[1] = p[1]; o[2] = p[2];

      // Centrifugal outward flare + tangential lag when the character spins or turns!
      let fx = 0, fy = 0, fz = 0;
      if (centMag > 0.02) {
        const rx = p[0] - hipPos[0], rz = p[2] - hipPos[2], rr = Math.hypot(rx, rz) + 0.08;
        const flareAmt = centMag * centMag * n.flare * DT * DT * 2.2;
        fx += (rx / rr) * flareAmt;
        fz += (rz / rr) * flareAmt;
        fy += Math.min(0.008, flareAmt * 0.45);
      }

      // Aerodynamic upward silk lift when wind blows across wide sleeves/capes/ribbons
      const aeroY = Math.abs(gust) * n.lift * (0.28 + 0.42 * (0.5 + 0.5 * wave1)) * DT * 0.45;
      const crossWind = wave2 * Math.abs(gust) * w * DT * 0.42;

      p[0] += vx - n.drag * (vx - (wx * w * (1 + flutter) * DT + crossWind)) + (T[0] - p[0]) * n.pull - n.tip[0] * g + fx;
      p[1] += vy - n.drag * (vy - (aeroY + gust * 0.22 * flutter * w * DT)) + (T[1] - p[1]) * n.pull - (1 + n.tip[1]) * g + fy;
      p[2] += vz - n.drag * (vz - (wz * w * (1 + flutter) * DT - crossWind)) + (T[2] - p[2]) * n.pull - n.tip[2] * g + fz;
    }

    // 3 Constraint Relaxation Sub-Iterations (silky smooth drape, zero stretching, clean leg/body collisions!)
    for (let iter = 0; iter < 3; iter++) {
      for (const n of L) {
        if (!n.row) continue;
        const p = n.p;
        // Body capsule pushout on first & last pass
        if (iter !== 1) {
          for (const h of hard) {
            const r = Math.min(h.r + 0.014, reach(h, n.to, Q) * 0.98);
            const d = reach(h, p, Q);
            if (d < r && d > 1e-5) {
              const push = Math.min(r - d, 0.042), k = push / d;
              p[0] += Q[0] * k; p[1] += Q[1] * k; p[2] += Q[2] * k;
              if (iter === 0) { n.o[0] += Q[0] * k * 0.45; n.o[1] += Q[1] * k * 0.45; n.o[2] += Q[2] * k * 0.45; }
            }
          }
        }
        // Vertical thread length constraint (up)
        const u = n.up, len = Math.hypot(n.to[0] - u.to[0], n.to[1] - u.to[1], n.to[2] - u.to[2]);
        const x = p[0] - u.p[0], y = p[1] - u.p[1], z = p[2] - u.p[2], d = Math.hypot(x, y, z) || 1e-6;
        const maxR = iter === 2 ? 1.03 : 1.05;
        const k = Math.min(maxR, Math.max(0.92, d / len)) * len / d;
        p[0] = u.p[0] + x * k; p[1] = u.p[1] + y * k; p[2] = u.p[2] + z * k;
      }
      // Horizontal sheet neighbor constraint (side)
      for (const n of L) if (n.side) {
        const m = n.side, len = Math.hypot(n.to[0] - m.to[0], n.to[1] - m.to[1], n.to[2] - m.to[2]);
        const x = m.p[0] - n.p[0], y = m.p[1] - n.p[1], z = m.p[2] - n.p[2], d = Math.hypot(x, y, z) || 1e-6;
        const want = Math.min(1.22 * len, Math.max(0.80 * len, d)), k = (want / d - 1) * 0.36;
        n.p[0] -= x * k; n.p[1] -= y * k; n.p[2] -= z * k;
        m.p[0] += x * k; m.p[1] += y * k; m.p[2] += z * k;
      }
    }

    // Floor contact with soft sliding
    if (floor !== null) {
      for (const n of L) if (n.row) {
        const lift = Math.min(floor + 0.022, n.to[1]) - n.p[1];
        if (lift > 0) {
          n.p[1] += lift; n.o[1] += lift;
          n.o[0] += (n.p[0] - n.o[0]) * 0.28; n.o[2] += (n.p[2] - n.o[2]) * 0.28;
        }
      }
    }
  }

  /** Advance cloth/hair physics in n fixed steps. floor: ground height or null. blow: wind in m/s. */
  function advance(n, t, { floor = null, blow = 1.4, fold = 0 } = {}) {
    aim();
    const far = L.length && Math.hypot(L[0].to[0] - L[0].was[0], L[0].to[1] - L[0].was[1], L[0].to[2] - L[0].was[2]) > 1.2;
    if (fresh || far) {
      for (const q of L) for (let a = 0; a < 3; a++) { q.p[a] = q.o[a] = q.was[a] = q.to[a]; q.vel[a] = 0; }
      fresh = false;
    }
    for (let k = 1; k <= n; k++) one(k / n, t - (n - k) * DT, floor, blow);
    if (!n) for (const q of L) for (let a = 0; a < 3; a++) { const d = q.to[a] - q.was[a]; q.p[a] += d; q.o[a] += d; }
    for (const q of L) if (q.out >= 0) {
      const s = q.g.kind === 'skirt' || q.g.kind === 'tail' ? 1 - fold : 1;
      uSoft.value[q.out].set((q.p[0] - q.to[0]) * s, (q.p[1] - q.to[1]) * s, (q.p[2] - q.to[2]) * s, 0);
    }
  }

  return { advance, reset() { fresh = true; spinVel = 0; }, points: L };
}
