// Linh Viên (Spirit Sanctuary) — Photorealistic Xianxia Botanical & Carved Celadon Stone
// Uses the world's unified `litMaterial()` shader (mountain shadows, valley mist, Worley stone cracks & micro-grain)
// so every planter, lotus basin, herb & spirit creature blends seamlessly with the valley — zero neon plastic!
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { litMaterial } from './air.js';

const gltfLoader = new GLTFLoader();
const plantGlbCache = {};
function loadPlantGlb(url, holder) {
  if (plantGlbCache[url]) {
    holder.add(plantGlbCache[url].clone(true));
    return;
  }
  gltfLoader.load(url, (gltf) => {
    const m = gltf.scene;
    m.traverse((o) => {
      if (o.isMesh && o.material) {
        o.castShadow = true; o.receiveShadow = true;
        if (typeof o.material.metalness === 'number') o.material.metalness = Math.min(o.material.metalness, 0.38);
      }
    });
    plantGlbCache[url] = m;
    holder.add(m.clone(true));
  });
}

export const SPIRIT_PLANTS = [
  { id: 'thanh-linh',   name: 'Thanh Linh Thảo',   seedCost: 1, growSec: 45,  herbs: 2, stones: 0, tuVi: 360,  color: '#4e8a5c', desc: 'Linh thảo cơ bản, lớn nhanh, dùng luyện Tụ Khí Đan.' },
  { id: 'huyet-sam',    name: 'Huyết Sâm',         seedCost: 2, growSec: 90,  herbs: 3, stones: 1, tuVi: 950,  color: '#8f2428', desc: 'Nhân sâm đỏ thẫm, nguyên liệu luyện Huyết Đan tăng mạnh Tu Vi.' },
  { id: 'bang-tam',     name: 'Băng Tâm Liên',     seedCost: 3, growSec: 150, herbs: 4, stones: 1, tuVi: 1850, color: '#8ab4be', desc: 'Sen băng thanh tâm, giúp tĩnh tọa thiền định sâu hơn.' },
  { id: 'chu-qua',      name: 'Chu Quả',           seedCost: 5, growSec: 240, herbs: 5, stones: 2, tuVi: 3600, color: '#b84820', desc: 'Trái lửa trăm năm, thu hoạch kèm Linh Thạch tinh khiết.' },
  { id: 'cuu-diep',     name: 'Cửu Diệp Linh Chi', seedCost: 8, growSec: 360, herbs: 7, stones: 3, tuVi: 7200, color: '#b88234', desc: 'Linh chi 9 lá quý hiếm, tăng mạnh sản lượng Đan Phòng.' },
  { id: 'ngo-dao-tra',  name: 'Ngộ Đạo Cổ Trà',    seedCost: 14, growSec: 540, herbs: 10, stones: 5, tuVi: 15000, color: '#6b7e54', desc: 'Cổ trà ngộ đạo thượng cổ, một lần thu hoạch bằng hàng giờ thiền!' },
];

export const SPIRIT_CREATURES = [
  { id: 'linh-diep',  name: 'Linh Điệp',   cost: 3,  tuViPerSec: 1.5, stonePerMin: 0.2, herbMult: 0.12, color: '#9cc8be', desc: 'Thụ phấn Linh Viên (+12% sản lượng thảo dược, +1.5 Tu Vi/s).' },
  { id: 'ngoc-tho',   name: 'Ngọc Thỏ',    cost: 6,  tuViPerSec: 3.0, stonePerMin: 0.4, herbMult: 0.18, color: '#d8d4c8', desc: 'Thỏ ngọc giã thuốc (+18% thảo dược, +3 Tu Vi/s).' },
  { id: 'hoa-quy',    name: 'Hỏa Linh Quy',cost: 11, tuViPerSec: 5.5, stonePerMin: 0.7, herbMult: 0.10, color: '#8a482c', desc: 'Ôn dưỡng địa hỏa Đan Phòng (+5.5 Tu Vi/s, +0.7 Thạch/phút).' },
  { id: 'thanh-loan', name: 'Thanh Loan',  cost: 18, tuViPerSec: 11,  stonePerMin: 1.1, herbMult: 0.20, color: '#467c78', desc: 'Linh điểu tụ phong linh (+11 Tu Vi/s, +20% thảo dược).' },
  { id: 'kim-thiem',  name: 'Kim Thiềm',   cost: 28, tuViPerSec: 18,  stonePerMin: 2.4, herbMult: 0.15, color: '#9a7b38', desc: 'Thiềm thừ chiêu tài (+2.4 Linh Thạch/phút, +18 Tu Vi/s).' },
  { id: 'huyen-vu',   name: 'Huyền Vũ Ấu', cost: 45, tuViPerSec: 34,  stonePerMin: 3.2, herbMult: 0.25, color: '#425664', desc: 'Thần thú trấn viên (+34 Tu Vi/s, +3.2 Thạch/phút, +25% thảo).' },
];

const KEY = 'tt_sanctuary_v1';

// Unified world-lit weathered PBR material (matches Cổng Sơn Môn & valley lighting, fog & shadows!)
function makeWorldLitMat(baseHex, accentHex, { moss = 0.0, crack = 0.28, bumpAmp = 0.42, glowHex = null, glowAmt = 0.0, side = THREE.FrontSide } = {}) {
  const cA = new THREE.Color(baseHex);
  const cB = new THREE.Color(accentHex);
  const cG = glowHex ? new THREE.Color(glowHex) : new THREE.Color(0, 0, 0);
  return litMaterial({
    key: `sanc_${baseHex}_${accentHex}_${moss}_${glowAmt}`,
    side,
    varyings: 'varying vec3 vLN;',
    vert: 'vLN = normalize(mat3(modelMatrix) * normal);',
    surf: /* glsl */`
      wn = normalize(vLN);
      vec2 sp = vW.xz * 0.55 + vec2(vW.y * 0.42, -vW.y * 0.31);
      vec4 n1 = texture2D(tNoise, sp * 0.45);
      vec4 n2 = texture2D(tNoise, sp * 2.1);
      vec2 b1 = texture2D(tBump, sp * 1.4).rg - 0.5;
      wn = normalize(wn + vec3(b1.x, 0.25 * b1.y, b1.y) * ${bumpAmp.toFixed(2)});
      vec3 baseC = mix(vec3(${cA.r.toFixed(3)},${cA.g.toFixed(3)},${cA.b.toFixed(3)}), vec3(${cB.r.toFixed(3)},${cB.g.toFixed(3)},${cB.b.toFixed(3)}), smoothstep(0.25, 0.78, n1.r * 0.65 + n2.g * 0.35));
      baseC *= mix(1.0, 0.62 + 0.48 * n1.b, ${crack.toFixed(2)});
      baseC *= 0.86 + 0.28 * n2.g;
      float mMask = smoothstep(0.45, 0.82, wn.y) * smoothstep(0.42, 0.76, n1.g) * ${moss.toFixed(2)};
      baseC = mix(baseC, vec3(0.095, 0.138, 0.068) * (0.75 + 0.45 * n2.g), mMask);
      diffuseColor.rgb = baseC;
      ao = 0.76 + 0.24 * n1.a;
      glow += vec3(${cG.r.toFixed(3)},${cG.g.toFixed(3)},${cG.b.toFixed(3)}) * ${glowAmt.toFixed(3)} * (0.75 + 0.25 * n2.r);
    `,
  });
}

// Hand-painted alpha-tested botanical foliage spray card (like valley maples & bamboo — zero blocky blobs!)
function makeLeafSprayTex(colDark, colMid, colTip) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 256, 256);
  // Subtle woody twig
  g.strokeStyle = '#3a281d'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(128, 245); g.quadraticCurveTo(124, 150, 128, 48); g.stroke();
  for (let i = 0; i < 28; i++) {
    const t = i / 28;
    const bx = 128 + Math.sin(i * 2.3) * (32 + (1 - t) * 58);
    const by = 215 - t * 165 + Math.cos(i * 1.9) * 14;
    const ang = (i % 2 ? 1 : -1) * (0.45 + (i % 5) * 0.18) - Math.PI * 0.5;
    const len = 34 + (i % 4) * 11;
    const w = 12 + (i % 3) * 4;
    g.save(); g.translate(bx, by); g.rotate(ang);
    g.fillStyle = i % 3 === 0 ? colTip : (i % 2 === 0 ? colMid : colDark);
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(len * 0.45, -w, len, 0);
    g.quadraticCurveTo(len * 0.45, w, 0, 0);
    g.fill();
    g.strokeStyle = colDark; g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(len * 0.85, 0); g.stroke();
    g.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

// Soft subtle mist/dew sprite (restrained alpha, never blinding neon!)
function makeSoftMistTex(hexCore = '#f5f2e4', hexEdge = '#9ec4b4') {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 2, 64, 64, 60);
  gr.addColorStop(0, hexCore + 'aa');
  gr.addColorStop(0.35, hexEdge + '44');
  gr.addColorStop(0.75, hexEdge + '14');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// Build 6 AUTHENTIC, NATURAL, NON-AI 3D Botanical Spirit Plants using `litMaterial()` + hand-painted leaf cards!
function buildUniquePlantMesh(plantId, mats) {
  const g = new THREE.Group();

  if (plantId === 'thanh-linh') {
    // 1. Thanh Linh Thảo: Graceful arching bamboo-jade blades (muted natural emerald + tiny warm dewdrop)
    for (let k = 0; k < 11; k++) {
      const a = (k / 11) * Math.PI * 2 + (k % 2) * 0.25;
      const h = 0.72 + (k % 3) * 0.28;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(Math.cos(a) * 0.16, h * 0.55, Math.sin(a) * 0.16),
        new THREE.Vector3(Math.cos(a) * 0.52, h, Math.sin(a) * 0.52),
      ]);
      const blade = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.032, 5, false), mats.jadeLeaf);
      blade.scale.set(1, 1, 0.35);
      g.add(blade);
    }
  } else if (plantId === 'huyet-sam') {
    // 2. Huyết Sâm: Real Blender-sculpted gnarled crimson ginseng root, mossy stones, serrated leaves & tiny seeds!
    loadPlantGlb('./models/huyet-sam.glb', g);
  } else if (plantId === 'bang-tam') {
    // 3. Băng Tâm Liên: Delicate translucent pale frost-celadon 14-petal water lotus (subtle, real, not neon!)
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.055, 0.56, 8), mats.jadeLeaf);
    stem.position.y = 0.28; g.add(stem);
    for (let tier = 0; tier < 2; tier++) {
      const cnt = tier === 0 ? 8 : 6;
      for (let k = 0; k < cnt; k++) {
        const a = (k / cnt) * Math.PI * 2 + tier * 0.35;
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.16 - tier * 0.03, 10, 8), mats.frostPetal);
        p.scale.set(0.75, 1.55, 0.22);
        p.position.set(Math.cos(a) * (0.22 - tier * 0.07), 0.58 + tier * 0.10, Math.sin(a) * (0.22 - tier * 0.07));
        p.rotation.set(0, -a + Math.PI * 0.5, -(tier === 0 ? 0.88 : 0.42));
        g.add(p);
      }
    }
    const heart = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), mats.warmPearl);
    heart.position.y = 0.72; g.add(heart);
  } else if (plantId === 'chu-qua') {
    // 4. Chu Quả: Gnarled aged-bark bonsai tree with hand-painted autumn-cinnabar leaf cards & deep ruby fruits!
    const trunk = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.14, 0.44, 0.07),
      new THREE.Vector3(-0.08, 0.92, -0.05), new THREE.Vector3(0.05, 1.32, 0.04),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(trunk, 14, 0.075, 8, false), mats.bark));
    const cardGeo = new THREE.PlaneGeometry(0.78, 0.78);
    for (let b = 0; b < 4; b++) {
      const ba = (b / 4) * Math.PI * 2 + 0.35;
      const bCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.74 + b * 0.14, 0),
        new THREE.Vector3(Math.cos(ba) * 0.28, 1.02 + b * 0.11, Math.sin(ba) * 0.28),
        new THREE.Vector3(Math.cos(ba) * 0.48, 1.22 + b * 0.10, Math.sin(ba) * 0.48),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(bCurve, 8, 0.032, 6, false), mats.bark));
      // Crossed hand-painted botanical leaf-spray cards (natural silhouette with sky peeking through!)
      for (let c = 0; c < 2; c++) {
        const card = new THREE.Mesh(cardGeo, mats.cinnabarLeafCard);
        card.position.set(Math.cos(ba) * 0.38, 1.28 + b * 0.10, Math.sin(ba) * 0.38);
        card.rotation.y = ba + c * Math.PI * 0.5;
        card.rotation.x = -0.18;
        g.add(card);
      }
      const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), mats.garnetBerry);
      fruit.position.set(Math.cos(ba) * 0.42, 0.96 + b * 0.10, Math.sin(ba) * 0.42);
      g.add(fruit);
    }
  } else if (plantId === 'cuu-diep') {
    // 5. Cửu Diệp Linh Chi: Real Blender-sculpted craggy deadwood stump + 9 wavy concentric-ringed Reishi caps!
    loadPlantGlb('./models/cuu-diep-linh-chi.glb', g);
  } else {
    // 6. Ngộ Đạo Cổ Trà: Ancient gnarled tea-tree with hand-painted olive-jade leaf sprays & subtle golden-ink aura!
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      const c = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a) * 0.18, 0, Math.sin(a) * 0.18),
        new THREE.Vector3(Math.cos(a + 1.0) * 0.10, 0.62, Math.sin(a + 1.0) * 0.10),
        new THREE.Vector3(Math.cos(a + 2.0) * 0.24, 1.32, Math.sin(a + 2.0) * 0.24),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 12, 0.055, 7, false), mats.bark));
    }
    const cardGeo = new THREE.PlaneGeometry(0.92, 0.92);
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      const card = new THREE.Mesh(cardGeo, mats.teaLeafCard);
      card.position.set(Math.cos(a) * 0.34, 1.38 + (k % 2) * 0.18, Math.sin(a) * 0.34);
      card.rotation.y = a + 0.5;
      g.add(card);
    }
  }
  return g;
}

// Build 6 realistic world-lit Spirit Creatures roaming/flying around Linh Viên
function buildCreatureMesh(c, mats) {
  const g = new THREE.Group();
  const mat = makeWorldLitMat(c.color, '#d8d4c4', { crack: 0.15, bumpAmp: 0.28, glowHex: c.color, glowAmt: 0.08, side: THREE.DoubleSide });
  if (c.id === 'linh-diep' || c.id === 'thanh-loan') {
    const s = c.id === 'thanh-loan' ? 1.35 : 0.65;
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.06 * s, 0.28 * s, 6, 8), mat);
    body.rotation.x = Math.PI * 0.5; g.add(body);
    const wGeo = new THREE.SphereGeometry(0.28 * s, 10, 6);
    const wl = new THREE.Mesh(wGeo, mat); wl.scale.set(1.2, 0.08, 0.72); wl.position.x = -0.28 * s; wl.name = 'wingL';
    const wr = new THREE.Mesh(wGeo, mat); wr.scale.set(1.2, 0.08, 0.72); wr.position.x = 0.28 * s; wr.name = 'wingR';
    g.add(wl, wr);
  } else if (c.id === 'ngoc-tho') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), mat);
    body.scale.set(0.92, 0.84, 1.25); body.position.y = 0.20; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mat);
    head.position.set(0, 0.36, 0.22); g.add(head);
    for (const sx of [-0.06, 0.06]) {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.20, 4, 6), mat);
      ear.position.set(sx, 0.54, 0.20); ear.rotation.x = -0.18; g.add(ear);
    }
  } else {
    const s = c.id === 'huyen-vu' ? 1.35 : 1.0;
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.28 * s, 12, 8), mat);
    shell.scale.set(1.15, 0.62, 1.3); shell.position.y = 0.20 * s; g.add(shell);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.11 * s, 8, 6), mat);
    head.position.set(0, 0.20 * s, 0.40 * s); g.add(head);
  }
  return g;
}

export function makeSanctuary({ scene, pads, onToast }) {
  const defaultState = () => ({
    plots: Array.from({ length: 6 }, (_, i) => {
      if (i === 0) return { plantId: 'thanh-linh', plantedAt: Date.now() - 32_000 };
      if (i === 1) return { plantId: 'bang-tam',   plantedAt: Date.now() - 75_000 };
      if (i === 2) return { plantId: 'chu-qua',    plantedAt: Date.now() - 95_000 };
      return { plantId: null, plantedAt: 0 };
    }),
    creatures: ['linh-diep'],
    stoneFrac: 0,
    lastTickTs: Date.now(),
  });

  const isShowcase = typeof location !== 'undefined' && new URLSearchParams(location.search).has('qa_showcase');
  let data = isShowcase ? {
    plots: SPIRIT_PLANTS.map((p) => ({ plantId: p.id, plantedAt: Date.now() - 900_000 })),
    creatures: ['linh-diep', 'ngoc-tho', 'thanh-loan', 'kim-thiem'],
    stoneFrac: 0,
    lastTickTs: Date.now(),
  } : defaultState();
  if (!isShowcase) {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.plots) && parsed.plots.length === 6) data = { ...defaultState(), ...parsed };
      }
    } catch { /* ignore */ }
  }

  const save = () => { if (isShowcase) return; try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {} };

  // 3D Realistic Carved Stone Garden + Celadon Lotus Fountain + 6 Natural Plants + 6 Creatures
  const grp = new THREE.Group();
  grp.name = 'sanctuary-plots-3d';
  const plotSlots = [];
  const creatureNodes = [];
  const gardenMotes = [];
  let waterRing = null;

  if (scene && pads?.herbs) {
    const mats = {
      stone:      makeWorldLitMat('#4d524e', '#6c7068', { moss: 0.55, crack: 0.45, bumpAmp: 0.55 }),
      celadon:    makeWorldLitMat('#52645e', '#768a82', { moss: 0.35, crack: 0.25, bumpAmp: 0.38, side: THREE.DoubleSide }),
      bronzeTrim: makeWorldLitMat('#4c3d26', '#766038', { moss: 0.20, crack: 0.25, bumpAmp: 0.35 }),
      soil:       makeWorldLitMat('#261d15', '#3d2e20', { moss: 0.15, crack: 0.55, bumpAmp: 0.65 }),
      pondWater:  makeWorldLitMat('#181f1b', '#26302a', { moss: 0.0, crack: 0.08, bumpAmp: 0.14 }),
      warmPearl:  makeWorldLitMat('#b8b6aa', '#d4d0c2', { moss: 0.0, crack: 0.05, bumpAmp: 0.10 }),
      bark:       makeWorldLitMat('#33241a', '#4c3828', { moss: 0.45, crack: 0.50, bumpAmp: 0.60 }),
      jadeLeaf:   makeWorldLitMat('#2c5236', '#466e48', { moss: 0.0, crack: 0.15, bumpAmp: 0.22, side: THREE.DoubleSide }),
      bloodRoot:  makeWorldLitMat('#3d1c18', '#5c2822', { moss: 0.25, crack: 0.42, bumpAmp: 0.48 }),
      garnetBerry:makeWorldLitMat('#5c1c16', '#7c2a1e', { moss: 0.0, crack: 0.12, bumpAmp: 0.18 }),
      frostPetal: makeWorldLitMat('#9aa4a0', '#c8cec8', { moss: 0.0, crack: 0.08, bumpAmp: 0.14, side: THREE.DoubleSide }),
      reishiLacquer: makeWorldLitMat('#3e1e10', '#6a4624', { moss: 0.18, crack: 0.24, bumpAmp: 0.34 }),
      cinnabarLeafCard: new THREE.MeshLambertMaterial({ map: makeLeafSprayTex('#5c1e10', '#963418', '#c45824'), alphaTest: 0.38, side: THREE.DoubleSide }),
      teaLeafCard:      new THREE.MeshLambertMaterial({ map: makeLeafSprayTex('#243822', '#446238', '#7c8c4c'), alphaTest: 0.38, side: THREE.DoubleSide }),
    };

    const p = pads.herbs;

    // Central Real Blender-Sculpted Mossy Granite & 16-Petal Celadon Lotus Fountain (`tu-linh-ngoc-tri.glb`)!
    const basin = new THREE.Group();
    basin.position.set(p.x - 2.0, p.y, p.z);
    const bWater = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 1.24, 0.08, 24), mats.pondWater);
    bWater.position.y = 0.42;
    waterRing = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.62, 24),
      new THREE.MeshBasicMaterial({ color: '#c4dcd4', transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide })
    );
    waterRing.rotation.x = -Math.PI * 0.5; waterRing.position.y = 0.47;
    basin.add(bWater, waterRing);
    gltfLoader.load('./models/tu-linh-ngoc-tri.glb', (gltf) => {
      const m = gltf.scene;
      m.traverse((o) => { if (o.isMesh && o.material && typeof o.material.metalness === 'number') o.material.metalness = Math.min(o.material.metalness, 0.42); });
      basin.add(m);
    });
    grp.add(basin);

    // 6 Carved Mossy Stone Planters around the garden
    const coords = [
      [-5.4, -3.2], [-2.0, -3.8], [1.4, -3.2],
      [-5.4,  3.2], [-2.0,  3.8], [1.4,  3.2],
    ];
    const readyMistTex = makeSoftMistTex('#fff4d4', '#d8b464');

    for (let i = 0; i < 6; i++) {
      const [ox, oz] = coords[i];
      const pg = new THREE.Group();
      pg.position.set(p.x + ox, p.y, p.z + oz);

      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.06, 0.32, 8), mats.stone);
      plinth.position.y = 0.16;
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.045, 6, 8), mats.bronzeTrim);
      trim.rotation.x = Math.PI * 0.5; trim.position.y = 0.33;
      const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.86, 0.08, 8), mats.soil);
      soil.position.y = 0.32;
      pg.add(plinth, trim, soil);

      const plantHolder = new THREE.Group();
      plantHolder.position.y = 0.36;
      pg.add(plantHolder);

      const readySprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: readyMistTex, transparent: true, opacity: 0.48, blending: THREE.AdditiveBlending, depthWrite: false,
      }));
      readySprite.scale.set(1.1, 1.1, 1);
      readySprite.position.y = 1.65;
      readySprite.visible = false;
      pg.add(readySprite);

      grp.add(pg);
      plotSlots.push({ pg, plantHolder, readySprite, builtId: null, mats });
    }

    // 6 Living World-Lit Spirit Creatures
    for (let i = 0; i < SPIRIT_CREATURES.length; i++) {
      const c = SPIRIT_CREATURES[i];
      const mesh = buildCreatureMesh(c, mats);
      mesh.visible = false;
      grp.add(mesh);
      creatureNodes.push({
        id: c.id,
        mesh,
        flying: c.id === 'linh-diep' || c.id === 'thanh-loan',
        radius: 2.6 + (i % 3) * 1.45,
        speed: c.id === 'linh-diep' ? 0.78 : c.id === 'thanh-loan' ? 0.55 : 0.30,
        phase: i * 1.15,
        cx: p.x - 2.0, cy: p.y, cz: p.z,
      });
    }

    // Subtle rising morning dew-mist motes (low opacity, organic)
    const moteTex = makeSoftMistTex('#f0f4ea', '#b8d4c4');
    for (let i = 0; i < 10; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: moteTex, transparent: true, opacity: 0.28, depthWrite: false,
      }));
      sp.scale.set(0.38, 0.38, 1);
      grp.add(sp);
      gardenMotes.push({
        sp,
        x: p.x - 2.0 + Math.cos(i * 1.7) * (1.2 + (i % 4) * 1.3),
        z: p.z + Math.sin(i * 1.7) * (1.2 + (i % 4) * 1.1),
        y0: p.y + 0.5,
        phase: i * 0.73,
      });
    }

    scene.add(grp);
  }

  function getCreatureBonuses() {
    let tuViPerSec = 0, stonePerMin = 0, herbMult = 1.0;
    for (const id of data.creatures) {
      const c = SPIRIT_CREATURES.find((x) => x.id === id);
      if (!c) continue;
      tuViPerSec += c.tuViPerSec;
      stonePerMin += c.stonePerMin;
      herbMult += c.herbMult;
    }
    return { tuViPerSec, stonePerMin, herbMult };
  }

  function plotProgress(idx, growSpeedMult = 1.0) {
    const pl = data.plots[idx];
    if (!pl?.plantId) return { state: 'empty', pct: 0, remainSec: 0, plant: null };
    const plant = SPIRIT_PLANTS.find((x) => x.id === pl.plantId);
    if (!plant) return { state: 'empty', pct: 0, remainSec: 0, plant: null };
    const effGrow = Math.max(10, plant.growSec / Math.max(1, growSpeedMult));
    const elapsed = Math.max(0, (Date.now() - pl.plantedAt) / 1000);
    const pct = Math.min(1, elapsed / effGrow);
    return { state: pct >= 1 ? 'ready' : 'growing', pct, remainSec: Math.max(0, Math.ceil(effGrow - elapsed)), plant };
  }

  function plantSeed(idx, plantId, spendStones) {
    const plant = SPIRIT_PLANTS.find((x) => x.id === plantId);
    if (!plant || idx < 0 || idx >= 6) return false;
    if (data.plots[idx].plantId) { onToast?.('Ô đất này đang có cây!'); return false; }
    if (!spendStones(plant.seedCost)) { onToast?.(`Cần ${plant.seedCost} Linh Thạch để mua hạt ${plant.name}!`); return false; }
    data.plots[idx] = { plantId: plant.id, plantedAt: Date.now() };
    save();
    onToast?.(`🌱 Đã gieo ${plant.name} tại ô #${idx + 1}!`);
    return true;
  }

  function harvestPlot(idx, growSpeedMult = 1.0, rareDropMult = 1.0) {
    const info = plotProgress(idx, growSpeedMult);
    if (info.state !== 'ready' || !info.plant) return null;
    const { herbMult } = getCreatureBonuses();
    const rareBonus = rareDropMult > 1.0 && ((idx * 37 + Math.floor(Date.now() / 1000)) % 100) < Math.min(60, (rareDropMult - 1) * 100) ? 1 : 0;
    const herbs = Math.max(1, Math.round(info.plant.herbs * herbMult)) + rareBonus;
    const stones = info.plant.stones + rareBonus;
    const tuVi = info.plant.tuVi;
    data.plots[idx] = { plantId: null, plantedAt: 0 };
    save();
    onToast?.(`🌿 Thu hoạch ${info.plant.name}: +${herbs} Thảo, +${stones} Thạch, +${tuVi.toLocaleString('vi-VN')} Tu Vi!`);
    return { herbs, stones, tuVi, plant: info.plant };
  }

  function adoptCreature(creatureId, spendStones) {
    if (data.creatures.includes(creatureId)) return false;
    const c = SPIRIT_CREATURES.find((x) => x.id === creatureId);
    if (!c) return false;
    if (!spendStones(c.cost)) { onToast?.(`Cần ${c.cost} Linh Thạch để nuôi ${c.name}!`); return false; }
    data.creatures.push(c.id);
    save();
    onToast?.(`🦋 Đã nuôi dưỡng ${c.name} trong Linh Viên!`);
    return true;
  }

  function update(t, dt, growSpeedMult = 1.0) {
    if (waterRing) {
      const cyc = (t * 0.42) % 1;
      waterRing.scale.setScalar(0.55 + cyc * 1.45);
      waterRing.material.opacity = (1 - cyc) * 0.30;
    }

    for (let i = 0; i < plotSlots.length; i++) {
      const slot = plotSlots[i];
      const info = plotProgress(i, growSpeedMult);
      const pid = info.plant?.id || null;
      if (slot.builtId !== pid) {
        while (slot.plantHolder.children.length) slot.plantHolder.remove(slot.plantHolder.children[0]);
        if (pid) slot.plantHolder.add(buildUniquePlantMesh(pid, slot.mats));
        slot.builtId = pid;
      }
      slot.plantHolder.visible = !!pid;
      slot.readySprite.visible = info.state === 'ready';
      if (pid) {
        const s = 0.58 + 0.56 * info.pct;
        slot.plantHolder.scale.setScalar(s);
        slot.plantHolder.rotation.y = Math.sin(t * 0.4 + i) * 0.06 + i * 0.8;
        if (slot.readySprite.visible) {
          slot.readySprite.position.y = 1.65 + Math.sin(t * 2.2 + i) * 0.10;
        }
      }
    }

    for (const cn of creatureNodes) {
      const active = data.creatures.includes(cn.id);
      cn.mesh.visible = active;
      if (!active) continue;
      const a = t * cn.speed + cn.phase;
      const x = cn.cx + Math.cos(a) * cn.radius;
      const z = cn.cz + Math.sin(a) * cn.radius;
      const y = cn.flying
        ? cn.cy + 2.25 + Math.sin(t * 2.4 + cn.phase) * 0.45
        : cn.cy + (cn.id === 'ngoc-tho' ? Math.abs(Math.sin(t * 4.0 + cn.phase)) * 0.32 : 0.02);
      cn.mesh.position.set(x, y, z);
      cn.mesh.rotation.y = -a;
      const wl = cn.mesh.getObjectByName('wingL');
      const wr = cn.mesh.getObjectByName('wingR');
      if (wl && wr) {
        const flap = Math.sin(t * (cn.id === 'linh-diep' ? 13 : 7) + cn.phase) * 0.62;
        wl.rotation.z = flap; wr.rotation.z = -flap;
      }
    }

    for (const m of gardenMotes) {
      const cycle = ((t * 0.32 + m.phase) % 1);
      m.sp.position.set(m.x + Math.sin(t + m.phase) * 0.3, m.y0 + cycle * 3.2, m.z + Math.cos(t + m.phase) * 0.3);
      m.sp.material.opacity = Math.sin(cycle * Math.PI) * 0.32;
    }

    const b = getCreatureBonuses();
    let gainedStones = 0;
    if (b.stonePerMin > 0 && dt > 0) {
      data.stoneFrac += (b.stonePerMin / 60) * dt;
      if (data.stoneFrac >= 1) {
        gainedStones = Math.floor(data.stoneFrac);
        data.stoneFrac -= gainedStones;
        save();
      }
    }
    return { tuVi: b.tuViPerSec * dt, stones: gainedStones };
  }

  return {
    getState: () => data,
    getCreatureBonuses,
    plotProgress,
    plantSeed,
    harvestPlot,
    adoptCreature,
    update,
  };
}
