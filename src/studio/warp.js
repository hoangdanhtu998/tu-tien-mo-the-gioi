// Putting one face onto another: points, a smooth bend between them, skin colour and edges. Pure functions on plain arrays:
// no page, no clock, nothing leaves the machine. Face-picture coordinates are metres on the bind-pose head seen from the front.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k;

/** The points, in the character's own places. Left and right are those of the picture: L has x < 0. */
export function template(info) {
  const [ex, ey] = info.eye, [ew, h, rise] = info.half, [my, mw] = info.mouth, [bx, by, bl] = info.brow, [lt, ll] = info.lip, [a0, a1, a2] = info.arch, P = {}, two = (id, x, y) => { P[`${id}R`] = [x, y]; P[`${id}L`] = [-x, y]; };
  two('eyeIn', ex - ew * 0.98, ey - rise - 0.0011); two('eyeOut', ex + ew * 0.98, ey + rise + 0.0010); two('eyeTop', ex, ey + h); two('eyeLow', ex, ey - h * 0.46);
  two('browIn', bx + 0.002, by + a0); two('browMid', bx + bl * 0.5, by + a1); two('browOut', bx + bl * 0.97, by + a2);
  P.bridge = [0, ey]; P.noseTip = [0, 1.6035]; two('nostril', 0.0088, 1.5995); P.noseLow = [0, 1.5945];
  two('mouth', mw, my + 0.0013); P.lipTop = [0, my + lt - 0.0006]; P.lipMid = [0, my]; P.lipLow = [0, my - ll];
  P.chin = [0, 1.5425]; two('jaw', 0.0330, 1.5600); two('cheek', 0.0500, 1.5920); two('temple', 0.0560, 1.6500); P.brow0 = [0, 1.6860]; return P;
}
export const NAMES = { eyeIn: 'Khóe mắt trong', eyeOut: 'Khóe mắt ngoài', eyeTop: 'Mí trên', eyeLow: 'Mí dưới', browIn: 'Đầu mày', browMid: 'Giữa mày', browOut: 'Đuôi mày', bridge: 'Sống mũi', noseTip: 'Đầu mũi', nostril: 'Cánh mũi', noseLow: 'Chân mũi', mouth: 'Khóe miệng', lipTop: 'Môi trên', lipMid: 'Giữa hai môi', lipLow: 'Môi dưới', chin: 'Cằm', jaw: 'Góc hàm', cheek: 'Má', temple: 'Thái dương', brow0: 'Đỉnh trán' };
export const nameOf = (id) => { const k = id.replace(/[LR]$/, ''); return NAMES[id] ?? `${NAMES[k]} ${id.endsWith('L') ? 'trái' : 'phải'}`; };
export const LINES = [['browIn', 'browMid', 'browOut'], ['eyeIn', 'eyeTop', 'eyeOut', 'eyeLow', 'eyeIn'], ['jaw', 'cheek', 'temple']].flatMap((l) => ['L', 'R'].map((s) => l.map((p) => p + s))).concat([['bridge', 'noseTip'], ['nostrilL', 'noseLow', 'nostrilR'], ['mouthL', 'lipTop', 'mouthR', 'lipLow', 'mouthL'], ['mouthL', 'lipMid', 'mouthR'], ['jawL', 'chin', 'jawR'], ['templeL', 'brow0', 'templeR']]);
export const FIXED = new Set(['chin', 'jawL', 'jawR', 'cheekL', 'cheekR', 'templeL', 'templeR', 'brow0']);      // the head's own outline
export const twin = (id) => (/[LR]$/.test(id) ? id.slice(0, -1) + (id.endsWith('L') ? 'R' : 'L') : id);

function solve(A, b) {                                       // Gauss with pivoting; b holds several columns
  const n = A.length; for (let i = 0; i < n; i++) {
    let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]]; const d = A[i][i]; if (Math.abs(d) < 1e-12) continue;
    for (let r = i + 1; r < n; r++) { const f = A[r][i] / d; if (!f) continue; for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; for (let c = 0; c < b[r].length; c++) b[r][c] -= f * b[i][c]; }
  }
  for (let i = n - 1; i >= 0; i--) for (let c = 0; c < b[i].length; c++) { let s = b[i][c]; for (let k = i + 1; k < n; k++) s -= A[i][k] * b[k][c]; b[i][c] = Math.abs(A[i][i]) < 1e-12 ? 0 : s / A[i][i]; }
  return b;
}
/** Best straight-line map (turn, stretch, slant, shift) that takes points a to points b. */
export function affine(a, b, turnOnly = false) {
  if (turnOnly) { const n = a.length, m = (l, k) => l.reduce((s, p) => s + p[k], 0) / n, ax = m(a, 0), ay = m(a, 1), bx = m(b, 0), by = m(b, 1); let c = 0, s = 0, q = 0; a.forEach((p, i) => { const x = p[0] - ax, y = p[1] - ay, u = b[i][0] - bx, v = b[i][1] - by; c += x * u + y * v; s += x * v - y * u; q += x * x + y * y; }); c /= q; s /= q; return ([x, y]) => [bx + c * (x - ax) - s * (y - ay), by + s * (x - ax) + c * (y - ay)]; }
  const A = [0, 1, 2].map(() => [0, 0, 0]), B = [0, 1, 2].map(() => [0, 0]); a.forEach((p, i) => { const r = [p[0], p[1], 1]; for (let j = 0; j < 3; j++) { for (let k = 0; k < 3; k++) A[j][k] += r[j] * r[k]; B[j][0] += r[j] * b[i][0]; B[j][1] += r[j] * b[i][1]; } });
  const s = solve(A, B); return ([x, y]) => [s[0][0] * x + s[1][0] * y + s[2][0], s[0][1] * x + s[1][1] * y + s[2][1]];
}
/** The least-bent smooth map through all points (thin plate). */
export function plate(from, to, soften = 1e-5) {
  const n = from.length, cx = from.reduce((s, p) => s + p[0], 0) / n, cy = from.reduce((s, p) => s + p[1], 0) / n, S = 0.05, N = from.map(([x, y]) => [(x - cx) / S, (y - cy) / S]), U = (d) => (d > 1e-12 ? d * Math.log(d) : 0);
  const A = Array.from({ length: n + 3 }, () => new Array(n + 3).fill(0)), b = Array.from({ length: n + 3 }, () => [0, 0]);
  for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) A[i][j] = U((N[i][0] - N[j][0]) ** 2 + (N[i][1] - N[j][1]) ** 2) + (i === j ? soften : 0); A[i][n] = A[n][i] = 1; A[i][n + 1] = A[n + 1][i] = N[i][0]; A[i][n + 2] = A[n + 2][i] = N[i][1]; b[i] = [...to[i]]; }
  const w = solve(A, b); return (x, y) => { const u = (x - cx) / S, v = (y - cy) / S; let p = w[n][0] + w[n + 1][0] * u + w[n + 2][0] * v, q = w[n][1] + w[n + 1][1] * u + w[n + 2][1] * v; for (let i = 0; i < n; i++) { const k = U((u - N[i][0]) ** 2 + (v - N[i][1]) ** 2); p += k * w[i][0]; q += k * w[i][1]; } return [p, q]; };
}

/** Where the features of the finished face lie. src: picture points in pixels or null for the drawn face. like: 0 the character's shape, 1 the picture's. */
export function targets(base, src, like, moved) {
  const T = {}; let own = base;
  if (src) {                                                  // the picture's own proportions, turned upright, scaled and made even on both sides
    const ids = ['eyeInL', 'eyeInR', 'eyeOutL', 'eyeOutR', 'noseLow', 'lipMid', 'chin'], to = affine(ids.map((i) => [src[i][0], -src[i][1]]), ids.map((i) => base[i]), true); own = {};
    for (const id of Object.keys(base)) { const p = to([src[id][0], -src[id][1]]), q0 = twin(id), q = to([src[q0][0], -src[q0][1]]), s = id.endsWith('L') ? -1 : 1; own[id] = q0 === id ? [0, p[1]] : [s * Math.abs(p[0] - q[0]) / 2, (p[1] + q[1]) / 2]; }
  }
  for (const id of Object.keys(base)) { const k = FIXED.has(id) ? 0 : like, m = moved?.[id] ?? [0, 0]; T[id] = [mix(base[id][0], own[id][0], k) + m[0], mix(base[id][1], own[id][1], k) + m[1]]; }
  T.lipMid[1] = clamp(T.lipMid[1], T.lipLow[1] + 0.0008, T.lipTop[1] - 0.0008); return T;
}
/** What the moving face has to know about where eyes, mouth and brows are. */
export function features(T, brow) {
  const I = T.eyeInR, O = T.eyeOutR, y = (I[1] + O[1]) / 2, h = Math.max(0.0025, T.eyeTopR[1] - y); return { eye: [(I[0] + O[0]) / 2, y, Math.max(0.006, (O[0] - I[0]) / 2 / 0.98), h], low: clamp((y - T.eyeLowR[1]) / h, 0.15, 1.6), mouth: [T.lipMid[1], Math.max(0.005, T.mouthR[0]), brow + (T.browInR[1] + T.browMidR[1] - brow * 2) / 2 - 0.0015, (O[1] - I[1]) / 2 - 0.00105] };
}

const lin = new Float32Array(256); for (let i = 0; i < 256; i++) { const c = i / 255; lin[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }
const back = new Uint8ClampedArray(4097); for (let i = 0; i <= 4096; i++) { const c = i / 4096; back[i] = Math.round(255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)); }
const srgb = (x) => back[x <= 0 ? 0 : x >= 1 ? 4096 : (x * 4096 + 0.5) | 0];
export const toLinear = (c) => { const x = clamp(c); return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };

/** Bend the source picture into the face picture. Returns n x n RGBA; alpha 0 where the source has nothing. push: { g, d } a grid of extra shifts in metres. */
export function bend(src, S, T, plane, n, { half = 0, push = null } = {}) {
  const ids = Object.keys(T), map = plate(ids.map((i) => T[i]), ids.map((i) => S[i])), G = 72, gx = new Float32Array((G + 1) ** 2), gy = new Float32Array((G + 1) ** 2), [py, r] = plane, out = new Uint8ClampedArray(n * n * 4), { w, h, data } = src;
  for (let j = 0; j <= G; j++) for (let i = 0; i <= G; i++) { const q = map((i / G * 2 - 1) * r, py + (1 - j / G * 2) * r), k = j * (G + 1) + i; gx[k] = q[0]; gy[k] = q[1]; }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let u = (x + 0.5) / n, v = (y + 0.5) / n; if (push) { const [a, b] = pushAt(push, u, v); u += a / (2 * r); v -= b / (2 * r); } if (half && (u - 0.5) * half < 0) u = 1 - u; u = clamp(u, 0, 0.99999) * G; v = clamp(v, 0, 0.99999) * G;
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * (G + 1) + i, k2 = k + G + 1, sx = (gx[k] * (1 - a) + gx[k + 1] * a) * (1 - b) + (gx[k2] * (1 - a) + gx[k2 + 1] * a) * b - 0.5, sy = (gy[k] * (1 - a) + gy[k + 1] * a) * (1 - b) + (gy[k2] * (1 - a) + gy[k2 + 1] * a) * b - 0.5;
    if (sx < 0 || sy < 0 || sx >= w - 1 || sy >= h - 1) continue; const X = sx | 0, Y = sy | 0, f = sx - X, g = sy - Y, p = (Y * w + X) * 4, q = p + w * 4, o = (y * n + x) * 4, A = (1 - f) * (1 - g), B = f * (1 - g), C = (1 - f) * g, D = f * g;
    for (let c = 0; c < 4; c++) out[o + c] = data[p + c] * A + data[p + 4 + c] * B + data[q + c] * C + data[q + 4 + c] * D;
  }
  return out;
}
export function pushAt({ g, d }, u, v) { const x = clamp(u, 0, 0.9999) * (g - 1), y = clamp(v, 0, 0.9999) * (g - 1), i = x | 0, j = y | 0, a = x - i, b = y - j, k = (j * g + i) * 2, q = k + g * 2, at = (c) => (d[k + c] * (1 - a) + d[k + 2 + c] * a) * (1 - b) + (d[q + c] * (1 - a) + d[q + 2 + c] * a) * b; return [at(0), at(1)]; }

/** 1 on bare skin, 0 on eyes, brows, mouth, nostrils and outside the face. */
function skinAt(T, x, y) {
  const o = Math.hypot(x / 0.052, (y - 1.612) / 0.066); if (o > 1) return 0; const e = T.eyeTopR, b = T.browMidR, m = T.lipMid, q = Math.abs(x), hole = (cx, cy, rx, ry) => smooth(0.8, 1.25, Math.hypot((q - cx) / rx, (y - cy) / ry));
  return (1 - smooth(0.82, 1, o)) * hole(e[0], T.eyeInR[1], 0.024, 0.013) * hole(b[0], b[1], 0.025, 0.008) * hole(0, m[1], T.mouthR[0] + 0.006, 0.011) * hole(0.005, T.noseLow[1] + 0.003, 0.010, 0.007);
}
/** Even out the light on a photograph, bring its skin toward the character's, apply edge-preserving Xianxia portrait beauty, and find its edge. */
export function settle(px, n, T, plane, skin, { flat = 0.65, tone = 0.72, edge = 0.62, top = 0.52, beauty = 0.65 } = {}) {
  const M = 48, [py, r] = plane, sum = [0, 0, 0], lum = new Float32Array(M * M), wt = new Float32Array(M * M); let all = 0;
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    const x = ((i + 0.5) / M * 2 - 1) * r, y = py + (1 - (j + 0.5) / M * 2) * r, k = skinAt(T, x, y); if (k < 0.02) continue; let R = 0, G = 0, B = 0, c = 0; const s = n / M;
    for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) { const o = (((j + (b + 0.5) / 4) * s | 0) * n + ((i + (a + 0.5) / 4) * s | 0)) * 4; if (px[o + 3] < 200) continue; R += lin[px[o]]; G += lin[px[o + 1]]; B += lin[px[o + 2]]; c++; }
    if (!c) continue; R /= c; G /= c; B /= c; const l = 0.2126 * R + 0.7152 * G + 0.0722 * B; lum[j * M + i] = l; wt[j * M + i] = k; sum[0] += R * k; sum[1] += G * k; sum[2] += B * k; all += k;
  }
  if (!all) return { skin: [1, 1, 1], mean: null }; const mean = sum.map((s) => s / all), L = 0.2126 * mean[0] + 0.7152 * mean[1] + 0.0722 * mean[2]; // hair and shadow holes would drag the average down
  for (let k = 0; k < M * M; k++) if (wt[k] && (lum[k] < L * 0.30 || lum[k] > L * 3)) wt[k] = 0;
  const R = 7, K = Array.from({ length: R * 4 + 1 }, (_, i) => Math.exp(-((i - R * 2) ** 2) / (2 * R * R / 4))), blur = (src) => { const tmp = new Float32Array(M * M), o = new Float32Array(M * M); for (const [a, b, dx, dy] of [[src, tmp, 1, 0], [tmp, o, 0, 1]]) for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { let s = 0; for (let d = -R * 2; d <= R * 2; d++) { const x = i + d * dx, y = j + d * dy; if (x >= 0 && y >= 0 && x < M && y < M) s += a[y * M + x] * K[d + R * 2]; } b[j * M + i] = s; } return o; };
  const even = () => { const a = blur(lum.map((l, k) => l * wt[k])), b = blur(wt); return a.map((s, k) => (b[k] > 1e-3 ? s / b[k] : L)); }; let field = even(); for (let k = 0; k < M * M; k++) if (lum[k] < field[k] * 0.72) wt[k] = 0;      // second look without hair
  field = even(); const want = skin.map(toLinear), g = want.map((c, i) => c / mean[i]), gain = g.map((x) => clamp(x, 0.2, 5) ** tone), rest = g.map((x) => clamp((1 / clamp(x, 0.2, 5)) ** (1 - tone), 0.25, 2.2)), hair = clamp(top * 2), cut = clamp(top * 2 - 1), browTop = Math.max(T.browMidR[1], T.browInR[1], T.browOutR[1]) + 0.006, reach = mix(1.0, 0.80, edge), fade = mix(0.08, 0.48, edge);

  // Pass 1: Lighting equalization, skin-tone harmonization, and soft alpha mask
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const o = (y * n + x) * 4, X = ((x + 0.5) / n * 2 - 1) * r, Y = py + (1 - (y + 0.5) / n * 2) * r, d = Math.hypot(X / 0.062, (Y - 1.612) / (Y > 1.612 ? 0.074 : 0.0725)) / (reach + fade * 0.5); if (d > 1 || !px[o + 3]) { px[o + 3] = 0; continue; }
    const u = clamp((x + 0.5) / n * M - 0.5, 0, M - 1.001), v = clamp((y + 0.5) / n * M - 0.5, 0, M - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * M + i, f = (field[k] * (1 - a) + field[k + 1] * a) * (1 - b) + (field[k + M] * (1 - a) + field[k + M + 1] * a) * b, e = clamp(L / Math.max(f, 1e-4), 0.45, 2.4) ** flat;
    const l = 0.2126 * lin[px[o]] + 0.7152 * lin[px[o + 1]] + 0.0722 * lin[px[o + 2]], keep = 1 - hair * smooth(browTop, browTop + 0.004, Y) * (1 - smooth(0.62, 0.84, l / Math.max(f, 1e-4)));      // dark strands on the forehead
    for (let c = 0; c < 3; c++) px[o + c] = srgb(lin[px[o + c]] * e * gain[c]);
    px[o + 3] = 255 * (1 - smooth(1 - fade, 1, d)) * keep * (cut > 0 ? 1 - smooth(1.690 - cut * 0.04, 1.694 - cut * 0.030, Y) : 1);
  }

  // Pass 2: Xianxia Portrait Beauty & Painterly Harmonizer (Edge-Preserving Skin Smooth + Natural Blush/Lip/Eye Clarity)
  if (beauty > 0.01) {
    const rad = Math.max(1, Math.round((n / 256) * 2.5));
    const snap = new Uint8ClampedArray(px);
    const ex = T.eyeTopR[0], ey = (T.eyeInR[1] + T.eyeOutR[1]) * 0.5, ew = Math.max(0.010, (T.eyeOutR[0] - T.eyeInR[0]) * 0.55);
    const my = T.lipMid[1], mw = Math.max(0.014, T.mouthR[0] * 1.05);
    const cy = (ey + my) * 0.5 - 0.004, cx = ex * 1.08;
    const sigma = 26 + beauty * 22;
    const inv2Sig2 = 1 / (2 * sigma * sigma);

    for (let y = 0; y < n; y++) {
      const Y = py + (1 - (y + 0.5) / n * 2) * r;
      for (let x = 0; x < n; x++) {
        const o = (y * n + x) * 4;
        if (snap[o + 3] < 8) continue;
        const X = ((x + 0.5) / n * 2 - 1) * r;
        const qx = Math.abs(X);
        const sk = skinAt(T, X, Y);
        let r0 = snap[o], g0 = snap[o + 1], b0 = snap[o + 2];

        // 2a. Edge-preserving bilateral filter ONLY on bare skin (preserves lashes, iris, brows, lip contours!)
        if (sk > 0.04) {
          let sr = 0, sg = 0, sb = 0, sw = 0;
          for (let dy = -rad; dy <= rad; dy += Math.max(1, rad >> 1)) {
            const yy = clamp(y + dy, 0, n - 1);
            for (let dx = -rad; dx <= rad; dx += Math.max(1, rad >> 1)) {
              const xx = clamp(x + dx, 0, n - 1);
              const q = (yy * n + xx) * 4;
              if (snap[q + 3] < 12) continue;
              const dr = snap[q] - r0, dg = snap[q + 1] - g0, db = snap[q + 2] - b0;
              const w = Math.exp(-(dr * dr + dg * dg + db * db) * inv2Sig2);
              sr += snap[q] * w; sg += snap[q + 1] * w; sb += snap[q + 2] * w; sw += w;
            }
          }
          if (sw > 0) {
            const blend = beauty * 0.78 * sk;
            r0 = mix(r0, sr / sw, blend);
            g0 = mix(g0, sg / sw, blend);
            b0 = mix(b0, sb / sw, blend);
          }
        }

        // 2b. Subtle healthy warm peach-rose cheek blush
        const dCheek = Math.hypot((qx - cx) / 0.022, (Y - cy) / 0.016);
        if (dCheek < 1.0 && sk > 0.2) {
          const bl = (1 - dCheek * dCheek) * (1 - dCheek * dCheek) * beauty * 0.14 * sk;
          r0 = mix(r0, Math.min(255, r0 * 1.10 + 14), bl);
          g0 = mix(g0, g0 * 0.94, bl);
          b0 = mix(b0, b0 * 0.93, bl);
        }

        // 2c. Soft rosy-cinnabar lip clarity & warmth
        const dLip = Math.hypot(qx / mw, (Y - my) / 0.0095);
        if (dLip < 1.0) {
          const lm = (1 - dLip * dLip) * beauty * 0.24;
          r0 = mix(r0, Math.min(255, r0 * 1.12 + 12), lm);
          g0 = mix(g0, g0 * 0.90, lm);
          b0 = mix(b0, b0 * 0.91, lm);
        }

        // 2d. Eye clarity: crisp iris contrast & gentle sclera brightening
        const dEye = Math.hypot((qx - ex) / ew, (Y - ey) / 0.0085);
        if (dEye < 1.0) {
          const em = (1 - dEye * dEye) * beauty * 0.28;
          const lumPx = 0.299 * r0 + 0.587 * g0 + 0.114 * b0;
          const boost = lumPx < 95 ? 0.86 : lumPx > 145 ? 1.07 : 1.0;
          r0 = mix(r0, clamp(r0 * boost, 0, 255), em);
          g0 = mix(g0, clamp(g0 * boost, 0, 255), em);
          b0 = mix(b0, clamp(b0 * boost, 0, 255), em);
        }

        px[o] = r0; px[o + 1] = g0; px[o + 2] = b0;
      }
    }
  }
  return { skin: rest, mean };
}
