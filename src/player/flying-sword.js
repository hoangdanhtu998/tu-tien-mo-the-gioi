// 5 Creative Mythic Xianxia Flight Artifacts (Pháp Bảo Phi Hành Độc Bản):
//   1. 'sword-array' : Tam Tài Kiếm Trận (Main Broadsword + 2 Flaring Wing-Blades + Mini Bagua Ring)
//   2. 'lotus'       : Cửu Phẩm Ngọc Liên Đài (12-Petal Dual-Tier Blooming Lotus Throne + Dew Pearls)
//   3. 'fire-wheels' : Xích Diễm Phong Hỏa Luân (Twin Blazing Wind-Fire Wheels + Orbiting Ember Shards)
//   4. 'crescent'    : Huyễn Nguyệt Khung (Giant Silver-Violet Crescent Moon Cradle + Floating Star Chimes)
//   5. 'compass'     : Thái Cổ Bát Quái La Bàn (3 Counter-Rotating Celestial Bronze Rings + Twin Gourd Relics)
import * as T from 'three';
import { getSectTheme } from '../data/cultivation.js';
import { smooth, clamp } from '../world/noise.js';

export const FLIGHT_ARTIFACTS = [
  ['none', 'Tắt (Chạy bộ)'],
  ['sword-array', 'Thú cưỡi: Kiếm Trận'],
  ['lotus', 'Thú cưỡi: Liên Đài'],
  ['fire-wheels', 'Thú cưỡi: Phong Hỏa Luân'],
  ['crescent', 'Thú cưỡi: Huyền Nguyệt'],
  ['compass', 'Thú cưỡi: La Bàn Cổ'],
];

export function artifactForSect(sectId) {
  if (sectId === 'thanh-hu-mon' || sectId === 'that-huyen-mon') return 'lotus';
  if (sectId === 'hoa-dao-o' || sectId === 'ma-diem-mon' || sectId === 'huyet-sat-tong') return 'fire-wheels';
  if (sectId === 'yem-nguyet-tong') return 'crescent';
  if (sectId === 'ngu-linh-tong' || sectId === 'thien-khuyet-bao' || sectId === 'quy-linh-mon' || sectId === 'thien-sat-tong') return 'compass';
  return 'sword-array';
}

export function makeFlyingSword(sectId = 'hoang-phong-coc') {
  const root = new T.Group();
  root.visible = false;

  const holder = new T.Group();
  root.add(holder);

  const th = getSectTheme(sectId);
  const metalMat = new T.MeshStandardMaterial({
    color: new T.Color(th.metal), metalness: 0.84, roughness: 0.30,
  });
  const bladeMat = new T.MeshStandardMaterial({
    color: new T.Color(th.blade).lerp(new T.Color('#95a3b3'), 0.38),
    metalness: 0.88, roughness: 0.22,
    emissive: new T.Color(th.primary), emissiveIntensity: 0.36,
  });
  const glowMat = new T.MeshStandardMaterial({
    color: new T.Color(th.primary), emissive: new T.Color(th.primary),
    emissiveIntensity: 1.45, metalness: 0.3, roughness: 0.28,
    transparent: true, opacity: 0.90, side: T.DoubleSide,
  });
  const coreMat = new T.MeshBasicMaterial({
    color: new T.Color(th.trim), transparent: true, opacity: 0.86,
    blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide,
  });

  // Soft feathered Qi Slipstream Wake (shared beneath all 5 artifacts, zero rectangular borders!)
  const wakeGeo = new T.PlaneGeometry(0.95, 2.85);
  wakeGeo.rotateX(-Math.PI / 2);
  const wakeMat = new T.ShaderMaterial({
    uniforms: { uColor: { value: new T.Color(th.primary) }, uOpacity: { value: 0.65 } },
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv;
      void main(){
        float dx = abs(vUv.x - 0.5) * 2.0;
        float trail = smoothstep(0.0, 0.72, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
        float beam = exp(-dx * dx * (3.8 + 7.5 * (1.0 - vUv.y))) * trail;
        if(beam < 0.015) discard;
        gl_FragColor = vec4(uColor * (1.35 * beam) + vec3(1.0, 0.96, 0.85) * pow(beam, 2.4), beam * uOpacity);
      }`,
  });
  const wake = new T.Mesh(wakeGeo, wakeMat);
  wake.position.set(0, -0.06, -0.58);
  holder.add(wake);

  // =========================================================================
  // 1. TAM TÀI KIẾM TRẬN (Main Broadsword + 2 Flaring Wing-Blades + Bagua Ring)
  // =========================================================================
  const gSword = new T.Group();
  holder.add(gSword);

  function buildMiniSword(len = 1.6, wid = 0.16) {
    const sg = new T.Group();
    const bl = new T.Mesh(new T.BoxGeometry(wid, 0.028, len), bladeMat);
    bl.position.z = len * 0.12;
    const tip = new T.Mesh(new T.ConeGeometry(wid * 0.72, len * 0.30, 4).rotateX(Math.PI / 2).rotateZ(Math.PI / 4), bladeMat);
    tip.scale.set(1, 0.22, 1);
    tip.position.z = len * 0.62 + len * 0.14;
    const sp = new T.Mesh(new T.BoxGeometry(wid * 0.22, 0.036, len * 0.94), coreMat);
    sp.position.set(0, 0.004, len * 0.14);
    const gd = new T.Mesh(new T.BoxGeometry(wid * 2.5, 0.05, 0.08), metalMat);
    gd.position.z = -len * 0.38;
    const hi = new T.Mesh(new T.CylinderGeometry(0.024, 0.028, 0.30, 8).rotateX(Math.PI / 2), metalMat);
    hi.position.z = -len * 0.38 - 0.18;
    sg.add(bl, tip, sp, gd, hi);
    return sg;
  }
  const mainBlade = buildMiniSword(1.65, 0.18);
  const wingBladeL = buildMiniSword(1.15, 0.11);
  const wingBladeR = buildMiniSword(1.15, 0.11);
  wingBladeL.position.set(0.46, 0.04, -0.18);
  wingBladeR.position.set(-0.46, 0.04, -0.18);
  const swordRing = new T.Mesh(new T.TorusGeometry(0.48, 0.018, 8, 32).rotateX(Math.PI / 2), glowMat);
  swordRing.position.set(0, -0.04, -0.12);
  gSword.add(mainBlade, wingBladeL, wingBladeR, swordRing);

  // =========================================================================
  // 2. CỬU PHẨM NGỌC LIÊN ĐÀI (12-Petal Dual-Tier Blooming Lotus Throne)
  // =========================================================================
  const gLotus = new T.Group();
  holder.add(gLotus);

  const lotusCore = new T.Mesh(new T.CylinderGeometry(0.42, 0.28, 0.10, 12), metalMat);
  gLotus.add(lotusCore);
  const lotusHalo = new T.Mesh(new T.TorusGeometry(0.76, 0.018, 8, 36).rotateX(Math.PI / 2), coreMat);
  lotusHalo.position.y = -0.03;
  gLotus.add(lotusHalo);

  const petalGeo = new T.ConeGeometry(0.22, 0.56, 4);
  const lotusPetals = [];
  for (let tier = 0; tier < 2; tier++) {
    const count = tier === 0 ? 8 : 8;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + tier * (Math.PI / count);
      const piv = new T.Group();
      piv.rotation.y = a;
      const pet = new T.Mesh(petalGeo, tier === 0 ? glowMat : coreMat);
      pet.scale.set(1.05, 1.0, 0.28);
      pet.position.set(0, 0.14, 0.42 + tier * 0.14);
      pet.rotation.x = 0.92 + tier * 0.34;
      piv.add(pet);
      gLotus.add(piv);
      lotusPetals.push({ pet, baseRot: 0.92 + tier * 0.34, phase: i * 0.7 + tier });
    }
  }
  const lotusPearls = Array.from({ length: 6 }, (_, i) => {
    const m = new T.Mesh(new T.OctahedronGeometry(0.055, 1), coreMat);
    gLotus.add(m);
    return { m, i };
  });

  // =========================================================================
  // 3. XÍCH DIỄM PHONG HỎA LUÂN (Twin Blazing Wind-Fire Wheels + Ember Shards)
  // =========================================================================
  const gWheels = new T.Group();
  holder.add(gWheels);

  const wheelGroups = [];
  for (const s of [-1, 1]) {
    const wg = new T.Group();
    wg.position.set(s * 0.34, -0.02, 0.04);
    const rim = new T.Mesh(new T.TorusGeometry(0.36, 0.032, 10, 28), glowMat);
    const inner = new T.Mesh(new T.TorusGeometry(0.22, 0.018, 8, 20), metalMat);
    wg.add(rim, inner);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const spoke = new T.Mesh(new T.ConeGeometry(0.042, 0.26, 4), coreMat);
      spoke.position.set(Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0);
      spoke.rotation.z = a - Math.PI / 2;
      wg.add(spoke);
    }
    wg.rotation.y = Math.PI / 2;
    gWheels.add(wg);
    wheelGroups.push(wg);
  }
  const wheelBridge = new T.Mesh(new T.TorusGeometry(0.56, 0.016, 8, 32).rotateX(Math.PI / 2), coreMat);
  gWheels.add(wheelBridge);

  // =========================================================================
  // 4. HUYỄN NGUYỆT KHUNG (Giant Silver-Violet Crescent Moon Cradle + Star Chimes)
  // =========================================================================
  const gCrescent = new T.Group();
  holder.add(gCrescent);

  const moonArc = new T.Mesh(new T.TorusGeometry(0.88, 0.095, 10, 36, Math.PI * 1.28), glowMat);
  moonArc.rotation.set(Math.PI / 2, 0, Math.PI * 0.86);
  moonArc.scale.set(1.0, 1.0, 0.55);
  const moonRim = new T.Mesh(new T.TorusGeometry(0.92, 0.022, 8, 36, Math.PI * 1.28), coreMat);
  moonRim.rotation.copy(moonArc.rotation);
  moonRim.scale.set(1.0, 1.0, 0.55);
  gCrescent.add(moonArc, moonRim);

  const moonStars = Array.from({ length: 5 }, (_, i) => {
    const st = new T.Mesh(new T.OctahedronGeometry(0.075, 0), coreMat);
    gCrescent.add(st);
    return { st, i };
  });

  // =========================================================================
  // 5. THÁI CỔ BÁT QUÁI LA BÀN (3 Counter-Rotating Celestial Rings + Twin Gourds)
  // =========================================================================
  const gCompass = new T.Group();
  holder.add(gCompass);

  const cRingA = new T.Mesh(new T.TorusGeometry(0.76, 0.026, 8, 40).rotateX(Math.PI / 2), metalMat);
  const cRingB = new T.Mesh(new T.TorusGeometry(0.54, 0.022, 8, 32).rotateX(Math.PI / 2), glowMat);
  const cRingC = new T.Mesh(new T.TorusGeometry(0.32, 0.018, 8, 24).rotateX(Math.PI / 2), coreMat);
  const cPlate = new T.Mesh(new T.CylinderGeometry(0.46, 0.46, 0.03, 8), bladeMat);
  cPlate.position.y = -0.02;
  // Twin floating rune pillars/gourds orbiting the compass
  const gourdA = new T.Mesh(new T.SphereGeometry(0.11, 10, 8), metalMat);
  const gourdB = new T.Mesh(new T.SphereGeometry(0.11, 10, 8), glowMat);
  gourdA.scale.set(0.8, 1.35, 0.8);
  gourdB.scale.set(0.8, 1.35, 0.8);
  gCompass.add(cRingA, cRingB, cRingC, cPlate, gourdA, gourdB);

  let mode = 'none';
  function applyMode() {
    gSword.visible = mode === 'sword-array';
    gLotus.visible = mode === 'lotus';
    gWheels.visible = mode === 'fire-wheels';
    gCrescent.visible = mode === 'crescent';
    gCompass.visible = mode === 'compass';
  }
  applyMode();

  function setArtifact(nextMode) {
    mode = nextMode || 'none';
    applyMode();
  }

  function setSect(nextSect) {
    sectId = nextSect;
    const t = getSectTheme(nextSect);
    metalMat.color.set(t.metal);
    bladeMat.color.set(t.blade).lerp(new T.Color('#95a3b3'), 0.38);
    bladeMat.emissive.set(t.primary);
    glowMat.color.set(t.primary);
    glowMat.emissive.set(t.primary);
    coreMat.color.set(t.trim);
    wakeMat.uniforms.uColor.value.set(t.primary);
    mode = artifactForSect(nextSect);
    applyMode();
  }

  function update({ x, y, z, face, v, turnRate = 0, t = 0 }) {
    if (mode === 'none') { root.visible = false; return; }
    const fly = smooth(1.9, 3.6, v);
    root.visible = fly > 0.02;
    if (!root.visible) return;
    const hover = 0.44 * fly + Math.sin(t * 4.8) * 0.04 * fly;
    const bank = clamp(turnRate * 0.10, -0.34, 0.34) * fly;
    root.position.set(x, y + hover - 0.05, z);
    root.rotation.set(-0.04 * fly, face, -bank, 'YXZ');
    const sc = 0.55 + 0.45 * fly;
    holder.scale.set(sc, sc, sc);
    const pulse = (0.50 + 0.22 * Math.sin(t * 8.5)) * fly;
    wakeMat.uniforms.uOpacity.value = pulse * 1.15;

    if (gSword.visible) {
      const flare = 0.18 + 0.14 * Math.sin(t * 3.8);
      wingBladeL.position.set(0.42 + flare * 0.35, 0.04 + Math.sin(t * 5) * 0.03, -0.18);
      wingBladeR.position.set(-0.42 - flare * 0.35, 0.04 - Math.sin(t * 5) * 0.03, -0.18);
      wingBladeL.rotation.set(0, -0.12 - flare * 0.3, -0.22);
      wingBladeR.rotation.set(0, 0.12 + flare * 0.3, 0.22);
      swordRing.rotation.z = t * 2.2;
    } else if (gLotus.visible) {
      gLotus.rotation.y = t * 0.85;
      for (const p of lotusPetals) p.pet.rotation.x = p.baseRot + Math.sin(t * 2.8 + p.phase) * 0.09;
      for (const pr of lotusPearls) {
        const a = t * 1.6 + (pr.i * Math.PI * 2) / 6;
        pr.m.position.set(Math.cos(a) * 0.78, 0.12 + Math.sin(t * 3.2 + pr.i) * 0.08, Math.sin(a) * 0.78);
      }
    } else if (gWheels.visible) {
      for (const wg of wheelGroups) wg.rotation.z = -t * 9.5;
      wheelBridge.rotation.z = t * 3.2;
    } else if (gCrescent.visible) {
      gCrescent.rotation.z = Math.sin(t * 2.2) * 0.08;
      for (const s of moonStars) {
        const a = t * 1.4 + (s.i * Math.PI * 2) / 5;
        s.st.position.set(Math.cos(a) * 0.92, 0.15 + Math.sin(t * 3.5 + s.i) * 0.14, Math.sin(a) * 0.65);
        s.st.rotation.y = t * 2.5;
      }
    } else if (gCompass.visible) {
      cRingA.rotation.z = t * 0.9;
      cRingB.rotation.z = -t * 1.6;
      cRingC.rotation.z = t * 2.4;
      gourdA.position.set(Math.cos(t * 1.8) * 0.72, 0.18 + Math.sin(t * 3.1) * 0.08, Math.sin(t * 1.8) * 0.72);
      gourdB.position.set(Math.cos(t * 1.8 + Math.PI) * 0.72, 0.18 - Math.sin(t * 3.1) * 0.08, Math.sin(t * 1.8 + Math.PI) * 0.72);
    }
  }

  function dispose() {
    root.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    metalMat.dispose(); bladeMat.dispose(); glowMat.dispose(); coreMat.dispose(); wakeMat.dispose();
  }

  return { root, setSect, setArtifact, get mode() { return mode; }, update, dispose };
}
