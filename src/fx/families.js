// The effect families, one per element. Each family is a few particle layers drawn by engine.js.
// Units: radius and height in cm, size in cm, life and delay in seconds, gravity in cm/s² (positive falls).
// A move's vfx names a family; when it is empty the sect's family is used. Stronger moves (dmg) get more particles.

const L = (motion, shape, color, endColor, count, size, glow, life, radius, height = 0, extra = {}) =>
  ({ motion, shape, color, endColor, count, size, glow, life, radius, height, ...extra });

export const FAMILY = {
  // Earth: slabs push up out of the ground, chips fly, dust hangs low.
  tho: { duration: 2.8, layers: [
    L('ground', 'spark', '#b8843c', '#4a2c12', 90, 1.4, 1.0, 1.1, 110),
    L('fountain', 'shard', '#8a6a44', '#3a2b1c', 22, 10, 0.3, 1.6, 40, 260, { gravity: 260, delay: 0.04 }),
    L('burst', 'shard', '#c4a573', '#6e5a40', 60, 5, 0.6, 1.3, 110, 140, { gravity: 650, delay: 0.06 }),
    L('drift', 'mist', '#5d4d3c', '#1e1914', 40, 26, 0.12, 2.2, 120, 60, { delay: 0.15 }),
  ] },
  // Water: a splash of droplets, a ring on the surface, a column that falls back, and a low mist.
  thuy: { duration: 2.8, layers: [
    L('burst', 'spark', '#bfe9ff', '#2a7fb8', 140, 2.2, 1.6, 1.2, 130, 90, { gravity: 980 }),
    L('ground', 'spark', '#8fd8ff', '#1b5f8c', 120, 1.8, 1.4, 1.2, 160),
    L('fountain', 'spark', '#d8f6ff', '#3a9fd6', 90, 2.4, 1.2, 1.4, 50, 240, { gravity: 900, delay: 0.1 }),
    L('drift', 'mist', '#7fb8d6', '#1d3d52', 35, 40, 0.1, 2.4, 150, 70, { delay: 0.2 }),
  ] },
  // Lightning: a bolt that flickers, forks, arcs and a white flash where it lands.
  loi: { duration: 2.4, layers: [
    L('bolt', 'spark', '#e4f7ff', '#4f7dff', 260, 6, 3.2, 0.9, 90, 260),
    L('bolt', 'spark', '#cdeeff', '#3c66e6', 180, 4, 2.6, 0.8, 100, 150, { delay: 0.1 }),
    L('bolt', 'spark', '#cdeeff', '#3c66e6', 180, 4, 2.6, 0.8, 100, 170, { delay: 0.16 }),
    L('arc', 'spark', '#eaf9ff', '#6a92ff', 260, 3.0, 2.0, 1.0, 150, 140, { delay: 0.05 }),
    L('nova', 'spark', '#ffffff', '#7fb0ff', 140, 6, 3.5, 0.9, 170, 8, { delay: 0.08 }),
    L('ground', 'spark', '#9fd4ff', '#2a4fb8', 160, 2.0, 1.8, 1.4, 150, 0, { delay: 0.1 }),
  ] },
  // Fire: a burst of flame, embers that rise, a ring of petals on the ground and a dark smoke.
  hoa: { duration: 2.8, layers: [
    L('burst', 'spark', '#ffd27a', '#c2410c', 150, 2.6, 2.0, 0.8, 120, 60, { gravity: 180 }),
    L('fountain', 'spark', '#ffb347', '#7a1d00', 110, 1.8, 1.6, 1.8, 60, 260, { gravity: 120, delay: 0.1 }),
    L('ground', 'petal', '#ff8a3d', '#8a2a00', 110, 4, 1.5, 1.2, 150),
    L('drift', 'mist', '#5a4a40', '#120c0a', 40, 46, 0.1, 2.6, 120, 100, { delay: 0.3 }),
  ] },
  // Puppets and spirit threads: gold threads gather and spin round the caster.
  'khoi-loi': { duration: 2.6, layers: [
    L('burst', 'spark', '#ffe9a8', '#8a6a2a', 140, 1.4, 2.0, 1.0, 150, 40, { gravity: 60 }),
    L('orbit', 'spark', '#f2d47a', '#6a4a1a', 120, 1.6, 1.4, 2.0, 140, 140),
    L('gather', 'spark', '#fff0c0', '#b08a3a', 90, 1.8, 1.8, 1.0, 180, 120, { delay: 0.25 }),
    L('ground', 'star', '#c9a24a', '#5a4418', 60, 2.0, 1.2, 1.2, 160),
  ] },
  // Illusion: a veil of moonlight turns round, a pale ring, petals drift up, and light is drawn in.
  'thoi-mien': { duration: 2.8, layers: [
    L('orbit', 'mist', '#b9a6ff', '#2a1f4a', 60, 44, 0.1, 2.4, 140, 120),
    L('nova', 'spark', '#e8dcff', '#5d3a9a', 130, 2.0, 1.5, 1.2, 160, 150),
    L('drift', 'petal', '#d8c8ff', '#3a2a6a', 90, 2.6, 1.3, 2.2, 150, 180),
    L('gather', 'spark', '#ffffff', '#8a7ad0', 80, 1.8, 1.6, 1.0, 170, 120, { delay: 0.2 }),
  ] },
  // Barrier: a shell of light, a ring of stone, walls that rise, and dust along the ground.
  tran: { duration: 2.8, layers: [
    L('wave', 'spark', '#cfd6dc', '#5a646c', 180, 2.2, 1.4, 1.4, 110, 120),
    L('ground', 'shard', '#aab3b8', '#4a5258', 120, 2.8, 1.3, 1.6, 190),
    L('nova', 'star', '#e6e0c8', '#7a7050', 90, 2.2, 1.4, 1.4, 160, 150, { delay: 0.1 }),
    L('drift', 'mist', '#8c8f8a', '#2e3230', 36, 44, 0.1, 2.6, 170, 60, { delay: 0.1 }),
  ] },
  // Mixed arts: three colours burst together, then a violet ring.
  'da-he': { duration: 2.6, layers: [
    L('burst', 'spark', '#ff6b6b', '#7a1a1a', 50, 2.2, 1.6, 1.2, 130, 90),
    L('burst', 'spark', '#ffd36b', '#7a5a1a', 50, 2.2, 1.6, 1.2, 130, 90),
    L('burst', 'spark', '#6be0ff', '#1a5a7a', 50, 2.2, 1.6, 1.2, 130, 90, { delay: 0.05 }),
    L('ground', 'spark', '#c79bff', '#4a1a7a', 80, 2.2, 1.4, 1.2, 150),
  ] },
  // Dark fire: a dark mist, violet flames that rise, a petal ring and cyan sparks.
  'lua-am': { duration: 3.0, layers: [
    L('drift', 'mist', '#2a1638', '#06040a', 50, 48, 0.12, 2.8, 130, 110),
    L('fountain', 'spark', '#b04cff', '#2a0a4a', 120, 2.0, 2.0, 1.5, 70, 230, { gravity: 80 }),
    L('ground', 'petal', '#7a2aa0', '#120520', 100, 3.2, 1.4, 1.4, 160),
    L('burst', 'spark', '#7fe8ff', '#1a3a4a', 40, 1.4, 1.2, 1.2, 110, 90, { delay: 0.12 }),
  ] },
  // Killing edge: star-shaped cold sparks, a sharp ring and a glint that circles.
  sat: { duration: 2.6, layers: [
    L('burst', 'star', '#f2f7ff', '#8a9ab0', 90, 2.6, 2.4, 1.0, 140, 60, { gravity: 120 }),
    L('nova', 'star', '#cfe0ff', '#4a5a7a', 110, 2.0, 1.6, 1.0, 170, 60),
    L('orbit', 'spark', '#ffffff', '#aabbd0', 80, 1.6, 1.8, 1.6, 120, 110),
    L('ground', 'star', '#9fb6d6', '#2a3a5a', 60, 2.0, 1.2, 1.2, 150),
  ] },
  // Blood: red drops burst and fall, a red mist, a dark ring on the ground.
  huyet: { duration: 2.8, layers: [
    L('burst', 'spark', '#ff4a4a', '#5a0a0a', 130, 2.8, 1.6, 1.2, 120, 110, { gravity: 900 }),
    L('rain', 'spark', '#c01c28', '#3a0408', 90, 2.4, 1.4, 1.8, 120, 220, { delay: 0.1 }),
    L('drift', 'mist', '#6a0c14', '#1a0204', 40, 42, 0.12, 2.4, 120, 60, { delay: 0.2 }),
    L('ground', 'petal', '#a0121c', '#2a0206', 80, 3.0, 1.2, 1.2, 150),
  ] },
  // Soul: pale wisps drift, a green orbit, lanterns rise, a ring on the ground.
  hon: { duration: 2.8, layers: [
    L('drift', 'mist', '#b8ffe4', '#2a6a58', 60, 46, 0.14, 2.6, 130, 180),
    L('orbit', 'spark', '#9ff5d0', '#1f5a48', 110, 2.0, 1.6, 2.0, 130, 150),
    L('fountain', 'spark', '#d4fff0', '#3a8a70', 80, 1.6, 1.6, 1.4, 60, 230, { gravity: 0 }),
    L('ground', 'spark', '#7fd8b8', '#1a4a3a', 80, 2.0, 1.3, 1.2, 150),
  ] },
  // Mixed (free cultivator): wind, stone chips, water splash and a dust ring.
  tan: { duration: 2.6, layers: [
    L('drift', 'petal', '#d0d8c8', '#4a5a48', 80, 2.0, 1.2, 2.0, 150, 120),
    L('burst', 'shard', '#a58256', '#4d3b28', 30, 5, 0.5, 1.2, 80, 120, { gravity: 500 }),
    L('burst', 'spark', '#9fd8f0', '#2a6a8a', 60, 2.0, 1.3, 1.2, 120, 80, { gravity: 800 }),
    L('ground', 'spark', '#cfc6a8', '#5a5238', 90, 2.0, 1.2, 1.2, 150),
  ] },
};

// Which family each sect uses, by its element (see src/data/sects.js).
export const SECT_FAMILY = {
  'mac-van-cac': 'thuy', 'tan-tu': 'tan', 'hoang-phong-coc': 'tho', 'thanh-hu-mon': 'thuy', 'cu-kiem-mon': 'loi', 'hoa-dao-o': 'hoa',
  'ngu-linh-tong': 'khoi-loi', 'yem-nguyet-tong': 'thoi-mien', 'thien-khuyet-bao': 'tran', 'that-huyen-mon': 'da-he',
  'ma-diem-mon': 'lua-am', 'thien-sat-tong': 'sat', 'huyet-sat-tong': 'huyet', 'quy-linh-mon': 'hon',
};

/** The family for one move: its own vfx if it names one, else the sect's. Particle counts grow with dmg (1..5). */
// A move's own variant: a fixed tint and size from its name, so two moves of one element look different.
const seedOf = (name = '') => [...name].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7);
const frac = (n) => ((n * 2654435761) >>> 0) / 4294967296;
const tint = (hex, m) => '#' + [1, 3, 5].map((i, c) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * m[c]))).toString(16).padStart(2, '0')).join('');

export function effectFor(sectId, move) {
  const base = FAMILY[move.vfx] ?? FAMILY[SECT_FAMILY[sectId]] ?? FAMILY.tan;
  const k = 0.8 + 0.1 * (move.dmg ?? 2), seed = seedOf(move.name);
  const m = [0, 1, 2].map((c) => 1 + 0.3 * (frac(seed + c * 977) - 0.5)), size = 0.9 + 0.25 * frac(seed + 4001);
  return { duration: base.duration, layers: base.layers.map((l) => ({
    ...l, count: Math.max(1, Math.round(l.count * k)), size: l.size * size,
    color: tint(l.color, m), endColor: tint(l.endColor ?? l.color, m),
  })) };
}
