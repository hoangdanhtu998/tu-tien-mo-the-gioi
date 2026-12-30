// Textures computed at start-up from seeded noise. No image files.
import * as THREE from 'three';
import { noise, fbm, rng, hash2, clamp, smooth } from './noise.js';

function dataTex(data, w, h, { type = THREE.UnsignedByteType, format = THREE.RGBAFormat, repeat = true, mips = true } = {}) {
  const t = new THREE.DataTexture(data, w, h, format, type);
  t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  t.generateMipmaps = mips; t.anisotropy = mips ? 8 : 1; t.needsUpdate = true;
  return t;
}

function worley(x, y, p, s) {
  const xi = Math.floor(x), yi = Math.floor(y); let a = 9, b = 9;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const cx = xi + i, cy = yi + j, wx = ((cx % p) + p) % p, wy = ((cy % p) + p) % p;
    const d = Math.hypot(cx + hash2(wx, wy, s) - x, cy + hash2(wx, wy, s + 1) - y);
    if (d < a) { b = a; a = d; } else if (d < b) b = d;
  }
  return [a, b - a];
}

/** tNoise: R broad weathered fbm, G crisp mineral micro-grain, B sharp Worley fractures, A pitted cavities. tBump: RG chiseled normal, BA craggy rock normal. */
export function makeNoise(S = 512) {
  const c = new Uint8Array(S * S * 4), b = new Uint8Array(S * S * 4);
  const soft = new Float32Array(S * S), rock = new Float32Array(S * S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const u = i / S, v = j / S, k = j * S + i;
    const r = fbm(u * 4, v * 4, 6, 4);
    const g = fbm(u * 18 + 3, v * 18, 4, 18);
    const micro = (hash2(i, j, 91) - 0.5) * 0.28 + fbm(u * 42, v * 42, 2, 42) * 0.45;
    const wx = u * 8 + 0.42 * fbm(u * 8, v * 8, 3, 8), wy = v * 8 + 0.42 * fbm(u * 8 + 4, v * 8, 3, 8);
    const [f1, edge] = worley(wx, wy, 8, 3), [, e2] = worley(u * 23, v * 23, 23, 8);
    const crack = Math.min(edge * 2.6, 0.72) + 0.28 * Math.min(e2 * 2.8, 1.0);
    const pit = Math.pow(clamp(1 - f1), 1.35);
    soft[k] = r * 0.65 + g * 0.55 + micro * 0.35;
    rock[k] = Math.min(edge * 2.5, 0.55) + 0.32 * Math.min(e2 * 2.2, 0.5) + r * 0.52 + g * 0.36 + micro * 0.28;
    c[k * 4] = 255 * clamp(0.5 + r * 0.82);
    c[k * 4 + 1] = 255 * clamp(0.5 + g * 0.75 + micro * 0.45);
    c[k * 4 + 2] = 255 * clamp(crack);
    c[k * 4 + 3] = 255 * clamp(pit);
  }
  const at = (a, i, j) => a[((j + S) % S) * S + ((i + S) % S)];
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const k = (j * S + i) * 4;
    [soft, rock].forEach((a, q) => {
      const g = q ? 8.5 : 10.5;
      const dx = (at(a, i + 1, j - 1) + 2 * at(a, i + 1, j) + at(a, i + 1, j + 1) - at(a, i - 1, j - 1) - 2 * at(a, i - 1, j) - at(a, i - 1, j + 1)) * 0.25;
      const dy = (at(a, i - 1, j + 1) + 2 * at(a, i, j + 1) + at(a, i + 1, j + 1) - at(a, i - 1, j - 1) - 2 * at(a, i, j - 1) - at(a, i + 1, j - 1)) * 0.25;
      b[k + q * 2] = 255 * clamp(0.5 - dx * g);
      b[k + q * 2 + 1] = 255 * clamp(0.5 - dy * g);
    });
  }
  return { tNoise: dataTex(c, S, S), tBump: dataTex(b, S, S) };
}

/** Leaf atlas, 2x2 cells: broadleaf spray, needle fans, bamboo spray, grass tuft. RGB is brightness, A is coverage. */
export function makeLeaves(S = 512) {
  const cv = document.createElement('canvas'); cv.width = cv.height = S * 2;
  const g = cv.getContext('2d', { willReadFrequently: true });
  const r = rng(5150);
  const cell = (cx, cy, fn) => { g.save(); g.beginPath(); g.rect(cx * S, cy * S, S, S); g.clip(); g.translate(cx * S, cy * S); fn(); g.restore(); };
  const shade = (v, w = 0) => `rgb(${v + w | 0},${v | 0},${v - w | 0})`;
  const leaf = (x, y, a, l, w, v) => {
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = shade(v, 6);
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.45, -w, l, 0); g.quadraticCurveTo(l * 0.45, w, 0, 0); g.fill();
    g.strokeStyle = shade(v * 0.72); g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * 0.92, 0); g.stroke(); g.restore();
  };
  // broadleaf: separate twigs, each with its own leaves, sky between them
  cell(0, 0, () => {
    for (let k = 0; k < 40; k++) {
      const q = k / 40, a = k * 2.399 + r() * 0.8, d = Math.sqrt((k + 0.6) / 40) * S * 0.40, x = S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d * 0.9, dir = a + (r() - 0.5) * 1.6, len = 34 + r() * 34, v = 78 + r() * 92;
      g.strokeStyle = shade(60, 8); g.lineWidth = 2; g.beginPath(); g.moveTo(x - Math.cos(dir) * len, y - Math.sin(dir) * len); g.lineTo(x, y); g.stroke();
      for (let n = 0; n < 11; n++) { const u = n / 10, px = x - Math.cos(dir) * len * u, py = y - Math.sin(dir) * len * u; leaf(px, py, dir + (n % 2 ? 1 : -1) * (0.5 + 0.7 * u) + (r() - 0.5) * 0.7, 26 + r() * 16, 7 + r() * 4, v + (r() - 0.4) * 60 + q * 20); }
    }
  });
  // needles: one drooping branch, stem at the bottom of the cell, twigs to both sides
  cell(1, 0, () => {
    const needles = (x0, y0, x1, y1, l, v) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 4), a = Math.atan2(y1 - y0, x1 - x0); for (let i = 0; i <= n; i++) for (const e of [-1, 1]) { const u = i / n, b = a + e * (0.75 + r() * 0.5), x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, m = l * (0.75 + r() * 0.5); g.strokeStyle = shade(v + r() * 58, 5); g.lineWidth = 1.7 + r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * m, y + Math.sin(b) * m); g.stroke(); } };
    for (let k = 0; k < 26; k++) {
      const q = k / 26, y = S * (0.95 - 0.86 * q), e = k % 2 ? 1 : -1, L = S * 0.43 * Math.pow(1 - q, 0.72) * (0.72 + 0.4 * r()) + 12, up = 0.55 + 0.35 * r();
      const x1 = S / 2 + e * L, y1 = y - L * up; g.strokeStyle = shade(62, 12); g.lineWidth = 3; g.beginPath(); g.moveTo(S / 2, y); g.lineTo(x1, y1); g.stroke(); needles(S / 2, y, x1, y1, 19, 74 + 70 * q + r() * 26);
    }
    needles(S / 2, S, S / 2, S * 0.05, 20, 130);
  });
  // bamboo: long pointed leaves hanging in threes
  cell(0, 1, () => {
    for (let k = 0; k < 150; k++) {
      const q = k / 150, a = r() * 6.283, d = Math.pow(r(), 0.7) * S * 0.38, x = S / 2 + Math.cos(a) * d, y = S * 0.46 + Math.sin(a) * d * 0.8;
      for (let n = 0; n < 4; n++) leaf(x, y, 1.57 + (r() - 0.5) * 2.4, 46 + r() * 40, 5 + r() * 3, 96 + q * 110 + r() * 50);
    }
  });
  // grass tuft
  cell(1, 1, () => {
    for (let k = 0; k < 51; k++) {
      const q = k / 51, off = r()-.5, x = S*(.5+.53*off);
      const h = S*(.27+.68*r())*(1.-1.84*off*off);
      const lean = (r()-.5)*S*.27+off*.32*S, w = 2.1+r()*4.4;
      const gr = g.createLinearGradient(0, S, 0, S - h); gr.addColorStop(0, shade(58)); gr.addColorStop(1, shade(130 + q * 90, 16)); g.fillStyle = gr;
      g.beginPath(); g.moveTo(x - w, S); g.quadraticCurveTo(x + lean * 0.2, S - h * 0.6, x + lean, S - h); g.quadraticCurveTo(x + lean * 0.3 + w, S - h * 0.5, x + w, S); g.fill();
    }
  });
  const im = g.getImageData(0, 0, S * 2, S * 2);
  // Give empty texels the average brightness so mipmaps do not bleed black.
  const d = im.data;
  for (let k = 0; k < d.length; k += 4) if (d[k + 3] === 0) d[k] = d[k + 1] = d[k + 2] = 120;
  const t = dataTex(new Uint8Array(d.buffer.slice(0)), S * 2, S * 2, { repeat: false });
  return t;
}
export const LEAF_CELL = { broad: [0, 0], needle: [1, 0], bamboo: [0, 1], grass: [1, 1] };
export { dataTex };
