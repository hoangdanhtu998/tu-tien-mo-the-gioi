// Rice terraces as real steps: level treads, earth risers, a low bank along each lip.
// Also the fine ground around hill places, which the coarse hillside cannot show.
import * as THREE from 'three';
import { TER, TERRACE_STEP as S, terraceMask, heightAt, siteMask, getSites } from './terrain-height.js';
import { litMaterial } from './air.js';

export function makeTerraces(skip) {
  terraceMask(0, 0);
  const P = [], N = [], A = [], { x0, z0, nx, nz, h, m } = TER;
  const f = (i, j) => h[j * nx + i] / S;
  const slope = (x, z) => {                                             // downhill direction, level
    const i = Math.min(nx - 2, Math.max(1, Math.round((x - x0) / TER.cell))), j = Math.min(nz - 2, Math.max(1, Math.round((z - z0) / TER.cell)));
    const a = f(i - 1, j) - f(i + 1, j), b = f(i, j - 1) - f(i, j + 1), l = Math.hypot(a, b) || 1; return [a / l, b / l];
  };
  const put = (x, y, z, n, a) => { P.push(x, y, z); N.push(...n); A.push(...a); };
  const cut = (poly, k, keepAbove) => {
    const out = []; for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], ia = keepAbove ? a[2] >= k : a[2] <= k, ib = keepAbove ? b[2] >= k : b[2] <= k;
      if (ia) out.push(a); if (ia !== ib) { const t = (k - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, k]); }
    } return out;
  };
  const tri = (a, b, c) => {
    const lo = Math.floor(Math.min(a[2], b[2], c[2])), hi = Math.floor(Math.max(a[2], b[2], c[2]));
    for (let k = lo; k <= hi; k++) {
      const q = cut(cut([a, b, c], k, true), k + 1, false);
      for (let i = 1; i + 1 < q.length; i++) for (const v of [q[0], q[i], q[i + 1]]) put(v[0], k * S, v[1], [0, 1, 0], [v[2] - k, k, 0]);
      if (k === lo) continue;
      const e = []; [[a, b], [b, c], [c, a]].forEach(([p, r]) => { if ((p[2] >= k) !== (r[2] >= k)) { const t = (k - p[2]) / (r[2] - p[2]); e.push([p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t]); } });
      if (e.length < 2) continue;
      const [p, r] = e, np = slope(...p), nr = slope(...r), top = k * S + 0.26, bot = (k - 1) * S - 0.1, L = 0.5;
      const v = [[p[0] + np[0] * L, bot, p[1] + np[1] * L, np, 0], [r[0] + nr[0] * L, bot, r[1] + nr[1] * L, nr, 0], [r[0], top, r[1], nr, 1], [p[0], top, p[1], np, 1]];
      for (const i of [0, 1, 2, 0, 2, 3]) put(v[i][0], v[i][1], v[i][2], [v[i][3][0] * 0.95, 0.31, v[i][3][1] * 0.95], [v[i][4], k, 1]);
    }
  };
  const patch = (i, j, n) => {
    const at = (a, b) => m[(j + b * n) * nx + i + a * n]; if (Math.max(at(0, 0), at(1, 0), at(0, 1), at(1, 1)) <= 0.5) return;
    const v = (a, b) => [x0 + (i + a * n) * TER.cell, z0 + (j + b * n) * TER.cell, f(i + a * n, j + b * n)];
    tri(v(0, 0), v(0, 1), v(1, 1)); tri(v(0, 0), v(1, 1), v(1, 0));
  };
  for (let j = 0; j + skip < nz; j += skip) for (let i = 0; i + skip < nx; i += skip) {
    let inside = true; for (let b = 0; b <= skip; b++) for (let a = 0; a <= skip; a++) if (m[(j + b) * nx + i + a] <= 0.5) inside = false;
    if (inside) patch(i, j, skip); else for (let b = 0; b < skip; b++) for (let a = 0; a < skip; a++) patch(i + a, j + b, 1);      // the rim keeps full detail, so wide cells never spill onto a place
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('step', new THREE.Float32BufferAttribute(A, 3));
  const mesh = new THREE.Mesh(g, litMaterial({
    key: 'terraces', side: THREE.DoubleSide, varyings: 'varying vec3 vN, vA;', vertPars: 'attribute vec3 step;', vert: 'vN = normal; vA = step;',
    surf: /* glsl */`
      vec2 p = vW.xz; float lv = vA.y, fr = vA.x, far = length(vW-uEye);
      vec4 n1 = texture2D(tNoise, p*0.0061), n2 = texture2D(tNoise, p*0.047), n3 = texture2D(tNoise, p*0.33), wv = texture2D(tNoise, vec2(p.y*0.006 + lv*0.137, lv*0.31));
      vec2 wave = texture2D(tBump, p*0.12+uTime*0.01).rg-0.5; vec2 sd = vec2(abs(vN.x) > abs(vN.z) ? vW.z : vW.x, vW.y*1.6); vec4 e1 = texture2D(tNoise, sd*0.21), e2 = texture2D(tNoise, sd*0.55);
      wn = normalize(mix(vN, vec3(vN.x*0.5, 1.0, vN.z*0.5), 0.75*smoothstep(60.0, 380.0, far)));   // far steps blend into one slope
      if (vA.z > 0.5) {                                 // riser: packed earth, tufts at the top
        vec3 e = mix(vec3(0.060,0.054,0.034), vec3(0.104,0.090,0.056), e1.r)*(0.55+0.45*e2.g+0.35*e1.b);
        diffuseColor.rgb = mix(e, vec3(0.062,0.080,0.028)*(0.7+0.7*n3.g), smoothstep(0.20,0.62, fr*0.62 + (e2.g-0.5)*0.9 + (n2.r-0.5)*1.3 + (e1.r-0.5)*0.8 + 0.16));
        ao = mix(0.55, 1.0, fr);
      } else {
        float s = (p.y + (wv.r-0.5)*40.0)/46.0 + lv*0.37, sf = fract(s), kind = fract(sin(dot(vec2(lv, floor(s)), vec2(12.9898,78.233)))*43758.5453);
        float bank = max(1.0-smoothstep(0.03,0.12,fr), 1.0-smoothstep(0.006,0.016,min(sf,1.0-sf)));
        float rowK = 1.0 - smoothstep(18.0,75.0,far), rows = 0.5+0.5*sin((p.x*0.96+p.y*0.28)*7.0+(n2.g-0.5)*3.5);
        vec3 c = kind < 0.75 ? mix(vec3(0.066,0.100,0.026), vec3(0.112,0.132,0.036), n1.g) : vec3(0.190,0.156,0.074);
        c *= (0.78+0.45*n3.g)*mix(1.0, 0.72+0.5*rows, rowK*0.8)*(0.82+0.36*n2.r);
        float wet = step(kind, 0.35)*(1.0-bank);
        if (wet > 0.0) {
          float shoot = mix(0.22, smoothstep(0.45,0.85,rows*0.75+n3.g*0.45), rowK)*mix(0.3,0.95,smoothstep(0.38,0.62,n2.r));
          glow += pond(p, vW, wave, n2.r) * wet * (1.0-shoot); c = mix(c, vec3(0.040,0.036,0.022), 0.75*(1.0-shoot));
        }
        vec3 b = mix(vec3(0.078,0.088,0.034), vec3(0.150,0.118,0.070), n2.g)*(0.7+0.6*n3.g);
        diffuseColor.rgb = mix(c, b, bank); ao = mix(1.0, 0.62, smoothstep(0.80,1.0,fr));
        wn.xz += (texture2D(tBump, p*0.31).rg-0.5)*0.5*(1.0-wet)*(1.0-smoothstep(30.0,170.0,far)); wn = normalize(wn);
      }`,
  }));
  mesh.receiveShadow = true; return mesh;
}

/** Fine ground around places on slopes, drawn with the ground's own material. */
export function makePatches(material, reach = 0) {
  const P = [], N = [], I = [], { pads, stairs } = getSites(), C = 1.7, seen = new Map(), boxes = [], W = 9 + reach, wide = (i, j) => siteMask(i * C, j * C, reach);
  for (const p of pads) if (p.hill) boxes.push([p.x - p.r - W, p.x + p.r + W, p.z - p.r - W, p.z + p.r + W]);
  for (const s of stairs) boxes.push([Math.min(s.x0, s.x1) - W - 1, Math.max(s.x0, s.x1) + W + 1, Math.min(s.z0, s.z1) - W - 1, Math.max(s.z0, s.z1) + W + 1]);
  const vert = (i, j) => {
    const key = i * 100003 + j; if (seen.has(key)) return seen.get(key);
    const x = i * C, z = j * C, y = heightAt(x, z) - (wide(i, j) < 0.04 || terraceMask(x, z) > 0.5 ? 1.2 : 0), e = 0.8, dx = (heightAt(x + e, z) - heightAt(x - e, z)) / (2 * e), dz = (heightAt(x, z + e) - heightAt(x, z - e)) / (2 * e), l = 1 / Math.hypot(dx, 1, dz);
    P.push(x, y, z); N.push(-dx * l, l, -dz * l); seen.set(key, P.length / 3 - 1); return P.length / 3 - 1;
  };
  const done = new Set();
  for (const [a, b, c, d] of boxes) for (let j = Math.floor(c / C); j < d / C; j++) for (let i = Math.floor(a / C); i < b / C; i++) {
    const key = i * 100003 + j; if (done.has(key)) continue; done.add(key);
    if (Math.max(wide(i, j), wide(i + 1, j), wide(i, j + 1), wide(i + 1, j + 1)) <= 0) continue;
    const q = vert(i, j), r = vert(i + 1, j), s = vert(i, j + 1), t = vert(i + 1, j + 1); I.push(q, s, r, r, s, t);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I);
  const m = new THREE.Mesh(g, material); m.receiveShadow = true; return m;
}
