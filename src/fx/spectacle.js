// Explosive Xianxia Spectacle Engine — Bagua Dharma Arrays, Dimensional Ink-Gold Slashes,
// Sky-Piercing Pillars + Dharma Halos, Phantom Sword Rain, Volumetric Shock Domes,
// Dual Hand Martial Ribbon Trails, and Dodge Spirit Afterimages.
// Deterministic single time `t` (no Date.now, no Math.random).
import * as T from 'three';
import { rng, clamp } from '../world/noise.js';
import { B } from '../player/bones.js';

const TAU = Math.PI * 2;

// ---------------------------------------------------------------------------
// 1. BAGUA DHARMA ARRAY (Pháp Trận Bát Quái Liên Hoàn) — Pool of 6 ground seals
// ---------------------------------------------------------------------------
const sealV = `
varying vec2 vUv;
void main(){
  vUv = uv * 2.0 - 1.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const sealF = `
uniform float uAge, uLife, uSeed;
uniform vec3 uColor, uCore;
varying vec2 vUv;

float seg(vec2 p, vec2 a, vec2 b){
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
  return length(pa - ba * h);
}
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

void main(){
  float q = clamp(uAge / max(uLife, 0.001), 0.0, 1.0);
  if(q <= 0.0 || q >= 1.0) discard;
  float expand = smoothstep(0.0, 0.14, q);
  float fade = (1.0 - smoothstep(0.55, 1.0, q));
  vec2 p = vUv / max(0.32 + 0.68 * expand, 0.01);
  float r = length(p);
  if(r > 1.05) discard;

  // Counter-rotating frames
  vec2 pOut = rot(uAge * 0.85 + uSeed) * p;
  vec2 pIn  = rot(-uAge * 1.45 - uSeed * 0.7) * p;
  float aOut = atan(pOut.y, pOut.x);
  float aIn  = atan(pIn.y, pIn.x);

  // Outer double circle + octagonal Bagua frame
  float ring1 = exp(-pow((r - 0.92) * 38.0, 2.0));
  float ring2 = exp(-pow((r - 0.84) * 44.0, 2.0));
  float ring3 = exp(-pow((r - 0.56) * 40.0, 2.0));
  float ring4 = exp(-pow((r - 0.30) * 36.0, 2.0));

  // Octagon SDF
  float sector = floor((aOut + 3.14159265) / (3.14159265 * 0.25));
  float sa = (sector + 0.5) * (3.14159265 * 0.25) - 3.14159265;
  vec2 op = rot(-sa) * pOut;
  float oct = exp(-pow((op.x - 0.76) * 36.0, 2.0)) * step(abs(op.y), 0.33);

  // 8 Trigrams (Bát Quái 3-bar glyphs around r = 0.62..0.74)
  float trigram = 0.0;
  float barMask = step(abs(op.y), 0.16);
  for(int i = 0; i < 3; i++){
    float rx = 0.61 + float(i) * 0.052;
    float bar = exp(-pow((op.x - rx) * 62.0, 2.0)) * barMask;
    // Deterministic yin/yang split based on sector bits
    float bit = mod(floor(sector / pow(2.0, float(i))), 2.0);
    float split = mix(1.0, smoothstep(0.022, 0.036, abs(op.y)), bit);
    trigram = max(trigram, bar * split);
  }

  // Inner sacred 8-point Daoist star
  float starR = 0.42 + 0.11 * cos(aIn * 8.0);
  float star = exp(-pow((r - starR) * 34.0, 2.0));

  // Spinning outer rune ticks
  float runeTicks = exp(-pow((r - 0.88) * 28.0, 2.0)) * smoothstep(0.15, 0.85, sin(aOut * 24.0));

  // Expanding shockwave ring
  float shockR = q * 1.12;
  float shock = exp(-pow((r - shockR) * 14.0, 2.0)) * (1.0 - q) * 1.35;

  // Radial spirit fissures
  float rays = pow(max(0.0, cos(aIn * 8.0)), 14.0) * smoothstep(0.95, 0.25, r) * smoothstep(0.10, 0.32, r);

  // Ink dark backing disk so bright gold runes pop even on bright stone
  float inkDisk = smoothstep(0.98, 0.55, r) * 0.42 * fade;

  float sigil = clamp(ring1 + ring2 * 0.9 + ring3 * 0.85 + ring4 * 0.7 + oct * 0.95 + trigram * 1.25 + star * 0.85 + runeTicks * 0.8 + rays * 0.65, 0.0, 2.2);
  float pulse = 0.85 + 0.30 * sin(uAge * 14.0 - r * 8.0);

  vec3 col = mix(vec3(0.03, 0.02, 0.04), uColor * 1.45, smoothstep(0.08, 0.65, sigil));
  col += uCore * (pow(clamp(sigil * 0.62, 0.0, 1.5), 2.1) * pulse + shock * 1.65);

  float alpha = clamp(max(inkDisk, sigil * 0.88 + shock * 0.95) * fade, 0.0, 1.0);
  if(alpha < 0.015) discard;
  gl_FragColor = vec4(min(col * (1.1 + 0.7 * (1.0 - q)), vec3(4.8)), alpha);
}`;

// ---------------------------------------------------------------------------
// 2. DIMENSIONAL CRESCENT SLASH RIFT (Trảm Không Xé Toạc) — Ink core + Plasma edge
// ---------------------------------------------------------------------------
function makeSlashGeometry() {
  const segU = 36, segV = 8;
  const pos = [], uvs = [], idx = [];
  for (let i = 0; i <= segU; i++) {
    const u = i / segU; // 0..1 along arc
    const ang = (u - 0.5) * Math.PI * 1.32;
    const taper = Math.sin(u * Math.PI);
    const rOuter = 2.15 + 0.35 * taper;
    const width = 0.14 + 0.92 * Math.pow(taper, 0.78);
    for (let j = 0; j <= segV; j++) {
      const v = j / segV; // 0 = inner trailing edge, 1 = outer cutting edge
      const r = rOuter - (1 - v) * width;
      const x = Math.sin(ang) * r;
      const z = Math.cos(ang) * r - 1.15;
      const y = (v - 0.5) * 0.08 * taper + Math.sin(u * Math.PI * 2) * 0.06;
      pos.push(x, y, z);
      uvs.push(u, v);
    }
  }
  const stride = segV + 1;
  for (let i = 0; i < segU; i++) {
    for (let j = 0; j < segV; j++) {
      const a = i * stride + j, b = a + 1, c = a + stride, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  return g;
}

const slashV = `
uniform float uAge, uLife;
varying vec2 vUv;
void main(){
  vUv = uv;
  float q = clamp(uAge / max(uLife, 0.001), 0.0, 1.0);
  vec3 p = position;
  // Whip-forward burst & expansion
  float burst = 1.0 - pow(1.0 - q, 3.0);
  p.xz *= 0.62 + 0.85 * burst;
  p.z += burst * 2.4;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const slashF = `
uniform float uAge, uLife, uSeed;
uniform vec3 uColor, uCore;
varying vec2 vUv;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}

void main(){
  float q = clamp(uAge / max(uLife, 0.001), 0.0, 1.0);
  if(q <= 0.0 || q >= 1.0) discard;

  // Sweep reveal along arc u
  float sweep = smoothstep(0.0, 0.22, q);
  float arcMask = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
  float noise = n2(vec2(vUv.x * 14.0 - uAge * 16.0 + uSeed, vUv.y * 5.0));
  float noise2 = n2(vec2(vUv.x * 28.0 + uSeed, vUv.y * 11.0 - uAge * 12.0));

  // Razor-sharp bright leading edge (vUv.y near 1.0)
  float edge = exp(-pow((1.0 - vUv.y) * 9.5, 2.0));
  // Dramatic Sumi-e Ink Void Core band right behind the cutting edge!
  float inkBand = smoothstep(0.28, 0.52, vUv.y) * smoothstep(0.88, 0.62, vUv.y) * (0.65 + 0.35 * noise);
  // Fiery/electric calligraphy tail streaks
  float tail = smoothstep(0.04, 0.68, vUv.y) * smoothstep(0.28, 0.82, noise * 0.7 + noise2 * 0.5);

  float dissolve = smoothstep(q * 1.15 - 0.18, q * 1.15 + 0.12, vUv.y * 0.65 + noise * 0.55);
  float fade = (1.0 - smoothstep(0.45, 1.0, q)) * sweep * arcMask * dissolve;

  vec3 col = mix(uColor * 1.85, vec3(0.02, 0.012, 0.03), inkBand * 0.92);
  col += uCore * (edge * 3.8 + pow(tail * edge, 1.2) * 1.6);
  col += uColor * tail * 1.25 * (1.0 - inkBand * 0.65);

  float alpha = clamp((edge * 1.15 + inkBand * 0.95 + tail * 0.68) * fade, 0.0, 1.0);
  if(alpha < 0.02) discard;
  gl_FragColor = vec4(min(col, vec3(5.2)), alpha);
}`;

// ---------------------------------------------------------------------------
// 3. SKY-PIERCING CELESTIAL PILLAR + FLOATING DHARMA HALO (Trụ Thiên Quang)
// ---------------------------------------------------------------------------
const pillarV = `
uniform float uAge, uLife;
varying vec2 vUv;
void main(){
  vUv = uv;
  float q = clamp(uAge / max(uLife, 0.001), 0.0, 1.0);
  vec3 p = position;
  float open = smoothstep(0.0, 0.14, q);
  float pinch = 1.0 - 0.42 * smoothstep(0.45, 1.0, q);
  float flare = 1.0 + 0.55 * pow(uv.y, 1.6) + 0.25 * (1.0 - uv.y);
  p.xz *= (0.35 + 0.78 * open) * pinch * flare;
  p.y *= 0.25 + 0.85 * smoothstep(0.0, 0.18, q);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const pillarF = `
uniform float uAge, uLife, uSeed;
uniform vec3 uColor, uCore;
varying vec2 vUv;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}

void main(){
  float q = clamp(uAge / max(uLife, 0.001), 0.0, 1.0);
  if(q <= 0.0 || q >= 1.0) discard;
  float fade = smoothstep(0.0, 0.10, q) * (1.0 - smoothstep(0.42, 1.0, q));

  // Counter-twisting calligraphic energy ribbons climbing skyward
  float twist1 = vUv.x * 6.0 + vUv.y * 2.6 - uAge * 5.2 + uSeed;
  float twist2 = vUv.x * 9.0 - vUv.y * 3.4 - uAge * 7.8 - uSeed;
  float s1 = n2(vec2(twist1, vUv.y * 4.5 - uAge * 6.5));
  float s2 = n2(vec2(twist2, vUv.y * 7.0 - uAge * 9.2));

  // Crisp translucent swirling calligraphic ribbons (no solid white-out wall so bosses stay clearly visible!)
  float ribbon1 = pow(smoothstep(0.56, 0.90, s1), 1.6);
  float ribbon2 = pow(smoothstep(0.64, 0.94, s2), 1.8);
  float vFade = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.16, vUv.y);

  vec3 col = uColor * (0.95 * ribbon1 + 0.55 * ribbon2) + uCore * (ribbon2 * 1.55 + ribbon1 * ribbon1 * 0.85);
  float alpha = clamp((ribbon1 * 0.46 + ribbon2 * 0.42) * vFade * fade, 0.0, 0.62);
  if(alpha < 0.015) discard;
  gl_FragColor = vec4(min(col, vec3(2.8)), alpha);
}`;

// ---------------------------------------------------------------------------
// 4. VOLUMETRIC SHOCKWAVE DOME (Sóng Xung Kích Khí Lãng)
// ---------------------------------------------------------------------------
const domeV = `
uniform float uAge, uLife;
varying vec3 vNorm, vView;
varying vec2 vUv;
void main(){
  vUv = uv;
  float q = clamp(uAge / max(uLife, 0.001), 0.0, 1.0);
  float expand = 0.25 + 1.15 * (1.0 - pow(1.0 - q, 2.6));
  vec3 p = position * expand;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vNorm = normalize(normalMatrix * normal);
  vView = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;

const domeF = `
uniform float uAge, uLife;
uniform vec3 uColor, uCore;
varying vec3 vNorm, vView;
varying vec2 vUv;
void main(){
  float q = clamp(uAge / max(uLife, 0.001), 0.0, 1.0);
  if(q <= 0.0 || q >= 1.0) discard;
  float rim = pow(max(0.0, 1.0 - abs(dot(normalize(vNorm), normalize(vView)))), 2.8);
  float ring = exp(-pow((vUv.y - (0.2 + 0.65 * q)) * 10.0, 2.0));
  float fade = smoothstep(0.0, 0.08, q) * (1.0 - smoothstep(0.28, 1.0, q));
  vec3 col = uColor * (1.05 * rim + 0.72 * ring) + uCore * (1.65 * pow(rim, 1.8) + 1.15 * ring);
  float alpha = clamp((rim * 0.55 + ring * 0.38) * fade, 0.0, 0.68);
  if(alpha < 0.015) discard;
  gl_FragColor = vec4(min(col, vec3(3.2)), alpha);
}`;

// ---------------------------------------------------------------------------
// 5. VORTEX EMBER & CALLIGRAPHY SPARKS (240 Instanced Spiraling Sparks)
// ---------------------------------------------------------------------------
const sparkV = `
attribute vec4 aSeed; // x=angle, y=speed, z=height, w=burstIdx
uniform float uTime;
uniform vec4 uBursts[4]; // xyz = pos, w = startTime
uniform vec3 uColors[4];
varying vec2 vUv;
varying vec3 vCol;
varying float vFade;
void main(){
  int bi = int(aSeed.w + 0.5);
  vec4 b = uBursts[bi];
  float age = uTime - b.w;
  float life = 0.72 + aSeed.y * 0.55;
  float q = clamp(age / life, 0.0, 1.0);
  if(age < 0.0 || q >= 1.0){
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    vFade = 0.0;
    return;
  }
  // Helical upward vortex + explosive radial expansion
  float swirl = aSeed.x + age * (3.2 + aSeed.y * 4.5) * (mod(aSeed.x, 2.0) > 1.0 ? 1.0 : -1.0);
  float rad = 0.35 + (1.0 - pow(1.0 - q, 2.4)) * (1.8 + aSeed.y * 4.2);
  float h = 0.15 + q * (1.6 + aSeed.z * 5.2) - 1.4 * q * q * (1.0 - aSeed.z * 0.6);
  vec3 worldPos = b.xyz + vec3(cos(swirl) * rad, max(0.06, h), sin(swirl) * rad);

  // Stretch along velocity tangent
  vec4 mv = viewMatrix * vec4(worldPos, 1.0);
  float sz = (0.045 + 0.075 * aSeed.z) * (1.0 - q * 0.65);
  vec2 stretch = vec2(sz * 0.55, sz * (2.6 + 2.2 * aSeed.y));
  // Rotate billboard slightly by seed
  float ca = cos(swirl), sa = sin(swirl);
  vec2 off = mat2(ca, -sa, sa, ca) * (position.xy * stretch);
  mv.xy += off;
  gl_Position = projectionMatrix * mv;
  vUv = position.xy;
  vCol = uColors[bi];
  vFade = smoothstep(0.0, 0.08, q) * (1.0 - smoothstep(0.45, 1.0, q));
}`;

const sparkF = `
varying vec2 vUv;
varying vec3 vCol;
varying float vFade;
void main(){
  float d = dot(vUv, vUv);
  if(d > 1.0 || vFade < 0.01) discard;
  float core = exp(-d * 4.5);
  vec3 col = mix(vCol * 1.6, vec3(1.0, 0.96, 0.86) * 2.8, core);
  gl_FragColor = vec4(col, core * vFade);
}`;

// ---------------------------------------------------------------------------
// 6. PHANTOM SWORD RAIN (Vạn Kiếm Quy Tông — 20 Instanced Flying Swords)
// ---------------------------------------------------------------------------
function makeSwordGeometry() {
  // Crisp tapered Daoist Jian sword (blade + crossguard + hilt)
  const g = new T.BufferGeometry();
  const v = [
    // Blade tip (+Y = +0.95), base at Y = -0.35
    0, 0.95, 0,   -0.055, 0.05, 0.016,   0.055, 0.05, 0.016,
    0, 0.95, 0,    0.055, 0.05, -0.016, -0.055, 0.05, -0.016,
    -0.055, 0.05, 0.016,  -0.065, -0.32, 0.018,  0.065, -0.32, 0.018,
    -0.055, 0.05, 0.016,   0.065, -0.32, 0.018,  0.055, 0.05, 0.016,
    // Crossguard
    -0.18, -0.32, 0.02,   0.18, -0.32, 0.02,   0.14, -0.38, 0.02,
    -0.18, -0.32, 0.02,   0.14, -0.38, 0.02,  -0.14, -0.38, 0.02,
    // Hilt
    -0.024, -0.38, 0.015,  0.024, -0.38, 0.015,  0.024, -0.62, 0.015,
    -0.024, -0.38, 0.015,  0.024, -0.62, 0.015, -0.024, -0.62, 0.015,
  ];
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  g.computeVertexNormals();
  return g;
}

// ---------------------------------------------------------------------------
// 7. DUAL HAND MARTIAL RIBBON TRAILS (Kiếm Khí Quỹ Đạo)
// ---------------------------------------------------------------------------
function makeRibbonTrail(segments = 22) {
  const pos = new Float32Array((segments + 1) * 2 * 3);
  const uvs = new Float32Array((segments + 1) * 2 * 2);
  const idx = [];
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    uvs[i * 4] = u; uvs[i * 4 + 1] = 0;
    uvs[i * 4 + 2] = u; uvs[i * 4 + 3] = 1;
    if (i < segments) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      idx.push(a, c, b, b, c, d);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new T.BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  const mat = new T.ShaderMaterial({
    uniforms: {
      uColor: { value: new T.Color('#f5bd4c') },
      uCore: { value: new T.Color('#fff5d6') },
      uOpacity: { value: 0 },
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform vec3 uColor, uCore;
      uniform float uOpacity;
      varying vec2 vUv;
      void main(){
        float along = pow(max(0.0, 1.0 - vUv.x), 1.45) * smoothstep(0.0, 0.08, vUv.x);
        float across = max(0.0, sin(clamp(vUv.y, 0.0, 1.0) * 3.14159265));
        vec3 col = uColor * (1.35 * across) + uCore * pow(across, 3.0) * 2.1;
        float a = across * along * uOpacity * 0.82;
        if(a < 0.015) discard;
        gl_FragColor = vec4(min(col, vec3(3.4)), a);
      }`,
    transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
  });
  const mesh = new T.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.renderOrder = 6;
  const history = Array.from({ length: segments + 1 }, () => new T.Vector3());
  const sideVec = new T.Vector3();
  let seeded = false;

  function reset(pt) {
    for (const h of history) h.copy(pt);
    seeded = true;
  }
  function push(pt, active, color) {
    if (!seeded) reset(pt);
    for (let i = segments; i > 0; i--) history[i].copy(history[i - 1]);
    history[0].copy(pt);
    if (color) mat.uniforms.uColor.value.copy(color);
    const targetOp = active ? 0.92 : 0.0;
    mat.uniforms.uOpacity.value += (targetOp - mat.uniforms.uOpacity.value) * (active ? 0.42 : 0.14);
    if (mat.uniforms.uOpacity.value < 0.02) { mesh.visible = false; return; }
    mesh.visible = true;
    for (let i = 0; i <= segments; i++) {
      const p = history[i];
      const next = history[Math.min(segments, i + 1)];
      sideVec.subVectors(p, next);
      if (sideVec.lengthSq() < 1e-6) sideVec.set(0, 1, 0);
      else sideVec.normalize();
      // Ribbon normal perpendicular to motion & up
      const w = (0.045 + 0.16 * (1 - i / segments)) * mat.uniforms.uOpacity.value;
      const rx = -sideVec.z * w, ry = 0.38 * w, rz = sideVec.x * w;
      const k = i * 6;
      pos[k] = p.x - rx; pos[k + 1] = p.y - ry; pos[k + 2] = p.z - rz;
      pos[k + 3] = p.x + rx; pos[k + 4] = p.y + ry; pos[k + 5] = p.z + rz;
    }
    geo.attributes.position.needsUpdate = true;
  }
  return { mesh, push, reset, dispose() { geo.dispose(); mat.dispose(); } };
}

// ---------------------------------------------------------------------------
// MAIN SPECTACLE ENGINE
// ---------------------------------------------------------------------------
export function makeSpectacle(low = false) {
  const group = new T.Group();
  const rand = rng(20269);

  // Palette helper: ensure rich non-AI-slop gold/crimson/element harmony
  const tmpCol = new T.Color();
  const tmpCore = new T.Color('#fff4d6');
  function tuneColor(hexOrColor) {
    tmpCol.set(hexOrColor || '#f2b84b');
    const hsl = {};
    tmpCol.getHSL(hsl);
    // Avoid neon cyan/acid-green AI slop; shift overly saturated cyan-greens toward imperial jade-gold or amber
    if (hsl.h > 0.38 && hsl.h < 0.56 && hsl.s > 0.6) {
      tmpCol.setHSL(0.46, 0.48, Math.min(0.58, hsl.l));
    }
    return tmpCol.clone();
  }

  // --- Pool 1: Bagua Dharma Seals (6) ---
  const sealGeo = new T.PlaneGeometry(1, 1);
  sealGeo.rotateX(-Math.PI / 2);
  const seals = Array.from({ length: 6 }, (_, i) => {
    const mat = new T.ShaderMaterial({
      uniforms: {
        uAge: { value: -1 }, uLife: { value: 1.4 }, uSeed: { value: i * 1.73 },
        uColor: { value: new T.Color('#f5be52') }, uCore: { value: new T.Color('#fff3cf') },
      },
      vertexShader: sealV, fragmentShader: sealF,
      transparent: true, depthWrite: false, side: T.DoubleSide,
    });
    const mesh = new T.Mesh(sealGeo, mat);
    mesh.visible = false; mesh.renderOrder = 3; mesh.frustumCulled = false;
    group.add(mesh);
    return { mesh, mat, start: -99, life: 1.4 };
  });
  let sealCur = 0;
  function spawnSeal(x, z, t, scale, color, life = 1.35) {
    const s = seals[sealCur++ % seals.length];
    s.start = t; s.life = life;
    s.mesh.position.set(x, 0.045 + (sealCur % 3) * 0.006, z);
    s.mesh.scale.setScalar(scale);
    s.mat.uniforms.uLife.value = life;
    s.mat.uniforms.uColor.value.copy(color);
    s.mat.uniforms.uCore.value.copy(tmpCore);
  }

  // --- Pool 2: Dimensional Crescent Slash Rifts (8) ---
  const slashGeo = makeSlashGeometry();
  const slashes = Array.from({ length: 8 }, (_, i) => {
    const mat = new T.ShaderMaterial({
      uniforms: {
        uAge: { value: -1 }, uLife: { value: 0.62 }, uSeed: { value: i * 2.17 },
        uColor: { value: new T.Color('#e8562a') }, uCore: { value: new T.Color('#fff6dc') },
      },
      vertexShader: slashV, fragmentShader: slashF,
      transparent: true, depthWrite: false, side: T.DoubleSide,
    });
    const mesh = new T.Mesh(slashGeo, mat);
    mesh.visible = false; mesh.renderOrder = 5; mesh.frustumCulled = false;
    group.add(mesh);
    return { mesh, mat, start: -99, life: 0.62 };
  });
  let slashCur = 0;
  function spawnSlash(x, y, z, yaw, roll, pitch, scale, t, color, life = 0.56) {
    const s = slashes[slashCur++ % slashes.length];
    s.start = t; s.life = life;
    s.mesh.position.set(x, y, z);
    s.mesh.rotation.set(pitch, yaw, roll, 'YXZ');
    s.mesh.scale.setScalar(scale);
    s.mat.uniforms.uLife.value = life;
    s.mat.uniforms.uColor.value.copy(color);
    s.mat.uniforms.uCore.value.copy(tmpCore);
  }

  // --- Pool 3: Sky-Piercing Pillars + Floating Dharma Halos (4) ---
  const pillarGeo = new T.CylinderGeometry(0.85, 1.35, 13.5, low ? 18 : 28, 1, true);
  pillarGeo.translate(0, 6.75, 0);
  const haloGeo = new T.PlaneGeometry(1, 1);
  const pillars = Array.from({ length: 4 }, (_, i) => {
    const pMat = new T.ShaderMaterial({
      uniforms: {
        uAge: { value: -1 }, uLife: { value: 1.15 }, uSeed: { value: i * 3.1 },
        uColor: { value: new T.Color('#f4b446') }, uCore: { value: new T.Color('#fff5d8') },
      },
      vertexShader: pillarV, fragmentShader: pillarF,
      transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    });
    const pMesh = new T.Mesh(pillarGeo, pMat);
    pMesh.visible = false; pMesh.renderOrder = 4; pMesh.frustumCulled = false;

    const hMat = new T.ShaderMaterial({
      uniforms: {
        uAge: { value: -1 }, uLife: { value: 1.25 }, uSeed: { value: i * 2.4 + 1.1 },
        uColor: { value: new T.Color('#f6c352') }, uCore: { value: new T.Color('#fff6db') },
      },
      vertexShader: sealV, fragmentShader: sealF,
      transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    });
    const hMesh = new T.Mesh(haloGeo, hMat);
    hMesh.visible = false; hMesh.renderOrder = 5; hMesh.frustumCulled = false;
    group.add(pMesh, hMesh);
    return { pMesh, pMat, hMesh, hMat, start: -99, life: 1.15, haloY: 4.6 };
  });
  let pillarCur = 0;
  function spawnPillar(x, z, yaw, t, scale, color, life = 1.1) {
    const p = pillars[pillarCur++ % pillars.length];
    p.start = t; p.life = life; p.haloY = 3.6 + scale * 0.9;
    p.pMesh.position.set(x, 0.02, z);
    p.pMesh.scale.set(scale, 0.85 + scale * 0.25, scale);
    p.pMat.uniforms.uLife.value = life;
    p.pMat.uniforms.uColor.value.copy(color);
    p.hMesh.position.set(x, p.haloY, z);
    p.hMesh.rotation.set(0.28, yaw, 0, 'YXZ');
    p.hMesh.scale.setScalar(3.2 + scale * 1.4);
    p.hMat.uniforms.uLife.value = life;
    p.hMat.uniforms.uColor.value.copy(color);
  }

  // --- Pool 4: Volumetric Shockwave Domes (4) ---
  const domeGeo = new T.SphereGeometry(2.6, low ? 18 : 28, low ? 12 : 18, 0, TAU, 0, Math.PI * 0.54);
  const domes = Array.from({ length: 4 }, () => {
    const mat = new T.ShaderMaterial({
      uniforms: {
        uAge: { value: -1 }, uLife: { value: 0.62 },
        uColor: { value: new T.Color('#f08238') }, uCore: { value: new T.Color('#fff5d9') },
      },
      vertexShader: domeV, fragmentShader: domeF,
      transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    });
    const mesh = new T.Mesh(domeGeo, mat);
    mesh.visible = false; mesh.renderOrder = 5; mesh.frustumCulled = false;
    group.add(mesh);
    return { mesh, mat, start: -99, life: 0.62 };
  });
  let domeCur = 0;
  function spawnDome(x, z, t, scale, color, life = 0.58) {
    const d = domes[domeCur++ % domes.length];
    d.start = t; d.life = life;
    d.mesh.position.set(x, 0.02, z);
    d.mesh.scale.setScalar(scale);
    d.mat.uniforms.uLife.value = life;
    d.mat.uniforms.uColor.value.copy(color);
  }

  // --- Pool 5: Vortex Ember & Calligraphy Sparks (240 instanced) ---
  const perBurst = low ? 28 : 60, burstCount = 4;
  const spGeo = new T.InstancedBufferGeometry();
  spGeo.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  spGeo.setIndex([0, 1, 2, 0, 2, 3]);
  spGeo.instanceCount = perBurst * burstCount;
  const spSeeds = new Float32Array(perBurst * burstCount * 4);
  for (let b = 0; b < burstCount; b++) {
    for (let j = 0; j < perBurst; j++) {
      spSeeds.set([TAU * (j + rand()) / perBurst, rand(), rand(), b], 4 * (b * perBurst + j));
    }
  }
  spGeo.setAttribute('aSeed', new T.InstancedBufferAttribute(spSeeds, 4));
  const spBursts = Array.from({ length: burstCount }, () => new T.Vector4(0, 0, 0, -99));
  const spColors = Array.from({ length: burstCount }, () => new T.Color('#f5be52'));
  const spMat = new T.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uBursts: { value: spBursts }, uColors: { value: spColors } },
    vertexShader: sparkV, fragmentShader: sparkF,
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  });
  const spMesh = new T.Mesh(spGeo, spMat);
  spMesh.frustumCulled = false; spMesh.renderOrder = 6;
  group.add(spMesh);
  let spCur = 0;
  function spawnSparks(x, y, z, t, color) {
    const i = spCur++ % burstCount;
    spBursts[i].set(x, y, z, t);
    spColors[i].copy(color);
  }

  // --- Pool 6: Phantom Sword Rain (Vạn Kiếm Quy Tông — 18 instanced flying blades) ---
  const swordCount = low ? 10 : 18;
  const swordGeo = makeSwordGeometry();
  const swordMat = new T.MeshBasicMaterial({
    color: 0xffdf96, transparent: true, opacity: 0.92, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide,
  });
  const swordInst = new T.InstancedMesh(swordGeo, swordMat, swordCount);
  swordInst.frustumCulled = false; swordInst.visible = false; swordInst.renderOrder = 5;
  group.add(swordInst);
  const swordData = Array.from({ length: swordCount }, () => ({
    sx: 0, sy: 0, sz: 0, tx: 0, ty: 0, tz: 0, delay: 0,
  }));
  let swordStart = -99, swordLife = 0.95;
  const swDummy = new T.Object3D(), swDir = new T.Vector3(), swUp = new T.Vector3(0, 1, 0);
  function spawnSwordRain(tx, tz, yaw, t, color, count = swordCount) {
    swordStart = t;
    swordMat.color.copy(color).lerp(tmpCore, 0.55);
    const n = Math.min(swordCount, count);
    for (let i = 0; i < swordCount; i++) {
      const sd = swordData[i];
      if (i >= n) { sd.delay = 99; continue; }
      const frac = (i / Math.max(1, n - 1)) - 0.5;
      const fanAng = yaw + frac * 1.65;
      const dist = 3.2 + (i % 3) * 1.35;
      const spreadX = (rand() - 0.5) * 2.4;
      const spreadZ = (rand() - 0.5) * 2.4;
      sd.sx = tx - Math.sin(fanAng) * dist + spreadX * 0.6;
      sd.sy = 4.6 + (i % 4) * 0.72 + rand() * 0.8;
      sd.sz = tz - Math.cos(fanAng) * dist + spreadZ * 0.6;
      sd.tx = tx + spreadX;
      sd.ty = 0.12;
      sd.tz = tz + spreadZ;
      sd.delay = 0.04 + (i % 6) * 0.032;
    }
  }

  // --- Pool 8: 4 Hand-Coded True-3D Procedural Xianxia Masterpieces (ZERO flat 2D billboards!) ---
  // 8A. Vân Mặc · Nhất Bút Sơn Hà — 3D Twisted Sumi-Ink & Gold-Leaf Calligraphy Ribbon
  const inkGeo = new T.CylinderGeometry(3.4, 3.8, 1.55, 48, 1, true, 0, Math.PI * 1.45);
  const inkMat = new T.ShaderMaterial({
    uniforms: { uAge: { value: 99 }, uLife: { value: 1.35 }, uCol: { value: new T.Color('#183a4a') }, uGold: { value: new T.Color('#f5cf74') } },
    transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: `
      uniform float uAge, uLife;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        float q = clamp(uAge / max(uLife, 0.01), 0.0, 1.0);
        vec3 p = position;
        float sweep = uv.x * 3.14159;
        p.y += sin(sweep * 2.0 - q * 4.5) * 0.65 + (uv.x - 0.5) * 1.2;
        p.xz *= 0.68 + 0.55 * pow(q, 0.55);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `
      uniform float uAge, uLife;
      uniform vec3 uCol, uGold;
      varying vec2 vUv;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
      void main() {
        float q = clamp(uAge / max(uLife, 0.01), 0.0, 1.0);
        float head = smoothstep(q * 1.45, q * 1.45 - 0.16, vUv.x);
        float tail = smoothstep(max(0.0, q * 1.15 - 0.72), max(0.02, q * 1.15 - 0.18), vUv.x);
        float bristles = vnoise(vec2(vUv.x * 16.0 - q * 4.0, vUv.y * 28.0)) * 0.65 + vnoise(vec2(vUv.x * 38.0, vUv.y * 64.0)) * 0.35;
        float band = 1.0 - abs(vUv.y * 2.0 - 1.0);
        float inkMask = smoothstep(0.24, 0.78, band * (0.62 + 0.65 * bristles)) * head * tail;
        float goldRim = smoothstep(0.18, 0.36, band) * (1.0 - smoothstep(0.36, 0.56, band)) * smoothstep(0.38, 0.75, bristles) * head * tail;
        float fade = (1.0 - smoothstep(0.68, 1.0, q));
        float a = clamp((inkMask * 0.88 + goldRim * 0.95) * fade, 0.0, 0.94);
        if (a < 0.02) discard;
        vec3 col = mix(vec3(0.04, 0.06, 0.09), uCol * 1.35, bristles) + uGold * goldRim * 2.4;
        gl_FragColor = vec4(col, a);
      }`,
  });
  const inkMesh = new T.Mesh(inkGeo, inkMat);
  inkMesh.visible = false; inkMesh.renderOrder = 7; group.add(inkMesh);
  let inkStart = -99, inkLife = 1.35;

  // 8B. Băng Liên · Băng Tinh Nở Rộ — 14 True-3D Faceted Refractive Ice-Crystal Lotus Spires
  const crystalGeo = new T.ConeGeometry(0.34, 3.2, 6);
  crystalGeo.translate(0, 1.5, 0);
  const crystalMat = new T.ShaderMaterial({
    uniforms: { uAge: { value: 99 }, uLife: { value: 1.45 } },
    transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: `
      varying vec3 vN, vV; varying float vH;
      void main() {
        vH = clamp(position.y / 3.1, 0.0, 1.0);
        vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * mat3(instanceMatrix) * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uAge, uLife;
      varying vec3 vN, vV; varying float vH;
      void main() {
        float q = clamp(uAge / max(uLife, 0.01), 0.0, 1.0);
        float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
        vec3 col = mix(vec3(0.14, 0.34, 0.56), vec3(0.86, 0.96, 1.0), fres * 0.85 + vH * 0.45);
        col += vec3(0.95, 0.99, 1.0) * pow(fres, 4.0) * 1.6;
        float fade = smoothstep(0.0, 0.08, q) * (1.0 - smoothstep(0.65, 1.0, q));
        gl_FragColor = vec4(col * 1.25, (0.48 + 0.46 * fres) * fade);
      }`,
  });
  const ICE_N = 14;
  const iceInst = new T.InstancedMesh(crystalGeo, crystalMat, ICE_N);
  iceInst.frustumCulled = false; iceInst.visible = false; iceInst.renderOrder = 7; group.add(iceInst);
  const iceDummy = new T.Object3D();
  let iceStart = -99, iceLife = 1.45, iceOrigin = new T.Vector3(), iceScale = 1;

  // 8C. Huyết Nguyệt · Cửu Tiêu Lôi Trụ — 8 Jagged True-3D Forked Lightning Pillars
  const boltGroup = new T.Group();
  boltGroup.visible = false; group.add(boltGroup);
  const boltMat = new T.LineBasicMaterial({ color: 0xff6238, transparent: true, opacity: 0.95, blending: T.AdditiveBlending });
  const bolts3D = Array.from({ length: 8 }, (_, i) => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(12 * 3), 3));
    const ln = new T.Line(g, boltMat);
    boltGroup.add(ln);
    return { ln, seed: i * 1.91 + 0.3 };
  });
  let boltStart = -99, boltLife = 0.85, boltOrigin = new T.Vector3(), boltRadius = 2.8;

  // 8D. Phượng Hoàng · Hỏa Liên Bão Xoáy — Twin 3D Helical Flame Tornado Ribbons
  const helixGeo = new T.CylinderGeometry(2.6, 0.85, 6.4, 36, 12, true);
  helixGeo.translate(0, 3.2, 0);
  const helixMat = new T.ShaderMaterial({
    uniforms: { uAge: { value: 99 }, uLife: { value: 1.5 }, uColA: { value: new T.Color('#d92c14') }, uColB: { value: new T.Color('#ffda75') } },
    transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    vertexShader: `
      uniform float uAge, uLife;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        float q = clamp(uAge / max(uLife, 0.01), 0.0, 1.0);
        vec3 p = position;
        float twist = p.y * 0.95 - q * 9.0;
        float c = cos(twist), s = sin(twist);
        p.xz = mat2(c, -s, s, c) * p.xz * (0.65 + 0.55 * q);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `
      uniform float uAge, uLife;
      uniform vec3 uColA, uColB;
      varying vec2 vUv;
      void main() {
        float q = clamp(uAge / max(uLife, 0.01), 0.0, 1.0);
        float ribbon = pow(max(0.0, sin((vUv.x * 3.0 + vUv.y * 2.4 - q * 4.5) * 6.28318)), 3.0);
        float ribbon2 = pow(max(0.0, sin((vUv.x * 5.0 - vUv.y * 3.1 - q * 6.0) * 6.28318)), 4.0) * 0.65;
        float env = smoothstep(0.0, 0.14, vUv.y) * (1.0 - smoothstep(0.68, 1.0, vUv.y));
        float fade = smoothstep(0.0, 0.10, q) * (1.0 - smoothstep(0.62, 1.0, q));
        float sig = (ribbon + ribbon2) * env * fade;
        if (sig < 0.02) discard;
        vec3 col = mix(uColA * 1.4, uColB * 2.4, clamp(sig * 1.15, 0.0, 1.0));
        gl_FragColor = vec4(col, clamp(sig * 0.85, 0.0, 0.92));
      }`,
  });
  const helixMesh = new T.Mesh(helixGeo, helixMat);
  helixMesh.visible = false; helixMesh.renderOrder = 8; group.add(helixMesh);
  let helixStart = -99, helixLife = 1.5;

  // (e) Upgraded "Vạn Đao Hỏa Hải" (13-Blade Sculpted Fire-Sea Fan — inspired & upgraded from ThapTamMon-QA-1226)
  const fanGroup = new T.Group();
  fanGroup.visible = false;
  group.add(fanGroup);
  const FAN_N = 13;
  const fanBladeGeo = new T.ConeGeometry(0.22, 3.6, 4);
  fanBladeGeo.scale(1.0, 1.0, 0.22);
  fanBladeGeo.translate(0, 1.8, 0);
  const fanMat = new T.ShaderMaterial({
    uniforms: { uAge: { value: 0 }, uLife: { value: 1.55 }, uColA: { value: new T.Color('#ff5a18') }, uColB: { value: new T.Color('#fff1b8') } },
    transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    vertexShader: `
      varying vec2 vUv; varying vec3 vNorm, vView;
      void main(){
        vUv = uv;
        vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        vNorm = normalize(normalMatrix * mat3(instanceMatrix) * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uAge, uLife; uniform vec3 uColA, uColB;
      varying vec2 vUv; varying vec3 vNorm, vView;
      void main(){
        float q = clamp(uAge / max(uLife, 0.01), 0.0, 1.0);
        float rim = pow(1.0 - abs(dot(normalize(vNorm), normalize(vView))), 1.7);
        float coreLine = smoothstep(0.35, 0.92, vUv.y);
        float fade = smoothstep(0.0, 0.12, q) * (1.0 - smoothstep(0.68, 1.0, q));
        vec3 col = mix(uColA * 1.45, uColB * 2.5, clamp(coreLine * 0.72 + rim * 0.85, 0.0, 1.0));
        gl_FragColor = vec4(col, clamp((0.68 + rim * 0.32) * fade, 0.0, 0.96));
      }`,
  });
  const fanInst = new T.InstancedMesh(fanBladeGeo, fanMat, FAN_N);
  fanInst.frustumCulled = false; fanInst.renderOrder = 9;
  fanGroup.add(fanInst);
  const fanDummy = new T.Object3D();
  const fanOrigin = new T.Vector3();
  let fanFace = 0, fanScale = 1, fanStart = -99, fanLife = 1.55;

  // (f) Upgraded "Thất Huyền Hợp Tấu" (7-String Celestial Jade Harp Arch + Vibrating Chords + Hanging Lanterns)
  const harpGroup = new T.Group();
  harpGroup.visible = false;
  group.add(harpGroup);
  const harpPtsL = [], harpPtsR = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    const x = 0.25 + u * 3.1;
    const y = 3.25 + Math.sin(u * Math.PI * 0.85) * 1.35 - u * u * 1.65;
    const z = -Math.sin(u * Math.PI) * 0.75;
    harpPtsL.push(new T.Vector3(-x, y, z));
    harpPtsR.push(new T.Vector3(x, y, z));
  }
  const harpArchGeoL = new T.TubeGeometry(new T.CatmullRomCurve3(harpPtsL), 28, 0.12, 7, false);
  const harpArchGeoR = new T.TubeGeometry(new T.CatmullRomCurve3(harpPtsR), 28, 0.12, 7, false);
  const harpArchMat = new T.ShaderMaterial({
    uniforms: { uAge: { value: 0 }, uLife: { value: 1.6 }, uCol: { value: new T.Color('#64d8d2') } },
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uAge, uLife; uniform vec3 uCol; varying vec2 vUv;
      void main(){
        float q = clamp(uAge / max(uLife, 0.01), 0.0, 1.0);
        float sheen = 0.65 + 0.35 * sin(vUv.x * 22.0 - uAge * 9.0);
        float fade = smoothstep(0.0, 0.12, q) * (1.0 - smoothstep(0.70, 1.0, q));
        vec3 col = mix(uCol * 1.3, vec3(0.96, 1.0, 0.92) * 2.1, sheen * 0.55);
        gl_FragColor = vec4(col, clamp(0.84 * fade, 0.0, 0.92));
      }`,
  });
  harpGroup.add(new T.Mesh(harpArchGeoL, harpArchMat), new T.Mesh(harpArchGeoR, harpArchMat));
  const harpStrings = [];
  const harpLanterns = [];
  const harpStringMat = new T.LineBasicMaterial({ color: 0xf4ffd8, transparent: true, opacity: 0.92, blending: T.AdditiveBlending, depthWrite: false });
  const harpLanternGeo = new T.OctahedronGeometry(0.16, 1);
  const harpLanternMat = new T.MeshBasicMaterial({ color: 0xfff5c0, transparent: true, opacity: 0.92, blending: T.AdditiveBlending, depthWrite: false });
  for (let i = 0; i < 7; i++) {
    const frac = (i - 3) / 3; // -1..1
    const sx = frac * 2.55;
    const topY = 3.25 + (1 - Math.abs(frac) * 0.65) * 1.15;
    const sg = new T.BufferGeometry().setFromPoints(Array.from({ length: 14 }, (_, k) => new T.Vector3(sx, 0.3 + (k / 13) * (topY - 0.3), -Math.abs(frac) * 0.45)));
    const ln = new T.Line(sg, harpStringMat);
    ln.renderOrder = 9;
    harpGroup.add(ln);
    harpStrings.push({ ln, sx, topY, z: -Math.abs(frac) * 0.45, idx: i });
    const lant = new T.Mesh(harpLanternGeo, harpLanternMat);
    lant.position.set(sx, topY - 0.38, -Math.abs(frac) * 0.45);
    lant.scale.set(0.75, 1.55, 0.75);
    lant.renderOrder = 10;
    harpGroup.add(lant);
    harpLanterns.push({ mesh: lant, baseY: topY - 0.38, idx: i });
  }
  let harpStart = -99, harpLife = 1.6;

  function spawnMasterpiece3D(tx, tz, face, t, sc, col, power) {
    const hsl = {}; col.getHSL(hsl);
    if (hsl.h > 0.52 && hsl.h < 0.72) {
      // Ice / Water: 14 True-3D Faceted Ice-Crystal Lotus Spires + Thất Huyền Hợp Tấu 7-String Celestial Harp!
      iceOrigin.set(tx, 0, tz); iceScale = sc * (0.85 + power * 0.15);
      iceStart = t; iceLife = 1.45;
      harpGroup.position.set(tx, 0, tz);
      harpGroup.rotation.set(0, face, 0);
      harpGroup.scale.setScalar(0.82 * sc);
      harpArchMat.uniforms.uCol.value.copy(col);
      harpStart = t; harpLife = 1.6;
    } else if (hsl.h > 0.34 && hsl.h <= 0.52) {
      // Ink / Sword: Vân Mặc 3D Sumi-Ink & Gold-Leaf Calligraphy Ribbon + Thất Huyền Jade Harp!
      inkMesh.position.set(tx, 1.35 * sc, tz);
      inkMesh.rotation.set(0.18, face - 0.6, -0.22);
      inkMesh.scale.setScalar(0.85 * sc);
      inkMat.uniforms.uCol.value.copy(col);
      inkStart = t; inkLife = 1.35;
      harpGroup.position.set(tx, 0, tz);
      harpGroup.rotation.set(0, face, 0);
      harpGroup.scale.setScalar(0.85 * sc);
      harpArchMat.uniforms.uCol.value.set('#7be0c4');
      harpStart = t; harpLife = 1.55;
    } else if (hsl.h >= 0.08 && hsl.h <= 0.26) {
      // Golden / Thunder: Cửu Tiêu 3D Lightning Cage + Golden Vạn Đao Fan!
      boltOrigin.set(tx, 0, tz); boltRadius = 2.6 * sc;
      boltMat.color.set('#ffe28a');
      boltStart = t; boltLife = 0.85;
      fanOrigin.set(tx, 0, tz); fanFace = face; fanScale = sc * (0.85 + power * 0.12);
      fanMat.uniforms.uColA.value.set('#e89a24');
      fanMat.uniforms.uColB.value.set('#fff6c8');
      fanStart = t; fanLife = 1.55;
    } else {
      // Phoenix / Fire / Demon: Vạn Đao Hỏa Hải 13-Blade Fan + Twin 3D Helical Flame Tornado!
      fanOrigin.set(tx, 0, tz); fanFace = face; fanScale = sc * (0.90 + power * 0.14);
      fanMat.uniforms.uColA.value.copy(col);
      fanMat.uniforms.uColB.value.set(hsl.h < 0.04 ? '#ff9a52' : '#fff0b0');
      fanStart = t; fanLife = 1.55;
      helixMesh.position.set(tx, 0, tz);
      helixMesh.scale.setScalar(0.85 * sc);
      helixMat.uniforms.uColA.value.copy(col);
      helixMat.uniforms.uColB.value.set(hsl.h < 0.04 ? '#ff8442' : '#ffe284');
      helixStart = t; helixLife = 1.5;
    }
  }

  // --- Pool 7: Dual Hand Martial Ribbon Trails ---
  const trailL = makeRibbonTrail(low ? 14 : 22);
  const trailR = makeRibbonTrail(low ? 14 : 22);
  group.add(trailL.mesh, trailR.mesh);
  const handPosL = new T.Vector3(), handPosR = new T.Vector3();
  const handOff = new T.Vector3(0, -0.25, 0);
  let trailColor = new T.Color('#f5be52'), trailUntil = -99;

  // --- Public triggers (Non-obstructive kinetic accent so all 179 unique sect forms in signatures.js shine cleanly!) ---
  function onCast({ ox, oz, tx, tz, face, power = 2, vfxScale = 1.0, color, t }) {
    const c = tuneColor(color);
    trailColor.copy(c);
    trailUntil = Math.max(trailUntil, t + 0.85);
    // Subtle launch sparks + dual-hand martial ribbon trails ONLY — never cover the 179 unique sculpted sect spells with generic circles/pillars!
    spawnSparks(ox, 0.55, oz, t, c);
  }

  function onImpact({ x, z, face = 0, power = 2, vfxScale = 1.0, color, t }) {
    const c = tuneColor(color);
    const sc = Math.max(0.75, Math.min(1.4, vfxScale));
    // Crisp impact shockwave dome + sparks (no giant Bagua seal or sky halo obscuring the spell silhouette)
    spawnDome(x, z, t, (0.55 + power * 0.14) * sc, c, 0.36 + power * 0.04);
    spawnSparks(x, 0.35, z, t, c);
  }

  function onEvade({ x, z, angle, t }) {
    const c = new T.Color('#f0c264');
    trailColor.copy(c);
    trailUntil = Math.max(trailUntil, t + 0.48);
    spawnDome(x, z, t, 0.52, c, 0.30);
    spawnSparks(x, 0.42, z, t, c);
  }

  function update(t, bones, activeTrail = false) {
    spMat.uniforms.uTime.value = t;

    for (const s of seals) {
      const age = t - s.start;
      s.mesh.visible = age >= 0 && age < s.life;
      if (s.mesh.visible) s.mat.uniforms.uAge.value = age;
    }
    for (const s of slashes) {
      const age = t - s.start;
      s.mesh.visible = age >= 0 && age < s.life;
      if (s.mesh.visible) s.mat.uniforms.uAge.value = age;
    }
    for (const p of pillars) {
      const age = t - p.start;
      const vis = age >= 0 && age < p.life;
      p.pMesh.visible = vis;
      p.hMesh.visible = vis;
      if (vis) {
        p.pMat.uniforms.uAge.value = age;
        p.hMat.uniforms.uAge.value = age;
        p.hMesh.position.y = p.haloY + Math.sin(age * 4.5) * 0.18;
      }
    }
    for (const d of domes) {
      const age = t - d.start;
      d.mesh.visible = age >= 0 && age < d.life;
      if (d.mesh.visible) d.mat.uniforms.uAge.value = age;
    }
    // Update True-3D Procedural Masterpieces (Ink Calligraphy / Ice Lotus / Lightning Cage / Flame Helix)
    const inkAge = t - inkStart;
    inkMesh.visible = inkAge >= 0 && inkAge < inkLife;
    if (inkMesh.visible) inkMat.uniforms.uAge.value = inkAge;

    const iceAge = t - iceStart;
    iceInst.visible = iceAge >= 0 && iceAge < iceLife;
    if (iceInst.visible) {
      crystalMat.uniforms.uAge.value = iceAge;
      const rise = clamp(iceAge / 0.22, 0, 1);
      const easeR = 1 - Math.pow(1 - rise, 3);
      const shrink = 1 - clamp((iceAge - iceLife * 0.72) / (iceLife * 0.28), 0, 1);
      for (let i = 0; i < ICE_N; i++) {
        const inner = i < 6;
        const a = (inner ? (i / 6) : ((i - 6) / 8 + 0.06)) * Math.PI * 2;
        const rad = (inner ? 1.15 : 2.35) * iceScale;
        iceDummy.position.set(iceOrigin.x + Math.cos(a) * rad, -0.25, iceOrigin.z + Math.sin(a) * rad);
        iceDummy.rotation.set(Math.sin(a) * (inner ? 0.28 : 0.52), -a, -Math.cos(a) * (inner ? 0.28 : 0.52));
        const hSc = (inner ? 1.15 : 0.85) * iceScale * easeR * shrink;
        iceDummy.scale.set(iceScale * shrink, Math.max(0.01, hSc), iceScale * shrink);
        iceDummy.updateMatrix();
        iceInst.setMatrixAt(i, iceDummy.matrix);
      }
      iceInst.instanceMatrix.needsUpdate = true;
    }

    const bAge = t - boltStart;
    boltGroup.visible = bAge >= 0 && bAge < boltLife;
    if (boltGroup.visible) {
      const step = Math.floor(t * 18);
      boltMat.opacity = 1 - clamp(bAge / boltLife, 0, 1) * 0.85;
      bolts3D.forEach(({ ln, seed }, bi) => {
        const arr = ln.geometry.attributes.position.array;
        const a0 = (bi / bolts3D.length) * Math.PI * 2 + seed * 0.4;
        const bx = boltOrigin.x + Math.cos(a0) * boltRadius;
        const bz = boltOrigin.z + Math.sin(a0) * boltRadius;
        for (let k = 0; k < 12; k++) {
          const u = k / 11;
          const jit = (1 - Math.abs(u - 0.5) * 1.8) * 0.65;
          arr[k * 3] = bx + Math.sin(step * 4.7 + k * 3.1 + seed) * jit;
          arr[k * 3 + 1] = (1 - u) * 11.5;
          arr[k * 3 + 2] = bz + Math.cos(step * 3.9 + k * 2.7 + seed) * jit;
        }
        ln.geometry.attributes.position.needsUpdate = true;
      });
    }

    const hAge = t - helixStart;
    helixMesh.visible = hAge >= 0 && hAge < helixLife;
    if (helixMesh.visible) helixMat.uniforms.uAge.value = hAge;

    // Update Vạn Đao Hỏa Hải 13-Blade Fan
    const fAge = t - fanStart;
    fanGroup.visible = fAge >= 0 && fAge < fanLife;
    if (fanGroup.visible) {
      fanMat.uniforms.uAge.value = fAge;
      const q = clamp(fAge / fanLife, 0, 1);
      const rise = 1 - Math.pow(1 - clamp(q / 0.24, 0, 1), 3);
      const plunge = clamp((q - 0.52) / 0.28, 0, 1);
      const cf = Math.cos(fanFace), sf = Math.sin(fanFace);
      for (let i = 0; i < FAN_N; i++) {
        const frac = (i / (FAN_N - 1)) * 2 - 1; // -1..1
        const spreadA = frac * 0.78;
        const lx = frac * 2.55 * fanScale;
        const lz = -0.95 * fanScale - Math.abs(frac) * 0.45 * fanScale;
        const wx = fanOrigin.x + lx * cf + lz * sf;
        const wz = fanOrigin.z - lx * sf + lz * cf;
        const baseH = (0.35 + (1 - Math.abs(frac) * 0.35) * 1.45 * rise - plunge * 1.35) * fanScale;
        fanDummy.position.set(wx, Math.max(0.05, baseH), wz);
        fanDummy.rotation.set(plunge * 0.55 - 0.14, fanFace, -spreadA * (1 - plunge * 0.4));
        const scBlade = fanScale * (0.78 + (1 - Math.abs(frac)) * 0.34) * (1 - clamp((q - 0.78) / 0.22, 0, 1));
        fanDummy.scale.set(scBlade, Math.max(0.01, scBlade), scBlade);
        fanDummy.updateMatrix();
        fanInst.setMatrixAt(i, fanDummy.matrix);
      }
      fanInst.instanceMatrix.needsUpdate = true;
    }

    // Update Thất Huyền Hợp Tấu 7-String Celestial Harp
    const harpAge = t - harpStart;
    harpGroup.visible = harpAge >= 0 && harpAge < harpLife;
    if (harpGroup.visible) {
      harpArchMat.uniforms.uAge.value = harpAge;
      const q = clamp(harpAge / harpLife, 0, 1);
      const fade = clamp(q / 0.14, 0, 1) * (1 - clamp((q - 0.72) / 0.28, 0, 1));
      harpStringMat.opacity = 0.92 * fade;
      harpLanternMat.opacity = 0.94 * fade;
      harpGroup.position.y = (1 - Math.pow(1 - clamp(q / 0.22, 0, 1), 3)) * 0.22;
      for (const st of harpStrings) {
        const arr = st.ln.geometry.attributes.position.array;
        const amp = Math.sin(harpAge * 24 + st.idx * 1.3) * 0.14 * (1 - q * 0.6);
        for (let k = 0; k < 14; k++) {
          const u = k / 13;
          arr[k * 3] = st.sx + Math.sin(u * Math.PI) * amp;
          arr[k * 3 + 1] = 0.3 + u * (st.topY - 0.3);
          arr[k * 3 + 2] = st.z + Math.sin(u * Math.PI) * amp * 0.5;
        }
        st.ln.geometry.attributes.position.needsUpdate = true;
      }
      for (const l of harpLanterns) {
        l.mesh.position.y = l.baseY + Math.sin(harpAge * 4.5 + l.idx * 0.9) * 0.12;
        l.mesh.rotation.y = harpAge * 2.2 + l.idx;
      }
    }

    // Update Phantom Sword Rain
    const swAge = t - swordStart;
    if (swAge >= 0 && swAge < swordLife + 0.35) {
      swordInst.visible = true;
      for (let i = 0; i < swordCount; i++) {
        const sd = swordData[i];
        const a = swAge - sd.delay;
        if (a < 0 || a > 0.72) {
          swDummy.scale.setScalar(0.0001);
          swDummy.position.set(0, -20, 0);
          swDummy.updateMatrix();
          swordInst.setMatrixAt(i, swDummy.matrix);
          continue;
        }
        // 0..0.18s: materialize & hover (anticipation!), 0.18..0.44s: dive-bomb, 0.44..0.72s: planted & dissolve
        const hover = clamp(a / 0.18, 0, 1);
        const dive = clamp((a - 0.18) / 0.24, 0, 1);
        const easeDive = dive * dive * (3 - 2 * dive);
        const fadeOut = 1 - clamp((a - 0.48) / 0.24, 0, 1);
        const px = sd.sx + (sd.tx - sd.sx) * easeDive;
        const py = sd.sy + (sd.ty - sd.sy) * easeDive + Math.sin(hover * Math.PI) * 0.22 * (1 - dive);
        const pz = sd.sz + (sd.tz - sd.sz) * easeDive;
        swDummy.position.set(px, py, pz);
        swDir.set(sd.tx - sd.sx, sd.ty - sd.sy, sd.tz - sd.sz).normalize();
        swDummy.quaternion.setFromUnitVectors(swUp, swDir);
        const sc = (0.45 + 0.85 * hover) * fadeOut;
        swDummy.scale.set(sc, sc * (1 + dive * 0.65), sc);
        swDummy.updateMatrix();
        swordInst.setMatrixAt(i, swDummy.matrix);
      }
      swordInst.instanceMatrix.needsUpdate = true;
    } else {
      swordInst.visible = false;
    }

    // Update Dual Hand Ribbon Trails
    if (bones && bones[B.foreL] && bones[B.foreR]) {
      handPosL.copy(handOff).applyMatrix4(bones[B.foreL]);
      handPosR.copy(handOff).applyMatrix4(bones[B.foreR]);
      const showTrail = activeTrail || t < trailUntil;
      trailL.push(handPosL, showTrail, trailColor);
      trailR.push(handPosR, showTrail, trailColor);
    }
  }

  function reset() {
    for (const s of seals) { s.start = -99; s.mesh.visible = false; }
    for (const s of slashes) { s.start = -99; s.mesh.visible = false; }
    for (const p of pillars) { p.start = -99; p.pMesh.visible = false; p.hMesh.visible = false; }
    for (const d of domes) { d.start = -99; d.mesh.visible = false; }
    inkStart = -99; inkMesh.visible = false;
    iceStart = -99; iceInst.visible = false;
    boltStart = -99; boltGroup.visible = false;
    helixStart = -99; helixMesh.visible = false;
    fanStart = -99; fanGroup.visible = false;
    harpStart = -99; harpGroup.visible = false;
    for (const b of spBursts) b.w = -99;
    swordStart = -99; swordInst.visible = false;
    trailUntil = -99;
    trailL.mesh.visible = false; trailR.mesh.visible = false;
  }

  function dispose() {
    sealGeo.dispose(); slashGeo.dispose(); pillarGeo.dispose(); haloGeo.dispose();
    domeGeo.dispose(); spGeo.dispose(); spMat.dispose(); swordGeo.dispose(); swordMat.dispose();
    for (const s of seals) s.mat.dispose();
    for (const s of slashes) s.mat.dispose();
    for (const p of pillars) { p.pMat.dispose(); p.hMat.dispose(); }
    for (const d of domes) d.mat.dispose();
    inkGeo.dispose(); inkMat.dispose();
    crystalGeo.dispose(); crystalMat.dispose();
    boltMat.dispose(); bolts3D.forEach((b) => b.ln.geometry.dispose());
    helixGeo.dispose(); helixMat.dispose();
    fanBladeGeo.dispose(); fanMat.dispose();
    harpArchGeoL.dispose(); harpArchGeoR.dispose(); harpArchMat.dispose();
    harpStringMat.dispose(); harpStrings.forEach((s) => s.ln.geometry.dispose());
    harpLanternGeo.dispose(); harpLanternMat.dispose();
    trailL.dispose(); trailR.dispose();
  }

  return { group, onCast, onImpact, onEvade, update, reset, dispose };
}
