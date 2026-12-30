// Stones, grass near the eye, drifting mist, chimney smoke.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, hash2, noise, smooth, clamp } from './noise.js';
import { heightAt, slopeAt, riverX, riverDist, riverHalf, terraceMask } from './terrain-height.js';
import { laneDist, houseDist, placeDist, HOUSES, BRIDGE } from './layout.js';
import { fieldAt } from './maps.js';
import { U, AIR, litMaterial } from './air.js';
import { MIST_DRIFT, WIND_PERIOD } from '../timing.js';

function stone(detail) {
  let g = new THREE.IcosahedronGeometry(1, detail); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4); const p = g.attributes.position;
  // Cut an uneven sphere with a few planes, so stones have faces and worn edges.
  const r = rng(31), planes = Array.from({ length: 9 }, () => { const v = new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize(); return [v, 0.52 + r() * 0.28]; });
  for (let i = 0; i < p.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(p, i); v.multiplyScalar(0.92 + 0.22 * noise(v.x * 1.7 + 9, v.y * 1.7 + v.z * 1.3));
    for (const [d, o] of planes) { const e = v.dot(d) - o; if (e > 0) v.addScaledVector(d, -e * 0.86); }
    if (detail > 3) v.multiplyScalar(1 + 0.10 * noise(v.x * 3.1 + v.y * 2.3, v.z * 3.1 - v.y * 1.7) + 0.045 * noise(v.x * 8 + 3, v.z * 8 + v.y * 9));
    p.setXYZ(i, v.x, v.y * 0.72, v.z);
  }
  g.computeVertexNormals(); return g;
}
/** Where the stones lie: [x, y, z, size, turn, squash, shade, stretch]. */
export function placeRocks(count, boulders = []) {
  const out = [], R = rng(88);
  for (let k = 0; k < count * 30 && out.length < count; k++) {
    const z = (R() * 2 - 1) * 520, side = R() < 0.5 ? -1 : 1, x = riverX(z) + side * (riverHalf(z) + (R() - 0.42) * 26), h = heightAt(x, z);
    if (h < -1.1 || h > 1.5 || Math.abs(z - BRIDGE.z) < 4 || placeDist(x, z) < 2.5 || laneDist(x, z) < 0.6) continue;
    if (noise(x * 0.05, z * 0.05) < 0.02) continue;
    const s = 0.16 + 1.25 * R() ** 5 + 0.28 * R(); out.push([x, h + s * 0.12, z, s, R() * 6.283, 0.65 + R() * 0.7, R(), 0.8 + R() * 0.5]);
  }
  boulders.forEach(([x, y, z, s], k) => out.push([x, y, z, s, hash2(k, 1) * 6.283, 0.95 + 0.35 * hash2(k, 2), 0.25 + 0.4 * hash2(k, 3), 0.85 + 0.3 * hash2(k, 4)]));
  return out;
}
export function makeRocks(count, boulders, pebbles) {
  const all = placeRocks(count, boulders), group = new THREE.Group();
  const make = (list, detail, cap = list.length) => {
    const g = stone(detail), G = new THREE.InstancedBufferGeometry(), A = new Float32Array(cap * 4), B = new Float32Array(cap * 4); list.forEach((r, i) => { A.set(r.slice(0, 4), i * 4); B.set(r.slice(4), i * 4); });
    G.setAttribute('position', g.attributes.position); G.setAttribute('normal', g.attributes.normal); if (g.index) G.index = g.index;
    G.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4)); G.setAttribute('iB', new THREE.InstancedBufferAttribute(B, 4)); G.instanceCount = list.length;
    const m = new THREE.Mesh(G, mat); m.frustumCulled = false; m.receiveShadow = true; group.add(m); return m;
  };
  const mat = litMaterial({
    key: 'rocks', varyings: 'varying vec3 vN; varying vec4 vB;', vertPars: 'attribute vec4 iA, iB;',
    vert: `float c=cos(iB.x), s=sin(iB.x); mat3 ry=mat3(c,0.,-s,0.,1.,0.,s,0.,c); transformed = ry*(position*vec3(iB.w,iB.y,1.0))*iA.w + iA.xyz; vN = ry*normal; vB = iB;`,
    surf: `vec2 sd = abs(vN.y) > 0.75 ? vW.xz : (abs(vN.x) > abs(vN.z) ? vW.zy : vW.xy); vec4 a = texture2D(tNoise, sd*0.17+vB.z), b = texture2D(tNoise, sd*0.61); wn = normalize(vN + vec3((texture2D(tBump, sd*0.23).ba-0.5)*0.7, 0.0).xzy);
      diffuseColor.rgb = mix(vec3(0.120,0.112,0.098), vec3(0.300,0.282,0.245), clamp(vB.z*0.6+a.r*0.5,0.0,1.0))*(0.65+0.6*b.g);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.075,0.085,0.040), smoothstep(0.55,0.75,a.r)*max(wn.y,0.0)*0.6);
      diffuseColor.rgb *= mix(0.38, 1.0, smoothstep(0.02,0.30,vW.y + (b.g-0.5)*0.12)); ao = mix(0.45,1.0,smoothstep(-0.6,0.5,vN.y));`,
  });
  const loose = all.slice(0, all.length - boulders.length), piled = all.slice(all.length - boulders.length);
  if (pebbles) { make(loose.filter((r) => r[3] > 0.75), 2); make(loose.filter((r) => r[3] <= 0.75), 1); } else make(loose, 1);      // Low: one draw
  if (piled.length) {                                              // the cave's boulders are finer, and skipped when out of view
    const m = make(piled, pebbles ? 6 : 3), b = new THREE.Box3(); piled.forEach((r) => b.expandByPoint(new THREE.Vector3(r[0], r[1], r[2])));
    m.geometry.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); m.geometry.boundingSphere.radius += 7; m.frustumCulled = true;
  }
  // Gravel near the eye, picked from a fixed grid so a stone never moves when the camera does.
  const near = make([], 0, pebbles), REACH = 34, step = 0.62; let last = '';
  function update(eye) {
    const cx = Math.floor(eye.x / 6), cz = Math.floor(eye.z / 6), low = eye.y - Math.max(0, heightAt(eye.x, eye.z)) < 14, key = `${cx},${cz},${low}`; if (key === last) return; last = key;
    const a = near.geometry.attributes.iA, b = near.geometry.attributes.iB, i0 = Math.round((cx * 6 + 3) / step), j0 = Math.round((cz * 6 + 3) / step), n = Math.ceil(REACH / step), found = []; near.visible = low; if (!low) return;
    for (let j = j0 - n; j <= j0 + n; j++) for (let i = i0 - n; i <= i0 + n; i++) {
      if (hash2(i, j, 41) > 0.7) continue; const x = (i + hash2(i, j, 42)) * step, z = (j + hash2(i, j, 43)) * step, d = Math.hypot(i - i0, j - j0) * step; if (d > REACH || Math.abs(Math.abs(riverDist(x, z)) - riverHalf(z)) > 12) continue;
      const h = heightAt(x, z); if (h < -0.35 || h > 0.95 || placeDist(x, z) < 0) continue; found.push([d, x, h, z, i, j]);
    }
    found.sort((p, q) => p[0] - q[0] || p[4] - q[4] || p[5] - q[5]); const k = Math.min(pebbles, found.length);
    for (let e = 0; e < k; e++) { const [, x, h, z, i, j] = found[e], s = 0.05 + 0.17 * hash2(i, j, 44) ** 2.4; a.array.set([x, h + s * 0.2, z, s], e * 4); b.array.set([hash2(i, j, 45) * 6.283, 0.8, hash2(i, j, 46), 0.8 + 0.5 * hash2(i, j, 47)], e * 4); }
    near.geometry.instanceCount = k; a.needsUpdate = b.needsUpdate = true;
  }
  return { group, update };
}

export function makeGrass(count, herbs) {
  const g = new THREE.InstancedBufferGeometry(), P = [], N = [], T = [], I = [];
  for (let k = 0; k < 2; k++) { const a = k * 1.35, c = Math.cos(a) * 0.5, s = Math.sin(a) * 0.5, b = P.length / 3;
    P.push(-c, 0, -s, c, 0, s, c, 1, s, -c, 1, -s); for (let q = 0; q < 4; q++) N.push(0, 1, 0); T.push(0.502, 0.998, 0.998, 0.998, 0.998, 0.504, 0.502, 0.504); I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I);
  g.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4)); g.instanceCount = 0;
  const REACH = 44;
  const m = new THREE.Mesh(g, litMaterial({
    key: 'grass', side: THREE.DoubleSide, alphaToCoverage: true, varyings: 'varying vec2 vUv2; varying vec4 vB; varying float vF;', vertPars: 'attribute vec4 iA, iB; uniform vec3 uEye; uniform float uTime;',
    vert: `float c=cos(iB.x), s=sin(iB.x); vec3 q = vec3(position.x*c-position.z*s, position.y, position.x*s+position.z*c);
      vF = 1.0 - smoothstep(${(REACH * 0.6).toFixed(1)}, ${REACH.toFixed(1)}, length(iA.xz-uEye.xz)); transformed = q*vec3(iA.w*iB.w,iA.w*mix(0.5,1.0,vF),iA.w*iB.w) + iA.xyz;
      transformed.xz += position.y*position.y*iA.w*0.16*vec2(sin(uTime*${(6.28318 / WIND_PERIOD * 1.6).toFixed(3)}+iA.x*0.7+iA.z*0.4), 0.5*sin(uTime*2.1+iA.z)); vUv2 = uv; vB = iB;`,
    fragPars: 'uniform sampler2D tLeaf;',
    surf: `vec4 l = texture2D(tLeaf, vUv2); float up = 1.0-(vUv2.y-0.5)*2.0; vec2 px = fwidth(vUv2)*1024.0; float falloff=1.-smoothstep(.45,.96,abs((vUv2.x-.75)*4.)+.24*up);
      float al=l.a*falloff*(1.+.19*max(0.,log2(max(px.x,px.y))));
      diffuseColor.a = clamp((al-0.40)/max(fwidth(al),0.07)+0.5,0.0,1.0)*vF; gone = diffuseColor.a < 0.17;
      vec3 gr = vB.y < 0.5 ? mix(vec3(0.056,0.082,0.024), vec3(0.112,0.116,0.042), vB.z) : mix(vec3(0.190,0.165,0.085), vec3(0.120,0.135,0.045), vB.z);
      diffuseColor.rgb = gr*mix(1.0, l.r*1.8, 0.7)*mix(.63,1.36,up)*vec3(.92,1.,1.07); wn = vec3(0.0,1.0,0.0); ao = mix(0.70,1.0,up)*texture2D(tNormal,mapUv(vW.xz)).b; thin = 0.35*up;`,
  }));
  m.frustumCulled = false; m.receiveShadow = true;
  let last = '';
  function update(eye) {
    const cx = Math.floor(eye.x / 9), cz = Math.floor(eye.z / 9), low = eye.y - heightAt(eye.x, eye.z) < 34, key = `${cx},${cz},${low}`; if (key === last) return; last = key;
    m.visible = low; if (!low) return;
    const x0 = cx * 9 + 4.5, z0 = cz * 9 + 4.5, step = Math.sqrt(Math.PI * REACH * REACH / (count * 1.7)), n = Math.ceil(REACH / step), a = g.attributes.iA.array, b = g.attributes.iB.array; let k = 0;
    const i0 = Math.round(x0 / step), j0 = Math.round(z0 / step);
    for (let j = j0 - n; j <= j0 + n && k < count; j++) for (let i = i0 - n; i <= i0 + n && k < count; i++) {
      const x = (i + hash2(i, j, 1)) * step, z = (j + hash2(i, j, 2)) * step; if (Math.hypot(x - x0, z - z0) > REACH) continue;
      const h = heightAt(x, z); if (h < 0.05) continue; const rd = Math.abs(riverDist(x, z)), pick = hash2(i, j, 3), patch = noise(x * 0.06, z * 0.06);
      const reed = h < 1.5 && patch > 0.12; if (!reed && (h < 1.35 || pick > 0.62 + patch)) continue;
      if (laneDist(x, z) < 0.35 || houseDist(x, z) < 1.2 || terraceMask(x, z) > 0.4 || (Math.abs(x - (BRIDGE.x0 + BRIDGE.x1) / 2) < 34 && Math.abs(z - BRIDGE.z) < 2.6)) continue;
      if (placeDist(x, z) < 0.2) continue;
      const [crop, shape] = rd > 44 && rd < 200 ? fieldAt(x, z) : [0, 0];
      if (shape > 0.86) {                                                  // rice, or cut stubble
        const ripe = crop < 0.34, s = ripe ? 0.22 + 0.1 * pick : 0.46 + 0.22 * pick; a.set([x, h - 0.04, z, s], k * 4); b.set([hash2(i, j, 5) * 3.14, ripe ? 1 : 0, 0.15 + 0.3 * pick, ripe ? 1.5 : 1.3], k * 4); k++; continue;
      }
      const s = reed ? 0.8 + 0.8 * hash2(i, j, 4) : 0.17 + 0.30 * hash2(i, j, 4) ** 2;
      a.set([x, h - 0.05, z, s], k * 4); b.set([hash2(i, j, 5) * 3.14, reed ? 1 : 0, hash2(i, j, 6), reed ? 0.75 : 1.5], k * 4); k++;
    }
    for (const e of herbs) { if (k >= count) break; if (Math.hypot(e[0] - x0, e[2] - z0) > REACH) continue; a.set([e[0], e[1], e[2], e[3]], k * 4); b.set([e[0] * 7 % 3.14, e[4], e[2] * 3 % 1, 1.1], k * 4); k++; }
    g.instanceCount = k; g.attributes.iA.needsUpdate = g.attributes.iB.needsUpdate = true;
  }
  return { mesh: m, update };
}

/** Soft sheets of mist that fade where they touch the ground, plus smoke from three kitchens. */
export function makeMist(count) {
  const A = [], B = [], r = rng(606);
  for (let k = 0; k < count * 40 && A.length < count * 4; k++) {
    const z = 420 - 1700 * r() ** 0.9, side = r() < 0.5 ? -1 : 1, d = r() ** 0.8 * (z < -400 ? 620 : 420), x = riverX(Math.max(-900, z)) + side * d, h = heightAt(x, z);
    if (h > 260) continue; const s = 70 + 150 * r() + Math.max(0, -z) * 0.05;
    A.push(x, Math.max(h, 0) + s * 0.10 + 6 * r(), z, s); B.push(r(), 0.22 + 0.13 * r(), 0.45 + 0.55 * r(), 0);
  }
  for (const n of [1, 5, 6]) { const h = HOUSES[n]; for (let k = 0; k < 9; k++) { A.push(h.x + 1.2, h.y + (h.floors === 2 ? 8.4 : 5.6), h.z + h.w * 0.22, 1); B.push(k / 9 + n * 0.037, 1, 0.8, 1); } }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(new Float32Array(B), 4)); g.instanceCount = A.length / 4;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 iA, iB; varying vec2 vQ; varying vec3 vW; varying vec4 vB; varying float vS; uniform vec3 uEye; uniform float uTime, uMist;
    void main(){ vec3 c = iA.xyz; float s = iA.w, sy = s*iB.y*1.6; vS = 1.0;
      if (iB.w > 0.5) { float k = fract(uTime/14.0 + iB.x); c += vec3(6.0*k*k + 0.7*sin(uTime*0.6+iB.x*20.0)*k, 15.0*k, 2.0*k*k); s = 0.8 + 6.5*k; sy = s; vS = smoothstep(0.0,0.08,k)*(1.0-k)*(1.0-k)*0.55; }
      else c.xz += vec2(0.35,1.0)*mod(uTime*${MIST_DRIFT.toFixed(2)}*iB.z + iB.x*160.0, 160.0) - vec2(28.0,80.0);
      if (iB.w < 0.5) vS = smoothstep(0.0,0.2,fract(uTime*${(MIST_DRIFT / 160).toFixed(6)}*iB.z + iB.x))*(1.0-smoothstep(0.8,1.0,fract(uTime*${(MIST_DRIFT / 160).toFixed(6)}*iB.z + iB.x)));
      vec3 f = normalize(uEye-c); vec3 rt = normalize(vec3(f.z,0.0,-f.x)); vec3 up = normalize(mix(vec3(0.0,1.0,0.0),cross(f,rt),0.4));
      vW = c + rt*position.x*s*(iB.w>0.5?1.0:1.6) + up*position.y*sy; vQ = position.xy; vB = iB; gl_Position = projectionMatrix*viewMatrix*vec4(vW,1.0); }`,
    fragmentShader: `varying vec2 vQ; varying vec3 vW; varying vec4 vB; varying float vS; ${AIR}
    void main(){ float smoke = step(0.5,vB.w); float q = 1.0 - smoothstep(0.12,0.5,length(vQ));
      vec2 uv = smoke > 0.5 ? vQ*0.35+vB.x*3.0 : vQ*vec2(0.42,0.17)+vB.x*7.0+vec2(uTime*0.0012,0.0);
      float n = texture2D(tNoise,uv).r*0.7+texture2D(tNoise,uv*3.1+0.3).r*0.3; float a = q*smoothstep(0.34,0.72,n);
      float gh = texture2D(tHeight, mapUv(vW.xz)).r; float d = length(vW-uEye);
      a *= smoothstep(0.0, smoke>0.5?1.0:22.0, vW.y-max(gh,0.0)) * smoothstep(smoke>0.5?2.0:25.0, smoke>0.5?8.0:130.0, d);
      a *= smoke>0.5 ? vS : vS*vB.z*smoothstep(0.12,0.9,uMist)*0.85;
      vec3 dir = normalize(vW-uEye); float hs = hillSun(vW.xz);
      vec3 c = uHorizon*0.62 + uZenith*0.30 + uSunCol*(0.13+0.40*pow(max(dot(dir,uSun),0.0),4.0))*hs;
      if (smoke>0.5) c *= 0.75;
      gl_FragColor = vec4(mix(c, throughAir(c,vW), 0.8), a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
  m.frustumCulled = false; m.renderOrder = 3; return m;
}
