// 6 Creative, Monumental 3D Xianxia Realms for Instant Teleport ("Bấm là Tele đi!").
// Each realm has distinct monumental 3D architecture, sky/lighting atmosphere, and zero neon AI slop.
import * as T from 'three';
import { rng } from '../world/noise.js';

export const ARENA_REALMS = [
  {
    id: 0,
    key: 'vong-nguyet',
    name: 'Đài Vọng Nguyệt',
    desc: 'Đỉnh núi cổ dưới ánh trăng bạc & sương khói thanh u.',
    horizon: '#c7b7a3', zenith: '#7598bf', sunCol: '#ffcf9a', night: 0.23,
    sunColor: 0xffdeba, sunInt: 3.05, fillSky: 0xc2e2ff, fillGnd: 0x483f35, fillInt: 0.92, uRealm: 0,
  },
  {
    id: 1,
    key: 'van-hai',
    name: 'Thiên Kiếp Vân Hải',
    desc: 'Biển mây hoàng hôn đỏ rực & Cự Kiếm Huyền Thiết cắm vào đỉnh núi.',
    horizon: '#e07846', zenith: '#221238', sunCol: '#ffa654', night: 0.42,
    sunColor: 0xffa458, sunInt: 3.45, fillSky: 0xc98eff, fillGnd: 0x4a241c, fillInt: 0.98, uRealm: 1,
  },
  {
    id: 2,
    key: 'cuu-thien',
    name: 'Cửu Thiên Huyền Không Đảo',
    desc: 'Quần đảo lơ lửng giữa mây vàng, Nam Thiên Môn cổ đồng & Hỗn Thiên Nghi xoay trên trời.',
    horizon: '#f0c47a', zenith: '#2c4c7a', sunCol: '#ffe29c', night: 0.14,
    sunColor: 0xffe4a8, sunInt: 3.65, fillSky: 0xffe8ba, fillGnd: 0x5c4a32, fillInt: 1.15, uRealm: 0,
  },
  {
    id: 3,
    key: 'xich-diem',
    name: 'Xích Diễm Long Cốt Trì',
    desc: 'Miệng núi lửa dung nham rực cháy & Xương Rồng Thái Cổ vòm qua đấu đài.',
    horizon: '#e85224', zenith: '#1c0c12', sunCol: '#ff8a38', night: 0.52,
    sunColor: 0xff7a34, sunInt: 3.55, fillSky: 0xff6e3a, fillGnd: 0x59180c, fillInt: 1.05, uRealm: 1,
  },
  {
    id: 4,
    key: 'huyet-nguyet',
    name: 'Huyết Nguyệt Bỉ Ngạn Đài',
    desc: 'Huyết Nguyệt khổng lồ treo sát chân trời, Cổng Torii Hắc Chu Sa & Đèn Hồn trôi nổi.',
    horizon: '#9e262c', zenith: '#120814', sunCol: '#ff6454', night: 0.64,
    sunColor: 0xff6b5c, sunInt: 2.95, fillSky: 0xb83848, fillGnd: 0x260c12, fillInt: 0.92, uRealm: 1,
  },
  {
    id: 5,
    key: 'tinh-ha',
    name: 'Thái Cổ Tinh Hà · Tinh Hải',
    desc: 'Biển sao cổ đại, Vòng Tinh Hà phá toái quay quanh bầu trời & Bia Đá Tinh Thần lơ lửng.',
    horizon: '#3c4c7c', zenith: '#070a18', sunCol: '#f2d492', night: 0.78,
    sunColor: 0xf5dc9e, sunInt: 2.85, fillSky: 0x6c86c9, fillGnd: 0x161b2e, fillInt: 0.95, uRealm: 1,
  },
];

export function makeRealmSetpieces(low = false) {
  const root = new T.Group();
  const rand = rng(8842);

  // Shared PBR materials (grounded, weathered, zero neon AI cyan/green)
  const goldMat = new T.MeshStandardMaterial({ color: 0xc99a44, metalness: 0.76, roughness: 0.36, emissive: 0x4a2e08, emissiveIntensity: 0.35 });
  const darkRockMat = new T.MeshStandardMaterial({ color: 0x2b292c, metalness: 0.12, roughness: 0.88 });
  const boneMat = new T.MeshStandardMaterial({ color: 0x8e8372, metalness: 0.08, roughness: 0.78 });
  const crimsonMat = new T.MeshStandardMaterial({ color: 0x6e1818, metalness: 0.22, roughness: 0.62 });
  const lavaMat = new T.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uTime; varying vec2 vUv;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
      void main(){
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if(r > 1.0) discard;
        float v = n2(vUv * 12.0 + vec2(uTime * 0.15, -uTime * 0.22));
        float v2 = n2(vUv * 24.0 - vec2(uTime * 0.28, uTime * 0.12));
        float crack = smoothstep(0.42, 0.82, v * 0.6 + v2 * 0.55);
        vec3 crust = vec3(0.08, 0.03, 0.03);
        vec3 magma = mix(vec3(1.1, 0.22, 0.04), vec3(1.9, 0.92, 0.28), crack);
        vec3 col = mix(crust, magma, crack);
        float a = smoothstep(1.0, 0.65, r) * smoothstep(0.18, 0.34, r);
        gl_FragColor = vec4(col, a * 0.92);
      }`,
  });

  // =========================================================================
  // REALM 2: CỬU THIÊN HUYỀN KHÔNG ĐẢO (Celestial Astrolabe + Floating Islands + Nam Thiên Môn)
  // =========================================================================
  const gCuuThien = new T.Group();
  gCuuThien.visible = false;
  root.add(gCuuThien);

  // Giant Rotating Golden Sun-Moon Astrolabe in the Sky
  const astrolabe = new T.Group();
  astrolabe.position.set(0, 15.5, 34);
  const aRing1 = new T.Mesh(new T.TorusGeometry(9.5, 0.22, 10, 56), goldMat);
  const aRing2 = new T.Mesh(new T.TorusGeometry(7.2, 0.18, 10, 48), goldMat);
  const aRing3 = new T.Mesh(new T.TorusGeometry(4.8, 0.15, 8, 36), goldMat);
  const aSun = new T.Mesh(new T.OctahedronGeometry(1.8, 1), new T.MeshBasicMaterial({ color: 0xffe8a6 }));
  astrolabe.add(aRing1, aRing2, aRing3, aSun);
  gCuuThien.add(astrolabe);

  // Colossal Nam Thiên Môn Golden Gate Archway
  const gate = new T.Group();
  gate.position.set(0, -1.5, 22);
  for (const s of [-1, 1]) {
    const col = new T.Mesh(new T.CylinderGeometry(0.65, 0.82, 15, 10), crimsonMat);
    col.position.set(s * 6.8, 7.5, 0);
    const cap = new T.Mesh(new T.BoxGeometry(1.8, 0.7, 1.8), goldMat);
    cap.position.set(s * 6.8, 15.1, 0);
    gate.add(col, cap);
  }
  const lintel1 = new T.Mesh(new T.BoxGeometry(17.5, 1.0, 1.5), crimsonMat);
  lintel1.position.set(0, 14.5, 0);
  const lintel2 = new T.Mesh(new T.BoxGeometry(20.5, 0.7, 2.1), goldMat);
  lintel2.position.set(0, 15.8, 0);
  gate.add(lintel1, lintel2);
  gCuuThien.add(gate);

  // 8 Floating Sky-Islands with Golden Chain Spires
  const islands = [];
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + 0.35;
    const dist = 20 + (i % 3) * 8;
    const ig = new T.Group();
    const cone = new T.Mesh(new T.ConeGeometry(2.6 + (i % 3) * 0.9, 6.5 + (i % 2) * 3, 7), darkRockMat);
    cone.rotation.x = Math.PI;
    const top = new T.Mesh(new T.CylinderGeometry(2.8 + (i % 3) * 0.9, 2.4 + (i % 3) * 0.8, 0.9, 7), goldMat);
    top.position.y = 3.4;
    ig.add(cone, top);
    const baseY = 5.5 + (i % 4) * 3.4;
    ig.position.set(Math.sin(ang) * dist, baseY, Math.cos(ang) * dist);
    gCuuThien.add(ig);
    islands.push({ g: ig, baseY, phase: i * 1.3 });
  }

  // =========================================================================
  // REALM 3: XÍCH DIỄM LONG CỐT TRÌ (Colossal Dragon Ribcage + Swirling Lava Caldera)
  // =========================================================================
  const gXichDiem = new T.Group();
  gXichDiem.visible = false;
  root.add(gXichDiem);

  // Swirling Magma Sea Ring around the cliff edge
  const lavaDisc = new T.Mesh(new T.PlaneGeometry(96, 96).rotateX(-Math.PI / 2), lavaMat);
  lavaDisc.position.y = -2.2;
  gXichDiem.add(lavaDisc);

  // Colossal Obsidian & Ancient Bone Dragon Ribs arching over the Arena
  const ribGeo = new T.TorusGeometry(13.5, 0.48, 8, 22, Math.PI * 0.62);
  for (let i = 0; i < 6; i++) {
    const zPos = -8 + i * 5.2;
    for (const s of [-1, 1]) {
      const rib = new T.Mesh(ribGeo, boneMat);
      rib.position.set(s * 11.5, -1.5, zPos);
      rib.rotation.set(0.18, s > 0 ? Math.PI : 0, -0.35);
      rib.scale.set(1, 0.85 + Math.sin(i * 0.7) * 0.28, 1);
      gXichDiem.add(rib);
    }
  }
  // Jagged volcanic obsidian spires around perimeter
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const spire = new T.Mesh(new T.ConeGeometry(1.8 + (i % 3) * 0.8, 12 + (i % 4) * 5, 5), darkRockMat);
    spire.position.set(Math.sin(ang) * 24, 2.5, Math.cos(ang) * 24);
    spire.rotation.z = (rand() - 0.5) * 0.35;
    gXichDiem.add(spire);
  }

  // =========================================================================
  // REALM 4: HUYẾT NGUYỆT BỈ NGẠN ĐÀI (Gargantuan Blood-Moon + Crimson Torii + Soul Lanterns)
  // =========================================================================
  const gHuyetNguyet = new T.Group();
  gHuyetNguyet.visible = false;
  root.add(gHuyetNguyet);

  // Gargantuan Blood-Crimson Moon filling the horizon
  const bloodMoonMat = new T.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    transparent: true, depthWrite: false,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uTime; varying vec2 vUv;
      void main(){
        float r = length(vUv);
        if(r > 1.0) discard;
        float core = smoothstep(0.76, 0.72, r);
        float halo = exp(-pow((r - 0.74) * 4.5, 2.0)) * 0.95;
        float cloud = 0.82 + 0.18 * sin(vUv.x * 7.0 + uTime * 0.25) * cos(vUv.y * 5.0 - uTime * 0.15);
        vec3 moonCol = mix(vec3(0.78, 0.08, 0.10), vec3(1.35, 0.32, 0.16), smoothstep(0.72, 0.15, r)) * cloud;
        vec3 col = moonCol * core + vec3(1.25, 0.24, 0.16) * halo;
        float a = clamp(core + halo * 0.85, 0.0, 1.0) * smoothstep(1.0, 0.78, r);
        gl_FragColor = vec4(col, a);
      }`,
  });
  const bloodMoon = new T.Mesh(new T.PlaneGeometry(46, 46), bloodMoonMat);
  bloodMoon.position.set(0, 14.5, 58);
  bloodMoon.rotation.y = Math.PI;
  gHuyetNguyet.add(bloodMoon);

  // 8 Ancient Cinnabar-Black Torii Pillars + Floating Soul Lanterns around the arena
  const lanterns = [];
  const lanternMat = new T.MeshBasicMaterial({ color: 0xff9258 });
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const x = Math.sin(ang) * 14.5, z = Math.cos(ang) * 14.5;
    const pillar = new T.Mesh(new T.CylinderGeometry(0.28, 0.36, 7.2, 8), crimsonMat);
    pillar.position.set(x, 3.4, z);
    const cap = new T.Mesh(new T.BoxGeometry(2.4, 0.26, 0.52), darkRockMat);
    cap.position.set(x, 7.1, z);
    cap.rotation.y = ang;
    gHuyetNguyet.add(pillar, cap);

    const lan = new T.Mesh(new T.OctahedronGeometry(0.32, 0), lanternMat);
    lan.position.set(x * 0.88, 4.2 + (i % 3) * 1.4, z * 0.88);
    gHuyetNguyet.add(lan);
    lanterns.push({ m: lan, baseY: lan.position.y, phase: i * 1.1 });
  }

  // =========================================================================
  // REALM 5: THÁI CỔ TINH HÀ · TINH HẢI (Shattered Star-Ring + Floating Star Monoliths + Starfield)
  // =========================================================================
  const gTinhHa = new T.Group();
  gTinhHa.visible = false;
  root.add(gTinhHa);

  const starRing = new T.Group();
  starRing.position.set(0, 12, 8);
  starRing.rotation.set(0.32, 0, 0.18);
  const sRingMain = new T.Mesh(new T.TorusGeometry(26, 0.26, 8, 72), goldMat);
  const sRingSub = new T.Mesh(new T.TorusGeometry(22, 0.12, 8, 64), new T.MeshBasicMaterial({ color: 0xf7e4b2 }));
  starRing.add(sRingMain, sRingSub);
  gTinhHa.add(starRing);

  // 10 Floating Ancient Star Monoliths orbiting the arena
  const monoliths = [];
  const monoGeo = new T.OctahedronGeometry(1.1, 0);
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    const dist = 16.5 + (i % 3) * 5;
    const m = new T.Mesh(monoGeo, i % 2 === 0 ? darkRockMat : goldMat);
    m.scale.set(0.75, 2.8 + (i % 3) * 1.1, 0.75);
    const baseY = 4.5 + (i % 4) * 2.5;
    m.position.set(Math.sin(ang) * dist, baseY, Math.cos(ang) * dist);
    gTinhHa.add(m);
    monoliths.push({ m, baseY, phase: i * 0.9 });
  }

  // 260 Golden-Ivory Starfield Points dome
  const starCount = low ? 110 : 260;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const th = rand() * Math.PI * 2, ph = Math.acos(0.15 + rand() * 0.85), rr = 62 + rand() * 20;
    starPos[i * 3] = Math.sin(ph) * Math.cos(th) * rr;
    starPos[i * 3 + 1] = Math.cos(ph) * rr;
    starPos[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * rr;
  }
  const starGeo = new T.BufferGeometry();
  starGeo.setAttribute('position', new T.Float32BufferAttribute(starPos, 3));
  const starPts = new T.Points(starGeo, new T.PointsMaterial({ color: 0xffecc2, size: 0.65, transparent: true, opacity: 0.92 }));
  gTinhHa.add(starPts);

  let activeId = 0;
  function setRealm(id) {
    activeId = Math.max(0, Math.min(ARENA_REALMS.length - 1, id | 0));
    gCuuThien.visible = activeId === 2;
    gXichDiem.visible = activeId === 3;
    gHuyetNguyet.visible = activeId === 4;
    gTinhHa.visible = activeId === 5;
    return ARENA_REALMS[activeId];
  }

  function update(t) {
    if (gCuuThien.visible) {
      aRing1.rotation.set(t * 0.22, t * 0.35, 0);
      aRing2.rotation.set(-t * 0.38, 0, t * 0.28);
      aRing3.rotation.set(0, -t * 0.55, t * 0.42);
      aSun.rotation.y = t * 0.6;
      for (const isl of islands) isl.g.position.y = isl.baseY + Math.sin(t * 0.85 + isl.phase) * 0.65;
    }
    if (gXichDiem.visible) {
      lavaMat.uniforms.uTime.value = t;
    }
    if (gHuyetNguyet.visible) {
      bloodMoonMat.uniforms.uTime.value = t;
      for (const l of lanterns) {
        l.m.position.y = l.baseY + Math.sin(t * 1.6 + l.phase) * 0.45;
        l.m.rotation.y = t * 0.9 + l.phase;
      }
    }
    if (gTinhHa.visible) {
      starRing.rotation.z = t * 0.09;
      starPts.rotation.y = t * 0.015;
      for (const mo of monoliths) {
        mo.m.position.y = mo.baseY + Math.sin(t * 1.1 + mo.phase) * 0.55;
        mo.m.rotation.y = t * 0.4 + mo.phase;
      }
    }
  }

  function dispose() {
    goldMat.dispose(); darkRockMat.dispose(); boneMat.dispose(); crimsonMat.dispose();
    lavaMat.dispose(); bloodMoonMat.dispose(); lanternMat.dispose(); starGeo.dispose();
  }

  return { root, setRealm, update, dispose };
}
