// Bespoke 3D Divine Weapon Arsenal (Bát Đại Thần Binh)
// 8 zero-repetition sculpted Xianxia weapons with hammered antique metal, carved jade,
// ink-soaked bristles, frost-crystal lotus, floating Guqin, and animated spirit aura.
// Deterministic single time t; attaches cleanly to right hand (B.foreR) or floats behind right shoulder.
import * as THREE from 'three';
import { B } from './bones.js';

export const WEAPONS = [
  ['none', 'Không mang'],
  ['mac-van-but', 'Mặc Vân Bút Kiếm'],
  ['phuong-hoang-dao', 'Phượng Hoàng Liệt Diễm Đao'],
  ['han-bang-truong', 'Hàn Băng Cửu Liên Trượng'],
  ['huyet-nguyet-liem', 'Huyết Nguyệt Đồ Ma Liêm'],
  ['that-huyen-cam', 'Thất Huyền Cửu Tiêu Cầm'],
  ['tu-kim-phat-tran', 'Tử Kim Thái Cực Phất Trần'],
  ['cuu-thien-de-kiem', 'Cửu Thiên Tinh Hà Đế Kiếm'],
  ['u-hon-dang-truong', 'U Hồn Tỏa Liên Đăng Trượng'],
];

export const WEAPON_STANCES = [
  ['hand', 'Cầm tay'],
  ['float', 'Ngự khí hộ thân'],
];

// Deterministic procedural bump map for hammered metal & carved wood/jade (zero smooth plastic!)
function makeHammeredBump(seed = 1) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const img = g.createImageData(128, 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const u = x / 128, v = y / 128;
      const h1 = Math.sin(u * 38 + seed * 3.1 + Math.sin(v * 24) * 1.4) * Math.cos(v * 34 - Math.sin(u * 20) * 1.3);
      const h2 = Math.sin((u * 90 + v * 75) + seed * 7.7) * 0.4;
      const h3 = Math.sin(u * 140 - v * 130) * 0.22;
      const val = Math.max(0, Math.min(255, Math.round(128 + (h1 * 0.55 + h2 + h3) * 58)));
      const i = (y * 128 + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = val;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 4);
  return t;
}

let sharedBump = null;
function getBump() {
  if (!sharedBump) sharedBump = makeHammeredBump(13);
  return sharedBump;
}

function metalMat(color, metalness = 0.56, roughness = 0.28, emissive = '#10141c', emissiveIntensity = 0.18) {
  return new THREE.MeshStandardMaterial({
    color,
    metalness: Math.min(metalness, 0.62),
    roughness: Math.max(roughness, 0.22),
    bumpMap: getBump(), bumpScale: 0.009,
    emissive, emissiveIntensity,
  });
}

function jadeMat(color, emissive = '#0a2220', emissiveIntensity = 0.22, opacity = 1) {
  return new THREE.MeshStandardMaterial({
    color, metalness: 0.14, roughness: 0.26,
    bumpMap: getBump(), bumpScale: 0.004,
    emissive, emissiveIntensity,
    transparent: opacity < 1, opacity,
  });
}

function silkMat(color, emissive = '#000000', emissiveIntensity = 0) {
  return new THREE.MeshStandardMaterial({
    color, metalness: 0.06, roughness: 0.78,
    bumpMap: getBump(), bumpScale: 0.006,
    emissive, emissiveIntensity,
    side: THREE.DoubleSide,
  });
}

function glowMat(color, opacity = 0.88) {
  return new THREE.MeshBasicMaterial({
    color, transparent: true, opacity,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
}

function addTassel(parent, x, y, z, col = '#9c2224', goldCol = '#cfa04e', len = 0.18) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 8), metalMat(goldCol, 0.85, 0.32));
  g.add(knot);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.024, 10), metalMat(goldCol, 0.85, 0.32));
  cap.position.y = -0.018;
  g.add(cap);
  const strands = new THREE.Mesh(
    new THREE.ConeGeometry(0.018, len, 10, 4, true),
    silkMat(col, col, 0.12)
  );
  strands.rotation.x = Math.PI;
  strands.position.y = -0.026 - len * 0.5;
  g.add(strands);
  parent.add(g);
  return g;
}

// 1. Mặc Vân Phán Quan Bút (Hàn Mặc signature — Giant Calligraphy Brush-Spear)
function buildMacVanBut() {
  const g = new THREE.Group();
  const anims = [];
  const lacquer = metalMat('#1a1c22', 0.42, 0.44);
  const jade = jadeMat('#5c8a7c', '#18362e', 0.18);
  const gold = metalMat('#c9a252', 0.90, 0.28);

  // Bamboo-segmented lacquer shaft
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0135, 0.0115, 1.12, 14), lacquer);
  shaft.position.y = 0.18;
  g.add(shaft);
  for (const ry of [-0.28, -0.04, 0.24, 0.52, 0.68]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.0155, 0.0042, 8, 16), gold);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = ry;
    g.add(ring);
  }
  // Carved celadon jade grip sleeve
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.0155, 0.0155, 0.22, 14), jade);
  grip.position.y = 0.02;
  g.add(grip);
  // Bottom calligraphy seal finial
  const seal = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.036, 0.026), jade);
  seal.position.y = -0.39;
  g.add(seal);
  const tassel = addTassel(g, 0, -0.41, 0, '#2a3a4a', '#c9a252', 0.19);
  anims.push((t) => { tassel.rotation.z = Math.sin(t * 2.4) * 0.12; });

  // Ornate lotus-cloud gold ferrule
  const ferrulePts = [
    new THREE.Vector2(0.014, 0), new THREE.Vector2(0.024, 0.025),
    new THREE.Vector2(0.020, 0.055), new THREE.Vector2(0.030, 0.095),
    new THREE.Vector2(0.025, 0.115),
  ];
  const ferrule = new THREE.Mesh(new THREE.LatheGeometry(ferrulePts, 16), gold);
  ferrule.position.y = 0.72;
  g.add(ferrule);

  // Sculpted teardrop calligraphy brush head (ivory base -> ink-soaked tip)
  const bristlePts = [
    new THREE.Vector2(0.024, 0.0), new THREE.Vector2(0.034, 0.04),
    new THREE.Vector2(0.031, 0.10), new THREE.Vector2(0.020, 0.17),
    new THREE.Vector2(0.008, 0.23), new THREE.Vector2(0.001, 0.27),
  ];
  const bristleBase = new THREE.Mesh(
    new THREE.LatheGeometry(bristlePts.slice(0, 4), 16),
    silkMat('#dcd5c4')
  );
  bristleBase.position.y = 0.83;
  g.add(bristleBase);
  const bristleTip = new THREE.Mesh(
    new THREE.LatheGeometry(bristlePts.slice(2), 16),
    metalMat('#11141c', 0.22, 0.36, '#305478', 0.45)
  );
  bristleTip.position.y = 0.83;
  g.add(bristleTip);

  // Orbiting ink-wash spirit ring + floating ink drops around brush head
  const inkRing = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.0038, 8, 32), glowMat('#88b8d8', 0.65));
  inkRing.position.y = 0.94;
  inkRing.rotation.x = 1.15;
  g.add(inkRing);
  const drops = [];
  for (let i = 0; i < 4; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 8, 8), metalMat('#182436', 0.3, 0.2, '#6298c8', 0.85));
    g.add(d);
    drops.push(d);
  }
  anims.push((t) => {
    inkRing.rotation.z = t * 1.4;
    inkRing.rotation.y = Math.sin(t * 0.9) * 0.45;
    for (let i = 0; i < drops.length; i++) {
      const a = t * 1.8 + i * (Math.PI * 0.5);
      drops[i].position.set(Math.cos(a) * 0.068, 0.92 + Math.sin(a * 2 + i) * 0.06, Math.sin(a) * 0.068);
    }
  });
  return { group: g, anims };
}

// 2. Phượng Hoàng Liệt Diễm Đao (AAA Hand-Forged Damascus Phoenix-Wing Sabre)
function buildPhuongHoangDao() {
  const g = new THREE.Group();
  const anims = [];
  const antiqueGold = metalMat('#e8c060', 0.58, 0.24, '#5e4010', 0.28);
  const darkBronze  = metalMat('#5a3c2c', 0.54, 0.34, '#24140c', 0.16);
  const damascus    = metalMat('#3e3842', 0.56, 0.28, '#28181c', 0.22);
  const honedEdge   = metalMat('#f6f2ea', 0.52, 0.18, '#7a5234', 0.32);
  const emberInlay  = metalMat('#ffaa4c', 0.45, 0.20, '#ff5c18', 1.15);

  // Ribbed dark-crimson silk-wrapped grip (stacked cord rings) + sculpted phoenix-tail pommel
  const gripCore = new THREE.Mesh(new THREE.CylinderGeometry(0.0125, 0.014, 0.24, 14), silkMat('#4c1416'));
  gripCore.position.y = -0.02;
  g.add(gripCore);
  for (let i = 0; i < 9; i++) {
    const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.0138, 0.0032, 6, 14), i % 2 === 0 ? silkMat('#6e1c1c') : antiqueGold);
    wrap.rotation.x = Math.PI / 2 + (i % 2 ? 0.18 : -0.18);
    wrap.position.y = -0.11 + i * 0.024;
    g.add(wrap);
  }
  const pommelCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 0.026, 8), darkBronze);
  pommelCollar.position.y = -0.148;
  g.add(pommelCollar);
  const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.022, 1), antiqueGold);
  pommel.scale.set(1.0, 1.3, 0.72);
  pommel.position.y = -0.172;
  g.add(pommel);
  const tassel = addTassel(g, 0, -0.195, 0, '#9e1c1c', '#cfa044', 0.21);
  anims.push((t) => { tassel.rotation.z = Math.sin(t * 2.8) * 0.13; });

  // Multi-layered 3D Sculpted Phoenix-Wing Crossguard + Bronze Ferrule + Recessed Ruby
  const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.042, 10), darkBronze);
  ferrule.position.y = 0.105;
  g.add(ferrule);
  for (const s of [-1, 1]) {
    const wing = new THREE.Shape();
    wing.moveTo(0, 0);
    wing.bezierCurveTo(s * 0.042, 0.028, s * 0.092, 0.056, s * 0.122, 0.092);
    wing.bezierCurveTo(s * 0.088, 0.028, s * 0.060, -0.008, s * 0.020, -0.022);
    wing.closePath();
    const wm = new THREE.Mesh(new THREE.ExtrudeGeometry(wing, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.003, bevelSegments: 2 }), antiqueGold);
    wm.position.set(0, 0.105, -0.006);
    g.add(wm);
    // Secondary swept feather curl
    const curl = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.018, 0.105, 0),
      new THREE.Vector3(s * 0.072, 0.085, 0.006),
      new THREE.Vector3(s * 0.105, 0.125, 0),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curl, 12, 0.0038, 6, false), darkBronze));
  }
  const ruby = new THREE.Mesh(new THREE.OctahedronGeometry(0.015, 0), metalMat('#d8241c', 0.18, 0.08, '#ff4018', 1.2));
  ruby.position.set(0, 0.112, 0.011);
  g.add(ruby);

  // Two-tone Forged Damascus Blade: Dark-forged Spine + Razor-Honed Silver Cutting Edge!
  const spineShape = new THREE.Shape();
  spineShape.moveTo(-0.018, 0.115);
  spineShape.bezierCurveTo(-0.020, 0.44, -0.006, 0.74, 0.044, 1.03);
  spineShape.lineTo(0.082, 1.12);
  spineShape.bezierCurveTo(0.058, 0.84, 0.028, 0.48, 0.010, 0.115);
  spineShape.closePath();
  const spineMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(spineShape, { depth: 0.009, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2 }),
    damascus
  );
  spineMesh.position.z = -0.0045;
  g.add(spineMesh);

  // Mirrored silver cutting bevel extending along the outer curve
  const edgeShape = new THREE.Shape();
  edgeShape.moveTo(0.008, 0.115);
  edgeShape.bezierCurveTo(0.026, 0.48, 0.056, 0.84, 0.082, 1.12);
  edgeShape.lineTo(0.094, 1.135);
  edgeShape.bezierCurveTo(0.076, 0.84, 0.048, 0.48, 0.026, 0.115);
  edgeShape.closePath();
  const edgeMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(edgeShape, { depth: 0.003, bevelEnabled: true, bevelThickness: 0.0025, bevelSize: 0.002, bevelSegments: 1 }),
    honedEdge
  );
  edgeMesh.position.z = -0.0015;
  g.add(edgeMesh);

  // Recessed golden-ember fuller & fine engraved phoenix-feather inlays
  const fullerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.002, 0.17, 0),
    new THREE.Vector3(0.014, 0.49, 0),
    new THREE.Vector3(0.038, 0.80, 0),
    new THREE.Vector3(0.068, 1.05, 0),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(fullerCurve, 24, 0.0032, 6, false), emberInlay));
  const collarRing = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.036, 0.018), antiqueGold);
  collarRing.position.set(0.004, 0.145, 0);
  g.add(collarRing);

  anims.push((t) => {
    ruby.rotation.y = t * 1.1;
  });
  return { group: g, anims };
}

// 3. Hàn Băng Cửu Liên Trượng (Frost-Crystal Lotus Staff)
function buildHanBangTruong() {
  const g = new THREE.Group();
  const anims = [];
  const silver = metalMat('#c2d4e4', 0.90, 0.22, '#3a6a8c', 0.18);
  const ice = jadeMat('#b8e4f4', '#58b4d8', 0.52, 0.86);
  const frostCore = metalMat('#e6f8ff', 0.15, 0.08, '#7ad8f8', 1.35);

  // Tall silver-birch & crystal staff shaft
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.010, 1.34, 14), silver);
  shaft.position.y = 0.24;
  g.add(shaft);
  // Helical frost-silver filigree wrapping the upper shaft
  const helixPts = [];
  for (let i = 0; i <= 28; i++) {
    const f = i / 28, a = f * Math.PI * 5;
    helixPts.push(new THREE.Vector3(Math.cos(a) * 0.017, 0.34 + f * 0.54, Math.sin(a) * 0.017));
  }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixPts), 40, 0.0032, 6, false), ice));
  // Bottom ice-crystal spike finial
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.11, 6), ice);
  finial.rotation.x = Math.PI;
  finial.position.y = -0.48;
  g.add(finial);

  // Blooming 8-Petal Ice Lotus Crown
  const crown = new THREE.Group();
  crown.position.y = 0.94;
  g.add(crown);
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.bezierCurveTo(0.028, 0.04, 0.032, 0.11, 0, 0.17);
  petalShape.bezierCurveTo(-0.032, 0.11, -0.028, 0.04, 0, 0);
  const petalGeo = new THREE.ExtrudeGeometry(petalShape, { depth: 0.005, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 1 });
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const p = new THREE.Mesh(petalGeo, i % 2 === 0 ? ice : silver);
    p.rotation.y = ang;
    p.rotation.x = 0.42 + (i % 2) * 0.18;
    crown.add(p);
  }
  // Levitating frost pearl + rotating snowflake halo
  const pearl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.034, 1), frostCore);
  pearl.position.y = 0.11;
  crown.add(pearl);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.0035, 8, 24), glowMat('#9ce2ff', 0.62));
  halo.position.y = 0.11;
  crown.add(halo);

  // Hanging silver chime & ice-blue tassel below lotus
  const tassel = addTassel(g, 0.042, 0.84, 0, '#78b4d4', '#c2d4e4', 0.20);
  anims.push((t) => {
    pearl.position.y = 0.11 + Math.sin(t * 2.6) * 0.014;
    pearl.rotation.y = t * 1.2;
    halo.rotation.z = t * 0.8;
    halo.rotation.x = Math.PI * 0.45 + Math.sin(t * 1.3) * 0.22;
    tassel.rotation.z = 0.08 + Math.sin(t * 2.1) * 0.10;
  });
  return { group: g, anims };
}

// 4. Huyết Nguyệt Đồ Ma Liêm (Crescent Blood-Moon Demon Scythe)
function buildHuyetNguyetLiem() {
  const g = new THREE.Group();
  const anims = [];
  const obsidian = metalMat('#1c1820', 0.72, 0.36);
  const bloodMetal = metalMat('#6e1218', 0.88, 0.26, '#c81c24', 0.58);
  const bronze = metalMat('#9e7438', 0.88, 0.34);

  // Forged obsidian polearm shaft with jagged spine collars
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0145, 0.012, 1.44, 10), obsidian);
  shaft.position.y = 0.28;
  g.add(shaft);
  for (const ry of [-0.18, 0.18, 0.58, 0.90]) {
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.016, 0.036, 8), bronze);
    collar.position.y = ry;
    g.add(collar);
  }
  const spike = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.14, 6), bloodMetal);
  spike.rotation.x = Math.PI;
  spike.position.y = -0.50;
  g.add(spike);

  // Sweeping Crescent Blood-Moon Scythe Blade
  const scythe = new THREE.Shape();
  scythe.moveTo(-0.02, 0.96);
  scythe.bezierCurveTo(0.14, 1.12, 0.34, 1.06, 0.44, 0.82); // outer moon arc
  scythe.bezierCurveTo(0.32, 0.92, 0.18, 0.94, 0.05, 0.86); // inner razor hook
  scythe.lineTo(0.02, 0.80);
  scythe.lineTo(-0.05, 0.88);
  scythe.closePath();
  const blade = new THREE.Mesh(
    new THREE.ExtrudeGeometry(scythe, { depth: 0.009, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.005, bevelSegments: 2 }),
    bloodMetal
  );
  blade.position.z = -0.0045;
  g.add(blade);

  // Eclipse ring at neck + hanging forged soul chain
  const eclipse = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.007, 8, 24), bronze);
  eclipse.position.set(0.01, 0.93, 0);
  g.add(eclipse);
  const bloodOrb = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), metalMat('#a8121c', 0.25, 0.15, '#ff242c', 1.3));
  bloodOrb.position.set(0.01, 0.93, 0);
  g.add(bloodOrb);

  const chainGroup = new THREE.Group();
  chainGroup.position.set(0.08, 0.86, 0);
  for (let i = 0; i < 6; i++) {
    const link = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.0032, 6, 12), bronze);
    link.position.y = -i * 0.022;
    link.rotation.y = (i % 2) * (Math.PI / 2);
    chainGroup.add(link);
  }
  const talisman = new THREE.Mesh(new THREE.OctahedronGeometry(0.018, 0), bloodMetal);
  talisman.position.y = -0.145;
  chainGroup.add(talisman);
  g.add(chainGroup);
  anims.push((t) => {
    chainGroup.rotation.z = Math.sin(t * 2.5) * 0.14;
    bloodOrb.scale.setScalar(0.92 + 0.12 * Math.sin(t * 3.8));
  });
  return { group: g, anims };
}

// 5. Thất Huyền Cửu Tiêu Cầm (Floating 7-String Immortal Guqin)
function buildThatHuyenCam() {
  const g = new THREE.Group();
  const anims = [];
  const wood = metalMat('#3c2016', 0.24, 0.42, '#22100a', 0.15);
  const jade = jadeMat('#80bfa8', '#225848', 0.35);
  const gold = metalMat('#e0ba68', 0.92, 0.22, '#7a5a18', 0.25);

  // Authentic Fuxi-style curved Guqin soundboard silhouette
  const body = new THREE.Shape();
  body.moveTo(-0.46, -0.075);
  body.lineTo(-0.34, -0.082);
  body.bezierCurveTo(-0.26, -0.060, -0.22, -0.082, -0.14, -0.078); // shoulder curve
  body.lineTo(0.22, -0.062);
  body.bezierCurveTo(0.30, -0.044, 0.34, -0.062, 0.44, -0.056); // waist curve
  body.lineTo(0.46, 0.056);
  body.bezierCurveTo(0.34, 0.062, 0.30, 0.044, 0.22, 0.062);
  body.lineTo(-0.14, 0.078);
  body.bezierCurveTo(-0.22, 0.082, -0.26, 0.060, -0.34, 0.082);
  body.lineTo(-0.46, 0.075);
  body.closePath();

  const qinMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(body, { depth: 0.032, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 2 }),
    wood
  );
  qinMesh.rotation.x = -Math.PI / 2;
  g.add(qinMesh);

  // Jade bridges (Nhạc Sơn & Long Ngân)
  const bridge1 = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.145), jade);
  bridge1.position.set(-0.40, 0.042, 0);
  g.add(bridge1);
  const bridge2 = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.014, 0.105), jade);
  bridge2.position.set(0.40, 0.040, 0);
  g.add(bridge2);

  // 7 shimmering golden silk strings + 13 inlaid mother-of-pearl Hui dots
  const stringMeshes = [];
  for (let i = 0; i < 7; i++) {
    const z = -0.045 + (i / 6) * 0.090;
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.0014, 0.0014, 0.80, 6), gold);
    str.rotation.z = Math.PI / 2;
    str.position.set(0, 0.048, z);
    g.add(str);
    stringMeshes.push(str);
  }
  for (let i = 0; i < 11; i++) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 6, 6), jade);
    dot.position.set(-0.34 + i * 0.068, 0.041, 0.062);
    g.add(dot);
  }

  // Acoustic harmonic ripple aura beneath Guqin
  const waveRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.004, 8, 36), glowMat('#d8c47a', 0.48));
  waveRing.rotation.x = Math.PI / 2;
  waveRing.position.y = -0.02;
  g.add(waveRing);
  const t1 = addTassel(g, -0.44, -0.01, 0.04, '#2e6858', '#e0ba68', 0.16);
  const t2 = addTassel(g, 0.44, -0.01, -0.04, '#2e6858', '#e0ba68', 0.16);

  anims.push((t) => {
    waveRing.scale.setScalar(0.92 + 0.14 * Math.sin(t * 2.4));
    waveRing.material.opacity = 0.25 + 0.25 * (0.5 + 0.5 * Math.sin(t * 2.4));
    t1.rotation.z = Math.sin(t * 2.1) * 0.12;
    t2.rotation.z = Math.sin(t * 2.1 + 1.1) * 0.12;
    for (let i = 0; i < stringMeshes.length; i++) {
      stringMeshes[i].position.y = 0.048 + Math.sin(t * 9.0 + i * 0.9) * 0.0014;
    }
  });
  return { group: g, anims, alwaysFloat: true };
}

// 6. Tử Kim Thái Cực Phất Trần (Daoist Immortal Whisk)
function buildTuKimPhatTran() {
  const g = new THREE.Group();
  const anims = [];
  const purpleGold = metalMat('#8a6234', 0.88, 0.28, '#543612', 0.16);
  const jade = jadeMat('#c8b478', '#4a3a18', 0.18);
  const silk = silkMat('#f2ece0', '#d8c898', 0.16);

  // Carved handle + Taiji bronze collar
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.010, 0.42, 14), purpleGold);
  handle.position.y = 0.08;
  g.add(handle);
  const collar = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0.013, 0), new THREE.Vector2(0.025, 0.03),
    new THREE.Vector2(0.019, 0.06), new THREE.Vector2(0.028, 0.085),
  ], 16), jade);
  collar.position.y = 0.28;
  g.add(collar);
  const tassel = addTassel(g, 0, -0.14, 0, '#9c6c28', '#d8b464', 0.16);

  // 22 gracefully arched flowing ivory-gold horsetail silk strands
  const whiskGroup = new THREE.Group();
  whiskGroup.position.y = 0.36;
  g.add(whiskGroup);
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    const tier = i % 3;
    const spread = 0.045 + tier * 0.036;
    const len = 0.44 + (i % 4) * 0.045;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.012, 0, Math.sin(a) * 0.012),
      new THREE.Vector3(Math.cos(a) * spread * 0.65, len * 0.45, Math.sin(a) * spread * 0.65),
      new THREE.Vector3(Math.cos(a) * spread * 1.15 + 0.04, len * 0.85, Math.sin(a) * spread * 1.15 - 0.05),
      new THREE.Vector3(Math.cos(a) * spread * 1.35 + 0.09, len * 0.62, Math.sin(a) * spread * 1.35 - 0.12),
    ]);
    const strand = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.0042 - tier * 0.0006, 5, false), silk);
    whiskGroup.add(strand);
  }
  anims.push((t) => {
    whiskGroup.rotation.z = Math.sin(t * 2.2) * 0.10;
    whiskGroup.rotation.x = Math.cos(t * 1.7) * 0.08;
    tassel.rotation.z = Math.sin(t * 2.5) * 0.12;
  });
  return { group: g, anims };
}

// 7. Cửu Thiên Tinh Hà Đế Kiếm (AAA Hand-Forged Imperial Jian: Mirrored Diamond-Bevel Steel + Dark Damascus Fuller + Gold Rune Inlays + 3D Dragon-Cloud Guard)
function buildCuuThienDeKiem() {
  const g = new THREE.Group();
  const anims = [];
  const antiqueGold = metalMat('#ecd074', 0.58, 0.22, '#624812', 0.30);
  const darkBronze  = metalMat('#4c4238', 0.54, 0.34, '#1e1810', 0.16);
  const honedSteel  = metalMat('#edf4fc', 0.52, 0.18, '#46628a', 0.36);
  const damascus    = metalMat('#2c3a56', 0.58, 0.26, '#243c68', 0.34);
  const starGold    = metalMat('#ffe698', 0.55, 0.18, '#e8ba48', 0.65);
  const sapphire    = metalMat('#5ca4ff', 0.22, 0.10, '#58a8ff', 1.35);

  // Artisan Ribbed Silk-Wrapped Imperial Hilt + Sculpted Octagonal Lotus Pommel
  const gripCore = new THREE.Mesh(new THREE.CylinderGeometry(0.0115, 0.013, 0.24, 14), silkMat('#181e30'));
  gripCore.position.y = -0.02;
  g.add(gripCore);
  for (let i = 0; i < 9; i++) {
    const cord = new THREE.Mesh(new THREE.TorusGeometry(0.0128, 0.0028, 6, 14), i % 2 === 0 ? silkMat('#222c44') : antiqueGold);
    cord.rotation.x = Math.PI / 2 + (i % 2 ? 0.18 : -0.18);
    cord.position.y = -0.11 + i * 0.024;
    g.add(cord);
  }
  const pommelBase = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.013, 0.026, 8), darkBronze);
  pommelBase.position.y = -0.150;
  g.add(pommelBase);
  const pommelRing = new THREE.Mesh(new THREE.TorusGeometry(0.020, 0.0048, 8, 20), antiqueGold);
  pommelRing.position.y = -0.175;
  g.add(pommelRing);
  const pommelGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.010, 0), sapphire);
  pommelGem.position.y = -0.175;
  g.add(pommelGem);
  const tassel = addTassel(g, 0, -0.20, 0, '#1e3058', '#d4ae54', 0.20);

  // Multi-Layered 3D Sculpted Dragon-Cloud Imperial Crossguard (Long Văn Kiếm Cách)
  const guardCore = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.044, 0.026), darkBronze);
  guardCore.position.set(0, 0.112, 0);
  g.add(guardCore);
  for (const s of [-1, 1]) {
    // Sweeping gilded cloud-wing shoulder
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, -0.014);
    wingShape.bezierCurveTo(s * 0.045, -0.008, s * 0.088, 0.018, s * 0.125, 0.056);
    wingShape.bezierCurveTo(s * 0.095, 0.062, s * 0.052, 0.046, 0, 0.032);
    wingShape.closePath();
    const wm = new THREE.Mesh(new THREE.ExtrudeGeometry(wingShape, { depth: 0.014, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.003, bevelSegments: 2 }), antiqueGold);
    wm.position.set(0, 0.106, -0.007);
    g.add(wm);
    // Curved dragon-horn filigree scroll wrapping each guard tip
    const hornCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.026, 0.132, 0.008),
      new THREE.Vector3(s * 0.074, 0.148, 0.012),
      new THREE.Vector3(s * 0.112, 0.132, 0.004),
      new THREE.Vector3(s * 0.096, 0.106, 0),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(hornCurve, 14, 0.0036, 6, false), starGold));
  }
  // Recessed Starlight Sapphire Core Jewel on both faces of guard
  for (const sz of [-0.014, 0.014]) {
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0035, 6, 16), antiqueGold);
    bezel.position.set(0, 0.116, sz);
    g.add(bezel);
    const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.012, 0), sapphire);
    jewel.scale.set(0.95, 1.25, 0.55);
    jewel.position.set(0, 0.116, sz);
    g.add(jewel);
  }
  // Ornate Ricasso Blade Collar (Kiếm Thôn Khẩu) gripping the base of the blade
  const ricasso = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.068, 4), antiqueGold);
  ricasso.rotation.y = Math.PI / 4;
  ricasso.scale.set(1.25, 1.0, 0.42);
  ricasso.position.y = 0.162;
  g.add(ricasso);

  // TRUE 3D Diamond Cross-Section Imperial Jian Blade (Custom faceted BufferGeometry!)
  // 4-ridge diamond blade: razor-sharp mirrored steel outer bevels + recessed dark Damascus center!
  const bladeGeo = new THREE.BufferGeometry();
  const y0 = 0.14, yMid = 0.96, yTip = 1.18;
  const w0 = 0.028, wMid = 0.018;
  const t0 = 0.0095, tMid = 0.0052;
  // Build 4 crisp beveled facets per side (8 triangles on main body + 4 triangles on needle tip)
  const verts = [
    // Front-left bevel (base->mid)
    -w0, y0, 0,   0, y0, t0,    0, yMid, tMid,
    -w0, y0, 0,   0, yMid, tMid, -wMid, yMid, 0,
    // Front-right bevel
    0, y0, t0,    w0, y0, 0,    wMid, yMid, 0,
    0, y0, t0,    wMid, yMid, 0, 0, yMid, tMid,
    // Back-left bevel
    0, y0, -t0,  -w0, y0, 0,   -wMid, yMid, 0,
    0, y0, -t0,  -wMid, yMid, 0, 0, yMid, -tMid,
    // Back-right bevel
    w0, y0, 0,    0, y0, -t0,   0, yMid, -tMid,
    w0, y0, 0,    0, yMid, -tMid, wMid, yMid, 0,
    // Needle diamond tip (4 crisp faces)
    -wMid, yMid, 0,   0, yMid, tMid,   0, yTip, 0,
    0, yMid, tMid,    wMid, yMid, 0,   0, yTip, 0,
    0, yMid, -tMid,  -wMid, yMid, 0,   0, yTip, 0,
    wMid, yMid, 0,    0, yMid, -tMid,  0, yTip, 0,
  ];
  bladeGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  bladeGeo.computeVertexNormals();
  g.add(new THREE.Mesh(bladeGeo, honedSteel));

  // Recessed Dark-Forged Damascus Center Core (contrasts dramatically against mirrored steel edges!)
  const coreShape = new THREE.Shape();
  coreShape.moveTo(-0.013, 0.16);
  coreShape.lineTo(-0.007, 0.92);
  coreShape.lineTo(0, 1.04);
  coreShape.lineTo(0.007, 0.92);
  coreShape.lineTo(0.013, 0.16);
  coreShape.closePath();
  const coreMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(coreShape, { depth: 0.011, bevelEnabled: false }),
    damascus
  );
  coreMesh.position.z = -0.0055;
  g.add(coreMesh);

  // Raised Antique-Gold Central Spine Ridge + 7 Inlaid Gold Big-Dipper Star Studs along the fuller!
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.0014, 0.0036, 0.88, 6), starGold);
  spine.position.y = 0.59;
  g.add(spine);
  for (let i = 0; i < 7; i++) {
    const sy = 0.24 + i * 0.105;
    const stud = new THREE.Mesh(new THREE.OctahedronGeometry(0.0042 - i * 0.00025, 0), starGold);
    stud.scale.set(0.85, 1.4, 1.6);
    stud.position.set(0, sy, 0);
    g.add(stud);
  }

  // Hair-thin Engraved Gold Astrolabe Halo (refined metallic filigree — zero thick neon donuts!)
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.0020, 8, 36), starGold);
  ring1.position.y = 0.56;
  g.add(ring1);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.0016, 8, 32), glowMat('#f6dc8a', 0.58));
  ring2.position.y = 0.78;
  g.add(ring2);
  anims.push((t) => {
    ring1.rotation.set(1.15 + Math.sin(t * 1.1) * 0.22, t * 1.2, 0.35);
    ring2.rotation.set(0.92, -t * 1.6, 0.75 + Math.cos(t * 1.3) * 0.22);
    tassel.rotation.z = Math.sin(t * 2.3) * 0.12;
  });
  return { group: g, anims };
}

// 8. U Hồn Tỏa Liên Đăng Trượng (Ghost-Lantern Hook Staff)
function buildUHonDangTruong() {
  const g = new THREE.Group();
  const anims = [];
  const ebony = metalMat('#1c1c20', 0.36, 0.48);
  const bronze = metalMat('#8c7448', 0.86, 0.34);
  const flameMat = metalMat('#68e2c4', 0.12, 0.10, '#38c8a8', 1.45);

  // Gnarled curved crook staff (TubeGeometry)
  const staffCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.44, 0),
    new THREE.Vector3(0, 0.20, 0),
    new THREE.Vector3(0.01, 0.78, 0),
    new THREE.Vector3(-0.02, 0.98, 0.02),
    new THREE.Vector3(0.08, 1.10, 0.03),
    new THREE.Vector3(0.18, 1.02, 0.02),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(staffCurve, 36, 0.013, 10, false), ebony));
  for (const ry of [-0.12, 0.32, 0.72]) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.03, 10), bronze);
    band.position.y = ry;
    g.add(band);
  }

  // Suspended swinging Hexagonal Bronze & Jade Spirit Lantern
  const lanternPivot = new THREE.Group();
  lanternPivot.position.set(0.18, 1.01, 0.02);
  g.add(lanternPivot);
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0028, 0.09, 6), bronze);
  chain.position.y = -0.045;
  lanternPivot.add(chain);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.048, 6), bronze);
  roof.position.y = -0.10;
  lanternPivot.add(roof);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.038, 0.11, 6), jadeMat('#48b89e', '#32c8a4', 0.85, 0.76));
  glass.position.y = -0.175;
  lanternPivot.add(glass);
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.022, 0), flameMat);
  core.position.y = -0.175;
  lanternPivot.add(core);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.034, 0.024, 6), bronze);
  base.position.y = -0.24;
  lanternPivot.add(base);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 10), glowMat('#48d8b8', 0.22));
  halo.position.y = -0.175;
  lanternPivot.add(halo);
  addTassel(lanternPivot, 0, -0.255, 0, '#1e544c', '#8c7448', 0.14);

  anims.push((t) => {
    lanternPivot.rotation.z = Math.sin(t * 2.0) * 0.11;
    lanternPivot.rotation.x = Math.cos(t * 1.5) * 0.07;
    core.rotation.y = t * 1.8;
    halo.scale.setScalar(0.92 + 0.14 * Math.sin(t * 3.4));
  });
  return { group: g, anims };
}

const BUILDERS = {
  'mac-van-but': buildMacVanBut,
  'phuong-hoang-dao': buildPhuongHoangDao,
  'han-bang-truong': buildHanBangTruong,
  'huyet-nguyet-liem': buildHuyetNguyetLiem,
  'that-huyen-cam': buildThatHuyenCam,
  'tu-kim-phat-tran': buildTuKimPhatTran,
  'cuu-thien-de-kiem': buildCuuThienDeKiem,
  'u-hon-dang-truong': buildUHonDangTruong,
};

export const DEFAULT_WEAPON_BY_PERSON = {
  'lang-tieu': 'mac-van-but',
  'thanh-lien-kiem': 'mac-van-but',
  'loi-de-kiem': 'cuu-thien-de-kiem',
  'bach-huyet-nu': 'han-bang-truong',
  'cuu-vi-yeu-co': 'that-huyen-cam',
  'u-minh-nu': 'u-hon-dang-truong',
  'kim-dan-de': 'tu-kim-phat-tran',
  'nguyen-anh-ma': 'huyet-nguyet-liem',
  'hoa-than-nu': 'phuong-hoang-dao',
  'dai-thua-ton': 'cuu-thien-de-kiem',
  'thuy-vu': 'that-huyen-cam',
};

export function buildWeaponPreview(id) {
  const fn = BUILDERS[id];
  if (!fn) return null;
  return fn();
}

/** Mountable 3D Weapon holder attached to a character's bone matrices (`person.world`). */
export function makeWeaponHolder(worldBones) {
  const root = new THREE.Group();
  root.name = 'divine-weapon';
  let currentId = 'none';
  let stance = 'hand';
  let built = null;

  const _pos = new THREE.Vector3();
  const _quat = new THREE.Quaternion();
  const _scale = new THREE.Vector3();
  const _handOffset = new THREE.Vector3(-0.02, -0.25, 0.05);
  const _handRot = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI * 0.42, 0.16, 0.22));
  const _floatOffset = new THREE.Vector3(-0.48, -0.04, -0.16);
  const _floatRot = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.14, 0.38, -0.36));
  const _qinOffset = new THREE.Vector3(-0.04, -0.06, 0.42);
  const _qinRot = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.28, 0.14, -0.04));
  const _tmpQ = new THREE.Quaternion();

  function clear() {
    if (!built) return;
    root.remove(built.group);
    built.group.traverse((o) => {
      if (o.isMesh) {
        o.geometry?.dispose();
        o.material?.dispose?.();
      }
    });
    built = null;
  }

  function setWeapon(id) {
    const next = BUILDERS[id] ? id : 'none';
    if (next === currentId) return;
    clear();
    currentId = next;
    if (next !== 'none') {
      built = BUILDERS[next]();
      built.group.traverse((o) => {
        if (o.isMesh && !o.material?.blending) {
          o.castShadow = true;
          o.receiveShadow = true;
        }
      });
      root.add(built.group);
    }
  }

  function setStance(s) {
    stance = s === 'float' ? 'float' : 'hand';
  }

  function update(t) {
    if (!built) return;
    const isFloat = stance === 'float' || built.alwaysFloat;
    const boneIdx = isFloat ? B.chest : B.foreR;
    const mat = worldBones[boneIdx];
    if (!mat) return;
    mat.decompose(_pos, _quat, _scale);

    if (built.alwaysFloat) {
      // Guqin floats gracefully beside right waist/ribcage with serene breathing bob
      const off = _qinOffset.clone().applyQuaternion(_quat);
      root.position.copy(_pos).add(off);
      root.position.y += Math.sin(t * 1.9) * 0.026;
      _tmpQ.copy(_quat).multiply(_qinRot);
      root.quaternion.copy(_tmpQ);
    } else if (isFloat) {
      // Sovereign Ngự Khí Hover behind/beside right shoulder
      const off = _floatOffset.clone().applyQuaternion(_quat);
      root.position.copy(_pos).add(off);
      root.position.y += Math.sin(t * 2.1) * 0.036;
      _tmpQ.copy(_quat).multiply(_floatRot);
      root.quaternion.copy(_tmpQ);
      root.rotateZ(Math.sin(t * 1.3) * 0.045);
    } else {
      // Held naturally in right hand (end of foreR)
      const off = _handOffset.clone().applyQuaternion(_quat);
      root.position.copy(_pos).add(off);
      _tmpQ.copy(_quat).multiply(_handRot);
      root.quaternion.copy(_tmpQ);
    }

    for (const fn of built.anims) fn(t);
  }

  return {
    root,
    setWeapon,
    setStance,
    getWeapon: () => currentId,
    getStance: () => stance,
    update,
    dispose: clear,
  };
}
