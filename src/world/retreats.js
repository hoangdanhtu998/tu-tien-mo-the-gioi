// 6 Công Trình Tu Tiên — Authentic Weathered Xianxia Architecture powered by `litMaterial()`
// Zero neon plastic: antique verdigris-patina bronze, chiseled mossy basalt, forged dark steel & subtle Daoist mist!
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { litMaterial } from './air.js';

const gltfLoader = new GLTFLoader();
const isPotatoMode = () => {
  try {
    const q = new URLSearchParams(location.search).get('q') || localStorage.getItem('quality');
    return q === 'potato';
  } catch { return false; }
};
function optimizeGlbForTier(model) {
  const potato = isPotatoMode();
  model.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    o.castShadow = !potato;
    o.receiveShadow = !potato;
    if (potato && o.material.isMeshStandardMaterial) {
      // On No-GPU/potato mode, downgrade expensive PBR normal/roughness shader to fast Lambert while keeping colors & map!
      const m = o.material;
      const lam = new THREE.MeshLambertMaterial({
        color: m.color,
        map: m.map || null,
        emissive: m.emissive || new THREE.Color(0x000000),
        emissiveIntensity: m.emissiveIntensity ?? 1,
        vertexColors: !!m.vertexColors,
        side: m.side,
        transparent: m.transparent,
        opacity: m.opacity,
      });
      o.material = lam;
      m.dispose();
    } else if (typeof o.material.metalness === 'number') {
      o.material.metalness = Math.min(o.material.metalness, 0.44);
    }
  });
}
function loadGlbInto(url, parent, onLoaded) {
  gltfLoader.load(url, (gltf) => {
    const model = gltf.scene;
    optimizeGlbForTier(model);
    parent.add(model);
    onLoaded?.(model);
  }, undefined, () => { /* keep fallback if offline */ });
}

export const BUILDINGS = [
  {
    id: 'dong-phu',
    name: 'Động Phủ Cá Nhân',
    icon: '⛰️',
    maxLv: 5,
    baseCost: 3,
    desc: 'Tăng tốc độ tọa thiền (+60%/cấp) và giới hạn giờ thiền chạy nền (+12h/cấp).',
    effectText: (lv) => `Thiền ×${(1 + lv * 0.6).toFixed(1)} · Thiền nền tối đa ${12 + lv * 12}h`,
  },
  {
    id: 'dan-phong',
    name: 'Đan Phòng',
    icon: '⚗️',
    maxLv: 5,
    baseCost: 4,
    desc: 'Cửu Long Cổ Đỉnh: tỉ lệ xuất đan kép (+18%/cấp) và tự động luyện Tụ Khí Đan theo chu kỳ.',
    effectText: (lv) => lv ? `Đan kép +${lv * 18}% · Tự luyện 1 đan / ${Math.max(40, 140 - lv * 20)}s` : 'Cổ Đỉnh đang ngủ yên (chưa khai hỏa)',
  },
  {
    id: 'hon-nguc',
    name: 'Hồn Ngục',
    icon: '⛓️',
    maxLv: 5,
    baseCost: 5,
    desc: 'Cửu U Trấn Hồn Tháp: giam giữ tàn hồn Yêu Thú / Hộ Pháp và luyện hóa thành Tu Vi + Hồn Tinh.',
    effectText: (lv) => lv ? `Sức chứa ${4 + lv * 3} hồn · Luyện +${lv * 18} Tu Vi/s mỗi hồn` : 'Trấn Hồn Tháp chưa mở phong ấn',
  },
  {
    id: 'tu-linh-tran',
    name: 'Tụ Linh Trận',
    icon: '🌀',
    maxLv: 5,
    baseCost: 4,
    desc: 'Bát Quái Tinh Đồ + 6 Ngọc Trụ dẫn linh khí cửu thiên (+50% thiền/cấp, +25% Linh Viên/cấp).',
    effectText: (lv) => lv ? `Linh khí ×${(1 + lv * 0.5).toFixed(1)} · Linh Viên ×${(1 + lv * 0.25).toFixed(2)}` : 'Chưa kích hoạt đại trận',
  },
  {
    id: 'an-linh-tran',
    name: 'Ẩn Linh Trận',
    icon: '🌫️',
    maxLv: 5,
    baseCost: 4,
    desc: 'Thái Hư Bát Kính Ảo Trận: giảm Yêu Thú tập kích (-15%/cấp) và tăng rơi Linh Dược quý (+22%/cấp).',
    effectText: (lv) => lv ? `Giảm tập kích -${lv * 15}% · Rơi đồ quý +${lv * 22}%` : 'Chưa kích hoạt đại trận',
  },
  {
    id: 'ho-phu-tran',
    name: 'Hộ Phủ Trận',
    icon: '🛡️',
    maxLv: 5,
    baseCost: 5,
    desc: 'Vạn Kiếm Hộ Phủ Đại Trận: 12 Linh Kiếm đẩy lùi Yêu Thú, bắt hồn vào Hồn Ngục & +15% Giáp/cấp.',
    effectText: (lv) => lv ? `Hộ giáp +${lv * 15}% · 12 Linh Kiếm hộ pháp & bắt hồn` : 'Chưa kích hoạt đại trận',
  },
];

const KEY = 'tt_retreats_v1';

// Unified world-lit weathered material (verdigris patina bronze, mossy basalt, forged steel, natural jade)
function makeAntiqueMat(baseHex, accentHex, { patinaHex = '#243c36', patinaAmt = 0.0, moss = 0.0, crack = 0.35, bumpAmp = 0.52, spec = 0.12, glowHex = null, glowAmt = 0.0 } = {}) {
  const cA = new THREE.Color(baseHex);
  const cB = new THREE.Color(accentHex);
  const cP = new THREE.Color(patinaHex);
  const cG = glowHex ? new THREE.Color(glowHex) : new THREE.Color(0, 0, 0);
  return litMaterial({
    key: `ret_${baseHex}_${accentHex}_${patinaAmt}_${moss}_${spec}_${glowAmt}`,
    varyings: 'varying vec3 vLN;',
    vert: 'vLN = normalize(mat3(modelMatrix) * normal);',
    surf: /* glsl */`
      wn = normalize(vLN);
      vec2 sp = vW.xz * 0.42 + vec2(vW.y * 0.36, -vW.y * 0.28);
      vec4 n1 = texture2D(tNoise, sp * 0.45);
      vec4 n2 = texture2D(tNoise, sp * 2.2);
      vec2 b1 = texture2D(tBump, sp * 1.4).rg - 0.5;
      wn = normalize(wn + vec3(b1.x, 0.28 * b1.y, b1.y) * ${bumpAmp.toFixed(2)});
      vec3 baseC = mix(vec3(${cA.r.toFixed(3)},${cA.g.toFixed(3)},${cA.b.toFixed(3)}), vec3(${cB.r.toFixed(3)},${cB.g.toFixed(3)},${cB.b.toFixed(3)}), smoothstep(0.22, 0.78, n1.r * 0.62 + n2.g * 0.38));
      baseC *= mix(1.0, 0.56 + 0.52 * n1.b, ${crack.toFixed(2)});
      baseC *= 0.84 + 0.30 * n2.g;
      // Verdigris patina in hammered recesses / crevices
      float patMask = smoothstep(0.42, 0.78, 1.0 - n1.b * 0.65 - n2.r * 0.35) * ${patinaAmt.toFixed(2)};
      baseC = mix(baseC, vec3(${cP.r.toFixed(3)},${cP.g.toFixed(3)},${cP.b.toFixed(3)}), patMask);
      // Damp moss on upward-facing stone ledges
      float mMask = smoothstep(0.48, 0.82, wn.y) * smoothstep(0.44, 0.76, n1.g) * ${moss.toFixed(2)};
      baseC = mix(baseC, vec3(0.088, 0.128, 0.062) * (0.75 + 0.45 * n2.g), mMask);
      // Subtle metallic grazing highlight (matches natural sunlit bronze/steel, never plastic!)
      vec3 vv = normalize(uEye - vW);
      vec3 hv = normalize(uSun + vv);
      float ndh = max(0.0, dot(wn, hv));
      glow += uSunCol * pow(ndh, 24.0) * ${spec.toFixed(3)} * hillSun(vW.xz) * (1.0 - 0.65 * uNight);
      glow += vec3(${cG.r.toFixed(3)},${cG.g.toFixed(3)},${cG.b.toFixed(3)}) * ${glowAmt.toFixed(3)} * (0.78 + 0.22 * n2.r);
      diffuseColor.rgb = baseC;
      ao = 0.72 + 0.28 * n1.a;
    `,
  });
}

// Restrained antique gold-ink Bagua & Daoist Star-Chart ground sigil (subtle calligraphic lines, zero harsh neon!)
function makeBaguaSigilTex(hexMain = '#d6ba78', hexAccent = '#94b8a8') {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  const cx = 256, cy = 256;
  g.clearRect(0, 0, 512, 512);

  g.strokeStyle = hexMain;
  g.lineWidth = 3;
  [238, 224, 174, 162, 92].forEach((r, idx) => {
    g.globalAlpha = idx % 2 === 0 ? 0.78 : 0.40;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
  });

  g.globalAlpha = 0.85;
  const trigrams = [[1,1,1],[0,1,1],[1,0,1],[0,0,1],[1,1,0],[0,1,0],[1,0,0],[0,0,0]];
  for (let i = 0; i < 8; i++) {
    g.save();
    g.translate(cx, cy);
    g.rotate((i / 8) * Math.PI * 2);
    g.strokeStyle = i % 2 === 0 ? hexMain : hexAccent;
    g.lineWidth = 4;
    for (let row = 0; row < 3; row++) {
      const y = -190 - row * 11;
      if (trigrams[i][row]) {
        g.beginPath(); g.moveTo(-20, y); g.lineTo(20, y); g.stroke();
      } else {
        g.beginPath(); g.moveTo(-20, y); g.lineTo(-4, y); g.moveTo(4, y); g.lineTo(20, y); g.stroke();
      }
    }
    g.globalAlpha = 0.35;
    g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(0, -92); g.lineTo(0, -162); g.stroke();
    g.restore();
  }

  g.globalAlpha = 0.68;
  g.strokeStyle = hexAccent;
  g.lineWidth = 2.5;
  for (let rot = 0; rot < 2; rot++) {
    g.beginPath();
    for (let k = 0; k <= 4; k++) {
      const a = (k / 4) * Math.PI * 2 + rot * (Math.PI / 4);
      const x = cx + Math.cos(a) * 158, y = cy + Math.sin(a) * 158;
      if (k === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

// Soft organic smoke/ember sprite (never glaring neon circles!)
function makeSoftSmokeTex(hexCore = '#f4e6c8', hexEdge = '#967848') {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 60);
  gr.addColorStop(0, hexCore + '99');
  gr.addColorStop(0.38, hexEdge + '44');
  gr.addColorStop(0.75, hexEdge + '14');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// Forged Antique Steel & Patina-Bronze Xianxia Spirit Sword (2.5m — realistic proportions, zero flat yellow triangles!)
function buildForgedSpiritSword(bronzeMat, steelMat) {
  const s = new THREE.Group();
  // Tapered diamond-section forged steel blade
  const blade = new THREE.Mesh(new THREE.ConeGeometry(0.11, 1.95, 4), steelMat);
  blade.scale.set(1.0, 1.0, 0.24);
  blade.rotation.x = Math.PI;
  blade.position.y = -0.32;
  // Dark bronze fuller ridge
  const fuller = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 1.25, 6), bronzeMat);
  fuller.position.y = -0.02;
  // Ornate curved antique bronze crossguard
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.085, 0.12), bronzeMat);
  guard.position.y = 0.66;
  const wingL = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 5), bronzeMat);
  wingL.rotation.z = 1.15; wingL.position.set(-0.30, 0.72, 0);
  const wingR = wingL.clone(); wingR.rotation.z = -1.15; wingR.position.x = 0.30;
  // Cord-wrapped grip & pommel
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.48, 8), bronzeMat);
  grip.position.y = 0.94;
  const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), bronzeMat);
  pommel.position.y = 1.22;
  s.add(blade, fuller, guard, wingL, wingR, grip, pommel);
  return s;
}

export function makeRetreats({ scene, pads, onToast }) {
  const defaultState = () => ({
    levels: {
      'dong-phu': 1,
      'dan-phong': 1,
      'hon-nguc': 0,
      'tu-linh-tran': 1,
      'an-linh-tran': 0,
      'ho-phu-tran': 0,
    },
    souls: [],
    soulEssence: 0,
    autoBrewAcc: 0,
    raidAcc: 0,
  });

  const isShowcase = typeof location !== 'undefined' && new URLSearchParams(location.search).has('qa_showcase');
  let data = isShowcase ? {
    levels: { 'dong-phu': 2, 'dan-phong': 2, 'hon-nguc': 2, 'tu-linh-tran': 2, 'an-linh-tran': 2, 'ho-phu-tran': 2 },
    souls: [
      { name: 'Hắc Lang Yêu', power: 2, capturedAt: Date.now() },
      { name: 'Xích Hỏa Tích', power: 2, capturedAt: Date.now() },
      { name: 'U Minh Bức', power: 2, capturedAt: Date.now() },
    ],
    soulEssence: 4,
    autoBrewAcc: 0,
    raidAcc: 0,
  } : defaultState();
  if (!isShowcase) {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const p = JSON.parse(raw);
        data = { ...defaultState(), ...p, levels: { ...defaultState().levels, ...(p.levels || {}) } };
      }
    } catch { /* ignore */ }
  }

  const save = () => { if (isShowcase) return; try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {} };

  const fxGrp = new THREE.Group();
  fxGrp.name = 'retreats-formations-3d';

  const refs = {
    tuLinh: null,
    anLinh: null,
    hoPhu: null,
    cauldron: null,
    prison: null,
  };

  if (scene && pads) {
    // Authentic weathered antique PBR materials unified with the world's `litMaterial()` lighting & mist!
    const stoneMat    = makeAntiqueMat('#4a4e4c', '#6a6d66', { moss: 0.58, crack: 0.48, bumpAmp: 0.62, spec: 0.06 });
    const celadonMat  = makeAntiqueMat('#444644', '#60625c', { moss: 0.42, crack: 0.42, bumpAmp: 0.54, spec: 0.10 });
    const bronzeMat   = makeAntiqueMat('#3c2e1c', '#6c542c', { patinaHex: '#2c261c', patinaAmt: 0.35, moss: 0.12, crack: 0.30, bumpAmp: 0.45, spec: 0.32 });
    const goldRelief  = makeAntiqueMat('#6c5224', '#a8843e', { patinaHex: '#3c3222', patinaAmt: 0.18, crack: 0.20, bumpAmp: 0.32, spec: 0.42 });
    const basaltMat   = makeAntiqueMat('#22262b', '#383d44', { moss: 0.32, crack: 0.58, bumpAmp: 0.72, spec: 0.10 });
    const ironMat     = makeAntiqueMat('#24272c', '#40454d', { patinaHex: '#382a20', patinaAmt: 0.25, crack: 0.38, bumpAmp: 0.50, spec: 0.28 });
    const steelMat    = makeAntiqueMat('#7a8488', '#b8c4c6', { crack: 0.12, bumpAmp: 0.22, spec: 0.55, glowHex: '#d4ceb8', glowAmt: 0.08 });
    const moonJadeMat = makeAntiqueMat('#947e52', '#c8b482', { crack: 0.16, bumpAmp: 0.24, spec: 0.36, glowHex: '#c8a868', glowAmt: 0.16 });

    // --------------------------------------------------------------------------
    // 1. TỤ LINH TRẬN (`pads.array`): Subtle Gold-Ink Bagua Star-Chart + 6 Mossy Celadon Pillars + Pale Mist Vortex
    // --------------------------------------------------------------------------
    if (pads.array) {
      const p = pads.array;
      const g = new THREE.Group();
      g.position.set(p.x, p.y, p.z);

      const sigil = new THREE.Mesh(
        new THREE.PlaneGeometry(12.8, 12.8),
        new THREE.MeshBasicMaterial({ map: makeBaguaSigilTex('#d6bc7c', '#b49e6c'), transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
      );
      sigil.rotation.x = -Math.PI * 0.5;
      sigil.position.y = 0.20;
      g.add(sigil);

      const obelisks = [];
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const pillar = new THREE.Group();
        pillar.position.set(Math.cos(a) * 6.4, 0, Math.sin(a) * 6.4);
        pillar.rotation.y = -a;
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.78, 0.65, 8), stoneMat);
        base.position.y = 0.32;
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.42, 4.3, 8), celadonMat);
        shaft.position.y = 2.60;
        shaft.rotation.z = -0.12;
        const collar = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.065, 8, 12), bronzeMat);
        collar.rotation.x = Math.PI * 0.5; collar.position.set(0.15, 3.7, 0);
        const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.30, 1), moonJadeMat);
        tip.scale.set(0.72, 1.75, 0.72);
        tip.position.set(0.32, 5.25, 0);
        pillar.add(base, shaft, collar, tip);
        g.add(pillar);
        obelisks.push(tip);
      }

      // 3 Delicate Pale-Jade & Warm-Gold Qi Mist Ribbons rising into the sky
      const vortex = new THREE.Group();
      for (let s = 0; s < 3; s++) {
        const pts = [];
        const off = (s / 3) * Math.PI * 2;
        for (let j = 0; j <= 36; j++) {
          const u = j / 36;
          const ang = off + u * Math.PI * 4.5;
          const rad = 5.4 * (1 - u * 0.68) + Math.sin(u * Math.PI) * 0.75;
          pts.push(new THREE.Vector3(Math.cos(ang) * rad, 0.6 + u * 13.5, Math.sin(ang) * rad));
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        const tube = new THREE.Mesh(
          new THREE.TubeGeometry(curve, 48, 0.055, 5, false),
          new THREE.MeshBasicMaterial({ color: s === 0 ? '#e6d6aa' : '#cfc29a', transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        vortex.add(tube);
      }
      g.add(vortex);
      fxGrp.add(g);
      // Monumental Imperial Bronze Armillary Sphere (`hon-thien-nghi.glb`) on the northern terrace of Trận Tụ Linh!
      const armGrp = new THREE.Group();
      armGrp.position.set(p.x, p.y, p.z - 8.4);
      const armRings = {};
      loadGlbInto('./models/hon-thien-nghi.glb', armGrp, (m) => {
        m.traverse((o) => {
          if (o.name.startsWith('RingOuter')) armRings.outer = o;
          else if (o.name.startsWith('RingMid')) armRings.mid = o;
          else if (o.name.startsWith('RingInner')) armRings.inner = o;
          else if (o.name.startsWith('CelestialCore')) armRings.core = o;
        });
      });
      fxGrp.add(armGrp);
      refs.tuLinh = { g, sigil, vortex, obelisks, armRings };
    }

    // --------------------------------------------------------------------------
    // 1B. CỔNG SƠN MÔN (`pads.gate`): Twin Carved Mossy-Granite Temple Guardian Lions (`thach-ky-lan.glb`)!
    // --------------------------------------------------------------------------
    if (pads.gate) {
      const gp = pads.gate;
      gltfLoader.load('./models/thach-ky-lan.glb', (gltf) => {
        const proto = gltf.scene;
        proto.traverse((o) => {
          if (o.isMesh && o.material) {
            o.castShadow = true; o.receiveShadow = true;
            if (typeof o.material.metalness === 'number') o.material.metalness = Math.min(o.material.metalness, 0.35);
          }
        });
        for (const [ox, oz, ry] of [[-5.6, 5.2, 0.32], [5.6, 5.2, -0.32]]) {
          const lion = proto.clone(true);
          lion.position.set(gp.x + ox, gp.y, gp.z + oz);
          lion.rotation.y = ry;
          fxGrp.add(lion);
        }
      });
    }

    // --------------------------------------------------------------------------
    // 2. ẨN LINH TRẬN (`pads.herbs`): 4 Real Blender-Sculpted Pagoda Stone Lanterns (`an-linh-thach-dang.glb`)!
    // --------------------------------------------------------------------------
    if (pads.herbs) {
      const p = pads.herbs;
      const g = new THREE.Group();
      g.position.set(p.x - 1.2, p.y, p.z);

      const mirrorRing = new THREE.Group();
      const mirrors = [];
      const corners = [[-6.0, -4.6], [4.6, -4.6], [4.6, 4.6], [-6.0, 4.6]];
      const holders = [];
      const glowTex = makeSoftSmokeTex('#ffdf9a', '#e89c42');
      for (const [cx, cz] of corners) {
        const lan = new THREE.Group();
        lan.position.set(cx, 0, cz);
        const fire = new THREE.Sprite(new THREE.SpriteMaterial({
          map: glowTex, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false,
        }));
        fire.position.y = 2.28;
        fire.scale.set(0.95, 0.95, 1);
        lan.add(fire);
        mirrorRing.add(lan);
        holders.push(lan);
        mirrors.push(fire);
      }
      gltfLoader.load('./models/an-linh-thach-dang.glb', (gltf) => {
        const proto = gltf.scene;
        proto.traverse((o) => {
          if (o.isMesh && o.material) {
            o.castShadow = true; o.receiveShadow = true;
            if (typeof o.material.metalness === 'number') o.material.metalness = Math.min(o.material.metalness, 0.38);
          }
        });
        for (const h of holders) h.add(proto.clone(true));
      });
      g.add(mirrorRing);
      fxGrp.add(g);
      refs.anLinh = { g, mirrorRing, mirrors };
    }

    // --------------------------------------------------------------------------
    // 3. HỘ PHỦ TRẬN (`pads.cave`): 12 Forged Antique Steel & Bronze Spirit Swords + Subtle Bagua Inlay!
    // --------------------------------------------------------------------------
    if (pads.cave) {
      const p = pads.cave;
      const g = new THREE.Group();
      g.position.set(p.x, p.y, p.z);

      const swordRing = new THREE.Group();
      const swords = [];
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        const sw = new THREE.Group();
        sw.position.set(Math.cos(a) * 7.4, 4.3 + (k % 2) * 0.85, Math.sin(a) * 7.4);
        sw.rotation.y = -a + Math.PI * 0.5;
        swordRing.add(sw);
        swords.push(sw);
      }
      // Load real Blender-sculpted Damascus-steel & bronze Jian sword (`ho-phu-linh-kiem.glb`) for all 12 swords!
      gltfLoader.load('./models/ho-phu-linh-kiem.glb', (gltf) => {
        const proto = gltf.scene;
        proto.traverse((o) => { if (o.isMesh && o.material && typeof o.material.metalness === 'number') o.material.metalness = Math.min(o.material.metalness, 0.44); });
        for (const sw of swords) sw.add(proto.clone(true));
      }, undefined, () => {
        for (const sw of swords) sw.add(buildForgedSpiritSword(bronzeMat, steelMat));
      });
      const barrierSigil = new THREE.Mesh(
        new THREE.PlaneGeometry(14.6, 14.6),
        new THREE.MeshBasicMaterial({ map: makeBaguaSigilTex('#d2b472', '#a89260'), transparent: true, opacity: 0.36, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
      );
      barrierSigil.rotation.x = -Math.PI * 0.5;
      barrierSigil.position.y = 0.22;

      g.add(swordRing, barrierSigil);
      fxGrp.add(g);
      refs.hoPhu = { g, swordRing, swords, barrierSigil };

      // ------------------------------------------------------------------------
      // 4. ĐAN PHÒNG (`pads.cave`): Real Blender-Sculpted `cuu-long-co-dinh.glb`!
      // ------------------------------------------------------------------------
      const cg = new THREE.Group();
      cg.position.set(p.x + 3.6, p.y, p.z - 4.4);
      const lid = new THREE.Group();
      lid.position.y = 0.0;
      cg.add(lid);
      loadGlbInto('./models/cuu-long-co-dinh.glb', cg, (model) => {
        model.traverse((o) => {
          if (o.isMesh && o.name.startsWith('CauldronLid')) {
            // Keep sculpted lid attached cleanly to animate lift
            refs.cauldron.lidMesh = o;
            refs.cauldron.lidBaseY = o.position.y;
          }
        });
      });

      // Subtle deep charcoal ember + delicate pale-ash incense smoke (ZERO bright orange AI blobs!)
      const activeFx = new THREE.Group();
      const fireSprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: makeSoftSmokeTex('#b84418', '#5c1808'), transparent: true, opacity: 0.26, blending: THREE.AdditiveBlending, depthWrite: false,
      }));
      fireSprite.scale.set(1.25, 0.55, 1);
      fireSprite.position.y = 0.72;
      const steamSprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: makeSoftSmokeTex('#d8d4c8', '#8a8880'), transparent: true, opacity: 0.22, depthWrite: false,
      }));
      steamSprite.scale.set(1.9, 2.2, 1);
      steamSprite.position.y = 4.15;
      activeFx.add(fireSprite, steamSprite);

      const pearls = [];
      for (let k = 0; k < 3; k++) {
        const pr = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), goldRelief);
        activeFx.add(pr);
        pearls.push(pr);
      }
      cg.add(activeFx);
      fxGrp.add(cg);
      refs.cauldron = { cg, lid, lidMesh: null, lidBaseY: 0, activeFx, fireSprite, steamSprite, pearls };

      // ------------------------------------------------------------------------
      // 5. HỒN NGỤC (`pads.cave`): Real 2-Tier Basalt Pagoda Belfry Shrine + Hanging Iron Demon-Sealing Bell!
      //    ZERO cyan crystal! ZERO cyan laser! Pure photorealistic stone, slate tile, bronze bell & pale-ash incense!
      // ------------------------------------------------------------------------
      const pg = new THREE.Group();
      pg.position.set(p.x + 3.4, p.y, p.z + 4.8);
      loadGlbInto('./models/hon-nguc-thap.glb', pg);

      const activeChains = new THREE.Group();
      const core = new THREE.Group();
      core.position.y = 3.2;
      activeChains.add(core);
      const soulBeam = new THREE.Group();
      activeChains.add(soulBeam);

      const soulWisps = [];
      const wispTex = makeSoftSmokeTex('#dcdad2', '#8c8a84');
      for (let k = 0; k < 4; k++) {
        const w = new THREE.Sprite(new THREE.SpriteMaterial({
          map: wispTex, transparent: true, opacity: 0.24, depthWrite: false,
        }));
        w.scale.set(0.95, 0.95, 1);
        activeChains.add(w);
        soulWisps.push(w);
      }
      pg.add(activeChains);
      fxGrp.add(pg);
      refs.prison = { pg, activeChains, core, soulBeam, soulWisps };

      // ------------------------------------------------------------------------
      // 6. BỆ ĐỘNG PHỦ CÁ NHÂN (`pads.cave`): Real Blender-Sculpted White-Jade Meditation Altar & Censers!
      // ------------------------------------------------------------------------
      const altarGrp = new THREE.Group();
      altarGrp.position.set(p.x - 4.2, p.y, p.z + 0.4);
      altarGrp.rotation.y = Math.PI * 0.5;
      loadGlbInto('./models/dong-phu-altar.glb', altarGrp);
      fxGrp.add(altarGrp);
      refs.altar = altarGrp;
    }

    // --------------------------------------------------------------------------
    // 7. SẠP THƯƠNG HỘI TIÊN CÁC (`pads.square`): Real Blender-Sculpted 2-Tier Market Pavilion Stall!
    // --------------------------------------------------------------------------
    if (pads.square) {
      const sp = pads.square;
      const stallGrp = new THREE.Group();
      stallGrp.position.set(sp.x + 8.6, sp.y, sp.z - 5.2);
      stallGrp.rotation.y = -0.62;
      loadGlbInto('./models/thuong-hoi-stall.glb', stallGrp);
      fxGrp.add(stallGrp);
      refs.stall = stallGrp;
    }

    scene.add(fxGrp);
  }

  const lvOf = (id) => data.levels[id] || 0;
  const upgradeCost = (id) => {
    const b = BUILDINGS.find((x) => x.id === id);
    if (!b) return 999;
    return Math.round(b.baseCost * Math.pow(1.65, lvOf(id)));
  };

  function upgrade(id, spendStones) {
    const b = BUILDINGS.find((x) => x.id === id);
    if (!b) return false;
    const cur = lvOf(id);
    if (cur >= b.maxLv) { onToast?.(`${b.name} đã đạt cấp tối đa!`); return false; }
    const cost = upgradeCost(id);
    if (!spendStones(cost)) { onToast?.(`Cần ${cost} Linh Thạch để nâng cấp ${b.name}!`); return false; }
    data.levels[id] = cur + 1;
    save();
    onToast?.(`${b.icon} ${b.name} thăng lên Cấp ${cur + 1}!`);
    return true;
  }

  function captureSoul(name, power = 1) {
    const hLv = lvOf('hon-nguc');
    if (hLv <= 0) return false;
    const cap = 4 + hLv * 3;
    if (data.souls.length >= cap) {
      data.soulEssence += 1;
      save();
      onToast?.(`⛓️ Hồn Ngục đã đầy — chuyển hóa trực tiếp ${name} thành +1 Hồn Tinh!`);
      return true;
    }
    data.souls.push({ name, power, capturedAt: Date.now() });
    save();
    onToast?.(`⛓️ Hồn Ngục bắt giữ tàn hồn [${name}] (${data.souls.length}/${cap})!`);
    return true;
  }

  function refineAllSouls() {
    const hLv = lvOf('hon-nguc');
    if (!data.souls.length || hLv <= 0) { onToast?.('Hồn Ngục hiện chưa có tàn hồn để luyện hóa!'); return null; }
    const count = data.souls.length;
    const totalPower = data.souls.reduce((s, x) => s + (x.power || 1), 0);
    const tuVi = Math.round(totalPower * 850 * (1 + hLv * 0.45));
    const essence = count;
    data.souls = [];
    data.soulEssence += essence;
    save();
    onToast?.(`⛓️ Luyện hóa ${count} tàn hồn: +${tuVi.toLocaleString('vi-VN')} Tu Vi, +${essence} Hồn Tinh!`);
    return { tuVi, essence, count };
  }

  function spendEssence(n) {
    if (data.soulEssence < n) return false;
    data.soulEssence -= n;
    save();
    return true;
  }

  function getModifiers() {
    const dp = lvOf('dong-phu');
    const dan = lvOf('dan-phong');
    const tl = lvOf('tu-linh-tran');
    const al = lvOf('an-linh-tran');
    const hp = lvOf('ho-phu-tran');
    return {
      meditationMult: (1 + dp * 0.6) * (1 + tl * 0.5),
      offlineMaxHours: 12 + dp * 12,
      growSpeedMult: 1 + tl * 0.25,
      doublePillChance: dan * 0.18,
      rareDropMult: 1 + al * 0.22,
      stealthReduction: Math.min(0.75, al * 0.15),
      hpShieldMult: 1 + hp * 0.15,
    };
  }

  function update(t, dt, px = 0, pz = 0, lite = false) {
    const nearPad = (pad) => !lite || !pad || ((px - pad.x) ** 2 + (pz - pad.z) ** 2) < 78 * 78;
    if (refs.tuLinh) {
      const lv = lvOf('tu-linh-tran');
      const vis = nearPad(pads?.array);
      refs.tuLinh.g.visible = vis;
      refs.tuLinh.sigil.visible = vis && lv > 0;
      refs.tuLinh.vortex.visible = vis && lv > 0;
      if (vis) {
        const ar = refs.tuLinh.armRings;
        if (ar?.mid) ar.mid.rotation.y = t * 0.22;
        if (ar?.inner) ar.inner.rotation.x = t * -0.30;
        if (ar?.core) ar.core.rotation.y = t * 0.45;
        if (lv > 0) {
          refs.tuLinh.sigil.rotation.z = t * 0.20;
          refs.tuLinh.vortex.rotation.y = t * (0.38 + lv * 0.06);
          refs.tuLinh.obelisks.forEach((tip, i) => {
            tip.position.y = 5.25 + Math.sin(t * 1.9 + i) * 0.18;
            tip.rotation.y = t * 1.1 + i;
          });
        }
      }
    }

    if (refs.anLinh) {
      const lv = lvOf('an-linh-tran');
      const vis = nearPad(pads?.herbs) && lv > 0;
      refs.anLinh.g.visible = vis;
      if (vis) {
        refs.anLinh.mirrors.forEach((fire, i) => {
          fire.material.opacity = 0.65 + Math.sin(t * 3.2 + i * 1.7) * 0.14;
        });
      }
    }

    const nearCave = nearPad(pads?.cave);
    if (refs.altar) refs.altar.visible = nearCave;
    if (refs.stall) refs.stall.visible = nearPad(pads?.square);
    if (refs.hoPhu) {
      const lv = lvOf('ho-phu-tran');
      const vis = nearCave && lv > 0;
      refs.hoPhu.g.visible = vis;
      if (vis) {
        refs.hoPhu.swordRing.rotation.y = t * 0.26;
        refs.hoPhu.barrierSigil.rotation.z = -t * 0.22;
        refs.hoPhu.swords.forEach((sw, i) => {
          sw.position.y = 4.3 + (i % 2) * 0.85 + Math.sin(t * 2.1 + i * 0.6) * 0.20;
        });
      }
    }

    if (refs.cauldron) {
      const lv = lvOf('dan-phong');
      const vis = nearCave && lv > 0;
      refs.cauldron.activeFx.visible = vis;
      if (nearCave && refs.cauldron.lidMesh) {
        refs.cauldron.lidMesh.position.y = refs.cauldron.lidBaseY + (lv > 0 ? 0.14 + Math.sin(t * 2.2) * 0.08 : 0);
      }
      if (vis) {
        const fS = 1.15 + Math.sin(t * 4.5) * 0.08;
        refs.cauldron.fireSprite.scale.set(fS, fS * 0.45, 1);
        refs.cauldron.steamSprite.position.y = 4.15 + Math.sin(t * 1.4) * 0.16;
        refs.cauldron.pearls.forEach((pr, i) => {
          const a = t * 0.85 + (i / 3) * Math.PI * 2;
          pr.position.set(Math.cos(a) * 1.45, 4.45 + Math.sin(t * 1.8 + i) * 0.20, Math.sin(a) * 1.45);
        });
      }
    }

    if (refs.prison) {
      const lv = lvOf('hon-nguc');
      const vis = nearCave && lv > 0;
      refs.prison.activeChains.visible = vis;
      if (vis) {
        refs.prison.core.rotation.y = t * 0.72;
        refs.prison.core.position.y = 4.45 + Math.sin(t * 1.8) * 0.18;
        if (refs.prison.core.children[0]) refs.prison.core.children[0].rotation.z = t * 0.9;
        if (refs.prison.core.children[1]) refs.prison.core.children[1].rotation.z = -t * 0.75;
        refs.prison.soulBeam.visible = data.souls.length > 0 || lv >= 2;
        if (refs.prison.soulBeam.material?.uniforms?.uTime) refs.prison.soulBeam.material.uniforms.uTime.value = t;
        refs.prison.soulWisps.forEach((w, i) => {
          w.visible = i < Math.max(2, data.souls.length);
          const a = t * 1.3 + i * 1.05;
          w.position.set(Math.cos(a) * 1.30, 3.6 + Math.sin(t * 2.0 + i) * 1.0, Math.sin(a) * 1.30);
        });
      }
    }

    let tuVi = 0, autoBrewedPills = 0;

    const hLv = lvOf('hon-nguc');
    if (hLv > 0 && data.souls.length > 0 && dt > 0) {
      tuVi += data.souls.length * hLv * 18 * dt;
    }

    const dLv = lvOf('dan-phong');
    if (dLv > 0 && dt > 0) {
      const interval = Math.max(40, 140 - dLv * 20);
      data.autoBrewAcc += dt;
      if (data.autoBrewAcc >= interval) {
        data.autoBrewAcc -= interval;
        autoBrewedPills = 1;
        save();
        onToast?.('⚗️ Cửu Long Cổ Đỉnh tự động xuất lò +1 Tụ Khí Đan!');
      }
    }

    const raidInterval = 110 * (1 + lvOf('an-linh-tran') * 0.35);
    data.raidAcc += dt;
    if (data.raidAcc >= raidInterval) {
      data.raidAcc = 0;
      const hpLv = lvOf('ho-phu-tran');
      if (hpLv > 0) {
        const beastNames = ['Hắc Lang Yêu', 'Xích Hỏa Tích', 'U Minh Bức', 'Thạch Khôi Yêu'];
        const bName = beastNames[Math.floor(t) % beastNames.length];
        if (lvOf('hon-nguc') > 0) captureSoul(bName, 1 + hpLv * 0.5);
        else onToast?.(`🛡️ Vạn Kiếm Hộ Phủ Trận đẩy lùi [${bName}] tập kích Động Phủ!`);
        tuVi += 450 * hpLv;
      } else if (lvOf('an-linh-tran') >= 2) {
        onToast?.('🌫️ Ẩn Linh Trận che giấu khí tức — Yêu Thú lướt qua không phát hiện!');
      }
      save();
    }

    return { tuVi, autoBrewedPills };
  }

  return {
    getState: () => data,
    lvOf,
    upgradeCost,
    upgrade,
    captureSoul,
    refineAllSouls,
    spendEssence,
    getModifiers,
    update,
  };
}
