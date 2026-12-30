// Trees: a card-leaf mesh up close, a baked picture of the same mesh further away,
// and small groups of trees on the far slopes.
import * as THREE from 'three';
import { Geo, add, mul, norm } from './geo.js';
import { rng, hash2, noise, clamp, smooth, mix } from './noise.js';
import { heightAt, slopeAt, riverDist, riverHalf, terraceMask, REALM } from './terrain-height.js';
import { laneDist, houseDist, placeDist } from './layout.js';
import { MAP_HALF } from './maps.js';
import { LEAF_CELL } from './textures.js';
import { U, litMaterial, shadowMaterial } from './air.js';
import { WIND_PERIOD } from '../timing.js';

const BOX = 20;   // metres covered by one baked picture

/** One leaf card. Normal points away from the crown centre, so the crown shades as a volume. */
function card(g, c, size, ax, ay, cell, bright, centre, sway) {
  const [cx, cy] = LEAF_CELL[cell], a = mul(ax, size / 2), b = mul(ay, size / 2);
  const P = [add(add(c, mul(a, -1)), mul(b, -1)), add(add(c, a), mul(b, -1)), add(add(c, a), b), add(add(c, mul(a, -1)), b)];
  const uv = [[cx, cy + 1], [cx + 1, cy + 1], [cx + 1, cy], [cx, cy]].map(([x, y]) => [(x * 0.998 + 0.001) / 2, (y * 0.998 + 0.001) / 2]);
  const t = [bright, 1, sway], base = P.map((p) => g.v(p, norm([p[0] - centre[0], p[1] - centre[1] + size * 0.25, p[2] - centre[2]]), uv.shift(), t));
  g.i.push(base[0], base[1], base[2], base[0], base[2], base[3]);
}
const axes = (r, flat) => {
  const a = r() * 6.283, tilt = (r() - 0.5) * 2 * (1 - flat) * 1.35 + (r() - 0.5) * 0.5;
  const ax = [Math.cos(a), (r() - 0.5) * 0.3, Math.sin(a)], b = [-Math.sin(a) * Math.cos(tilt), Math.sin(tilt), Math.cos(a) * Math.cos(tilt)];
  return [norm(ax), norm(b)];
};

const SPECIES = [
  function fir(g, r, q) {            // tall cone, drooping tiers
    const H = 17 + r() * 2; g.tube([[0, -1, 0], [0.1, H * 0.5, 0], [0, H * 0.95, 0]], [0.30, 0.18, 0.04], 5, [0.55, 0, 0]);
    const W = 23;                      // whorls of branches, one per year or so
    for (let w = 0; w < W; w++) {
      const u = (w + (r() - 0.5) * 0.5) / (W - 1), y = H * (0.12 + 0.87 * clamp(u)), full = 0.78 + 0.40 * r(), R = (Math.pow(1 - clamp(u), 0.85) * 3.3) * full + 0.55;
      const m = Math.max(3, Math.round((4 + 5 * (1 - u)) * q)), a0 = r() * 6.283;
      for (let k = 0; k < m; k++) {
        const a = a0 + k / m * 6.283 + (r() - 0.5) * 0.5, len = R * (0.72 + 0.45 * r()), out = [Math.cos(a), 0, Math.sin(a)], droop = 0.30 + 0.34 * (1 - u) + (r() - 0.5) * 0.22;
        const c = [out[0] * len * 0.52, y - len * 0.52 * droop, out[2] * len * 0.52], ay = norm([out[0], -droop, out[2]]), ax = mul(norm([-out[2], (r() - 0.5) * 0.9, out[0]]), mix(0.46, 0.80, u));
        card(g, c, len * 1.10 + 0.40, ax, ay, 'needle', clamp(0.26 + 0.50 * r() + 0.26 * u), [0, y - 2.2, 0], u);
      }
    }
    card(g, [0, H * 0.985, 0], 1.5, [0.32, 0, 0], [0, 1, 0], 'needle', 0.9, [0, H - 2, 0], 1); card(g, [0, H * 0.985, 0], 1.5, [0, 0, 0.32], [0, 1, 0], 'needle', 0.9, [0, H - 2, 0], 1);
  },
  function pine(g, r, q) {           // ridge pine: bent trunk, flat plates
    const H = 11, lean = 1.6; const T = (u) => [lean * Math.sin(u * 2.4), -1 + (H + 1) * u, 0.7 * Math.sin(u * 4)];
    g.tube([0, 0.2, 0.4, 0.6, 0.8, 0.97].map(T), [0.34, 0.29, 0.24, 0.19, 0.12, 0.05], 5, [0.75, 0, 0]);
    const tiers = 6;
    for (let k = 0; k < tiers; k++) {
      const u = 0.42 + 0.57 * k / (tiers - 1), o = T(u), a = k * 2.2 + 0.4, d = k === tiers - 1 ? 0 : 2.6 - k * 0.22, c = [o[0] + Math.cos(a) * d, o[1] + 0.3, o[2] + Math.sin(a) * d];
      if (d) g.tube([o, add(mul(add(o, c), 0.5), [0, -0.15, 0]), c], [0.12, 0.08, 0.03], 4, [0.7, 0, 0]);
      const R = 2.7 - k * 0.16, m = Math.round(15 * q);
      for (let j = 0; j < m; j++) {
        const b = r() * 6.283, e = Math.sqrt(r()) * R, p = [c[0] + Math.cos(b) * e, c[1] + 0.25 * (1 - e / R) + (r() - 0.4) * 0.45, c[2] + Math.sin(b) * e];
        const [ax, ay] = axes(r, 0.72); card(g, p, 2.1 + r() * 0.5, ax, ay, 'needle', 0.55 + 0.45 * clamp((p[1] - c[1]) * 1.4 + 0.45), [c[0], c[1] - 1.4, c[2]], u);
      }
    }
  },
  function broad(g, r, q) {          // old broadleaf: low fork, open crown in separate masses
    const H = 12; g.tube([[0, -1, 0], [0.12, 1.4, 0.05], [0.05, 2.9, 0.1]], [0.50, 0.36, 0.31], 6, [0.6, 0, 0]);
    const mass = [[3.1, 6.5, 0.6, 1.9], [1.5, 7.9, 2.6, 1.9], [-1.6, 6.9, 2.9, 1.8], [-3.2, 7.6, 0.2, 1.9], [-1.4, 6.4, -2.9, 1.8], [1.9, 7.2, -2.5, 1.9], [0.3, 9.9, 0.3, 1.9], [-1.5, 9.1, -0.9, 1.6], [1.8, 9.2, 0.6, 1.5]];
    mass.forEach(([x, y, z, R], k) => {
      const fork = [0.05 + x * 0.05, 2.7 + (k % 3) * 0.45, 0.1 + z * 0.05]; g.tube([fork, [x * 0.45, mix(fork[1], y, 0.55), z * 0.45], [x * 0.9, y - 0.3, z * 0.9]], [0.20, 0.12, 0.04], 4, [0.5, 0, 0]);
      const m = Math.round(R * R * 6.4 * q);
      for (let j = 0; j < m; j++) {
        const a = r() * 6.283, cy = r() * 1.8 - 0.8, s = Math.sqrt(Math.max(0, 1 - cy * cy)), e = R * (0.60 + 0.46 * r()), p = [x + Math.cos(a) * s * e, y + cy * e * 0.72, z + Math.sin(a) * s * e];
        const [ax, ay] = axes(r, 0.2); card(g, p, 1.35 + r() * 0.75, ax, ay, 'broad', clamp(0.36 + 0.34 * (p[1] - 5.2) / 5.5 + 0.26 * cy + 0.16 * r()), [x * 0.55, y - 1.0, z * 0.55], p[1] / H);
      }
    });
  },
  function bamboo(g, r, q) {         // a clump of arching culms
    const m = Math.round(15 * q);
    for (let k = 0; k < m; k++) {
      const a = r() * 6.283, d = Math.sqrt(r()) * 1.7, H = 9 + r() * 4, l = 1.0 + r() * 2.4, o = [Math.cos(a) * d, 0, Math.sin(a) * d], w = [Math.cos(a + r() - 0.5), 0, Math.sin(a + r() - 0.5)];
      const T = (u) => [o[0] + w[0] * l * u ** 2.6, -0.5 + H * (u - 0.10 * u ** 4), o[2] + w[2] * l * u ** 2.6];
      g.tube([0, 0.45, 0.8, 1].map(T), [0.055, 0.05, 0.035, 0.012], 3, [1.0, 2, 0]);
      for (let j = 0; j < 7; j++) { const u = 0.42 + 0.58 * j / 6, p = T(u); const [ax] = axes(r, 0.2); card(g, [p[0] + (r() - 0.5) * 0.7, p[1] - 0.35, p[2] + (r() - 0.5) * 0.7], 2.0 + r() * 0.5, ax, norm([(r() - 0.5) * 0.9, 1, (r() - 0.5) * 0.9]), 'bamboo', 0.5 + 0.5 * u * (0.7 + 0.3 * r()), [0, 6, 0], u); }
    }
  },
];
// Leaf and bark colours, linear.
const TINT = /* glsl */`
vec3 leafTint(float sp, float k) {
  if (sp < 0.5) return mix(vec3(0.026,0.046,0.026), vec3(0.050,0.070,0.032), k);
  if (sp < 1.5) return mix(vec3(.025,.073,.060),vec3(.133,.179,.046),k);
  if (sp < 2.5) return mix(vec3(.049,.077,.030),vec3(.27,.122,.038),smoothstep(.28,.80,k));
  return mix(vec3(0.088,0.132,0.036), vec3(0.142,0.158,0.056), k);
}`;

export function plantForest(q, maps, keepClear, heightOn) {
  const r = rng(77), trees = [], clumps = [];
  const S = q.treeStep, E = 780;
  const forestAt = (x, z, h, s) => {
    const rd = Math.abs(riverDist(x, z));
    let d = smooth(-0.10, 0.16, noise(x * 0.0058, z * 0.0058) + 0.5 * noise(x * 0.021, z * 0.021) + smooth(8, 60, h) * 0.55 - 0.18);
    d *= smooth(1.45, 0.75, s) * smooth(1.4, 3.0, h);
    d *= smooth(riverHalf(z) + 7, riverHalf(z) + 16, rd);
    if (Math.abs(z) < 380) d *= 1 - smooth(0.25, 0.5, terraceMask(x, z)) * smooth(78, 70, h);
    if (h < 9.5 && rd < 170) d *= 0.16 * smooth(0.05, 0.45, noise(x * 0.017 + 9, z * 0.017));   // the flat belongs to fields: only small groves
    return d;
  };
  for (let j = -E; j < E; j += S) for (let i = -E; i < E; i += S) {
    const x = i + r() * S, z = j + r() * S, pick = r(), kind = r(), size = r(), hue = r(), h = heightAt(x, z);
    if (h < 1.3) continue;
    const s = slopeAt(x, z), d = forestAt(x, z, h, s);
    if (pick > d) continue;
    if (laneDist(x, z) < 1.6 || houseDist(x, z) < 4.5 || placeDist(x, z) < 4 || keepClear(x, z, h)) continue;
    const exposed = smooth(70, 190, h) + smooth(0.55, 0.95, s) * 0.6;
    const home = smooth(110, 40, houseDist(x, z));
    let sp = kind < exposed * 0.75 ? 1 : (noise(x * 0.012 + 60, z * 0.012) + (kind - 0.5) * 0.7 > 0.02 ? 0 : 2);
    if (kind < home * 0.55 || (h < 14 && kind > 0.93)) sp = 3;
    if (h < 9.5 && sp === 0) sp = 2;
    trees.push([x, heightOn(x, z) - 0.35 - s * 0.6, z, (0.62 + 0.62 * size * size + 0.12 * hue) * (sp === 1 ? mix(1, 0.72, exposed * 0.5) : 1), sp, hue, h]);
  }
  // Village trees placed by hand: a camphor by the bridge, bamboo behind the houses.
  const hand = [[78, 57, 1.5, 2], [-66, -78, 1.3, 2], [-52, -78, 1.05, 2], [238, -38, 0.95, 1], [236, -17, 0.85, 1], [50, -344, 1.15, 0], [76, -346, 1.05, 0], [90, 62, 0.9, 3], [45, 61, 1.45, 2], [108, -30, 1.1, 3], [112, -18, 1.2, 3], [110, 12, 1.15, 3], [114, 44, 1.2, 3], [106, 74, 1.0, 3], [64, -92, 1.25, 2], [30, -46, 0.9, 2], [108, 36, 0.95, 2], [70, 92, 1.1, 2]];
  for (const [dx, z, sc, sp] of hand) { const x = dx + (riverXat(z)), h = heightAt(x, z); trees.push([x, heightOn(x, z) - 0.3, z, sc, sp, hash2(dx, z), h]); }

  // Shrubs under and around the trees: always small pictures, two triangles each.
  const shrubs = [];
  trees.slice().forEach((t, k) => {
    if (t[4] === 1 || Math.abs(t[0]) > 560 || Math.abs(t[2]) > 560) return;
    for (let n = 0; n < q.shrubs; n++) {
      const a = hash2(k, n, 21) * 6.283, d = 2.2 + 4.5 * hash2(k, n, 22), x = t[0] + Math.cos(a) * d, z = t[2] + Math.sin(a) * d; if (hash2(k, n, 23) > 0.6) continue;
      const h = heightAt(x, z); if (h < 1.2 || laneDist(x, z) < 0.8 || houseDist(x, z) < 1.5 || placeDist(x, z) < 1 || terraceMask(x, z) > 0.45 || keepClear(x, z, h)) continue;
      const sc = 0.15 + 0.14 * hash2(k, n, 24); shrubs.push([x, heightOn(x, z) - 4.6 * sc, z, sc, 2, hash2(k, n, 25), h]);
    }
  });

  const C = q.clumpStep, F = 2500;
  for (let j = -F; j < F; j += C) for (let i = -F; i < F; i += C) {
    const x = i + r() * C, z = j + r() * C, pick = r(), size = r(), hue = r();
    if (Math.max(Math.abs(x), Math.abs(z)) < E + 6) continue;
    const h = heightAt(x, z); if (h < 3) continue; const s = slopeAt(x, z, 8);
    if (pick > smooth(1.35, 0.7, s) * 0.95 || Math.abs(riverDist(x, z)) < 45) continue;
    // On steep or sharp ground a wide group would hang over the edge: one pine stands there instead.
    const sc = (h > 230 ? 0.55 + 0.35 * size : 0.85 + 0.5 * size) * Math.min(1.25, C / 22), w = 7 * sc, y = heightOn(x, z), low = Math.min(heightOn(x - w, z), heightOn(x + w, z), heightOn(x, z - w), heightOn(x, z + w));
    if (y - low > 7 * sc) { if (pick < 0.4) clumps.push([x, y - 0.8 - s, z, 0.8 + 0.5 * size, 1, hue, h]); }
    else clumps.push([x, Math.min(y, low + 2.5 * sc) - 0.8, z, sc, h > 230 ? 5 : 4, hue, h]);
  }

  // Darken the ground where the forest stands.
  const n = maps.normalData, W = maps.size, cell = MAP_HALF * 2 / W;
  for (const t of trees) {
    const R = 4.2 * t[3], i0 = Math.floor((t[0] - R + MAP_HALF) / cell), i1 = Math.ceil((t[0] + R + MAP_HALF) / cell), j0 = Math.floor((t[2] - R + MAP_HALF) / cell), j1 = Math.ceil((t[2] + R + MAP_HALF) / cell);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const d = Math.hypot(-MAP_HALF + (i + 0.5) * cell - t[0], -MAP_HALF + (j + 0.5) * cell - t[2]) / R; if (d > 1) continue;
      const k = (j * W + i) * 4; n[k + 3] = Math.min(255, n[k + 3] + 190 * (1 - d * d)); n[k + 2] *= 1 - 0.20 * (1 - d);
    }
  }
  for (const t of clumps) { const i = Math.floor((t[0] + MAP_HALF) / cell), j = Math.floor((t[2] + MAP_HALF) / cell), R = Math.ceil(C * 0.7 / cell); for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const u = i + a, v = j + b; if (u >= 0 && v >= 0 && u < W && v < W) n[(v * W + u) * 4 + 3] = 230; } }
  maps.normal.needsUpdate = true;
  return { trees, clumps, shrubs };
}
import { riverX as riverXat } from './terrain-height.js';

const SWAY = `float sway = sin(uTime*${(6.28318 / WIND_PERIOD).toFixed(4)} + iA.x*0.13 + iA.z*0.09) * 0.6 + sin(uTime*${(6.28318 / WIND_PERIOD * 2.7).toFixed(4)} + iA.x*0.31)*0.25;`;

export function makeForest(renderer, q, planted) {
  const group = new THREE.Group(), geos = SPECIES.map((fn, k) => { const g = new Geo(); fn(g, rng(300 + k), q.nearTrees < 60 ? 0.6 : 1); return g.build(); });

  // ---- bake pictures: 4 species + 2 groups, 3 x 2 cells ----
  const cs = q.impostor, rt = new THREE.WebGLRenderTarget(cs * 3, cs * 2, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, samples: 4 });
  rt.texture.anisotropy = 8;
  const bakeMat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { ...U, uSp: { value: 0 } },
    vertexShader: `attribute vec3 tint; varying vec2 vUv; varying vec3 vT; void main(){ vUv=uv; vT=tint; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform sampler2D tLeaf; uniform float uSp; varying vec2 vUv; varying vec3 vT;
      void main(){ vec4 l=texture2D(tLeaf,vUv); if (vT.y>0.5 && vT.y<1.5){ if(l.a<0.42) discard; gl_FragColor=vec4(vec3(vT.x*l.r*1.5),1.0); gl_FragColor.g = 1.0; gl_FragColor.b = uSp/4.0; }
      else gl_FragColor=vec4(vT.x*0.55, 0.0, uSp/4.0, 1.0); }`,
  });
  // stored as: R brightness, G leaf(1)/bark(0), B species
  const bs = new THREE.Scene(), bc = new THREE.OrthographicCamera(-BOX / 2, BOX / 2, BOX - 1, -1, 0.1, 100); bc.position.set(0, 0, 50);
  const cells = [[[0, 0, 0, 0, 1]], [[1, 0, 0, 0, 1.25]], [[2, 0, 0, 0, 1.2]], [[3, 0, 0, 0, 1.2]],
    [[0, -6, -4, 1, 0.92], [2, 5.4, -3, 2, 1.0], [0, 0.6, -1, 3, 1.0], [2, -3.4, 2, 4, 0.8], [0, 7.2, 3, 5, 0.75], [2, 2.2, 5, 0.4, 0.7]],
    [[1, -5, -3, 1, 1.1], [0, 4.2, -2, 2, 0.7], [1, 1, 1, 3, 0.95], [1, 6.5, 3, 4, 0.8], [0, -2, 4, 5, 0.6]]];
  // All cells in one draw. Several draws into one multisampled target leave its depth undefined between them.
  cells.forEach((list, k) => {
    for (const [sp, x, z, a, s] of list) {
      const mat = bakeMat.clone(); mat.uniforms = { ...U, uSp: { value: sp } };
      const m = new THREE.Mesh(geos[sp], mat); m.position.set((k % 3) * BOX + x, Math.floor(k / 3) * BOX, z); m.rotation.y = a; m.scale.setScalar(s); bs.add(m);
    }
  });
  bc.left = -BOX / 2; bc.right = BOX * 2.5; bc.bottom = -1; bc.top = BOX * 2 - 1; bc.updateProjectionMatrix();
  const oldClear = renderer.getClearColor(new THREE.Color()), oldA = renderer.getClearAlpha();
  renderer.setClearColor(new THREE.Color(0.42, 1, 0), 0); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(bs, bc);
  renderer.setRenderTarget(null); renderer.setClearColor(oldClear, oldA);
  U.tImp.value = rt.texture; group.userData.baked = rt;

  // ---- far: pictures facing the camera ----
  const FIT = [1, 1.25, 1.2, 1.2, 1, 1];     // undo the scale used while baking
  const quadP = new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3), quadN = new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3);
  // Cut into a few regions, so what lies behind the camera is skipped.
  const regions = new Map(); const file = (t, always) => { const k = (q.reflect && t[0] >= 0 ? 1 : 0) + 2 * (t[2] < -700 && q.reflect ? 0 : t[2] < 100 ? 1 : 2); if (!regions.has(k)) regions.set(k, []); regions.get(k).push([t, always]); };
  planted.trees.forEach((t) => file(t, 0)); planted.clumps.forEach((t) => file(t, 1)); planted.shrubs.forEach((t) => file(t, 1));
  const quads = [...regions.values()].map((list) => {
    const quad = new THREE.InstancedBufferGeometry(), A = new Float32Array(list.length * 4), B = new Float32Array(list.length * 4), box = new THREE.Box3(), v = new THREE.Vector3();
    quad.setAttribute('position', quadP); quad.setAttribute('normal', quadN); quad.setIndex([0, 1, 2, 0, 2, 3]);
    list.forEach(([t, always], i) => { A.set([t[0], t[1], t[2], t[3] / FIT[t[4]]], i * 4); B.set([t[4], t[5], always, t[6]], i * 4); box.expandByPoint(v.set(t[0], t[1], t[2])); });
    quad.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4)); quad.setAttribute('iB', new THREE.InstancedBufferAttribute(B, 4)); quad.instanceCount = list.length;
    quad.boundingBox = box.expandByScalar(26); quad.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); return quad;
  });
  const R = q.nearTrees.toFixed(1);
  const farMat = litMaterial({
    key: 'far-trees', side: THREE.DoubleSide, alphaToCoverage: true,
    varyings: 'varying vec2 vUv2; varying vec3 vR, vF; varying vec4 vB; varying float vFade;',
    vertPars: 'attribute vec4 iA, iB; uniform vec3 uEye; uniform float uTime, uMirror;',
    vert: `
      vec3 to = uEye - iA.xyz; float dist = length(to.xz); vec3 f = normalize(vec3(to.x, 0.0, to.z)); vec3 rt = vec3(f.z, 0.0, -f.x);
      vFade = iB.z > 0.5 || uMirror > 0.5 ? 1.0 : smoothstep(${R}*0.80, ${R}*0.95, dist);
      float s = ${BOX.toFixed(1)} * iA.w; vec3 f3 = normalize(to); vec3 up = normalize(mix(vec3(0.0,1.0,0.0), cross(f3, rt), 0.55));
      ${SWAY}
      float flip = iB.y > 0.5 ? -1.0 : 1.0;
      float wide = iB.z > 0.5 ? 1.0 : 0.84 + 0.34*fract(iB.y*7.31), tall = iB.z > 0.5 ? 1.0 : 0.88 + 0.26*fract(iB.y*13.7);
      transformed = iA.xyz + rt*position.x*s*wide + up*(position.y - 0.05)*s*tall + rt*sway*0.12*position.y*position.y*iA.w;
      if (vFade <= 0.0) transformed = vec3(0.0, -9000.0, 0.0);
      vUv2 = vec2(position.x*flip + 0.5, position.y); vR = rt; vF = f; vB = iB;`,
    fragPars: `uniform sampler2D tImp; ${TINT}`,
    surf: `
      vec2 cell = vec2(mod(vB.x + 0.1, 3.0), floor((vB.x + 0.1)/3.0)); cell.x = floor(cell.x);
      vec2 uvc = (cell + clamp(vUv2, 0.004, 0.996)) / vec2(3.0, 2.0);
      vec4 im = texture2D(tImp, uvc); vec2 px = fwidth(vUv2)*${cs.toFixed(1)}; float lod = max(0.0, log2(max(px.x, px.y)));
      // the picture in the cell above must not bleed in at small sizes
      float al = im.a * (1.0 + lod*0.28) * step(vUv2.y, 1.0 - max(0.012, 1.5*exp2(min(lod, 4.0))/${cs.toFixed(1)}));
      diffuseColor.a = clamp((al - 0.42)/max(fwidth(al), 0.08) + 0.5, 0.0, 1.0) * vFade;
      gone = diffuseColor.a < 0.03;
      vec3 rgb = im.rgb/max(im.a,.36); float leaf = clamp(rgb.g, 0.0, 1.0), sp = vB.x;
      if (vB.x > 3.5) sp = vUv2.x + 0.35*sin(vUv2.y*9.0 + vB.y*20.0) > 0.5 ? 0.0 : (vB.x > 4.5 ? 1.0 : 2.0);
      float br = rgb.r; vec3 lc = leafTint(sp, clamp(vB.y*0.8 + 0.25*(texture2D(tNoise, vW.xz*0.004).r-0.5), 0.0, 1.0));
      diffuseColor.rgb = mix(vec3(0.115,0.090,0.066)*br*1.6, lc*br*1.55, leaf);
      vec2 o = vec2((vUv2.x-0.5)*2.2, (vUv2.y-0.42)*1.7);
      wn = normalize(vR*o.x + vec3(0.0,1.0,0.0)*(o.y+0.38) + vF*0.62);
      ao = mix(0.35, 1.0, smoothstep(0.0, 0.62, vUv2.y)) * mix(0.8, 1.0, br); thin = leaf*0.55*ao;`,
  });
  for (const quad of quads) group.add(new THREE.Mesh(quad, farMat));

  // ---- near: the mesh, one draw per species, chosen from the camera position alone ----
  const vert = `
    ${SWAY}
    float ca = cos(iB.y*6.283), sa = sin(iB.y*6.283); mat3 ry = mat3(ca,0.0,-sa, 0.0,1.0,0.0, sa,0.0,ca);
    float dist = length(uEye.xz - iA.xz); vFade = 1.0 - smoothstep(${R}*0.85, ${R}, dist);
    float wide = 0.84 + 0.34*fract(iB.y*7.31), tall = 0.88 + 0.26*fract(iB.y*13.7); vec3 q = position*vec3(wide, tall, wide); q.xz += (vec2(fract(iB.y*3.7), fract(iB.y*5.3)) - 0.5)*0.16*max(position.y, 0.0);
    transformed = ry*q*iA.w + iA.xyz; transformed.xz += sway*0.14*tint.b*tint.b*iA.w*vec2(0.8,0.5);
    transformed.y += 0.05*sin(uTime*2.3 + position.x*3.0 + iA.x)*tint.g*tint.b;
    vNn = ry*normal; vT = tint; vUv2 = uv; vB = iB;`;
  const vary = 'varying vec3 vNn, vT; varying vec2 vUv2; varying vec4 vB; varying float vFade;';
  const pars = 'attribute vec3 tint; attribute vec4 iA, iB; uniform vec3 uEye; uniform float uTime;';
  const nearMat = litMaterial({
    key: 'near-trees', side: THREE.DoubleSide, alphaToCoverage: true, varyings: vary, vertPars: pars, vert, fragPars: `uniform sampler2D tLeaf; ${TINT}`,
    surf: `
      float a = 1.0; float isLeaf = step(0.5, vT.y)*step(vT.y, 1.5);
      vec4 l = texture2D(tLeaf, vUv2); float bk = texture2D(tNoise, vec2(vUv2.x*1.5, vW.y*0.16)).b;
      vec2 px = fwidth(vUv2)*1024.0; float lod = max(0.0, log2(max(px.x,px.y))), al = l.a*(1.0+lod*0.16), aw = max(fwidth(al),0.06);
      if (isLeaf > 0.5) {
        a = clamp((al-0.42)/aw+0.5, 0.0, 1.0);
        float shelter = texture2D(tNoise, vW.xz*.043+vW.y*vec2(.027,.049)).r;
        vec3 lc = leafTint(vB.x, clamp(vB.y*0.8 + (l.r-0.5)*0.7, 0.0, 1.0));
        diffuseColor.rgb = lc*l.r*1.9*mix(0.64,1.08,vT.x)*mix(.72,1.10,smoothstep(.22,.78,shelter));
        thin = (vB.x < 1.5 ? 0.22 : 0.75)*vT.x; ao = mix(0.28,1.0,vT.x);
      } else {
        vec2 bark=vec2((vW.x+vW.z)*.43,vW.y*.076);
        float ridge=texture2D(tNoise,bark+vec2(.062*bk,0.)).r;
        float fineBark=texture2D(tNoise,vec2((vW.x+vW.z)*3.2,vW.y*0.65)).g;
        diffuseColor.rgb=(vT.y>1.5?vec3(.13,.18,.061):vec3(.16,.092,.051))*vT.x*(.34+.44*bk+.64*ridge+.22*fineBark);
        diffuseColor.rgb*=.60+.48*smoothstep(.24,.56,ridge);ao=.70;
      }
      diffuseColor.a = a*vFade; gone = diffuseColor.a < 0.03;
      wn = normalize(vNn);
      if (isLeaf < 0.5) {
        vec2 bN = (texture2D(tBump, vec2((vW.x + vW.z) * 1.9, vW.y * 0.38)).rg - 0.5) * 0.72;
        wn = normalize(wn + vec3(bN.x, bN.y * 0.25, bN.y));
      }`,
  });
  const depth = shadowMaterial({ key: 'near-trees-depth', varyings: vary, vertPars: pars, vert, cut: 'float cover = texture2D(tLeaf, vUv2).a; if (vT.y > 0.5 && vT.y < 1.5 && cover < 0.45) discard;' });
  const CAP = 1600, near = geos.map((g0) => {
    const g = new THREE.InstancedBufferGeometry(); for (const n of ['position', 'normal', 'uv', 'tint']) g.setAttribute(n, g0.getAttribute(n)); g.setIndex(g0.getIndex());
    g.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(CAP * 4), 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(new Float32Array(CAP * 4), 4)); g.instanceCount = 0;
    const m = new THREE.Mesh(g, nearMat); m.customDepthMaterial = depth; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; group.add(m); return m;
  });
  const G = 40, grid = new Map(); planted.trees.forEach((t) => { const k = `${Math.floor(t[0] / G)},${Math.floor(t[2] / G)}`; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(t); });
  let last = '';
  function update(eye) {
    const cx = Math.floor(eye.x / 12), cz = Math.floor(eye.z / 12), key = `${cx},${cz}`; if (key === last) return; last = key;
    const x = cx * 12 + 6, z = cz * 12 + 6, reach = q.nearTrees + 10, n = [0, 0, 0, 0];
    for (let j = Math.floor((z - reach) / G); j <= Math.floor((z + reach) / G); j++) for (let i = Math.floor((x - reach) / G); i <= Math.floor((x + reach) / G); i++) {
      for (const t of grid.get(`${i},${j}`) ?? []) {
        if (Math.hypot(t[0] - x, t[2] - z) > reach || n[t[4]] >= CAP) continue;
        const g = near[t[4]].geometry, k = n[t[4]]++ * 4; g.attributes.iA.array.set([t[0], t[1], t[2], t[3]], k); g.attributes.iB.array.set([t[4], t[5], 0, t[6]], k);
      }
    }
    near.forEach((m, k) => { m.geometry.instanceCount = n[k]; m.visible = n[k] > 0; m.geometry.attributes.iA.needsUpdate = m.geometry.attributes.iB.needsUpdate = true; });
  }
  return { group, update, near };
}
