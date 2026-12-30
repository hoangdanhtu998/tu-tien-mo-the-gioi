import {creatureWake} from './creatureWake.js';
// Pháp Bảo (Flying Dharma Treasures), Thú Cưỡi (Blender-Sculpted Spirit Mounts)
// & Linh Thú Đồng Hành (Spirit Beast Companions) — Deterministic single time `t`.
import {flightBank} from './gait.js';
import { U } from '../world/air.js';
import { SPIRIT } from '../timing.js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export const MOUNTS = [
  { id: 'none',        name: 'Đi bộ',                            kind: 'none',     lift: 0.00, speedMult: 1.00, camReach: 5.4,  desc: 'Du hành tự do bằng khinh công.' },
  { id: 'ngu-kiem',    name: 'Thanh Liên Cự Kiếm',               kind: 'phap-bao', lift: 2.40, speedMult: 1.85, camReach: 9.2,  desc: 'Pháp Bảo · Cự kiếm ngọc vàng 6.5m ngự không lướt mây.' },
  { id: 'kim-lien',    name: 'Cửu Phẩm Kim Liên Đài',            kind: 'phap-bao', lift: 2.30, speedMult: 1.65, camReach: 9.0,  desc: 'Pháp Bảo · Bảo tọa sen vàng khổng lồ 18 cánh tỏa linh quang.' },
  { id: 'ho-lo',       name: 'Huyền Thiên Cổ Hồ Lô',             kind: 'phap-bao', lift: 2.50, speedMult: 1.75, camReach: 9.4,  desc: 'Pháp Bảo · Cổ hồ lô khổng lồ phun sương vân khí.' },
  { id: 'than-long',   name: 'Ứng Long · Thái Cổ Cự Long',       kind: 'thu-cuoi', lift: 4.80, speedMult: 2.35, camReach: 19.5, desc: 'Thú Cưỡi Thần Thú · Kim Long khổng lồ dài 26m uy chấn sơn hà.' },
  { id: 'loi-long', name: 'Lôi Long · Huyền Hải', kind: 'thu-cuoi', lift: 22.0, speedMult: 2.35, camReach: 33, desc: 'Long vương biển sâu, hai tầng vây ngọc viền kim.' },
  { id: 'nguyet-phuong', name: 'Nguyệt Phượng · Vân Tiêu', kind: 'thu-cuoi', lift: 21.0, speedMult: 2.25, camReach: 38, desc: 'Phượng hoàng cánh bạc, chín dải lông đuôi chàm lam.' },
  { id: 'linh-phuong', name: 'Chu Tước · Cửu Thiên Thần Phượng', kind: 'thu-cuoi', lift: 4.50, speedMult: 2.25, camReach: 17.5, desc: 'Thú Cưỡi Thần Thú · Phượng Hoàng lửa sải cánh 20m rực trời.' },
];

export const COMPANIONS = [
  { id: 'none',            name: 'Không mang Linh Thú', desc: 'Tắt linh thú đồng hành.' },
  { id: 'tieu-thanh-long', name: 'Tiểu Thanh Long',     desc: 'Linh Thú · Thanh Long thu nhỏ bơi lượn quanh vai phải.' },
  { id: 'cuu-vi-ho',       name: 'Cửu Vĩ Linh Hồ',      desc: 'Linh Thú · Bạch Hồ 9 đuôi phát sáng hồng ngọc.' },
  { id: 'kim-o',           name: 'Kim Ô Linh Điểu',     desc: 'Linh Thú · Thần điểu Thái Dương vỗ cánh hộ thân.' },
];

const loader = new GLTFLoader();
const glbCache = new Map();

function loadGlb(url) {
  if (!glbCache.has(url)) {
    glbCache.set(url, new Promise((resolve, reject) => {
      loader.load(url, (gltf) => resolve(gltf.scene), undefined, reject);
    }));
  }
  return glbCache.get(url).then((scene) => scene.clone(true));
}

// --- Procedural Carved Bump Texture for Pháp Bảo (zero smooth plastic!) ---
let sharedBump = null;
function getBump() {
  if (sharedBump) return sharedBump;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), img = g.createImageData(128, 128);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
    const v = Math.max(0, Math.min(255, Math.round(128 + Math.sin(x * 0.42 + Math.sin(y * 0.3) * 1.6) * Math.cos(y * 0.38) * 60)));
    const k = (y * 128 + x) * 4; img.data[k] = img.data[k + 1] = img.data[k + 2] = v; img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  sharedBump = new THREE.CanvasTexture(c);
  sharedBump.wrapS = sharedBump.wrapT = THREE.RepeatWrapping;
  return sharedBump;
}

const pbr = (color, metalness = 0.52, roughness = 0.28, emissive = '#18140c', emissiveIntensity = 0.16) =>
  new THREE.MeshStandardMaterial({
    color, metalness: Math.min(metalness, 0.58), roughness: Math.max(roughness, 0.22),
    bumpMap: getBump(), bumpScale: 0.008, emissive, emissiveIntensity,
  });

const addGlow = (color, opacity = 0.45) => new THREE.MeshBasicMaterial({
  color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
});

// --- 1. Thanh Liên Ngự Kiếm (2.8m Sculpted Flying Jade-Gold Immortal Broadsword) ---
function buildFlyingSword() {
  const g = new THREE.Group();
  const bladeMat = pbr('#dcebf2', 0.56, 0.22, '#4ab8c8', 0.28);
  const fullerMat = pbr('#1c3a48', 0.48, 0.30, '#2ca8bc', 0.35);
  const goldMat = pbr('#d8a846', 0.56, 0.24, '#e6b84c', 0.24);
  const jadeMat = pbr('#3ca892', 0.22, 0.24, '#58e2c4', 0.38);

  // True 3D Diamond-Bevel Blade oriented along +Z (tip at +1.65, guard at -0.75)
  const w0 = 0.18, w1 = 0.15, t0 = 0.042, t1 = 0.028, z0 = -0.72, z1 = 1.25, zTip = 1.72;
  const v = [
    -w0, 0, z0,   0, t0, z0,   0, t1, z1,    -w0, 0, z0,   0, t1, z1,  -w1, 0, z1,
     0, t0, z0,   w0, 0, z0,   w1, 0, z1,     0, t0, z0,   w1, 0, z1,   0, t1, z1,
     0, -t0, z0, -w0, 0, z0,  -w1, 0, z1,     0, -t0, z0, -w1, 0, z1,   0, -t1, z1,
     w0, 0, z0,   0, -t0, z0,  0, -t1, z1,    w0, 0, z0,   0, -t1, z1,  w1, 0, z1,
    // Spearpoint tip
    -w1, 0, z1,   0, t1, z1,   0, 0, zTip,    0, t1, z1,   w1, 0, z1,   0, 0, zTip,
     0, -t1, z1, -w1, 0, z1,   0, 0, zTip,    w1, 0, z1,   0, -t1, z1,  0, 0, zTip,
  ];
  const bGeo = new THREE.BufferGeometry();
  bGeo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  bGeo.computeVertexNormals();
  g.add(new THREE.Mesh(bGeo, bladeMat));

  // Center Jade-Cyan Spirit Fuller
  const fuller = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.072, 1.85), fullerMat);
  fuller.position.set(0, 0, 0.25);
  g.add(fuller);

  // Sculpted Golden Lotus Crossguard + Wrapped Hilt + Pommel Jewel
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.09, 0.14), goldMat);
  guard.position.set(0, 0, -0.74);
  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.56, 10), jadeMat);
  hilt.rotation.x = Math.PI * 0.5;
  hilt.position.set(0, 0, -1.04);
  const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), goldMat);
  pommel.position.set(0, 0, -1.36);
  g.add(guard, hilt, pommel);

  // Rotating Bagua Spirit Array Ring underneath the flying sword
  const arrayRing = new THREE.Group();
  const r1 = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.76, 32), addGlow('#78f2dc', 0.55));
  const r2 = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.46, 8), addGlow('#ffdf88', 0.65));
  r1.rotation.x = r2.rotation.x = -Math.PI * 0.5;
  arrayRing.position.y = -0.14;
  arrayRing.add(r1, r2);
  g.add(arrayRing);

  return {
    root: g,
    update(t) {
      arrayRing.rotation.y = t * 0.9;
      r2.rotation.z = -t * 1.4;
      g.position.y = Math.sin(t * 2.4) * 0.06;
    },
  };
}

// --- 2. Cửu Phẩm Kim Liên Đài (18-Petal Sculpted Golden Lotus Throne) ---
function buildGoldenLotus() {
  const g = new THREE.Group();
  const petalOuterMat = pbr('#eab84a', 0.42, 0.28, '#f0a628', 0.36);
  const petalInnerMat = pbr('#ffe28a', 0.35, 0.26, '#ffd258', 0.48);
  const coreMat = pbr('#fff0b4', 0.25, 0.20, '#ffda66', 0.75);

  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.42, 0.14, 18), coreMat);
  core.position.y = -0.06;
  g.add(core);

  const outerPetals = [], innerPetals = [];
  const makePetalGeo = (w, len) => {
    const geo = new THREE.SphereGeometry(w, 8, 8);
    geo.scale(1.0, 0.22, len / w);
    geo.translate(0, 0, len * 0.55);
    return geo;
  };
  const pGeoOut = makePetalGeo(0.26, 0.72);
  const pGeoIn = makePetalGeo(0.21, 0.54);

  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const pOut = new THREE.Mesh(pGeoOut, petalOuterMat);
    pOut.position.set(Math.sin(a) * 0.38, -0.08, Math.cos(a) * 0.38);
    pOut.rotation.set(-0.28, a, 0);
    g.add(pOut);
    outerPetals.push(pOut);

    const a2 = a + Math.PI / 9;
    const pIn = new THREE.Mesh(pGeoIn, petalInnerMat);
    pIn.position.set(Math.sin(a2) * 0.28, -0.02, Math.cos(a2) * 0.28);
    pIn.rotation.set(-0.52, a2, 0);
    g.add(pIn);
    innerPetals.push(pIn);
  }

  const aura = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.12, 36), addGlow('#ffe078', 0.48));
  aura.rotation.x = -Math.PI * 0.5;
  aura.position.y = -0.14;
  g.add(aura);

  return {
    root: g,
    update(t) {
      g.rotation.y = t * 0.45;
      g.position.y = Math.sin(t * 2.0) * 0.07;
      const breath = Math.sin(t * 1.8) * 0.07;
      for (const p of outerPetals) p.rotation.x = -0.28 + breath;
      for (const p of innerPetals) p.rotation.x = -0.52 + breath * 1.2;
    },
  };
}

// --- 3. Huyền Thiên Hồ Lô (Sculpted Antique Gold-Jade Celestial Gourd) ---
function buildCelestialGourd() {
  const g = new THREE.Group();
  const bodyMat = pbr('#c88a34', 0.48, 0.26, '#e2a238', 0.24);
  const sashMat = pbr('#9c1e1a', 0.14, 0.62, '#d83824', 0.22);
  const goldMat = pbr('#ebd078', 0.56, 0.22, '#f8d262', 0.35);

  const gourd = new THREE.Group();
  // Oriented horizontally along +Z so character stands/rides gracefully atop it
  const lower = new THREE.Mesh(new THREE.SphereGeometry(0.56, 18, 14), bodyMat);
  lower.scale.set(0.96, 0.88, 1.18);
  lower.position.set(0, -0.34, -0.34);
  const upper = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 12), bodyMat);
  upper.scale.set(0.94, 0.88, 1.08);
  upper.position.set(0, -0.32, 0.46);
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.075, 10, 24), sashMat);
  sash.position.set(0, -0.33, 0.12);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.22, 12), goldMat);
  neck.rotation.x = Math.PI * 0.5;
  neck.position.set(0, -0.32, 0.88);
  const cork = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), sashMat);
  cork.position.set(0, -0.32, 1.02);
  gourd.add(lower, upper, sash, neck, cork);

  const mistRing = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.96, 32), addGlow('#ffe29c', 0.42));
  mistRing.rotation.x = -Math.PI * 0.5;
  mistRing.position.y = -0.58;
  g.add(gourd, mistRing);

  return {
    root: g,
    update(t) {
      gourd.position.y = Math.sin(t * 2.2) * 0.06;
      gourd.rotation.z = Math.sin(t * 1.5) * 0.04;
      mistRing.rotation.z = t * 0.7;
    },
  };
}

// --- Procedural Crisp 512x512 Overlapping Dragon-Scale, Feather & Fur PBR Maps ---
let dragonScaleMaps = null;
function getDragonScaleMaps() {
  if (dragonScaleMaps) return dragonScaleMaps;
  const S = 512;
  const cCol = document.createElement('canvas'); cCol.width = cCol.height = S;
  const cBmp = document.createElement('canvas'); cBmp.width = cBmp.height = S;
  const gC = cCol.getContext('2d'), gB = cBmp.getContext('2d');
  // Deep bronze crevice base
  gC.fillStyle = '#4a2b08'; gC.fillRect(0, 0, S, S);
  gB.fillStyle = '#202020'; gB.fillRect(0, 0, S, S);

  const cols = 14, rows = 18;
  const cw = S / cols, rh = S / rows;
  for (let r = -1; r <= rows + 1; r++) {
    for (let c = -1; c <= cols + 1; c++) {
      const cx = (c + (r % 2) * 0.5) * cw;
      const cy = r * rh;
      // Rich burnished gold overlapping diamond/shield scale
      const gradC = gC.createRadialGradient(cx, cy - rh * 0.15, cw * 0.08, cx, cy, cw * 0.62);
      gradC.addColorStop(0.0, '#ffe394');
      gradC.addColorStop(0.45, '#d4982c');
      gradC.addColorStop(0.82, '#8a5512');
      gradC.addColorStop(1.0, '#3a2006');
      gC.fillStyle = gradC;
      gC.beginPath();
      gC.ellipse(cx, cy, cw * 0.52, rh * 0.68, 0, 0, Math.PI * 2);
      gC.fill();
      gC.strokeStyle = 'rgba(255, 232, 160, 0.45)';
      gC.lineWidth = 1.4;
      gC.stroke();

      // Matching crisp bump height per scale
      const gradB = gB.createRadialGradient(cx, cy - rh * 0.12, cw * 0.05, cx, cy, cw * 0.60);
      gradB.addColorStop(0.0, '#ffffff');
      gradB.addColorStop(0.65, '#9a9a9a');
      gradB.addColorStop(1.0, '#181818');
      gB.fillStyle = gradB;
      gB.beginPath();
      gB.ellipse(cx, cy, cw * 0.50, rh * 0.66, 0, 0, Math.PI * 2);
      gB.fill();
    }
  }
  const map = new THREE.CanvasTexture(cCol);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2.5, 1.5);
  const bumpMap = new THREE.CanvasTexture(cBmp);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2.5, 1.5);
  dragonScaleMaps = { map, bumpMap };
  return dragonScaleMaps;
}

// --- Procedural Crisp 512x512 Overlapping Phoenix Fire-Feather Plumage & Molten-Gold Bump Maps ---
let phoenixFeatherMaps = null;
function getPhoenixFeatherMaps() {
  if (phoenixFeatherMaps) return phoenixFeatherMaps;
  const S = 512;
  const cCol = document.createElement('canvas'); cCol.width = cCol.height = S;
  const cBmp = document.createElement('canvas'); cBmp.width = cBmp.height = S;
  const gC = cCol.getContext('2d'), gB = cBmp.getContext('2d');
  gC.fillStyle = '#4c0905'; gC.fillRect(0, 0, S, S);
  gB.fillStyle = '#1a1a1a'; gB.fillRect(0, 0, S, S);

  const cols = 12, rows = 14;
  const cw = S / cols, rh = S / rows;
  for (let r = -1; r <= rows + 1; r++) {
    for (let c = -1; c <= cols + 1; c++) {
      const cx = (c + (r % 2) * 0.5) * cw;
      const cy = r * rh;
      // Rich Vermilion-Crimson base -> Blazing Orange mid -> Molten Gold glowing feather rim
      const gradC = gC.createLinearGradient(cx, cy - rh * 0.7, cx, cy + rh * 0.75);
      gradC.addColorStop(0.0, '#6e0d08');
      gradC.addColorStop(0.45, '#c8240c');
      gradC.addColorStop(0.78, '#ff6e14');
      gradC.addColorStop(1.0, '#ffdf68');
      gC.fillStyle = gradC;
      gC.beginPath();
      gC.ellipse(cx, cy, cw * 0.48, rh * 0.78, 0, 0, Math.PI * 2);
      gC.fill();
      // Feather quill rachis & golden barb highlights
      gC.strokeStyle = 'rgba(255, 226, 128, 0.72)';
      gC.lineWidth = 1.6;
      gC.beginPath();
      gC.moveTo(cx, cy - rh * 0.55);
      gC.lineTo(cx, cy + rh * 0.65);
      gC.stroke();
      for (let b = -3; b <= 3; b++) {
        const by = cy + b * rh * 0.16;
        gC.strokeStyle = 'rgba(255, 195, 85, 0.34)';
        gC.lineWidth = 0.9;
        gC.beginPath();
        gC.moveTo(cx, by);
        gC.lineTo(cx + cw * 0.36, by + rh * 0.18);
        gC.moveTo(cx, by);
        gC.lineTo(cx - cw * 0.36, by + rh * 0.18);
        gC.stroke();
      }
      // Matching crisp bump relief
      const gradB = gB.createRadialGradient(cx, cy + rh * 0.12, cw * 0.05, cx, cy, cw * 0.58);
      gradB.addColorStop(0.0, '#ffffff');
      gradB.addColorStop(0.65, '#8c8c8c');
      gradB.addColorStop(1.0, '#141414');
      gB.fillStyle = gradB;
      gB.beginPath();
      gB.ellipse(cx, cy, cw * 0.46, rh * 0.75, 0, 0, Math.PI * 2);
      gB.fill();
    }
  }
  const map = new THREE.CanvasTexture(cCol);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2.2, 2.2);
  const bumpMap = new THREE.CanvasTexture(cBmp);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2.2, 2.2);
  phoenixFeatherMaps = { map, bumpMap };
  return phoenixFeatherMaps;
}

// --- Live GLSL Animated Fire-Flame Ribbon Shader (Phoenix Wings, Tail & Crest Fire!) ---
function makeFlameShaderMat(coreHex = '#fff4b8', midHex = '#ff6a10', edgeHex = '#b81006') {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uCore: { value: new THREE.Color(coreHex) },
      uMid:  { value: new THREE.Color(midHex) },
      uEdge: { value: new THREE.Color(edgeHex) },
    },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        float flutter = sin(uv.x * 9.0 - uTime * 7.5 + p.x * 1.4) * 0.14 * uv.x;
        p.y += flutter + uv.x * uv.x * 0.18;
        p.x += cos(uv.x * 6.5 - uTime * 5.8) * 0.08 * uv.x;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uCore, uMid, uEdge;
      varying vec2 vUv;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
      }
      float fbm(vec2 p){
        float s = 0.0, a = 0.52;
        for(int i=0;i<4;i++){ s += a * vn(p); p = p * 2.06 + vec2(1.7, 3.1); a *= 0.5; }
        return s;
      }
      void main() {
        float across = sin(vUv.y * 3.14159);
        float along = smoothstep(0.0, 0.12, vUv.x) * pow(1.0 - vUv.x, 1.15);
        float n = fbm(vec2(vUv.x * 5.5 - uTime * 3.4, vUv.y * 3.6 + sin(uTime * 1.8) * 0.3));
        float tongue = smoothstep(0.24, 0.78, n * across * 1.45);
        float alpha = tongue * along * 0.92;
        if (alpha < 0.02) discard;
        vec3 col = mix(uEdge, uMid, smoothstep(0.15, 0.62, n));
        col = mix(col, uCore, smoothstep(0.58, 0.92, n * across * (1.15 - vUv.x * 0.5)));
        gl_FragColor = vec4(col, alpha);
      }`,
  });
}

// --- GPU-Animated 4-Point Sparkling Ember / Spirit-Mote Cloud (Phoenix Fire / Dragon Gold / Fox Rose) ---
function makeCreatureEmbers({ count = 160, spanX = 2.6, spanY = 1.4, spanZ = 3.2, colA = '#ffdf78', colB = '#ff5412', riseSpeed = 1.1, sizeMul = 22.0 }) {
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    seed[i * 3]     = (i * 0.6180339) % 1;
    seed[i * 3 + 1] = (i * 0.7548776) % 1;
    seed[i * 3 + 2] = (i * 0.5698402) % 1;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 3));
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColA: { value: new THREE.Color(colA) },
      uColB: { value: new THREE.Color(colB) },
      uSpan: { value: new THREE.Vector3(spanX, spanY, spanZ) },
      uRise: { value: riseSpeed },
      uSize: { value: sizeMul },
    },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 aSeed;
      uniform float uTime, uRise, uSize;
      uniform vec3 uSpan;
      varying float vLife, vMix;
      void main() {
        float life = fract(aSeed.z + uTime * (0.28 + aSeed.x * 0.35));
        vLife = life;
        vMix = aSeed.y;
        float ang = aSeed.x * 6.2831853 + uTime * 0.8;
        vec3 p = vec3(
          (aSeed.x * 2.0 - 1.0) * uSpan.x + sin(uTime * 2.6 + aSeed.y * 16.0) * 0.35 * life,
          (aSeed.y * 2.0 - 1.0) * uSpan.y * 0.45 + life * uSpan.y * uRise,
          (aSeed.y * 2.0 - 1.0) * uSpan.z * 0.75 - life * uSpan.z * 0.85
        );
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float fade = sin(life * 3.14159);
        gl_PointSize = clamp(uSize * (0.5 + 0.8 * aSeed.x) * fade * (3.2 / max(2.0, -mv.z)), 1.0, 8.0);
      }`,
    fragmentShader: `
      uniform vec3 uColA, uColB;
      varying float vLife, vMix;
      void main() {
        vec2 q = gl_PointCoord - 0.5;
        float r = length(q) * 2.0;
        if (r > 1.0) discard;
        float core = exp(-r * r * 12.0);
        float star = exp(-abs(q.x) * 20.0) * exp(-abs(q.y) * 5.0) + exp(-abs(q.y) * 20.0) * exp(-abs(q.x) * 5.0);
        float a = clamp((core * 1.2 + star * 0.85 + pow(1.0 - r, 2.5) * 0.45) * sin(vLife * 3.14159), 0.0, 1.0);
        vec3 col = mix(uColA, uColB, vLife * 0.75 + vMix * 0.25);
        gl_FragColor = vec4(col, a * 0.65);
      }`,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  return { pts, mat };
}

function attachCreatureVfx(group, vfxKind, scale) {
  const updaters = [];
  if (vfxKind === 'phoenix-fire') {
    const flameMat = makeFlameShaderMat('#fffce0', '#ff8c1a', '#b80e04');
    // Tight, soaring vertical fire-crest & wingtip flame-veils (hug the silhouette, zero floating river smudges!)
    const ribbonSpecs = [
      { x: -2.45 * scale, y: 0.42 * scale, z: -0.35 * scale, w: 0.42 * scale, len: 2.2 * scale, ry:  0.18 },
      { x:  2.45 * scale, y: 0.42 * scale, z: -0.35 * scale, w: 0.42 * scale, len: 2.2 * scale, ry: -0.18 },
      { x:  0.00,         y: 0.28 * scale, z: -1.85 * scale, w: 0.58 * scale, len: 2.8 * scale, ry:  0.00 },
    ];
    for (const s of ribbonSpecs) {
      const geo = new THREE.PlaneGeometry(s.len, s.w, 16, 4);
      geo.rotateY(Math.PI * 0.5);
      geo.translate(0, 0, -s.len * 0.5);
      const m1 = new THREE.Mesh(geo, flameMat);
      m1.position.set(s.x, s.y, s.z);
      m1.rotation.y = s.ry;
      m1.name = s.x < 0 ? "WingR" : s.x > 0 ? "WingL" : "Train";
      group.add(m1);
    }
    const embers = makeCreatureEmbers({
      count: 115, spanX: 2.6 * scale, spanY: 1.3 * scale, spanZ: 2.8 * scale,
      colA: '#fff4b8', colB: '#ff4a08', riseSpeed: 1.35, sizeMul: 22.0,
    });
    group.add(embers.pts);
    updaters.push((t) => { flameMat.uniforms.uTime.value = t; embers.mat.uniforms.uTime.value = t; });
  } else if (vfxKind === 'dragon-gold' || vfxKind === 'dragon-jade') {
    const isJade = vfxKind === 'dragon-jade';
    const embers = makeCreatureEmbers({
      count: isJade ? 28 : 104,
      spanX: 1.5 * scale, spanY: 1.3 * scale, spanZ: 3.6 * scale,
      colA: isJade ? '#c8ffff' : '#fff4b8',
      colB: isJade ? '#2cc8dc' : '#f29c24',
      riseSpeed: 0.95, sizeMul: isJade ? 11.0 : 21.0,
    });
    group.add(embers.pts);
    updaters.push((t) => { embers.mat.uniforms.uTime.value = t; });
  } else if (vfxKind === 'fox-rose') {
    const embers = makeCreatureEmbers({
      count: 36, spanX: 0.9 * scale, spanY: 0.7 * scale, spanZ: 1.1 * scale,
      colA: '#fff4fa', colB: '#ff6e92', riseSpeed: 0.85, sizeMul: 16.0,
    });
    group.add(embers.pts);
    updaters.push((t) => { embers.mat.uniforms.uTime.value = t; });
  }
  return updaters;
}

// --- 4. Blender-Sculpted GLB Mount / Companion Wrapper (with LIVE Serpentine Dragon Swimming Shader!) ---
function buildGlbCreature(url, { scale = 1.0, yOffset = -0.55, tint = null, flapWings = false, swim = false, applyDragonScales = false, applyPhoenixFeathers = false, vfxKind = null }) {
  const g = new THREE.Group();
  let model = null, wingL = null, wingR = null;
  const aura = new THREE.Group();
  const vfxUpdaters = vfxKind ? attachCreatureVfx(aura, vfxKind, scale) : [];
  const uSwimTime = { value: 0 };

  loadGlb(url).then((sc) => {
    sc.rotation.y = Math.PI;
    sc.scale.setScalar(scale);
    if (scale>2) yOffset = -(applyDragonScales ? .405 : .61)*scale;
    sc.position.y = yOffset;
    const dMaps = applyDragonScales ? getDragonScaleMaps() : null;
    const pMaps = applyPhoenixFeathers ? getPhoenixFeatherMaps() : null;
    sc.traverse((o) => {
      if (o.isMesh && o.material) {
        if (o.name.startsWith('Rider_')) o.visible = scale>2;
        o.material = o.material.clone();
        if (dMaps && ['DragonScales','StormScales'].includes(o.material.name)) {
          if (!tint && o.material.name === 'DragonScales') o.material.map = dMaps.map;
          o.material.bumpMap = dMaps.bumpMap;
          o.material.bumpScale = 0.008;
          o.material.roughness = 0.26;
          o.material.metalness = 0.54;
          o.material.needsUpdate = true;
        } else if (pMaps && (o.material.name === 'PhxCrimson' || o.material.name === 'PhxFlame')) {
          if (!tint) o.material.map = pMaps.map;
          o.material.bumpMap = pMaps.bumpMap;
          o.material.bumpScale = 0.009;
          o.material.roughness = 0.28;
          o.material.metalness = 0.38;
          o.material.emissive.set(o.material.name === 'PhxFlame' ? '#ff6410' : '#961a06');
          o.material.emissiveIntensity = o.material.name === 'PhxFlame' ? 0.72 : 0.42;
          o.material.needsUpdate = true;
        } else if (o.material.name === 'FoxWhite') {
          o.material.bumpMap = getBump();
          o.material.bumpScale = 0.012;
          o.material.needsUpdate = true;
        }
        const surface=o.material;
        if (/Scales|PhxFlame|PhxCrimson/.test(surface.name)) {
          surface.roughness=.77;
          surface.metalness=.04;
          surface.emissiveIntensity=surface.name==='PhxFlame'?.13:.027;
        }
        // LIVE GPU Serpentine Swimming Wave along Dragon's spine (keeps rider saddle steady while head & tail swim gracefully!)
        // Read the bind position in creature space so jaw, horns and mane stay together.
        const fox = o.parent?.name.startsWith('Fox_Tail_') || o.name.startsWith('Fox_Tail_');
        const plume = o.name.startsWith('Phoenix_Tail');
        if (applyDragonScales || fox || plume) {
          const offset = o.parent.name === 'Dragon_Head' ? o.parent.position.z : 0;
          const bend = fox ? `
            float brush = smoothstep(.28, 1.18, position.z);
            transformed.x += .076*brush*sin(uSwimT*${SPIRIT.tail} + position.x*2.1 - position.z);
            transformed.y += .053*brush*cos(uSwimT*${SPIRIT.tail} + position.x*2.4);
          ` : plume ? `
            float plume = smoothstep(1.55,4.65,position.z);
            transformed.y += .28*plume*sin(position.z*1.9-uSwimT*${SPIRIT.plume}+position.x*.55);
            transformed.x += .16*plume*cos(position.z-uSwimT*${SPIRIT.tail});
          ` : `
            float spine = clamp(position.z + uOffset, -2.85, 4.1);
            float flex = smoothstep(.36, 2.4, abs(spine));
            transformed.x += sin(spine*.95-uSwimT*${SPIRIT.wave})*.26*flex;
            transformed.y += cos(spine*.85-uSwimT*${SPIRIT.tail})*.14*flex;
          `;
          o.material.onBeforeCompile = sh => {
            if (fox) sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `
              #include <color_fragment>
              float fur = .024*sin(vBumpMapUv.y*175. + vBumpMapUv.x*7.);
              float pink = smoothstep(.54,.96,vBumpMapUv.x + fur);
              diffuseColor.rgb *= mix(vec3(1.),vec3(.93,.095,.28),pink);
            `);
            sh.uniforms.uSwimT = uSwimTime;
            sh.uniforms.uOffset = {value:offset};
            sh.vertexShader = sh.vertexShader
              .replace('#include <common>', '#include <common>\nuniform float uSwimT, uOffset;')
              .replace('#include <begin_vertex>', '#include <begin_vertex>\n'+bend);
          };
          o.material.customProgramCacheKey = () => fox?'brush':plume?'plume':'spine';
        }
        {
          const deform = surface.onBeforeCompile;
          const blade = /Coverts|Primaries|Secondaries|Marginal|StormFin|Phoenix_Tail_|Crest|Dorsal|Mane|Mantle|Ruff|Tuft/.test(o.name);
          const train = o.name.startsWith('Phoenix_Tail_');
          const scales = /Scales/.test(surface.name)||o.name==='Phoenix_Body';
          const storm = surface.name==='StormMane';
          const key = [surface.customProgramCacheKey(),blade,train,scales,storm,scale>2].join('/');
          surface.customProgramCacheKey = () => 'plumage/'+key;
          surface.onBeforeCompile = sh => {
            deform.call(surface,sh);
            if (blade || scales) {
              sh.uniforms.tPlume=uSwimTime;
              sh.vertexShader='varying vec2 quillUV;\n'+sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nquillUV=uv;');
              sh.fragmentShader='uniform float tPlume; varying vec2 quillUV;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
                vec2 qv = quillUV;
                ${blade?`
                  float r=abs(fract(qv.y*2.)-.5)*2.;
                  float u=qv.x-.12*r-.044*r*r;
                  float fine=1.-smoothstep(.004,.021,fwidth(u));
                  float lines=sin(u*301.+1.7*sin(98.*u)+2.*r);
                  float slit=smoothstep(.82,1.,sin(u*87.+1.3*sin(77.*u)));
                  float shaft=1.-smoothstep(.009,.064+fwidth(r)*.3,r);
                  float tip=smoothstep(.69,1.,u+.07*r);
                  float edge=smoothstep(.72,.99,r);
                  float glint=pow(max(0.,cos(6.28318*(u-.28*tPlume))),23.);
                  outgoingLight*=mix(vec3(.18,.24,.35),vec3(1.06,.99,.87),smoothstep(.03,.87,u+.21*r));
                  outgoingLight*=.85+.14*lines*fine+.12*sin(54.*u)*fine+.18*r-.56*slit*edge*fine;
                  outgoingLight+=vec3(.33,.22,.092)*shaft*(.23+.6*qv.x);
                  outgoingLight+=vec3(.29,.165,.054)*tip*(.58+.42*lines*fine);
                  outgoingLight+=${storm?'vec3(.07,.55,.47)':'vec3(.46,.51,.82)'}*glint*(edge*.32+shaft*.45)*smoothstep(.24,.85,qv.x);
                  ${train?`
                    float eye=length(vec2((qv.x-.785)*12.,r*1.35));
                    float ring=1.-smoothstep(.035,.106,abs(eye-.82));
                    vec3 ink=mix(vec3(.004,.012,.035),vec3(.012,.24,.26),smoothstep(.23,.54,eye));
                    ink=mix(ink,vec3(.64,.347,.071),ring);
                    outgoingLight=mix(outgoingLight,ink*(.87+.14*lines*fine),1.-smoothstep(.89,1.04,eye));
                  `:''}
                `:`
                  vec2 tile=qv*vec2(10.,18.);
                  float detail=1.-smoothstep(.28,.98,length(fwidth(tile)));
                  tile.x+=.5*mod(floor(tile.y),2.);
                  tile.x+=1.34*pow(abs(fract(tile.y)-.5),2.);
                  float lip=fract(tile.x);
                  float mottling=fract(sin(dot(floor(tile),vec2(31.4,71.1)))*4719.);
                  float bevel=smoothstep(.68,.94,lip)*(1.-smoothstep(.94,1.,lip));
                  outgoingLight*=mix(.82,.38+.52*smoothstep(.07,.82,lip)+.27*mottling,detail);
                  outgoingLight+=diffuseColor.rgb*detail*.38*bevel;
                `}
                #include <opaque_fragment>`);
            }
            if (scale<=2) return;
            // Feather only the part of the mount actually between the camera
            // and the rider. Saddle and distant wing remain opaque.
            sh.uniforms.riderOrigin={value:g.parent?.position ?? g.position};
            sh.fragmentShader='uniform vec3 riderOrigin;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
              vec3 center=(viewMatrix*vec4(riderOrigin+vec3(0.,.98,0.),1.)).xyz;
              vec3 towardRider=normalize(center);
              float nearSide=length(center)+dot(vViewPosition,towardRider);
              if(nearSide>.6){
                vec3 offset=-vViewPosition-center;
                vec3 perpendicular=offset-dot(offset,towardRider)*towardRider;
                vec3 up=vec3(0.,1.,0.)-towardRider*towardRider.y;
                float gap=length(perpendicular-clamp(perpendicular.y,-.52,.52)*up);
                float coverage=(1.-smoothstep(.35,.73,gap))*smoothstep(.60,1.45,nearSide);
                if(coverage>fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;
              }
              #include <opaque_fragment>`);
            Object.assign(sh.uniforms,{mountSun:U.uSun,mountNight:U.uNight});
            sh.fragmentShader = 'uniform vec3 mountSun; uniform float mountNight;\n'+sh.fragmentShader.replace('#include <lights_fragment_end>',`
              #include <lights_fragment_end>
              vec3 Nw = inverseTransformDirection(normal,viewMatrix);
              float sky = .5+.5*Nw.y;
              float light = max(0.,dot(Nw,mountSun));
              float rim = pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
              totalEmissiveRadiance += diffuseColor.rgb*(vec3(.07,.091,.13)+vec3(.24,.31,.38)*sky+vec3(.76,.61,.44)*light)*(1.-.58*mountNight)
                + vec3(.16,.25,.34)*rim*(.036+.24*light);`);
          };
        }
        if (tint) {
          if (o.material.name === 'DragonScales' && tint.scale) {
            o.material.color.set(tint.scale);
            if (o.material.emissive) o.material.emissive.set(tint.emissive || tint.scale);
          } else if (o.material.name === 'DragonMane' && tint.mane) {
            o.material.color.set(tint.mane);
            if (o.material.emissive) o.material.emissive.set(tint.maneEmissive || tint.mane);
          } else if (o.material.name === 'PhxCrimson' && tint.scale) {
            o.material.color.set(tint.scale);
            if (o.material.emissive) o.material.emissive.set(tint.emissive || tint.scale);
          }
        }
      }
    });
    wingL = sc.getObjectByName('WingL');
    wingR = sc.getObjectByName('WingR');
    if(scale>2 && vfxKind==='dragon-jade') creatureWake(sc,uSwimTime,!!applyDragonScales);
    model = sc;
    aura.position.y = yOffset;
    g.add(sc, aura);
    if (wingL && wingR) {
      for (const ribbon of [...aura.children]) {
        if (ribbon.name === 'WingL') wingL.attach(ribbon);
        if (ribbon.name === 'WingR') wingR.attach(ribbon);
      }
    }
  }).catch((e) => console.warn('[mounts] GLB load failed:', url, e));

  return {
    root: g,
    update(t) {
      uSwimTime.value = t;
      for (const fn of vfxUpdaters) fn(t);
      if (!model) return;
      if (swim && scale<=2) {
        model.position.y = yOffset + Math.sin(t * 2.2) * 0.10;
        model.rotation.z = Math.sin(t * 1.7) * 0.04;
      }
      if (flapWings && wingL && wingR) {
        const fl = (Math.sin(t * SPIRIT.flap) + .12*Math.sin(t * SPIRIT.flap * 2)) * .33;
        wingL.rotation.z = fl;
        wingR.rotation.z = -fl;
        if(scale<=2)model.position.y = yOffset + Math.sin(t * SPIRIT.flap - 0.8) * 0.14;
      }
    },
  };
}

export function buildMountModel(id, isPreview = false) {
  if (id === 'ngu-kiem') {
    const m = buildFlyingSword();
    if (!isPreview) m.root.scale.setScalar(2.35);
    return m;
  }
  if (id === 'kim-lien') {
    const m = buildGoldenLotus();
    if (!isPreview) m.root.scale.setScalar(2.25);
    return m;
  }
  if (id === 'ho-lo') {
    const m = buildCelestialGourd();
    if (!isPreview) m.root.scale.setScalar(2.35);
    return m;
  }
  if (id === 'loi-long') {
    return buildGlbCreature('./mounts/storm-dragon.glb', {
      scale:isPreview ? .65 : 4.25, yOffset:isPreview?-.36:-1.68,
      swim:true,applyDragonScales:true,vfxKind:'dragon-jade'
    });
  }
  if (id === 'nguyet-phuong') {
    return buildGlbCreature('./mounts/moon-phoenix.glb', {
      scale:isPreview ? .62 : 3.74, yOffset:isPreview?-.33:-1.68,
      flapWings:true,vfxKind:'dragon-jade'
    });
  }
  if (id === 'than-long') {
    // TITAN 26m COLOSSAL GOLDEN DRAGON + Golden Spirit-Cloud & Spark Aura VFX!
    return buildGlbCreature('./mounts/celestial-dragon.glb', {
      scale: isPreview ? 0.72 : 3.65,
      yOffset: isPreview ? -0.44 : -1.58,
      swim: true, applyDragonScales: true, vfxKind: 'dragon-gold',
    });
  }
  if (id === 'linh-phuong') {
    // TITAN 20m VERMILION FIRE PHOENIX + Layered Fire-Feather PBR + Live GLSL Flame Ribbons & 180 Embers!
    return buildGlbCreature('./mounts/fire-phoenix.glb', {
      scale: isPreview ? 0.82 : 3.45,
      yOffset: isPreview ? -0.46 : -1.52,
      flapWings: true, applyPhoenixFeathers: true, vfxKind: 'phoenix-fire',
    });
  }
  return null;
}

export function buildCompanionModel(id, isPreview = false) {
  if (id === 'tieu-thanh-long') {
    return buildGlbCreature('./mounts/celestial-dragon.glb', {
      scale: isPreview ? 0.24 : 0.72, yOffset: 0.0, swim: true, applyDragonScales: true, vfxKind: 'dragon-jade',
      tint: { scale: '#1a7a8e', emissive: '#38c8dc', mane: '#6ce8ff', maneEmissive: '#88f4ff' },
    });
  }
  if (id === 'cuu-vi-ho') {
    return buildGlbCreature('./mounts/nine-tail-fox.glb', { scale: isPreview ? 0.48 : 1.05, yOffset: 0.0, swim: true, vfxKind: 'fox-rose' });
  }
  if (id === 'kim-o') {
    return buildGlbCreature('./mounts/fire-phoenix.glb', {
      scale: isPreview ? 0.26 : 0.78, yOffset: 0.0, flapWings: true, applyPhoenixFeathers: true, vfxKind: 'phoenix-fire',
      tint: { scale: '#eab234', emissive: '#ffbe38' },
    });
  }
  return null;
}

// --- Runtime Controller attached to the Open World Player ---
export function makeMountSystem(scene) {
  const mountAnchor = new THREE.Group();
  mountAnchor.name = 'player-mount-anchor';
  scene.add(mountAnchor);

  const compAnchor = new THREE.Group();
  compAnchor.name = 'player-companion-anchor';
  scene.add(compAnchor);

  let curMountId = 'none', curMount = null, curMeta = MOUNTS[0];
  let curCompId = 'none', curComp = null;

  function setMount(id) {
    const meta = MOUNTS.find((m) => m.id === id) || MOUNTS[0];
    if (meta.id === curMountId) return meta;
    if (curMount) { mountAnchor.remove(curMount.root); curMount = null; }
    curMountId = meta.id;
    curMeta = meta;
    if (meta.id !== 'none') {
      curMount = buildMountModel(meta.id);
      if (curMount) mountAnchor.add(curMount.root);
    }
    return meta;
  }

  function setCompanion(id) {
    const meta = COMPANIONS.find((c) => c.id === id) || COMPANIONS[0];
    if (meta.id === curCompId) return meta;
    if (curComp) { compAnchor.remove(curComp.root); curComp = null; }
    curCompId = meta.id;
    if (meta.id !== 'none') {
      curComp = buildCompanionModel(meta.id);
      if (curComp) compAnchor.add(curComp.root);
    }
    return meta;
  }

  return {
    setMount,
    setCompanion,
    getMountId: () => curMountId,
    getCompanionId: () => curCompId,
    getLift: () => curMeta.lift,
    getSpeedMult: () => curMeta.speedMult,
    getCamReach: () => curMeta.camReach || 5.4,
    update(t, px, py, pz, face, pitch = 0, turnRate = 0) {
      if (curMount) {
        mountAnchor.position.set(px, py + curMeta.lift, pz);
        mountAnchor.rotation.set(-pitch, face, flightBank(turnRate), 'YXZ');
        curMount.update(t);
      }
      if (curComp) {
        // Orbit majestically beside & slightly above the rider (wider when on a Titan mount!)
        const rightX = Math.cos(face), rightZ = -Math.sin(face);
        const backX = -Math.sin(face), backZ = -Math.cos(face);
        const wide = curMeta.lift > 2.0 ? 3.2 : 1.75;
        const sway = Math.sin(t * 1.4) * 0.42;
        compAnchor.position.set(
          px + rightX * (wide + sway) + backX * 0.85,
          py + curMeta.lift + 2.15 + Math.sin(t * 2.2) * 0.26,
          pz + rightZ * (wide + sway) + backZ * 0.85,
        );
        compAnchor.rotation.y = face + Math.sin(t * 1.1) * 0.18;
        curComp.update(t);
      }
    },
  };
}
