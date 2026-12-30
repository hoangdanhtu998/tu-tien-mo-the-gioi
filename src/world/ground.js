import * as THREE from 'three';
import { landAt, riverX } from './terrain-height.js';
import { smooth } from './noise.js';
import { litMaterial } from './air.js';
import { LOCAL_HALF } from './maps.js';
import { hilbert, runs } from '../render/cull.js';

/** How far fine patches must reach past a sunk area: one cell of the coarse grid, 1520 / N metres near the river. */
export const patchReach = (N) => 1520 / N;
/** One warped grid from the realm out to the far ranges, cut in chunks that share buffers. */
export function makeGround(N) {
  const L = 7000, V = N + 1, f = (u, a) => a * u + (L - a) * u * Math.abs(u) ** 4;
  const pos = new Float32Array(V * V * 3), nor = new Float32Array(V * V * 3);
  const ax = Float32Array.from({ length: V }, (_, i) => f(i / N * 2 - 1, 400)), az = Float32Array.from({ length: V }, (_, i) => f(i / N * 2 - 1, 760));
  const X = (i, j) => ax[i] + riverX(az[j]) * smooth(1500, 300, Math.abs(ax[i])) * smooth(3200, 1200, Math.abs(az[j]));
  for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) {
    const k = (j * V + i) * 3, x = X(i, j); pos[k] = x; pos[k + 1] = landAt(x, az[j]); pos[k + 2] = az[j];
  }
  for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) {
    const i0 = Math.max(0, i - 1), i1 = Math.min(N, i + 1), j0 = Math.max(0, j - 1), j1 = Math.min(N, j + 1), k = (j * V + i) * 3;
    const A = (j * V + i0) * 3, B = (j * V + i1) * 3, C2 = (j0 * V + i) * 3, D = (j1 * V + i) * 3;
    const dx = (pos[B + 1] - pos[A + 1]) / (pos[B] - pos[A]), dz = ((pos[D + 1] - pos[C2 + 1]) - dx * (pos[D] - pos[C2])) / (pos[D + 2] - pos[C2 + 2]), l = 1 / Math.hypot(dx, 1, dz);
    nor[k] = -dx * l; nor[k + 1] = l; nor[k + 2] = -dz * l;
  }
  const P = new THREE.BufferAttribute(pos, 3), Q = new THREE.BufferAttribute(nor, 3);
  const mat = litMaterial({
    key: 'ground', varyings: 'varying vec3 vN;', vert: 'vN = normal;',
    fragPars: 'uniform sampler2D tLocal;',
    surf: /* glsl */`
      vec2 p = vW.xz; float far = length(vW - uEye);
      vec4 nm = texture2D(tNormal, mapUv(p)); float in1 = inMap(p);
      vec3 big = vec3(nm.r*2.0-1.0, 0.0, nm.g*2.0-1.0); big.y = sqrt(max(0.05, 1.0 - dot(big.xz,big.xz)));
      wn = normalize(mix(normalize(vN), big, in1));
      ao = mix(0.85, nm.b, in1);
      float forest = mix(smoothstep(0.55, 0.80, wn.y), nm.a, in1);

      vec4 n1 = texture2D(tNoise, p*0.0061), n2 = texture2D(tNoise, p*0.047), n3 = texture2D(tNoise, p*0.33);
      float near = 1.0 - smoothstep(30.0, 170.0, far);
      float slope = 1.0 - wn.y;

      // grass: lush painterly Xianxia palette — deep jade, sunlit moss, warm straw & subtle wildflower flecks
      vec3 grass = mix(vec3(0.038,0.074,0.034), vec3(0.088,0.114,0.046), smoothstep(0.30,0.68,n1.r));
      grass = mix(grass, vec3(0.148,0.132,0.056), smoothstep(0.56,0.82,n2.r)*0.52);
      grass = mix(grass, vec3(0.032,0.086,0.058), smoothstep(0.58,0.84,n1.b)*0.34); // cool jade-moss hollows
      grass *= 0.72 + 0.56*mix(n2.g, n3.g, near);
      // Fine, wind-laid blades break up the broad soil noise at walking distance.
      vec2 fiberP=p+vec2(n2.r-.5,n2.g-.5)*.32;
      vec2 fiberUv=vec2(fiberP.x*.87+fiberP.y*1.12, fiberP.y*.68-fiberP.x*.76);
      vec4 fiber=texture2D(tNoise,fiberUv);
      float blade=smoothstep(.29,.73,fiber.g*.68+fiber.r*.32);
      grass*=mix(1.,.84+.29*blade,near);
      grass=mix(grass,vec3(.139,.125,.051),near*.12*smoothstep(.66,.88,fiber.r));
      vec3 floorC = mix(vec3(0.036,0.046,0.018), vec3(0.075,0.062,0.030), n2.r) * (0.7+0.6*n3.g);
      vec3 c = mix(grass, floorC, forest*0.85);

      // granite, projected from the side so stains run down
      vec2 rs = abs(wn.x) > abs(wn.z) ? vW.zy : vW.xy;
      vec2 lean = rs + vec2((texture2D(tNoise, rs*0.0021).r-0.5)*9.0, 0.0);
      vec4 r1 = texture2D(tNoise, lean*vec2(0.0105,0.0016)), r2 = texture2D(tNoise, lean*vec2(0.034,0.0062)), r3 = texture2D(tNoise, rs*0.31);
      vec3 rock = mix(vec3(0.128,0.118,0.102), vec3(0.268,0.246,0.210), smoothstep(0.25,0.75,r1.r*0.55+r2.g*0.45));
      rock *= mix(0.45, 1.0, smoothstep(0.02,0.22,r1.b)) * mix(0.66, 1.0, smoothstep(0.02,0.26,r2.b)) * (0.82+0.36*r3.g);   // open joints
      rock = mix(rock, vec3(0.056,0.054,0.048), smoothstep(0.55,0.70,texture2D(tNoise, lean*vec2(0.040,0.0022)+0.4).r)*0.72);  // water stains
      rock = mix(rock, grass*0.9, smoothstep(0.62,0.80,wn.y + (r2.r-0.5)*0.30)*0.75);
      float isRock = smoothstep(0.27, 0.40, slope + (n2.r-0.5)*0.16 + (n1.r-0.5)*0.10);
      c = mix(c, rock, isRock);

      // people: lanes and fields (organic edge breakup + sparkling rippled flooded paddies, zero flat grey boxes!)
      vec2 lq = p / ${LOCAL_HALF.toFixed(1)}; float inL = step(max(abs(lq.x),abs(lq.y)), 0.995);
      vec4 lm = texture2D(tLocal, lq*0.5+0.5) * inL;
      float fieldEdge = lm.a + (n2.r - 0.5) * 0.16 + (n3.g - 0.5) * 0.08;
      float field = smoothstep(0.52, 0.88, fieldEdge) * inL;
      vec3 crop = lm.g < 0.34 ? vec3(0.195,0.162,0.068) : (lm.g < 0.62 ? vec3(0.058,0.118,0.036) : vec3(0.048,0.084,0.038));
      float turn = floor(lm.g*37.0)*0.71; vec2 rd2 = vec2(cos(turn), sin(turn)); float hand = (n2.g-0.5)*3.5 + (n1.b-0.5)*5.0;
      float along = 0.5 + 0.5*sin(dot(p, vec2(-rd2.y, rd2.x))*8.5 + hand*2.0);
      float rows = (0.5 + 0.5*sin(dot(p, rd2)*7.0 + hand)) * mix(1.0, along, 0.6);
      float rowK = 1.0 - smoothstep(22.0, 120.0, far);
      crop *= (0.76 + 0.48*n3.g) * mix(1.0, 0.72 + 0.54*rows, rowK*0.85) * (0.78 + 0.44*n2.r);
      c = mix(c, crop, field*(1.0-isRock)*0.88);
      vec3 bund = mix(vec3(0.062,0.086,0.032), vec3(0.145,0.114,0.064), n2.g);
      float bnd = 1.0 - smoothstep(0.10, 0.46, abs(lm.a-0.5)); c = mix(c, bund*(0.7+0.6*n3.g), bnd*0.82*inL*(1.0-isRock*0.5));
      float soilBody=smoothstep(.24,.76,n1.r*.54+n2.g*.30+n3.r*.16);
      float ironWash=smoothstep(.57,.83,n2.r*.67+n1.g*.33);
      vec3 dirt=mix(vec3(.126,.096,.063),vec3(.257,.203,.140),soilBody);
      dirt=mix(dirt,vec3(.244,.137,.073),ironWash*.23);
      float mineralSpeck=smoothstep(.84,.97,n3.b*.45+n2.r*.32+n1.b*.23);
      dirt=mix(dirt,vec3(.304,.253,.176),mineralSpeck*.12);
      dirt*=.84+.28*n3.g+.15*n1.b;
      c = mix(c, dirt, lm.r*0.92);
      // flooded fields mirror the sky with wind-rippled jade water & organic green rice shoots (never flat grey!)
      float wet = lm.b * field * (1.0-isRock);
      vec2 wave = (texture2D(tBump, p*0.14+uTime*0.014).rg-0.5) * 1.45 + (texture2D(tBump, p*0.42-uTime*0.022).rg-0.5) * 0.75;
      if (wet > 0.01) {
        float stand = smoothstep(0.28,0.66,n2.r*0.55+n1.g*0.30+n3.r*0.15);   // organic lush rice clusters across paddy
        float shoot = mix(0.46, smoothstep(0.36,0.82,rows*0.72+n3.g*0.48), rowK) * mix(0.42, 0.96, stand);
        float openWater = wet * (1.0 - shoot);
        vec3 pondRefl = pond(p, vW, wave, n2.r) * mix(vec3(0.68,0.82,0.78), vec3(0.95,0.92,0.82), smoothstep(0.3,0.8,n2.g));
        glow += pondRefl * openWater * 0.72;
        vec3 paddyWaterC = mix(vec3(0.032,0.056,0.044), vec3(0.054,0.072,0.042), n2.g);
        c = mix(c, paddyWaterC, openWater * 0.82);
        wn = normalize(mix(wn, normalize(vec3(wave.x * 0.24, 1.0, wave.y * 0.24)), wet * 0.85));
      }
      // shore: wet dark edge, then gravel and sand
      float sh = vW.y + (n2.g-0.5)*0.9 + (n3.r-0.5)*0.5;
      vec3 gravel = mix(vec3(0.072,0.064,0.050), vec3(0.178,0.160,0.128), mix(0.5, smoothstep(0.25,0.75,n3.b*0.4+n3.g*0.6), 0.35+0.4*near)) * (0.80+0.35*n2.r);
      gravel = mix(gravel, vec3(0.070,0.060,0.042), smoothstep(0.42,0.62,n2.r)*0.7); float isShore = 1.0 - smoothstep(0.55, 1.65, sh + (n2.r-0.45)*1.3);
      c = mix(c, gravel, isShore);
      c *= mix(0.40, 1.0, smoothstep(0.02, 0.34, vW.y + (n3.g-0.5)*0.16));

      // fine relief + AAA close-to-aerial micro-grain, karst cliff chiseling & sunlit mineral specular gleam!
      vec2 b1 = texture2D(tBump, p*0.31).rg-0.5, b2 = texture2D(tBump, p*0.035).rg-0.5;
      vec2 bMid = texture2D(tBump, p*0.85).rg-0.5;
      vec2 bMicro = texture2D(tBump, p*2.65).rg-0.5;
      vec4 nMid = texture2D(tNoise, p*0.78);
      vec4 nMicro = texture2D(tNoise, p*6.4);
      float closeK = 1.0 - smoothstep(10.0, 88.0, far);
      // Tactile wild-grass, moss & pebble breakup (crisp both on foot AND flying 40m high on Dragon!)
      float tuft = smoothstep(0.28, 0.76, nMid.g * 0.58 + n3.r * 0.42);
      c *= mix(1.0, 0.72 + 0.46 * tuft, (1.0 - isRock) * (1.0 - wet) * 0.65);
      c *= mix(1.0, 0.76 + 0.46 * nMicro.g + 0.18 * (nMicro.r - 0.5), closeK * (1.0 - wet));
      wn.xz += (b1*1.05*near + b2*0.72 + bMid*0.88*near + bMicro*1.25*closeK) * (1.0-isRock) * (1.0-wet) * (1.0+isShore*1.25);
      vec2 fiberN=texture2D(tBump,fiberUv).rg-.5;
      wn.xz+=fiberN*.38*near*(1.-isRock)*(1.-wet)*(1.-lm.r)*(1.-isShore);
      // Chiseled granite cliff strata, deep rock fractures & mossy crevices
      vec2 g1 = texture2D(tBump, lean*vec2(0.034,0.0062)).ba-0.5, g2 = texture2D(tBump, lean*vec2(0.0105,0.0016)).ba-0.5;
      vec2 gFine = texture2D(tBump, rs*vec2(0.85, 0.42)).rg-0.5;
      float cliffCrack = smoothstep(0.12, 0.48, texture2D(tNoise, rs*vec2(0.52, 0.18)).b);
      // Broken sediment beds catch moss where the cliff flattens and collects water.
      float seam = vW.y*.84 + n1.r*2.3 + n2.g*.52 + dot(vW.xz,vec2(.05,-.035));
      float stratum = (1.-smoothstep(.04,.23,abs(sin(seam))))*(1.-smoothstep(.15,.8,fwidth(seam)));
      float moss = smoothstep(.38,.72,wn.y)*smoothstep(.48,.75,n1.g*.6+n2.r*.4);
      c *= mix(1.,.7+.4*cliffCrack-.18*stratum,isRock);
      c = mix(c,vec3(.076,.109,.053)*(.7+.55*n3.g),isRock*moss*.7);
      vec3 tang = abs(wn.x) > abs(wn.z) ? vec3(0.0,0.0,1.0) : vec3(1.0,0.0,0.0);
      wn += (tang*(g1.x*1.05+g2.x*1.28+gFine.x*0.95*near) + vec3(0.0,1.0,0.0)*(g1.y*0.42+g2.y*0.52+gFine.y*0.65*near)) * isRock;
      wn = normalize(wn);
      // Subtle AAA grazing sunlit mineral / dew specular catch (zero plastic, crisp rocky & grass highlights!)
      vec3 viewV = normalize(uEye - vW);
      vec3 halfV = normalize(uSun + viewV);
      float ndh = max(0.0, dot(wn, halfV));
      float rimG = pow(max(0.0, 1.0 - max(0.0, dot(wn, viewV))), 3.2);
      float rockSpec = pow(ndh, 28.0) * (0.28 + 0.45 * cliffCrack) * isRock;
      float shoreSpec = pow(ndh, 42.0) * 0.48 * isShore * closeK;
      float grassSheen = rimG * 0.14 * (1.0 - isRock) * (1.0 - lm.r) * max(uSun.y + 0.15, 0.0);
      glow += uSunCol * (rockSpec + shoreSpec + grassSheen) * hillSun(vW.xz) * (1.0 - 0.65 * uNight);
      diffuseColor.rgb = c;`,
  });
  /** Height of the drawn mesh at (x, z), lowest corner of its cell when `low`. */
  const cellOf = (v, a) => { let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (a(m) <= v) lo = m; else hi = m; } return lo; };
  const heightOn = (x, z, low = false) => {
    const j = cellOf(z, (m) => az[m]), w = (z - az[j]) / (az[j + 1] - az[j]), i = cellOf(x, (m) => X(m, j) * (1 - w) + X(m, j + 1) * w);
    const x0 = X(i, j) * (1 - w) + X(i, j + 1) * w, x1 = X(i + 1, j) * (1 - w) + X(i + 1, j + 1) * w, u = Math.min(1, Math.max(0, (x - x0) / (x1 - x0)));
    const a = pos[(j * V + i) * 3 + 1], b = pos[(j * V + i + 1) * 3 + 1], c = pos[((j + 1) * V + i) * 3 + 1], d = pos[((j + 1) * V + i + 1) * 3 + 1];
    const mid = (a * (1 - u) + b * u) * (1 - w) + (c * (1 - u) + d * u) * w; return low ? Math.min(a, b, c, d) * 0.5 + mid * 0.5 : mid;
  };
  // One mesh. Its chunks lie in the index in an order that keeps neighbours together, so the ones in view take few draws.
  const C = 8, cells = []; for (let cj = 0; cj < C; cj++) for (let ci = 0; ci < C; ci++) cells.push([hilbert(C, ci, cj), ci, cj]); cells.sort((a, b) => a[0] - b[0]);
  const fine = { idx: [], chunks: [] }, thin = { idx: [], chunks: [] }, corner = new THREE.Vector3();
  for (const [, ci, cj] of cells) {
    const i0 = Math.round(ci * N / C), i1 = Math.round((ci + 1) * N / C), j0 = Math.round(cj * N / C), j1 = Math.round((cj + 1) * N / C), box = new THREE.Box3(), a = fine.idx.length, b = thin.idx.length;
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const q = j * V + i; if ((i + j) & 1) fine.idx.push(q, q + V, q + 1, q + 1, q + V, q + V + 1); else fine.idx.push(q, q + V, q + V + 1, q, q + V + 1, q + 1);
    }
    for (let j = j0; j < j1; j += 2) for (let i = i0; i < i1; i += 2) { const q = j * V + i, e = q + 2 * V; thin.idx.push(q, e, q + 2, q + 2, e, e + 2); }
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) box.expandByPoint(corner.fromArray(pos, (j * V + i) * 3));
    const sphere = box.getBoundingSphere(new THREE.Sphere()); fine.chunks.push({ start: a, count: fine.idx.length - a, sphere }); thin.chunks.push({ start: b, count: thin.idx.length - b, sphere });
  }
  for (const e of [fine, thin]) { e.g = new THREE.BufferGeometry(); e.g.setAttribute('position', P); e.g.setAttribute('normal', Q); e.g.setIndex(new THREE.BufferAttribute(new Uint32Array(e.idx), 1)); e.g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5); }
  const mesh = new THREE.Mesh(fine.g, [mat]); mesh.receiveShadow = true; mesh.frustumCulled = false; let use = fine;
  Object.assign(mesh.userData, { heightOn, material: mat, setCoarse(on) { use = on ? thin : fine; mesh.geometry = use.g; }, cull(cam) { runs(use.chunks, cam, use.g.groups); } });
  return mesh;
}
