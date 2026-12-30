import * as T from 'three';
import { B } from './bones.js';
import { U } from '../world/air.js';
import { tonemap } from '../arena/kit.js';
import { CULTIVATION_REALMS, getSectTheme } from '../data/cultivation.js';

/**
 * 6 Ring-Free, Bespoke Elemental Cultivation Regalia & Custom GLSL Shaders:
 *   'ice'       (Thủy · Bạch Tuyết / Vũ Thủy)  — Living Flowing Water Stream + Water-Caustic Ripples + Floating Frost Lotus & Water Drops
 *   'sword'     (Thủy Mặc · Lăng Tiêu)         — Vân Mặc Sumi-Ink & Gold-Leaf Calligraphy Scroll Ribbons + Ink-Wash Mist + 3 Scholar Swords
 *   'demon'     (Huyết · Huyết Nguyệt Ma Tôn)  — Writhing Crimson Blood-Tendrils + Boiling Blood Pool + Twin Vạn Hồn Phiên Soul Banners
 *   'phoenix'   (Hỏa · Phượng Hoàng Thần Nữ)   — Living Sculpted Phoenix Flame-Plume Ribbons + Rising Ember Sparks + Blazing Lotus Floor
 *   'alchemy'   (Đan · Kim Đan Đạo Tôn)        — Fluttering Golden Scripture Talismans + 3D Alchemy Cauldron + Rising Golden Incense
 *   'celestial' (Tinh Hà · Cửu Thiên Đế Tôn)   — Drifting Milky-Way Nebula Veil + Connected 3D Star Constellation Lines
 */
const ARCHETYPE_BY_PERSON = {
  'lang-tieu': 'sword',
  'bach-huyet-nu': 'ice',
  'kim-dan-de': 'alchemy',
  'nguyen-anh-ma': 'demon',
  'hoa-than-nu': 'phoenix',
  'dai-thua-ton': 'celestial',
  'thanh-lien-kiem': 'sword',
  'loi-de-kiem': 'celestial',
  'cuu-vi-yeu-co': 'mirror',
  'u-minh-nu': 'lantern',
  'thuy-vu': 'ice',
};

const ARCHETYPE_BY_SECT = {
  'mac-van-cac': 'sword',
  'hoang-phong-coc': 'alchemy',
  'cu-kiem-mon': 'sword',
  'thanh-hu-mon': 'ice',
  'hoa-dao-o': 'phoenix',
  'ngu-linh-tong': 'puppet',
  'yem-nguyet-tong': 'mirror',
  'quy-linh-mon': 'lantern',
  'ma-diem-mon': 'demon',
  'thien-sat-tong': 'demon',
  'huyet-sat-tong': 'demon',
  'thien-khuyet-bao': 'fortress',
  'that-huyen-mon': 'sword',
  'tan-tu': 'sword',
};

const STYLE_INDEX = {
  sword: 0, ice: 1, demon: 2, phoenix: 3, alchemy: 4, celestial: 5,
  lantern: 1, mirror: 5, fortress: 4, puppet: 4,
};

export function resolveArchetype(sectId, personId = null, preferSect = false) {
  if (preferSect && ARCHETYPE_BY_SECT[sectId]) return ARCHETYPE_BY_SECT[sectId];
  if (personId && ARCHETYPE_BY_PERSON[personId]) return ARCHETYPE_BY_PERSON[personId];
  return ARCHETYPE_BY_SECT[sectId] || 'sword';
}

/** Build a high-resolution, smoothly cambered 3D silk sheet along pathFn(u) -> [x,y,z] (segsU x segsV) */
function makeRibbonGeo(segs, width, pathFn, segsV = 5) {
  const segsU = Math.max(segs, 64);
  const cols = segsV + 1;
  const pos = new Float32Array((segsU + 1) * cols * 3);
  const uv = new Float32Array((segsU + 1) * cols * 2);
  const idx = [];
  const p = new T.Vector3(), p2 = new T.Vector3(), tan = new T.Vector3(), up = new T.Vector3(0, 1, 0), side = new T.Vector3(), binorm = new T.Vector3();
  for (let i = 0; i <= segsU; i++) {
    const u = i / segsU;
    const [x, y, z] = pathFn(u);
    const [x2, y2, z2] = pathFn(Math.min(1, u + 0.006));
    p.set(x, y, z); p2.set(x2, y2, z2);
    tan.subVectors(p2, p);
    if (tan.lengthSq() < 1e-8) tan.set(0, 1, 0); else tan.normalize();
    if (Math.abs(tan.y) > 0.92) up.set(0, 0, 1); else up.set(0, 1, 0);
    side.crossVectors(tan, up).normalize();
    binorm.crossVectors(side, tan).normalize();
    // Silky smooth organic taper (pinched at root, full in middle, graceful brush-tail tip)
    const taper = Math.sin(u * Math.PI);
    const w = width * (0.14 + 0.86 * Math.pow(taper, 0.62));
    for (let j = 0; j <= segsV; j++) {
      const v = j / segsV;
      const off = (v - 0.5) * 2.0; // -1..1
      const camber = Math.sin(v * Math.PI) * width * 0.18;
      const vi = (i * cols + j) * 3;
      const ui = (i * cols + j) * 2;
      pos[vi]     = x + side.x * (off * w) + binorm.x * camber;
      pos[vi + 1] = y + side.y * (off * w) + binorm.y * camber;
      pos[vi + 2] = z + side.z * (off * w) + binorm.z * camber;
      uv[ui] = u; uv[ui + 1] = v;
    }
    if (i < segsU) {
      for (let j = 0; j < segsV; j++) {
        const a = i * cols + j, b = a + 1, c = a + cols, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Deterministic tactile mineral/brocade micro-bump texture so floating relics never look flat plastic */
function makeMicroDetailTex() {
  const sz = 128;
  const data = new Uint8Array(sz * sz * 4);
  const h2 = (x, y) => {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  for (let y = 0; y < sz; y++) {
    for (let x = 0; x < sz; x++) {
      const weave = ((x & 1) ^ (y & 1)) * 0.22 + Math.sin(x * 0.6) * Math.cos(y * 0.6) * 0.18;
      const grain = h2(x, y) * 0.35 + h2(x >> 1, y >> 1) * 0.25;
      const v = Math.max(0, Math.min(255, Math.round((0.45 + weave + grain * 0.5) * 255)));
      const o = (y * sz + x) * 4;
      data[o] = v; data[o + 1] = v; data[o + 2] = v; data[o + 3] = 255;
    }
  }
  const tex = new T.DataTexture(data, sz, sz, T.RGBAFormat);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  return tex;
}

/** High-craft Donghua Silk Brocade & Elemental Shader (4-octave FBM, warp/weft weave, gilded embroidered trim, fluid wind wave) */
function makeElementalRibbonMat(uLevel, modeUniform) {
  return new T.ShaderMaterial({
    uniforms: { ...U, uLevel, uMode: modeUniform },
    transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: `
      uniform float uTime, uLevel, uMode;
      varying vec2 vUv;
      varying float vFold;
      void main() {
        vUv = uv;
        vec3 p = position;
        float speed = (uMode > 1.5 && uMode < 2.5) ? 1.7 : 2.1;
        // Root anchored smoothly; amplitude blooms organically toward the trailing silk tip
        float flowEnv = smoothstep(0.0, 0.38, uv.x);
        float w1 = sin(uv.x * 5.4 - uTime * speed);
        float w2 = sin(uv.x * 11.2 - uTime * (speed * 1.65) + uv.y * 2.1) * 0.42;
        float w3 = cos(uv.x * 3.1 - uTime * (speed * 0.72)) * 0.65;
        float flutter = sin(uv.x * 19.0 - uTime * 5.2 + uv.y * 4.5) * 0.016 * uv.x;
        p.x += (w1 * 0.055 + w2 * 0.032) * flowEnv;
        p.y += (w3 * 0.042 + w2 * 0.022) * flowEnv + flutter;
        p.z += (cos(uv.x * 4.8 - uTime * (speed * 1.15)) * 0.068 + flutter * 1.4) * flowEnv;
        // Pass silk fold shading factor to fragment shader for anisotropic silk luster
        vFold = 0.5 + 0.5 * (w1 * 0.65 + w2 * 0.55);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `
      varying vec2 vUv;
      varying float vFold;
      uniform float uTime, uLevel, uMode;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float vn(vec2 p){
        vec2 i=floor(p), f=fract(p);
        f=f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y);
      }
      float fbm4(vec2 p){
        float v=0.0, a=0.52;
        mat2 rot=mat2(0.8,-0.6,0.6,0.8);
        for(int i=0;i<4;i++){ v+=a*vn(p); p=rot*p*2.05+vec2(13.1,7.7); a*=0.5; }
        return v;
      }
      void main() {
        float across = 1.0 - abs(vUv.y * 2.0 - 1.0); // 0 at edges, 1 at center
        float tips = smoothstep(0.0, 0.12, vUv.x) * (1.0 - smoothstep(0.82, 1.0, vUv.x));
        vec2 uvFlow = vec2(vUv.x * 7.5 - uTime * 0.55, vUv.y * 3.8);
        float warp = fbm4(uvFlow);
        float detail = fbm4(uvFlow * 2.4 + vec2(warp * 1.8, -warp * 1.4));
        // Fine tactile silk warp & weft weave + dry-brush fibers
        float weave = 0.86 + 0.14 * sin(vUv.x * 240.0 + warp * 4.0) * sin(vUv.y * 58.0);
        float fiber = fbm4(vec2(vUv.x * 36.0 - uTime * 0.8, vUv.y * 14.0));
        // Embroidered double-line silk border trim + delicate cloud-scroll motif near edges
        float hemOuter = exp(-pow((across - 0.15) * 34.0, 2.0));
        float hemInner = exp(-pow((across - 0.27) * 44.0, 2.0)) * (0.45 + 0.55 * sin(vUv.x * 52.0 - uTime * 1.2));
        float brocade = smoothstep(0.56, 0.82, sin(vUv.x * 28.0 + warp * 5.0) * cos(vUv.y * 12.0 + detail * 4.0) * 0.5 + 0.5);
        float silkSheen = 0.72 + 0.42 * pow(vFold, 1.6);

        vec3 col = vec3(1.0);
        float a = 0.0;

        if (uMode < 0.5) {
          // 0: Vân Mặc Sumi-Ink Silk & Gold-Leaf Calligraphy (crisp bristle fibers + antique gold trim)
          float dryBrush = smoothstep(0.18, 0.76, across * (0.55 + 0.75 * detail) * (0.72 + 0.42 * fiber));
          float goldLeaf = (hemOuter * 0.95 + hemInner * 0.75 + pow(smoothstep(0.74, 0.94, fiber), 2.2) * across) * smoothstep(0.32, 0.85, detail);
          vec3 inkDark = vec3(0.04, 0.055, 0.075);
          vec3 ricePaper = vec3(0.76, 0.82, 0.84);
          col = mix(inkDark, ricePaper, smoothstep(0.30, 0.78, warp)) * weave * silkSheen + vec3(0.92, 0.74, 0.36) * goldLeaf * 1.55;
          a = clamp((dryBrush * 0.84 + goldLeaf * 0.85) * tips, 0.0, 0.93);
        } else if (uMode < 1.5) {
          // 1: Translucent Water-Jade Silk with crisp cellular caustic filigree
          float caustic = 1.0 - smoothstep(0.0, 0.09, abs(detail - 0.5));
          float foam = smoothstep(0.58, 0.88, fiber * across + caustic * 0.35);
          vec3 deepTeal = vec3(0.10, 0.32, 0.48);
          vec3 mistJade = vec3(0.68, 0.90, 0.95);
          col = mix(deepTeal, mistJade, (foam * 0.65 + caustic * 0.55) * silkSheen) * weave + vec3(0.92, 0.98, 1.0) * (hemOuter * 0.7 + caustic * 0.55);
          a = clamp((across * 0.52 + caustic * 0.42 + hemOuter * 0.55) * tips, 0.0, 0.86);
        } else if (uMode < 2.5) {
          // 2: Deep Oxblood-Obsidian Blood Silk with sharp arterial embroidery & dark-gold hem
          float pulse = 0.80 + 0.20 * sin(vUv.x * 14.0 - uTime * 2.8);
          float vein = 1.0 - smoothstep(0.0, 0.075, abs(detail - 0.48));
          float body = smoothstep(0.16, 0.78, across * (0.62 + 0.68 * warp));
          vec3 obsidian = vec3(0.07, 0.012, 0.018);
          vec3 oxblood = vec3(0.52, 0.04, 0.052);
          col = mix(obsidian, oxblood * pulse, body * (0.55 + 0.45 * fiber)) * weave * silkSheen;
          col += vec3(0.78, 0.11, 0.10) * vein * 0.85 + vec3(0.68, 0.46, 0.22) * (hemOuter * 0.65 + hemInner * 0.45);
          a = clamp((body * 0.86 + vein * 0.45 + hemOuter * 0.65) * tips, 0.0, 0.93);
        } else if (uMode < 3.5) {
          // 3: Woven Crimson-Vermilion Phoenix Brocade Silk with gilded feather-barb embroidery (NO blurry yellow tape!)
          float body = smoothstep(0.14, 0.76, across * (0.65 + 0.65 * warp));
          float barb = smoothstep(0.45, 0.86, sin((vUv.x * 46.0 - abs(vUv.y - 0.5) * 18.0) + warp * 3.0) * 0.5 + 0.5);
          float sparks = pow(smoothstep(0.76, 0.96, fiber), 3.0) * across;
          vec3 deepCrimson = vec3(0.32, 0.035, 0.025);
          vec3 vermilion = vec3(0.76, 0.14, 0.045);
          vec3 antiqueGold = vec3(0.96, 0.72, 0.28);
          col = mix(deepCrimson, vermilion, body * (0.52 + 0.48 * detail)) * weave * silkSheen;
          col += antiqueGold * ((hemOuter * 0.95 + hemInner * 0.68 + brocade * barb * 0.48 * across) + sparks * 1.4);
          a = clamp((body * 0.84 + hemOuter * 0.75 + sparks * 0.8) * tips, 0.0, 0.92);
        } else if (uMode < 4.5) {
          // 4: Woven Parchment-Gold Alchemy Brocade Silk with crisp scripture line-work
          float body = smoothstep(0.15, 0.76, across * (0.62 + 0.65 * warp));
          float glyph = smoothstep(0.62, 0.88, sin(vUv.x * 64.0) * sin(vUv.y * 16.0) * 0.5 + 0.5) * brocade * across;
          col = mix(vec3(0.38, 0.25, 0.09), vec3(0.86, 0.68, 0.34), body * detail) * weave * silkSheen;
          col += vec3(1.0, 0.88, 0.56) * (hemOuter * 0.85 + glyph * 0.95);
          a = clamp((body * 0.78 + hemOuter * 0.72) * tips, 0.0, 0.88);
        } else {
          // 5: Midnight-Indigo Celestial Gossamer Silk with woven silver-gold star threads
          float body = smoothstep(0.12, 0.78, across * (0.58 + 0.70 * warp));
          float stars = pow(smoothstep(0.78, 0.98, fiber), 2.8);
          col = mix(vec3(0.08, 0.14, 0.30), vec3(0.46, 0.62, 0.86), body * detail) * weave * silkSheen;
          col += vec3(0.96, 0.88, 0.62) * (hemOuter * 0.75 + stars * 2.2);
          a = clamp((body * 0.68 + stars * 0.92 + hemOuter * 0.62) * tips, 0.0, 0.90);
        }
        if (a < 0.02) discard;
        gl_FragColor = vec4(col, a);
        ${tonemap}
      }`,
  });
}

export function makeTrungKyTier(worldBones, initialSect = 'hoang-phong-coc', personId = null) {
  const root = new T.Group();
  root.visible = false;

  const headMount = new T.Group();
  const chestMount = new T.Group();
  const feetMount = new T.Group();
  root.add(headMount, chestMount, feetMount);

  const flowGroup = new T.Group();     // Tier 1+: Bespoke flowing elemental streams / ribbons (NO rings!)
  const relicGroup = new T.Group();    // Tier 2+: Bespoke floating artifacts (swords / lotus / banners / cauldron / stars)
  const spiritGroup = new T.Group();   // Tier 3+: Bespoke elemental manifestation
  const motesGroup = new T.Group();    // Tier 4+: Unique elemental particles (water drops / ink drops / blood drops / embers / stars)
  const ascendGroup = new T.Group();   // Tier 5+: High-realm sweeping elemental plumes / wings / nebula veil
  const apexGroup = new T.Group();     // Tier 6: Supreme realm elemental climax (NO generic torus!)
  chestMount.add(flowGroup, relicGroup, spiritGroup, motesGroup, ascendGroup, apexGroup);

  const microTex = makeMicroDetailTex();
  const metalMat = new T.MeshStandardMaterial({ color: 0x8a6d3b, metalness: 0.74, roughness: 0.44, bumpMap: microTex, bumpScale: 0.015 });
  const darkMat = new T.MeshStandardMaterial({ color: 0x1e222a, metalness: 0.64, roughness: 0.48, bumpMap: microTex, bumpScale: 0.018 });
  const accentMat = new T.MeshStandardMaterial({ color: 0xb87c2e, emissive: 0x4a240a, emissiveIntensity: 0.55, metalness: 0.36, roughness: 0.50, bumpMap: microTex, bumpScale: 0.020 });
  const crystalMat = new T.MeshStandardMaterial({
    color: 0x8ec8e4, emissive: 0x265476, emissiveIntensity: 0.48, metalness: 0.18, roughness: 0.26, bumpMap: microTex, bumpScale: 0.012, transparent: true, opacity: 0.82, side: T.DoubleSide,
  });
  const uLevel = { value: 1 };
  const uMode = { value: 0 };
  const ribbonMat = makeElementalRibbonMat(uLevel, uMode);

  // --- Tier 4+: Organic Elemental Ground Surface (Water Ripples / Ink Wash Pool / Boiling Blood Pool / Fire Lotus / Star Chart) ---
  const groundGeo = new T.PlaneGeometry(1, 1);
  groundGeo.rotateX(-Math.PI / 2);
  const uGroundCol = { value: new T.Color('#7ec4eb') };
  const groundMat = new T.ShaderMaterial({
    uniforms: { ...U, uGroundCol, uLevel, uMode },
    transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime, uLevel, uMode;
      uniform vec3 uGroundCol;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
      void main(){
        float r = length(vUv);
        if(r > 1.0) discard;
        float a = atan(vUv.y, vUv.x);
        float n = vn(vUv * 4.5 + uTime * 0.35) * 0.65 + vn(vUv * 10.0 - uTime * 0.6) * 0.35;
        vec3 col = uGroundCol;
        float alpha = 0.0;
        if (uMode < 0.5) {
          // 0: Vân Mặc Ink-Wash Pool with Swirling Gold-Leaf Brush Strokes (non-geometric organic wash!)
          float brush = smoothstep(0.32, 0.80, n) * smoothstep(1.0, 0.25, r);
          float goldVein = pow(smoothstep(0.68, 0.94, vn(vUv * 8.0 + vec2(cos(a), sin(a)) * 0.8 - uTime * 0.4)), 2.0) * smoothstep(0.95, 0.2, r);
          col = mix(vec3(0.04, 0.06, 0.09), vec3(0.76, 0.84, 0.86), brush * 0.6) + vec3(1.0, 0.84, 0.46) * goldVein * 2.2;
          alpha = clamp(brush * 0.62 + goldVein * 0.85, 0.0, 0.85);
        } else if (uMode < 1.5) {
          // 1: Expanding Water-Surface Ripples & Translucent Caustics (Thủy!)
          float rip = pow(max(0.0, sin(r * 22.0 - uTime * 3.2 + n * 2.4) * 0.5 + 0.5), 4.0);
          float caust = pow(n, 2.2) * 0.65;
          col = mix(vec3(0.22, 0.54, 0.78), vec3(0.92, 0.99, 1.0), rip * 0.8 + caust);
          alpha = clamp((rip * 0.58 + caust * 0.42) * smoothstep(1.0, 0.22, r), 0.0, 0.78);
        } else if (uMode < 2.5) {
          // 2: Deep Coagulated Oxblood Ink Pool with crisp capillary fissures (ZERO neon orange/yellow blobs!)
          float w = vn(vUv * 5.2 + vec2(uTime * 0.12, -uTime * 0.16));
          float n2 = vn(vUv * 12.5 - vec2(w * 1.1, uTime * 0.22));
          float edge = smoothstep(0.96, 0.32, r + (w - 0.5) * 0.34);
          float veinLine = 1.0 - smoothstep(0.0, 0.055, abs(n2 - 0.5));
          float ripple = pow(max(0.0, sin(r * 16.0 - uTime * 1.8 + w * 4.0) * 0.5 + 0.5), 5.0) * smoothstep(0.92, 0.22, r);
          vec3 darkClot = vec3(0.09, 0.012, 0.016);
          vec3 deepBlood = vec3(0.46, 0.036, 0.044);
          col = mix(darkClot, deepBlood, edge * (0.45 + 0.55 * n2));
          col += vec3(0.72, 0.08, 0.08) * (veinLine * 0.58 + ripple * 0.35) * edge;
          alpha = clamp((edge * 0.62 + veinLine * 0.28) * smoothstep(1.0, 0.62, r), 0.0, 0.82);
        } else if (uMode < 3.5) {
          // 3: Crisp Calligraphic Phoenix Ember-Ash & Carved Feather Filigree (NO blurry pinwheel!)
          float w = vn(vUv * 6.0 + vec2(uTime * 0.14, -uTime * 0.18));
          float n2 = vn(vUv * 15.0 + vec2(w * 1.4, -uTime * 0.32));
          float crack = 1.0 - smoothstep(0.0, 0.048, abs(n2 - 0.5));
          float plumeArc = exp(-pow(sin(a * 3.0 + r * 5.5 - uTime * 0.45 + w * 1.6) * 5.2, 2.0)) * smoothstep(0.95, 0.22, r) * smoothstep(0.08, 0.26, r);
          float ashBase = smoothstep(0.96, 0.28, r + (w - 0.5) * 0.32) * (0.45 + 0.55 * n2);
          float ember = pow(smoothstep(0.84, 0.98, vn(vUv * 26.0 - vec2(0.0, uTime * 0.6))), 2.2) * ashBase;
          col = mix(vec3(0.14, 0.03, 0.02), vec3(0.68, 0.14, 0.04), ashBase * 0.8) + vec3(0.96, 0.72, 0.28) * (plumeArc * 0.72 + crack * 0.48 * ashBase + ember * 1.8);
          alpha = clamp((ashBase * 0.44 + plumeArc * 0.52 + crack * 0.34 + ember * 0.8) * smoothstep(1.0, 0.65, r), 0.0, 0.80);
        } else if (uMode < 4.5) {
          // 4: Golden Alchemy Scripture Mist
          float glow = smoothstep(0.95, 0.15, r) * (0.35 + 0.65 * n);
          col = mix(vec3(0.68, 0.45, 0.15), vec3(1.0, 0.90, 0.55), n);
          alpha = clamp(glow * 0.68, 0.0, 0.78);
        } else {
          // 5: Starlight Constellation Nebula Pool
          float neb = smoothstep(0.95, 0.12, r) * (0.4 + 0.6 * n);
          float st = pow(smoothstep(0.78, 0.98, vn(vUv * 18.0 + uTime * 0.2)), 2.5);
          col = mix(vec3(0.10, 0.18, 0.42), vec3(0.65, 0.80, 1.0), neb) + vec3(1.0, 0.94, 0.72) * st * 2.5;
          alpha = clamp(neb * 0.52 + st * 0.9, 0.0, 0.84);
        }
        if (alpha < 0.015) discard;
        gl_FragColor = vec4(col, alpha);
      }`,
  });
  const groundMesh = new T.Mesh(groundGeo, groundMat);
  groundMesh.position.y = 0.03;
  groundMesh.renderOrder = 3;
  groundMesh.visible = false;
  feetMount.add(groundMesh);

  // Sculpted tapered teardrop & faceted geometries (ZERO glossy plastic spheres!)
  const dropGeo = new T.LatheGeometry([
    new T.Vector2(0.0, -0.052),
    new T.Vector2(0.022, -0.030),
    new T.Vector2(0.028, -0.004),
    new T.Vector2(0.016, 0.030),
    new T.Vector2(0.004, 0.062),
    new T.Vector2(0.0, 0.072),
  ], 7);
  const shardGeo = new T.OctahedronGeometry(0.054, 0);
  const bladeGeo = new T.ConeGeometry(0.024, 0.56, 4);
  const guardGeo = new T.BoxGeometry(0.095, 0.016, 0.022);
  const paperGeo = new T.BoxGeometry(0.072, 0.22, 0.006);

  function clearGroup(g) { while (g.children.length) g.remove(g.children[0]); }
  function makeSword(sc = 1) {
    const h = new T.Group();
    const b = new T.Mesh(bladeGeo, darkMat); b.position.y = 0.20;
    const g = new T.Mesh(guardGeo, metalMat); g.position.y = -0.06;
    const p = new T.Mesh(dropGeo, accentMat); p.scale.setScalar(0.5); p.position.y = -0.13;
    h.add(b, g, p); h.scale.setScalar(sc); return h;
  }

  let currentArchetype = 'sword';
  let relicItems = [], moteItems = [], bannerFlags = [], constellationLine = null;

  function buildArchetype(arch) {
    currentArchetype = arch;
    uMode.value = STYLE_INDEX[arch] ?? 0;
    clearGroup(flowGroup); clearGroup(relicGroup); clearGroup(spiritGroup);
    clearGroup(motesGroup); clearGroup(ascendGroup); clearGroup(apexGroup);
    relicItems = []; moteItems = []; bannerFlags = []; constellationLine = null;

    // ===== TIER 1: Organic Elemental Flow Streams (ZERO rigid rings!) =====
    if (arch === 'ice') {
      // Twin cascading 3D water streams curling gracefully around shoulders & trailing down like a living river
      for (const s of [-1, 1]) {
        const g = makeRibbonGeo(40, 0.14, (u) => {
          const a = u * Math.PI * 1.45;
          return [s * (0.28 + Math.sin(a) * 0.42), 0.34 - u * 1.15 + Math.cos(a * 1.5) * 0.16, -0.22 - Math.sin(u * Math.PI) * 0.28];
        });
        flowGroup.add(new T.Mesh(g, ribbonMat));
      }
    } else if (arch === 'sword') {
      // Vân Mặc: Sweeping S-curve Sumi-Ink & Gold-Leaf Calligraphy Scroll Ribbon unfurling behind back
      const g1 = makeRibbonGeo(44, 0.22, (u) => [
        (u - 0.5) * 1.85,
        0.18 + Math.sin(u * Math.PI * 1.8) * 0.42,
        -0.34 - Math.cos(u * Math.PI) * 0.18,
      ]);
      const g2 = makeRibbonGeo(36, 0.13, (u) => [
        (0.5 - u) * 1.45,
        -0.12 + Math.cos(u * Math.PI * 1.5) * 0.34,
        -0.44 - Math.sin(u * Math.PI) * 0.16,
      ]);
      flowGroup.add(new T.Mesh(g1, ribbonMat), new T.Mesh(g2, ribbonMat));
    } else if (arch === 'demon') {
      // Huyết: 3 Writhing Crimson Liquid-Blood Tendrils snaking upward from below the waist
      for (let i = 0; i < 3; i++) {
        const off = (i - 1) * 0.42;
        const g = makeRibbonGeo(38, 0.12, (u) => [
          off + Math.sin(u * Math.PI * 2.4 + i * 2.1) * 0.28,
          -0.95 + u * 1.65,
          -0.28 + Math.cos(u * Math.PI * 2.0 + i) * 0.22,
        ]);
        flowGroup.add(new T.Mesh(g, ribbonMat));
      }
    } else if (arch === 'phoenix') {
      // Hỏa Phượng: Twin Sweeping Living Flame-Plume Ribbons rising like phoenix tail feathers
      for (const s of [-1, 1]) {
        const g = makeRibbonGeo(40, 0.18, (u) => [
          s * (0.24 + u * 0.78 + Math.sin(u * Math.PI * 2) * 0.14),
          -0.45 + u * 1.25,
          -0.26 - u * 0.24,
        ]);
        flowGroup.add(new T.Mesh(g, ribbonMat));
      }
    } else if (arch === 'alchemy') {
      // Đan Đạo: Rising Golden Incense Smoke Ribbons curling gently skyward
      for (const s of [-1, 1]) {
        const g = makeRibbonGeo(36, 0.13, (u) => [
          s * (0.34 + Math.sin(u * Math.PI * 2.2) * 0.22),
          -0.75 + u * 1.45,
          -0.28 + Math.cos(u * Math.PI * 2.0) * 0.16,
        ]);
        flowGroup.add(new T.Mesh(g, ribbonMat));
      }
    } else {
      // Tinh Hà: Sweeping Milky-Way Nebula Silk Veil draping behind shoulders
      const g = makeRibbonGeo(44, 0.26, (u) => [
        (u - 0.5) * 1.95,
        0.26 + Math.sin(u * Math.PI) * 0.36 - u * 0.25,
        -0.36 - Math.sin(u * Math.PI) * 0.22,
      ]);
      flowGroup.add(new T.Mesh(g, ribbonMat));
    }

    // ===== TIER 2: Bespoke Floating Sect Relics (NO orbiting sphere clichés!) =====
    if (arch === 'ice') {
      // 4 Floating Translucent Dew-Pearl Water Drops & Ice-Lotus Petals
      for (let i = 0; i < 5; i++) {
        const d = new T.Mesh(dropGeo, crystalMat);
        d.scale.set(1.1, 1.65, 1.1);
        relicGroup.add(d); relicItems.push(d);
      }
    } else if (arch === 'sword') {
      // 3 Diagonal Floating Scholar Ink-Swords hovering serenely behind back (painting composition)
      for (let i = 0; i < 3; i++) {
        const sw = makeSword(1.05 + (i === 1 ? 0.22 : 0));
        sw.position.set((i - 1) * 0.36, 0.25 + (i === 1 ? 0.18 : 0), -0.36 - i * 0.05);
        sw.rotation.z = (i - 1) * -0.28;
        relicGroup.add(sw); relicItems.push(sw);
      }
    } else if (arch === 'demon') {
      // Twin Jagged Vạn Hồn Phiên (Crimson-Obsidian Soul Banners) floating behind shoulders
      for (const s of [-1, 1]) {
        const banner = new T.Group();
        const pole = new T.Mesh(new T.CylinderGeometry(0.012, 0.016, 1.25, 6), darkMat);
        const flag = new T.Mesh(makeRibbonGeo(18, 0.18, (u) => [0, 0.55 - u * 0.85, -0.02]), ribbonMat);
        flag.position.x = s * 0.12;
        banner.add(pole, flag);
        banner.position.set(s * 0.52, 0.18, -0.32);
        banner.rotation.z = -s * 0.16;
        relicGroup.add(banner); bannerFlags.push({ g: banner, s });
      }
    } else if (arch === 'alchemy') {
      // 6 Sculpted Faceted Golden Spirit-Pill Crystals & Delicate Gilded Rune Rings (replaces blocky orange rectangles!)
      for (let i = 0; i < 6; i++) {
        const g = new T.Group();
        const core = new T.Mesh(shardGeo, accentMat); core.scale.set(0.55, 1.25, 0.55);
        const halo = new T.Mesh(new T.TorusGeometry(0.085, 0.0045, 6, 20), metalMat);
        g.add(core, halo);
        relicGroup.add(g); relicItems.push(g);
      }
    } else if (arch === 'phoenix') {
      // 5 Floating Ember-Fire Lotus Buds
      for (let i = 0; i < 5; i++) {
        const bud = new T.Mesh(shardGeo, accentMat);
        bud.scale.set(0.75, 1.55, 0.75);
        relicGroup.add(bud); relicItems.push(bud);
      }
    } else if (arch === 'lantern') {
      // Quỷ Linh Môn: 4 Floating Ghost-Lanterns (U Hồn Đăng) suspended at staggered heights!
      for (let i = 0; i < 4; i++) {
        const lantern = new T.Group();
        const body = new T.Mesh(new T.CylinderGeometry(0.055, 0.042, 0.14, 6), crystalMat);
        const cap = new T.Mesh(new T.ConeGeometry(0.068, 0.045, 6), darkMat); cap.position.y = 0.09;
        lantern.add(body, cap);
        const side = i % 2 === 0 ? -1 : 1;
        lantern.position.set(side * (0.48 + Math.floor(i / 2) * 0.28), 0.34 - Math.floor(i / 2) * 0.28, -0.32);
        relicGroup.add(lantern); relicItems.push(lantern);
      }
    } else if (arch === 'mirror') {
      // Yểm Nguyệt Tông: 3 Sculpted Silver Crescent Moon-Arcs cradling Faceted Amethyst Gems (zero flat beige discs!)
      for (let i = 0; i < 3; i++) {
        const mir = new T.Group();
        const crescent = new T.Mesh(new T.TorusGeometry(0.115, 0.011, 8, 22, Math.PI * 1.32), metalMat);
        crescent.rotation.z = 0.6 + i * 0.4;
        const gem = new T.Mesh(shardGeo, crystalMat); gem.scale.set(0.45, 0.95, 0.45);
        mir.add(crescent, gem);
        mir.position.set((i - 1) * 0.46, 0.28 + (i === 1 ? 0.22 : 0), -0.38);
        relicGroup.add(mir); relicItems.push(mir);
      }
    } else if (arch === 'fortress') {
      // Thiên Khuyết Bảo: 4 Carved Hexagonal Stone-Gold Rune Shields (Thạch Thuẫn)
      for (let i = 0; i < 4; i++) {
        const sh = new T.Mesh(new T.CylinderGeometry(0.14, 0.11, 0.025, 6), metalMat);
        sh.rotation.x = Math.PI / 2;
        const a = (i / 3 - 0.5) * 1.8;
        sh.position.set(Math.sin(a) * 0.68, 0.15 + Math.cos(a) * 0.28, -0.36);
        sh.rotation.y = -a * 0.45;
        relicGroup.add(sh); relicItems.push(sh);
      }
    } else if (arch === 'puppet') {
      // Ngự Linh Tông: Floating Marionette Cross-Bar + 5 Hanging Golden Spirit Threads
      const bar = new T.Mesh(new T.BoxGeometry(0.62, 0.022, 0.022), metalMat);
      bar.position.set(0, 0.68, -0.34);
      relicGroup.add(bar); relicItems.push(bar);
      for (let i = 0; i < 4; i++) {
        const charm = new T.Mesh(paperGeo, accentMat);
        charm.scale.set(0.75, 0.85, 1.4);
        charm.position.set((i - 1.5) * 0.24, 0.22 - (i % 2) * 0.14, -0.34);
        relicGroup.add(charm); relicItems.push(charm);
      }
    } else {
      // Celestial: 7 Star-Nodes connected by crisp Golden Constellation Threads!
      const pts = [];
      for (let i = 0; i < 7; i++) {
        const st = new T.Mesh(shardGeo, crystalMat);
        st.scale.setScalar(0.65);
        const a = (i / 6 - 0.5) * 2.2;
        const px = Math.sin(a) * 0.85, py = 0.42 + Math.cos(a * 1.4) * 0.35 + (i % 2) * 0.14, pz = -0.42 - Math.abs(a) * 0.12;
        st.position.set(px, py, pz);
        pts.push(new T.Vector3(px, py, pz));
        relicGroup.add(st); relicItems.push(st);
      }
      const lineGeo = new T.BufferGeometry().setFromPoints(pts);
      const lineMat = new T.LineBasicMaterial({ color: 0xf5d682, transparent: true, opacity: 0.75, blending: T.AdditiveBlending });
      constellationLine = new T.Line(lineGeo, lineMat);
      relicGroup.add(constellationLine);
    }

    // ===== TIER 3: Bespoke Elemental Manifestation over Right Shoulder =====
    spiritGroup.position.set(0.52, 0.56, -0.18);
    if (arch === 'ice') {
      // Blooming 8-Petal Translucent Water-Ice Lotus
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const p = new T.Mesh(shardGeo, crystalMat);
        p.scale.set(0.65, 1.75, 0.22);
        p.position.set(Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12);
        p.rotation.set(0.65 * Math.sin(a), -a, -0.65 * Math.cos(a));
        spiritGroup.add(p);
      }
    } else if (arch === 'alchemy') {
      // 3D Cửu Chuyển Kim Đỉnh (Golden Alchemy Cauldron with rising pill glow)
      const pot = new T.Mesh(new T.CylinderGeometry(0.11, 0.14, 0.16, 12), metalMat);
      const pill = new T.Mesh(dropGeo, accentMat); pill.scale.setScalar(1.3); pill.position.y = 0.14;
      spiritGroup.add(pot, pill);
    } else if (arch === 'demon') {
      // Floating Crimson Blood-Drop Core with 4 Obsidian Spines
      const core = new T.Mesh(dropGeo, accentMat); core.scale.set(1.8, 2.5, 1.8);
      spiritGroup.add(core);
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2;
        const sp = new T.Mesh(shardGeo, darkMat);
        sp.scale.set(0.35, 1.4, 0.35);
        sp.position.set(Math.cos(a) * 0.14, 0, Math.sin(a) * 0.14);
        sp.rotation.z = Math.cos(a) * 0.6;
        spiritGroup.add(sp);
      }
    } else if (arch === 'sword') {
      // Floating Jade-Ink Brush & Miniature Mountain Peak Silhouette
      const peak = new T.Mesh(new T.ConeGeometry(0.12, 0.28, 5), darkMat);
      const tip = new T.Mesh(new T.ConeGeometry(0.06, 0.16, 5), accentMat); tip.position.set(0.08, -0.04, 0.04);
      spiritGroup.add(peak, tip);
    } else {
      // Phoenix / Celestial: Sculpted Elemental Crest
      const c = new T.Mesh(shardGeo, accentMat); c.scale.set(0.9, 1.8, 0.45);
      spiritGroup.add(c);
    }

    // ===== TIER 4: Unique Ambient Elemental Particles (crisp faceted shards/drops — no flat orange boxes!) =====
    for (let i = 0; i < 20; i++) {
      const m = new T.Mesh(arch === 'ice' || arch === 'demon' ? dropGeo : shardGeo, arch === 'ice' ? crystalMat : accentMat);
      if (arch === 'ice' || arch === 'demon') m.scale.set(0.48, 1.05, 0.48);
      else m.scale.set(0.28, 0.58, 0.24);
      motesGroup.add(m); moteItems.push(m);
    }

    // ===== TIER 5 & 6: Sweeping High-Realm Elemental Climax (ZERO generic torus rings!) =====
    if (arch === 'ice') {
      // Rising Water-Dragon Cascade Arch & Crystal Ice-Lotus Plumes
      const archStream = makeRibbonGeo(48, 0.24, (u) => {
        const a = (u - 0.5) * Math.PI * 1.15;
        return [Math.sin(a) * 1.25, 0.35 + Math.cos(a) * 0.92, -0.45 - Math.abs(Math.sin(a)) * 0.2];
      });
      ascendGroup.add(new T.Mesh(archStream, ribbonMat));
      for (let i = 0; i < 8; i++) {
        const s = i < 4 ? 1 : -1;
        const idx = i % 4;
        const cr = new T.Mesh(shardGeo, crystalMat);
        cr.scale.set(0.95, 5.2 - idx * 0.7, 0.26);
        cr.position.set(s * (0.46 + idx * 0.28), 0.32 - idx * 0.16, -0.34 - idx * 0.05);
        cr.rotation.z = -s * (0.55 + idx * 0.24);
        apexGroup.add(cr);
      }
    } else if (arch === 'sword') {
      // Vân Mặc: Massive Unfurling Ink-Landscape Scroll Arc + 10 Floating Calligraphy Swords in Asymmetric Fan
      const grandInk = makeRibbonGeo(52, 0.34, (u) => {
        const a = (u - 0.5) * Math.PI * 1.25;
        return [Math.sin(a) * 1.38, 0.32 + Math.cos(a) * 0.88 + Math.sin(u * 9) * 0.06, -0.48];
      });
      ascendGroup.add(new T.Mesh(grandInk, ribbonMat));
      for (let i = 0; i < 10; i++) {
        const s = i < 5 ? 1 : -1;
        const idx = i % 5;
        const sw = makeSword(1.05 - idx * 0.08);
        sw.position.set(s * (0.42 + idx * 0.24), 0.52 - idx * 0.14, -0.38 - idx * 0.04);
        sw.rotation.z = -s * (0.38 + idx * 0.22);
        apexGroup.add(sw);
      }
    } else if (arch === 'demon') {
      // Huyết: Rising Crimson Blood-Tide Ribbons + Curved Swept Obsidian-Crimson Wing-Plumes (ZERO rigid knitting-needle cones!)
      for (const s of [-1, 1]) {
        const tide = makeRibbonGeo(40, 0.20, (u) => [
          s * (0.34 + u * 0.96),
          -0.82 + Math.pow(u, 0.72) * 1.72,
          -0.36 - Math.sin(u * Math.PI) * 0.24,
        ]);
        ascendGroup.add(new T.Mesh(tide, ribbonMat));
        for (let f = 0; f < 3; f++) {
          const arcWing = makeRibbonGeo(28, 0.13 - f * 0.02, (u) => [
            s * (0.28 + u * (1.12 - f * 0.18)),
            0.36 - f * 0.22 + Math.sin(u * Math.PI * 0.85) * (0.34 - f * 0.06) - u * u * 0.28,
            -0.32 - u * 0.22 - f * 0.05,
          ]);
          apexGroup.add(new T.Mesh(arcWing, ribbonMat));
        }
      }
    } else if (arch === 'phoenix') {
      // Hỏa Phượng: Organic Multi-Layered Curved Flame-Feather Ribbons (ZERO rigid cones!)
      for (const s of [-1, 1]) {
        for (let f = 0; f < 4; f++) {
          const feather = makeRibbonGeo(30, 0.15 - f * 0.02, (u) => [
            s * (0.24 + u * (1.22 - f * 0.16)),
            0.38 - f * 0.18 + Math.sin(u * Math.PI * 0.9) * (0.42 - f * 0.07) - u * u * 0.22,
            -0.30 - u * 0.26 - f * 0.04,
          ]);
          ascendGroup.add(new T.Mesh(feather, ribbonMat));
        }
        const tailFlame = makeRibbonGeo(40, 0.20, (u) => [
          s * (0.26 + Math.sin(u * Math.PI) * 1.05),
          0.62 - u * 1.38,
          -0.44 - u * 0.15,
        ]);
        apexGroup.add(new T.Mesh(tailFlame, ribbonMat));
      }
    } else {
      // Alchemy / Celestial: Asymmetric Flowing Ribbons + Floating Talisman / Starlight Plumes
      for (const s of [-1, 1]) {
        const silk = makeRibbonGeo(40, arch === 'alchemy' ? 0.18 : 0.26, (u) => [
          s * (0.24 + u * 1.08),
          (s > 0 ? 0.42 : 0.22) + Math.sin(u * Math.PI) * 0.42 - u * 0.26,
          -0.42 - u * 0.18,
        ]);
        ascendGroup.add(new T.Mesh(silk, ribbonMat));
      }
      for (let i = 0; i < 6; i++) {
        const s = i < 3 ? 1 : -1;
        const idx = i % 3;
        if (arch === 'alchemy') {
          const p = new T.Mesh(paperGeo, accentMat);
          p.scale.set(1.1, 2.2 - idx * 0.3, 1.0);
          p.position.set(s * (0.46 + idx * 0.26), 0.32 - idx * 0.14, -0.34);
          p.rotation.z = -s * (0.35 + idx * 0.18);
          apexGroup.add(p);
        } else {
          const p = new T.Mesh(shardGeo, crystalMat);
          p.scale.set(0.42, 1.85 - idx * 0.25, 0.22);
          p.position.set(s * (0.48 + idx * 0.28), 0.38 - idx * 0.16, -0.36);
          p.rotation.z = -s * (0.48 + idx * 0.22);
          apexGroup.add(p);
        }
      }
    }
  }

  let realmLevel = 0;
  function applySectTheme(sectId, pId = personId, preferSect = false) {
    const th = getSectTheme(sectId);
    const arch = resolveArchetype(sectId, pId, preferSect);
    metalMat.color.set(th.metal);
    darkMat.color.set(th.blade);
    if (arch === 'demon') {
      accentMat.color.set('#7a1216'); accentMat.emissive.set('#3d0609'); accentMat.emissiveIntensity = 0.55;
      uGroundCol.value.set('#6e0d12');
    } else if (arch === 'ice') {
      accentMat.color.set('#8fd4f5'); accentMat.emissive.set('#2c6b96');
      crystalMat.color.set('#a6e0fa'); crystalMat.emissive.set('#3b7da8');
      uGroundCol.value.set('#78c6ee');
    } else if (arch === 'sword') {
      accentMat.color.set('#e8c46a'); accentMat.emissive.set('#8a6824');
      uGroundCol.value.set('#9ec2c8');
    } else if (arch === 'phoenix') {
      accentMat.color.set('#ff6222'); accentMat.emissive.set('#b8280e');
      crystalMat.color.set('#ffcf5c'); crystalMat.emissive.set('#cc5214');
      uGroundCol.value.set('#f0521c');
    } else {
      accentMat.color.set(th.primary); accentMat.emissive.set(th.primary).multiplyScalar(0.7);
      crystalMat.color.set(th.trim); crystalMat.emissive.set(th.primary).multiplyScalar(0.6);
      uGroundCol.value.set(th.primary);
    }
    buildArchetype(arch);
    setRealmLevel(realmLevel);
  }

  function setRealmLevel(lvl) {
    realmLevel = Math.max(0, Math.min(CULTIVATION_REALMS.length - 1, lvl | 0));
    uLevel.value = realmLevel;
    root.visible = realmLevel >= 1;
    if (!root.visible) return;
    const r = CULTIVATION_REALMS[realmLevel];
    flowGroup.visible = realmLevel >= 1;
    relicGroup.visible = realmLevel >= 2;
    spiritGroup.visible = realmLevel >= 3;
    groundMesh.visible = realmLevel >= 4;
    motesGroup.visible = realmLevel >= 4;
    if (r.auraRadius > 0) groundMesh.scale.set(r.auraRadius * 2.0, 1, r.auraRadius * 2.0);
    ascendGroup.visible = realmLevel >= 5;
    apexGroup.visible = realmLevel >= 6;
  }

  // Glittering 4-Point Orbital Spirit-Sparkle Shimmer Cloud around the cultivator (scales with Realm 1..6!)
  const AURA_SP_N = 72;
  const aspPos = new Float32Array(AURA_SP_N * 3);
  const aspSeed = new Float32Array(AURA_SP_N * 3);
  for (let i = 0; i < AURA_SP_N; i++) {
    aspSeed[i * 3]     = (i * 1.6180339) % 1;
    aspSeed[i * 3 + 1] = (i * 2.7182818) % 1;
    aspSeed[i * 3 + 2] = (i * 3.1415926) % 1;
  }
  const aspGeo = new T.BufferGeometry();
  aspGeo.setAttribute('position', new T.BufferAttribute(aspPos, 3));
  aspGeo.setAttribute('aSeed', new T.BufferAttribute(aspSeed, 3));
  const aspMat = new T.ShaderMaterial({
    uniforms: { uTime: U.uTime, uLevel, uCol: uGroundCol },
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `
      attribute vec3 aSeed;
      uniform float uTime, uLevel;
      varying float vTw;
      varying float vHot;
      void main() {
        float dir = aSeed.y > 0.5 ? 1.0 : -1.0;
        float ang = aSeed.x * 6.2831853 + uTime * (0.35 + aSeed.z * 0.45) * dir;
        float rad = 0.42 + aSeed.y * (0.48 + uLevel * 0.08);
        float y = mod(aSeed.z * 1.9 + uTime * (0.18 + aSeed.x * 0.22), 1.95) - 0.85;
        vec3 p = vec3(cos(ang) * rad, y, sin(ang) * rad * 0.82 - 0.06);
        vTw = 0.22 + 0.78 * pow(0.5 + 0.5 * sin(uTime * (3.2 + aSeed.y * 5.0) + aSeed.x * 37.0), 2.2);
        vHot = aSeed.z;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float sz = (12.0 + aSeed.y * 16.0 + uLevel * 2.2) * (0.65 + 0.5 * vTw);
        gl_PointSize = clamp(sz * (4.0 / max(1.0, -mv.z)), 4.0, 42.0);
      }`,
    fragmentShader: `
      uniform vec3 uCol;
      uniform float uLevel;
      varying float vTw;
      varying float vHot;
      void main() {
        vec2 q = gl_PointCoord - 0.5;
        float r = length(q) * 2.0;
        if (r > 1.0) discard;
        float core = exp(-r * r * 16.0);
        float star = exp(-abs(q.x) * 24.0) * exp(-abs(q.y) * 4.8) + exp(-abs(q.y) * 24.0) * exp(-abs(q.x) * 4.8);
        float glow = pow(max(0.0, 1.0 - r), 2.4) * 0.42;
        float a = (core * 1.2 + star * 1.05 + glow) * vTw * clamp(0.45 + uLevel * 0.12, 0.0, 1.0);
        vec3 tint = mix(uCol, vec3(1.0, 0.90, 0.62), vHot * 0.55);
        vec3 col = mix(tint, vec3(1.0, 0.99, 0.95), clamp(core * 0.85 + star * 0.45, 0.0, 1.0));
        gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
      }`,
  });
  const auraSparkles = new T.Points(aspGeo, aspMat);
  auraSparkles.frustumCulled = false;
  chestMount.add(auraSparkles);

  applySectTheme(initialSect, personId);
  const pos = new T.Vector3(), quat = new T.Quaternion(), scl = new T.Vector3();

  function update(t, isMoving = false) {
    if (!root.visible || !worldBones) return;
    worldBones[B.head].decompose(pos, quat, scl);
    headMount.position.copy(pos); headMount.quaternion.copy(quat);
    worldBones[B.chest].decompose(pos, quat, scl);
    chestMount.position.copy(pos); chestMount.quaternion.copy(quat);
    if (worldBones[0]) {
      worldBones[0].decompose(pos, quat, scl);
      feetMount.position.set(pos.x, 0.02, pos.z);
    }

    const arch = currentArchetype;
    // Gentle organic floating motion (NO mechanical spinning wheels!)
    if (relicGroup.visible) {
      if (arch === 'sword' || arch === 'celestial') {
        relicItems.forEach((it, i) => { it.position.y += Math.sin(t * 2.0 + i * 1.1) * 0.0008; });
      } else if (arch === 'demon') {
        bannerFlags.forEach(({ g, s }, i) => { g.position.y = 0.18 + Math.sin(t * 1.9 + i * 1.8) * 0.06; g.rotation.z = -s * (0.15 + Math.sin(t * 1.5 + i) * 0.05); });
      } else {
        relicItems.forEach((it, i) => {
          const f = i / Math.max(1, relicItems.length);
          const a = f * Math.PI * 2 + t * 0.55;
          it.position.set(Math.cos(a) * 0.62, -0.05 + Math.sin(t * 1.8 + i * 1.4) * 0.18, Math.sin(a) * 0.42 - 0.15);
          it.rotation.y = a + t * 0.5;
        });
      }
    }
    if (spiritGroup.visible) {
      spiritGroup.position.y = 0.56 + Math.sin(t * 2.0) * 0.06;
      spiritGroup.rotation.y = t * 0.75;
    }
    if (motesGroup.visible) {
      const n = moteItems.length;
      moteItems.forEach((m, i) => {
        const f = i / n;
        const dir = arch === 'ice' ? -0.15 : 0.22;
        const c = ((f + t * dir) % 1 + 1) % 1;
        const ang = f * Math.PI * 2 + Math.sin(t * 0.7 + i) * 0.6;
        const rad = 0.55 + 0.45 * Math.sin(c * Math.PI);
        m.position.set(Math.cos(ang) * rad, -0.95 + c * 1.85, Math.sin(ang) * rad * 0.75 - 0.12);
        m.rotation.set(t + i, ang, c * 3.0);
      });
    }
    if (ascendGroup.visible) {
      const sway = Math.sin(t * (isMoving ? 3.8 : 1.5)) * (isMoving ? 0.10 : 0.04);
      ascendGroup.rotation.x = sway;
    }
  }

  function setActive(on) { setRealmLevel(on ? Math.max(1, realmLevel) : 0); }
  function dispose() {
    const geos = new Set(), mats = new Set();
    root.traverse((o) => {
      if (o.geometry) geos.add(o.geometry);
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => mats.add(m));
    });
    geos.forEach((g) => g.dispose()); mats.forEach((m) => m.dispose());
  }

  return { root, update, setActive, setRealmLevel, setSect: applySectTheme, getRealmLevel: () => realmLevel, dispose };
}
