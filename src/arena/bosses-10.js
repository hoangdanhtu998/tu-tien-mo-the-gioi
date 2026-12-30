import { relicKit, pi, sin, cos } from './relic-kit.js';

const TAU = Math.PI * 2;

export const BOSS_CATALOG = [
  { id: 5,  name: 'Huyền Thiết Chiến Khôi', height: 3.1, r: 0.95, mass: 1.9, hp: 460 },
  { id: 6,  name: 'Bạch Cốt Ma Tôn',        height: 3.0, r: 0.90, mass: 1.6, hp: 420 },
  { id: 7,  name: 'Cửu Vĩ Huyết Hồ',        height: 2.4, r: 0.95, mass: 1.35, hp: 390 },
  { id: 8,  name: 'Thiên Lôi Cự Viên',      height: 3.2, r: 1.05, mass: 2.1, hp: 500 },
  { id: 9,  name: 'Huyết Sát Tu La',        height: 3.1, r: 0.95, mass: 1.85, hp: 480 },
  { id: 10, name: 'Cổ Đồng Cự Nhân',        height: 3.4, r: 1.10, mass: 2.4, hp: 540 },
  { id: 11, name: 'Hắc Dực Ma Bằng',        height: 3.2, r: 1.00, mass: 1.5, hp: 440 },
  { id: 12, name: 'U Minh Chu Vương',       height: 2.5, r: 1.15, mass: 1.9, hp: 470 },
  { id: 13, name: 'Vạn Kiếm Ma Tôn',        height: 3.0, r: 0.92, mass: 1.7, hp: 460 },
  { id: 14, name: 'Thôn Thiên Ma Long',     height: 3.5, r: 1.15, mass: 2.3, hp: 560 },
];

// Shared weathered dark-fantasy palette (zero neon AI cyan/green!)
const P = {
  iron:    '*#222428',
  basalt:  '*#2a2826',
  slate:   '*#3c3a36',
  bronze:  '+#7a5e39',
  gold:    '+#a88244',
  bone:    '^#c8bda4',
  crimson: '~#6e1b18',
  cloak:   '~#2c1f1d',
  cloth:   '~#3e3832',
  ember:   '!#e06e24',
  eye:     '!#ffb854',
  blood:   '!#c92b1e',
};

function heavyLegs(k, spread = 0.44, h = 1.15, mat = P.iron, trim = P.bronze) {
  for (const s of [-1, 1]) {
    const j = s < 0 ? 1 : 2;
    k.line(mat, [[s * spread, 0.08, 0.06, 0.22], [s * spread, h * 0.52, 0.08, 0.24], [s * (spread * 0.85), h, 0, 0.28]], j, 8, 10, [0, 1, 0]);
    k.bead(trim, s * spread, h * 0.52, 0.22, 0.16, 0.22, 0.12, j);
    k.bead(mat, s * spread, 0.12, 0.18, 0.20, 0.12, 0.30, j);
  }
}

// 5. Huyền Thiết Chiến Khôi — Colossal Armored War-Golem Shogun
function warShogun(k, low) {
  heavyLegs(k, 0.48, 1.25, P.iron, P.bronze);
  // Massive lamellar torso + waist tassets
  k.line(P.iron, [[0, 1.18, 0, 0.56, 0.38], [0, 1.78, 0.04, 0.72, 0.48], [0, 2.28, 0.02, 0.62, 0.42]], 0, 12, 12, [0, 1, 0]);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    k.bead(i % 2 ? P.bronze : P.iron, cos(a) * 0.56, 1.18, sin(a) * 0.44, 0.26, 0.34, 0.12, 0);
  }
  k.bead(P.ember, 0, 1.88, 0.48, 0.16, 0.22, 0.10, 0);
  // Giant layered pauldrons + arms
  for (const s of [-1, 1]) {
    const j = s < 0 ? 3 : 4;
    k.bead(P.bronze, s * 0.92, 2.24, 0, 0.44, 0.28, 0.46, j);
    k.bead(P.iron, s * 1.02, 1.98, 0, 0.36, 0.24, 0.40, j);
    k.line(P.iron, [[s * 0.96, 2.02, 0, 0.22], [s * 1.08, 1.48, 0.18, 0.19], [s * 1.02, 1.10, 0.44, 0.16]], j, 8, 8, [0, 1, 0]);
  }
  // Horned demon-warlord helmet
  k.bead(P.iron, 0, 2.66, 0.04, 0.34, 0.36, 0.36, 0);
  k.bead(P.eye, -0.11, 2.66, 0.36, 0.06, 0.03, 0.04, 0);
  k.bead(P.eye,  0.11, 2.66, 0.36, 0.06, 0.03, 0.04, 0);
  for (const s of [-1, 1]) {
    k.line(P.gold, [[s * 0.22, 2.86, 0.12, 0.06], [s * 0.56, 3.16, 0.16, 0.04], [s * 0.72, 3.48, 0.06, 0.006]], 0, 6, 8, [1, 0, 0]);
  }
  // Colossal 3.4m serrated black-iron Greatsword in right hand (joint 4)
  k.line(P.bronze, [[1.02, 0.65, 0.46, 0.055], [1.02, 1.42, 0.46, 0.055]], 4, 6, 6, [0, 1, 0]);
  k.bead(P.gold, 1.02, 1.42, 0.46, 0.34, 0.08, 0.12, 4);
  k.line(P.iron, [[1.02, 1.46, 0.46, 0.18, 0.05], [1.06, 2.85, 0.58, 0.22, 0.05], [1.10, 3.85, 0.68, 0.02, 0.01]], 4, 4, 12, [0, 1, 0]);
  k.line(P.ember, [[1.02, 1.56, 0.50, 0.03], [1.08, 3.45, 0.64, 0.01]], 4, 4, 8, [0, 1, 0]);
  // Spiked tower shield on left arm (joint 3)
  k.bead(P.iron, -1.24, 1.42, 0.38, 0.12, 0.88, 0.52, 3);
  k.bead(P.bronze, -1.32, 1.42, 0.38, 0.08, 0.32, 0.28, 3);
  // Twin war banners rising behind back
  for (const s of [-1, 1]) {
    k.line(P.bronze, [[s * 0.42, 2.1, -0.45, 0.04], [s * 0.65, 3.65, -0.68, 0.025]], 5, 5, 8, [0, 1, 0]);
    k.panel(P.crimson, (u, v) => [s * (0.48 + u * 0.42 + v * 0.18), 3.60 - v * 1.65, -0.68 - 0.12 * sin(v * 5)], low ? 3 : 6, low ? 6 : 10, 5);
  }
}

// 6. Bạch Cốt Ma Tôn — Ancient Bone-Throne Lich Emperor
function boneEmperor(k, low) {
  // Tall tattered funeral robes hovering slightly above ground
  k.line(P.cloak, [[0, 0.16, -0.05, 0.72, 0.58], [0, 1.05, 0, 0.44, 0.36], [0, 1.98, 0.04, 0.52, 0.36]], 0, 12, 14, [0, 1, 0]);
  // Exposed ribcage & spine armor
  for (let i = 0; i < 5; i++) {
    const y = 1.38 + i * 0.16;
    for (const s of [-1, 1]) {
      k.line(P.bone, [[0, y, -0.22, 0.045], [s * 0.44, y - 0.03, 0.05, 0.04], [s * 0.16, y - 0.06, 0.38, 0.02]], 0, 5, 7, [0, 1, 0]);
    }
  }
  k.bead(P.blood, 0, 1.72, 0.18, 0.16, 0.24, 0.16, 0);
  // Horned skeletal crown & skull face
  k.bead(P.bone, 0, 2.48, 0.06, 0.26, 0.32, 0.28, 0);
  k.bead(P.blood, -0.09, 2.50, 0.31, 0.05, 0.04, 0.04, 0);
  k.bead(P.blood,  0.09, 2.50, 0.31, 0.05, 0.04, 0.04, 0);
  // Giant halo of 12 radiating bone spires behind head
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    k.line(i % 2 ? P.bone : P.bronze, [
      [cos(a) * 0.46, 2.35 + sin(a) * 0.46, -0.36, 0.065],
      [cos(a) * 1.38, 2.35 + sin(a) * 1.38, -0.44, 0.008],
    ], 0, 5, 6, [0, 0, 1]);
  }
  // Skeletal arms + 3.2m Ritual Soul-Halberd
  for (const s of [-1, 1]) {
    const j = s < 0 ? 3 : 4;
    k.bead(P.bone, s * 0.72, 2.15, 0, 0.30, 0.20, 0.28, j);
    k.line(P.bone, [[s * 0.72, 2.02, 0, 0.10], [s * 0.92, 1.45, 0.28, 0.08], [s * 0.85, 1.25, 0.56, 0.07]], j, 6, 8, [0, 1, 0]);
  }
  k.line(P.iron, [[0.86, 0.12, 0.58, 0.05], [0.86, 3.35, 0.58, 0.045]], 4, 6, 12, [0, 1, 0]);
  k.line(P.bone, [[0.86, 2.65, 0.58, 0.08], [1.42, 2.95, 0.58, 0.12], [1.18, 3.55, 0.58, 0.01]], 4, 5, 8, [0, 0, 1]);
  k.bead(P.ember, 0.86, 2.55, 0.58, 0.12, 0.18, 0.12, 4);
}

// 7. Cửu Vĩ Huyết Hồ — Nine-Tailed Crimson Demon Fox (4.2m wide fan!)
function nineTailFox(k, low) {
  // Sleek predatory quadruped torso
  k.line(P.crimson, [[0, 0.95, -0.95, 0.36, 0.32], [0, 1.08, -0.15, 0.44, 0.38], [0, 1.18, 0.65, 0.40, 0.36]], 0, 10, 14, [1, 0, 0]);
  // Layered bone-bronze shoulder collar
  k.bead(P.bone, 0, 1.32, 0.68, 0.46, 0.24, 0.38, 0);
  // Fierce fox head, pointed ears & glowing eyes
  k.bead(P.crimson, 0, 1.56, 1.04, 0.26, 0.24, 0.34, 3);
  k.line(P.bone, [[0, 1.52, 1.24, 0.16], [0, 1.44, 1.62, 0.04]], 3, 7, 6, [1, 0, 0]);
  for (const s of [-1, 1]) {
    k.bead(P.eye, s * 0.14, 1.62, 1.24, 0.05, 0.03, 0.04, 3);
    k.line(P.crimson, [[s * 0.18, 1.72, 0.96, 0.09], [s * 0.36, 2.22, 0.82, 0.01]], 3, 5, 6, [0, 1, 0]);
    // 4 agile clawed legs
    k.line(P.iron, [[s * 0.38, 1.02, 0.56, 0.13], [s * 0.44, 0.52, 0.68, 0.10], [s * 0.42, 0.08, 0.78, 0.12]], s < 0 ? 1 : 2, 6, 8, [0, 1, 0]);
    k.line(P.iron, [[s * 0.36, 0.94, -0.78, 0.14], [s * 0.42, 0.46, -0.96, 0.10], [s * 0.40, 0.08, -0.82, 0.12]], s < 0 ? 2 : 1, 6, 8, [0, 1, 0]);
  }
  // 9 MASSIVE fanning demon tails arching high behind back!
  for (let i = 0; i < 9; i++) {
    const f = (i - 4) / 4; // -1..1
    const spreadX = f * 2.15;
    const peakY = 2.45 - Math.abs(f) * 0.65;
    const mat = i % 2 ? P.crimson : P.bone;
    k.line(mat, [
      [0, 0.98, -0.98, 0.14],
      [spreadX * 0.45, 1.55, -1.48, 0.22],
      [spreadX * 0.85, peakY, -1.72, 0.24],
      [spreadX * 1.08, peakY + 0.35, -1.35, 0.03],
    ], 5, low ? 6 : 9, low ? 10 : 14, [0, 1, 0]);
  }
}

// 8. Thiên Lôi Cự Viên — Giant Demon Ape King (Wukong Boss!)
function demonApeKing(k, low) {
  heavyLegs(k, 0.56, 1.05, P.basalt, P.bronze);
  // Hulking hunched gorilla torso + bronze war-chestplate
  k.line(P.basalt, [[0, 1.02, -0.10, 0.64, 0.52], [0, 1.72, 0.12, 0.88, 0.68], [0, 2.38, 0.24, 0.74, 0.56]], 0, 12, 12, [0, 1, 0]);
  k.bead(P.bronze, 0, 1.88, 0.58, 0.56, 0.44, 0.24, 0);
  // Massive grounded ape arms with iron shackles
  for (const s of [-1, 1]) {
    const j = s < 0 ? 3 : 4;
    k.bead(P.bronze, s * 1.02, 2.28, 0.18, 0.44, 0.36, 0.44, j);
    k.line(P.basalt, [[s * 1.04, 2.12, 0.18, 0.30], [s * 1.24, 1.32, 0.34, 0.26], [s * 1.12, 0.52, 0.56, 0.28]], j, 8, 10, [0, 1, 0]);
    k.bead(P.iron, s * 1.12, 0.42, 0.58, 0.32, 0.26, 0.34, j);
  }
  // Fierce fanged ape head + broken golden crown + twin 1.8m sweeping plumes
  k.bead(P.basalt, 0, 2.68, 0.44, 0.38, 0.38, 0.40, 0);
  k.bead(P.bone, 0, 2.52, 0.76, 0.24, 0.18, 0.18, 0);
  k.bead(P.eye, -0.14, 2.74, 0.78, 0.06, 0.04, 0.04, 0);
  k.bead(P.eye,  0.14, 2.74, 0.78, 0.06, 0.04, 0.04, 0);
  k.bead(P.gold, 0, 2.94, 0.44, 0.36, 0.08, 0.36, 0);
  for (const s of [-1, 1]) {
    k.line(P.crimson, [[s * 0.24, 2.96, 0.36, 0.04], [s * 0.85, 3.55, -0.25, 0.03], [s * 1.45, 3.35, -1.15, 0.008]], 5, 5, 10, [0, 1, 0]);
  }
  // Colossal 3.8m Iron-Bound War Pillar (Thiết Bổng) angled across right shoulder!
  k.line(P.iron, [[0.62, 0.45, 0.72, 0.16], [1.48, 3.85, -0.68, 0.17]], 4, 10, 14, [0, 1, 0]);
  k.bead(P.gold, 0.76, 0.98, 0.50, 0.22, 0.18, 0.22, 4);
  k.bead(P.gold, 1.36, 3.38, -0.48, 0.23, 0.18, 0.23, 4);
}

// 9. Huyết Sát Tu La — Four-Armed Crimson Asura Warlord
function asuraWarlord(k, low) {
  heavyLegs(k, 0.46, 1.22, P.iron, P.crimson);
  k.line(P.iron, [[0, 1.18, 0, 0.50, 0.36], [0, 1.88, 0.04, 0.66, 0.44], [0, 2.34, 0.02, 0.56, 0.38]], 0, 10, 12, [0, 1, 0]);
  // 4 armored arms — upper pair holds huge curved Dao blades, lower pair holds war-axes!
  for (const s of [-1, 1]) {
    const j = s < 0 ? 3 : 4;
    // Upper arm + curved giant Odachi/Dao
    k.line(P.crimson, [[s * 0.64, 2.24, 0, 0.18], [s * 1.18, 2.42, 0.22, 0.15], [s * 1.48, 2.18, 0.46, 0.13]], j, 7, 8, [0, 1, 0]);
    k.line(P.iron, [[s * 1.48, 2.12, 0.46, 0.10, 0.03], [s * 1.85, 3.15, 0.55, 0.14, 0.03], [s * 1.42, 3.88, 0.65, 0.01, 0.01]], j, 4, 10, [0, 1, 0]);
    // Lower arm + jagged war-axe
    k.line(P.iron, [[s * 0.58, 1.78, 0, 0.16], [s * 1.05, 1.44, 0.26, 0.14], [s * 1.24, 1.18, 0.52, 0.12]], j, 7, 8, [0, 1, 0]);
    k.line(P.bronze, [[s * 1.24, 0.72, 0.52, 0.045], [s * 1.24, 1.82, 0.52, 0.045]], j, 5, 6, [0, 1, 0]);
    k.bead(P.crimson, s * 1.42, 1.62, 0.54, 0.24, 0.34, 0.06, j);
  }
  // Fierce horned Asura mask
  k.bead(P.crimson, 0, 2.72, 0.06, 0.30, 0.34, 0.32, 0);
  k.bead(P.eye, -0.10, 2.74, 0.35, 0.05, 0.03, 0.03, 0);
  k.bead(P.eye,  0.10, 2.74, 0.35, 0.05, 0.03, 0.03, 0);
  for (const s of [-1, 1]) {
    k.line(P.bone, [[s * 0.20, 2.94, 0.06, 0.06], [s * 0.48, 3.32, -0.10, 0.01]], 0, 5, 7, [0, 1, 0]);
  }
  // Spiked wheel of forged iron blades behind back
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    k.line(i % 2 ? P.iron : P.bronze, [
      [cos(a) * 0.55, 2.18 + sin(a) * 0.55, -0.44, 0.08],
      [cos(a) * 1.45, 2.18 + sin(a) * 1.45, -0.48, 0.01],
    ], 5, 4, 6, [0, 0, 1]);
  }
}

// 10. Cổ Đồng Cự Nhân — Sanxingdui Ancient Bronze Colossus (3.4m tall!)
function bronzeColossus(k, low) {
  heavyLegs(k, 0.58, 1.38, P.bronze, P.iron);
  // Massive Ding-cauldron ritual bronze torso with glowing furnace chest grate
  k.line(P.bronze, [[0, 1.32, 0, 0.72, 0.56], [0, 2.02, 0, 0.92, 0.66], [0, 2.58, 0, 0.78, 0.56]], 0, 12, 12, [0, 1, 0]);
  k.bead(P.ember, 0, 1.98, 0.58, 0.36, 0.42, 0.14, 0);
  for (let i = -2; i <= 2; i++) {
    k.line(P.iron, [[i * 0.12, 1.56, 0.68, 0.025], [i * 0.12, 2.40, 0.68, 0.025]], 0, 4, 4, [0, 1, 0]);
  }
  // Iconic Sanxingdui protruding-eye bronze mask head + tall crown crest
  k.bead(P.bronze, 0, 2.98, 0.06, 0.52, 0.42, 0.38, 0);
  for (const s of [-1, 1]) {
    // Protruding bronze eye cylinders
    k.line(P.gold, [[s * 0.22, 3.04, 0.36, 0.08], [s * 0.34, 3.08, 0.66, 0.06]], 0, 7, 5, [1, 0, 0]);
    k.bead(P.eye, s * 0.34, 3.08, 0.68, 0.055, 0.055, 0.04, 0);
    // Huge wing-like bronze ears
    k.bead(P.bronze, s * 0.66, 2.98, 0.02, 0.22, 0.38, 0.08, 0);
    // Pillar bronze arms
    const j = s < 0 ? 3 : 4;
    k.line(P.bronze, [[s * 1.06, 2.42, 0, 0.28], [s * 1.18, 1.58, 0.18, 0.24], [s * 1.12, 0.92, 0.34, 0.24]], j, 8, 10, [0, 1, 0]);
  }
  k.line(P.gold, [[0, 3.36, 0.04, 0.24], [0, 3.92, 0.04, 0.04]], 0, 6, 8, [0, 1, 0]);
}

// 11. Hắc Dực Ma Bằng — Black-Winged Demon Roc (5.2m wingspan!)
function demonRoc(k, low) {
  // Taloned raptor legs + upright avian deity body
  for (const s of [-1, 1]) {
    const j = s < 0 ? 1 : 2;
    k.line(P.bronze, [[s * 0.36, 0.08, 0.18, 0.12], [s * 0.42, 0.64, -0.06, 0.14], [s * 0.34, 1.24, 0.08, 0.18]], j, 6, 8, [0, 1, 0]);
  }
  k.line(P.iron, [[0, 1.16, 0, 0.44, 0.38], [0, 1.94, 0.08, 0.54, 0.44], [0, 2.54, 0.14, 0.34, 0.32]], 0, 10, 12, [0, 1, 0]);
  // Hooked bronze beak & fierce avian head
  k.bead(P.iron, 0, 2.86, 0.22, 0.28, 0.30, 0.34, 0);
  k.line(P.gold, [[0, 2.84, 0.48, 0.14], [0, 2.74, 0.82, 0.06], [0, 2.54, 0.88, 0.01]], 0, 6, 8, [1, 0, 0]);
  k.bead(P.eye, -0.14, 2.90, 0.44, 0.05, 0.04, 0.04, 0);
  k.bead(P.eye,  0.14, 2.90, 0.44, 0.05, 0.04, 0.04, 0);
  // MASSIVE 5.2m multi-feather obsidian & bone wings (joints 3 & 4)
  for (const s of [-1, 1]) {
    const j = s < 0 ? 3 : 4;
    k.line(P.bone, [[s * 0.42, 2.22, -0.14, 0.14], [s * 1.48, 2.96, -0.34, 0.11], [s * 2.58, 2.68, -0.22, 0.05]], j, 6, 10, [0, 1, 0]);
    for (let f = 0; f < (low ? 5 : 8); f++) {
      const t = f / (low ? 4 : 7);
      const bx = s * (0.65 + t * 1.92), by = 2.42 + sin(t * pi) * 0.56;
      k.line(f % 3 === 0 ? P.bone : P.iron, [
        [bx, by, -0.28, 0.09],
        [bx + s * 0.24, by - 1.15 - (1 - t) * 0.35, -0.38, 0.015],
      ], j, 4, 6, [0, 0, 1]);
    }
  }
}

// 12. U Minh Chu Vương — Abyssal 8-Legged Demon Spider Empress (4.4m wide!)
function spiderEmpress(k, low) {
  // Huge bulbous spiked obsidian abdomen + bone shrine on top
  k.bead(P.basalt, 0, 1.38, -0.78, 0.92, 0.78, 1.12, 0);
  k.bead(P.bronze, 0, 2.12, -0.82, 0.48, 0.32, 0.52, 0);
  k.bead(P.blood, 0, 2.28, -0.82, 0.18, 0.26, 0.18, 0);
  // Cephalothorax + 6 glowing amber eyes + bronze mandibles
  k.bead(P.iron, 0, 1.04, 0.48, 0.56, 0.46, 0.62, 0);
  for (const [ex, ey] of [[-0.22, 1.18], [-0.10, 1.22], [0.10, 1.22], [0.22, 1.18], [-0.16, 1.08], [0.16, 1.08]]) {
    k.bead(P.eye, ex, ey, 1.02, 0.048, 0.042, 0.036, 0);
  }
  for (const s of [-1, 1]) {
    k.line(P.bronze, [[s * 0.22, 0.92, 0.96, 0.08], [s * 0.36, 0.74, 1.34, 0.05], [s * 0.16, 0.64, 1.48, 0.008]], s < 0 ? 3 : 4, 6, 8, [0, 1, 0]);
  }
  // 8 towering jagged spider legs arching high over the body!
  const zs = [0.68, 0.22, -0.24, -0.70];
  for (let i = 0; i < 4; i++) {
    for (const s of [-1, 1]) {
      const j = 12 + (i % 3) * 2 + (s > 0 ? 1 : 0);
      const z = zs[i];
      k.line(i % 2 ? P.iron : P.bone, [
        [s * 0.46, 1.04, z, 0.11],
        [s * 1.42, 2.08 + (i === 1 ? 0.32 : 0), z + (i < 2 ? 0.35 : -0.35), 0.09],
        [s * 2.15, 0.96, z + (i < 2 ? 0.65 : -0.65), 0.06],
        [s * 2.08, 0.06, z + (i < 2 ? 0.78 : -0.78), 0.02],
      ], j, 6, 10, [0, 1, 0]);
    }
  }
}

// 13. Vạn Kiếm Ma Tôn — Ten-Thousand-Sword Sovereign (14 Giant Iron Blades!)
function swordSovereign(k, low) {
  heavyLegs(k, 0.38, 1.18, P.iron, P.bronze);
  k.line(P.cloak, [[0, 0.22, -0.06, 0.66, 0.50], [0, 1.24, 0, 0.48, 0.36], [0, 2.12, 0.04, 0.54, 0.38]], 0, 10, 12, [0, 1, 0]);
  k.bead(P.bronze, 0, 2.58, 0.04, 0.26, 0.32, 0.28, 0);
  k.bead(P.eye, -0.09, 2.60, 0.30, 0.048, 0.03, 0.03, 0);
  k.bead(P.eye,  0.09, 2.60, 0.30, 0.048, 0.03, 0.03, 0);
  // Dual greatswords held in both hands
  for (const s of [-1, 1]) {
    const j = s < 0 ? 3 : 4;
    k.line(P.iron, [[s * 0.62, 2.06, 0, 0.14], [s * 0.88, 1.48, 0.24, 0.12], [s * 0.84, 1.22, 0.52, 0.11]], j, 6, 8, [0, 1, 0]);
    k.line(P.iron, [[s * 0.84, 1.22, 0.52, 0.09, 0.03], [s * 1.15, 2.75, 0.92, 0.015, 0.01]], j, 4, 10, [0, 1, 0]);
    k.bead(P.gold, s * 0.84, 1.26, 0.52, 0.24, 0.06, 0.08, j);
  }
  // COLOSSAL FAN OF 14 FORGED IRON SWORDS arrayed like metallic wings behind back!
  for (let i = 0; i < 14; i++) {
    const f = (i - 6.5) / 6.5; // -1..1
    const ang = f * 1.38;
    const bx = sin(ang) * 0.58, by = 1.98 + cos(ang) * 0.38;
    const tx = sin(ang) * 2.38, ty = 1.98 + cos(ang) * 1.88;
    k.line(i % 3 === 0 ? P.bronze : P.iron, [[bx, by, -0.44, 0.08, 0.025], [tx, ty, -0.58, 0.012, 0.01]], 5, 4, 8, [0, 0, 1]);
    k.bead(P.gold, bx + sin(ang) * 0.22, by + cos(ang) * 0.18, -0.46, 0.14, 0.05, 0.05, 5);
  }
}

// 14. Thôn Thiên Ma Long — Heaven-Devouring Obsidian-Bronze Elder Dragon (3.5m tall!)
function elderDragon(k, low) {
  heavyLegs(k, 0.62, 1.12, P.basalt, P.bone);
  // Massive rearing basalt dragon torso + glowing ember chest fissures
  k.line(P.basalt, [[0, 1.05, -0.25, 0.72, 0.62], [0, 1.88, 0.06, 0.84, 0.68], [0, 2.68, 0.28, 0.52, 0.46], [0, 3.18, 0.58, 0.36, 0.34]], 0, 12, 14, [0, 1, 0]);
  k.bead(P.ember, 0, 1.98, 0.64, 0.32, 0.44, 0.16, 0);
  // Huge horned dragon skull with open fanged jaw
  k.bead(P.basalt, 0, 3.22, 0.82, 0.38, 0.26, 0.48, 3);
  k.line(P.bone, [[0, 2.94, 0.86, 0.22], [0, 2.86, 1.28, 0.10]], 3, 6, 6, [1, 0, 0]);
  for (const s of [-1, 1]) {
    k.bead(P.eye, s * 0.20, 3.30, 1.06, 0.065, 0.04, 0.05, 3);
    k.line(P.bone, [[s * 0.22, 3.42, 0.74, 0.09], [s * 0.56, 3.84, 0.34, 0.05], [s * 0.78, 4.18, -0.18, 0.008]], 3, 6, 9, [1, 0, 0]);
    // Broad jagged bat-dragon wings (4.8m span)
    const j = s < 0 ? 3 : 4;
    k.line(P.basalt, [[s * 0.62, 2.38, -0.18, 0.16], [s * 1.65, 3.25, -0.52, 0.12], [s * 2.48, 2.62, -0.34, 0.06]], j, 6, 10, [0, 1, 0]);
    k.panel(P.cloak, (u, v) => [s * (0.62 + u * 1.88), 2.35 + sin(u * pi) * 0.92 - v * 1.55, -0.22 - u * 0.28 - v * 0.15], low ? 5 : 8, low ? 4 : 6, j);
  }
  // Heavy spiked dragon tail curving back
  k.line(P.basalt, [[0, 0.96, -0.68, 0.34], [0.42, 0.65, -1.55, 0.24], [0.85, 0.42, -2.35, 0.12], [0.55, 0.85, -2.75, 0.02]], 5, 8, 12, [1, 0, 0]);
}

const BUILDERS = {
  5: warShogun,
  6: boneEmperor,
  7: nineTailFox,
  8: demonApeKing,
  9: asuraWarlord,
  10: bronzeColossus,
  11: demonRoc,
  12: spiderEmpress,
  13: swordSovereign,
  14: elderDragon,
};

export function sculptBoss10(id, low) {
  const fn = BUILDERS[id];
  if (!fn) return null;
  const k = relicKit(low);
  fn(k, low);
  return k.build();
}
