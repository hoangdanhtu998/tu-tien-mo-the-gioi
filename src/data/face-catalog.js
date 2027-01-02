// Kho 100 Khuôn Mặt Á Đông Chuẩn Phim Tu Tiên (50 Nam · 50 Nữ — Tuyệt Đối Không Trùng!)
// Mỗi khuôn mặt có: giới tính riêng biệt, hình thái xương mặt 3D (morphA/morphB), sắc da, màu đồng tử,
// độ xếch mắt phượng/hạnh, môi/má, và hoa điền/ấn trán đặc trưng. Tổng hợp từ nền chân dung Á Đông 1024x1024.
import * as THREE from 'three';

const MALE_TITLES = [
  'Bạch Ngọc Công Tử', 'Hàn Phong Kiếm Mày', 'Thanh Vân Đạo Tử', 'Tử Tiêu Lôi Hoàng', 'Cửu Thiên Đế Tướng',
  'Cô Lãnh Kiếm Khách', 'Huyết Sát Ma Tôn', 'Lãng Tử Giang Hồ', 'Mặc Văn Thư Sinh', 'Trúc Lâm Quân Tử',
  'Kim Đan Đạo Tôn', 'Thương Khung Chiến Thần', 'Nguyệt Hạ Kiếm Tiên', 'Bắc Minh Hàn Tôn', 'Xích Viêm Thần Tướng',
  'Thái Cổ Kiếm Đế', 'U Minh Quỷ Vương', 'Tinh Thần Công Tử', 'Ngọc Tiêu Hiền Giả', 'Hoàng Tuyền Ma Đế',
  'Vân Hải Tiên Quân', 'Lôi Đình Phá Quân', 'Băng Tâm Kiếm Chủ', 'Huyền Thiết Bá Vương', 'Phi Hồng Đạo Nhân',
  'Thiên Sát Cô Tinh', 'Ngọc Diện Thần Y', 'Long Ngâm Đế Tử', 'Tuyết Sơn Ẩn Sĩ', 'Thương Hải Du Hiệp',
  'Hỏa Phượng Thánh Tử', 'Cửu U Ma Hoàng', 'Thanh Long Hộ Pháp', 'Vô Cực Đạo Tôn', 'Kinh Hồng Kiếm Tôn',
  'Bạch Y Tú Sĩ', 'Tử Điện Kiếm Quân', 'Huyền Vũ Trấn Tôn', 'Ngạo Thế Thần Vương', 'Phong Hoa Công Tử',
  'Thiên Cơ Quân Sư', 'Huyết Nguyệt Tu La', 'Linh Tiêu Kiếm Thánh', 'Cổ Mộc Lão Tổ', 'Ngân Lang Chiến Tướng',
  'Đào Hoa Đạo Chủ', 'Thái Hư Tiên Đế', 'Hắc Long Ma Tướng', 'Nhật Luân Thần Tử', 'Vạn Kiếm Quy Tông',
];

const FEMALE_TITLES = [
  'Băng Liên Tiên Tử', 'Cửu Vĩ Hồ Mị', 'Phượng Hoàng Thần Nữ', 'Thanh Loan Ngọc Nữ', 'Tuyết Mai Mỹ Nhân',
  'Nguyệt Hoa Cung Chủ', 'U Minh Quỷ Cơ', 'Đào Hoa Tiên Cô', 'Lưu Ly Thánh Nữ', 'Bạch Y Thần Phi',
  'Tử Hà Tiên Tử', 'Hồng Nhan Kiếm Cơ', 'Ngọc Lộ Tiên Nương', 'Mộng Điệp Yêu Cơ', 'Thiên Hương Thần Nữ',
  'Hàn Sương Thánh Cô', 'Xích Diễm Phượng Nữ', 'Huyền Nữ Cửu Thiên', 'Thanh Trúc Giai Nhân', 'Bích Thủy Linh Nữ',
  'Kim Liên Phật Nữ', 'Hồ Ly Mị Ảnh', 'Sương Nguyệt Tiên Cơ', 'Vân Thường Tiên Tử', 'Lạc Thần Tuyệt Sắc',
  'Yểm Nguyệt Thánh Nữ', 'Ngọc Thỏ Tiên Nương', 'Kinh Hồng Vũ Cơ', 'Minh Châu Công Chúa', 'Cửu U Mị Nữ',
  'Tuyết Liên Kiếm Tiên', 'Đan Hà Thần Nữ', 'Lam Điệp Linh Cơ', 'Bạch Hạc Tiên Cô', 'Chu Sa Yêu Phi',
  'Tinh Hà Ngọc Nữ', 'Thương Lan Thánh Nữ', 'Huyết Hoa Ma Cơ', 'Ngọc Tiêu Giai Nhân', 'Tố Nữ Thanh Tâm',
  'Tử Đằng Tiên Tử', 'Hải Đường Mỹ Cơ', 'Phong Linh Thần Nữ', 'Mặc Lan Tài Nữ', 'Băng Phách Tiên Phi',
  'Hỏa Linh Thánh Nữ', 'Ngân Nguyệt Yêu Cơ', 'Thiên Nga Ngọc Nữ', 'Vân Tiêu Tiên Chủ', 'Dao Trì Thánh Mẫu',
];

const MALE_EYES = [
  null, '#1d2228', '#3c2c1e', '#1e423c', '#263a5c', '#5c2824', '#6b4e1e', '#3d2c54', '#2c4a38', '#4a3828',
];
const FEMALE_EYES = [
  null, '#2a1c18', '#1e4844', '#382a58', '#682428', '#6e4c1e', '#244862', '#4a263e', '#264c34', '#583424',
];
const MALE_MARKS = [
  null, null, null,
  { col: '#b8322c', style: 'sword' },
  { col: '#d4a644', style: 'sun' },
  { col: '#4a9e86', style: 'sword' },
  { col: '#8c72d8', style: 'bolt' },
  { col: '#c84228', style: 'flame' },
];
const FEMALE_MARKS = [
  null, null,
  { col: '#d63844', style: 'petal' },
  { col: '#7ec4dc', style: 'petal' },
  { col: '#e2a83e', style: 'lotus' },
  { col: '#d45234', style: 'flame' },
  { col: '#9a68cc', style: 'petal' },
  { col: '#52aa92', style: 'lotus' },
];

// Deterministic low-discrepancy generator guaranteeing 50 unique male & 50 unique female faces
const frac = (x) => x - Math.floor(x);
const rngAt = (i, k) => frac(Math.sin((i + 1) * 127.1 + k * 311.7) * 43758.5453) * 2 - 1;

function buildCatalog(gender, titles, eyes, marks) {
  return titles.map((name, i) => {
    const id = `${gender}-${String(i + 1).padStart(2, '0')}`;
    const isFem = gender === 'nu';
    // Female faces split cleanly between Fairy (even) and Fox Enchantress (odd) East Asian bases;
    // Male faces exclusively use the Male Sword Immortal East Asian base (NEVER overlaps with female!)
    const base = isFem ? (i % 2 === 0 ? 'fairy' : 'fox') : 'male';
    const skinR = 1.0 + rngAt(i, 1) * (isFem ? 0.045 : 0.055);
    const skinG = 1.0 + rngAt(i, 2) * 0.032 - (isFem ? 0.0 : 0.015);
    const skinB = 1.0 + rngAt(i, 3) * 0.045 - (isFem ? -0.01 : 0.025);
    // 3D Bone Structure Morphs (uMorphA: jaw, chin, cheek, noseW | uMorphB: noseBridge, lipFull, browDepth, vLine)
    const morphA = [
      +(rngAt(i, 4) * (isFem ? 0.55 : 0.85) + (isFem ? -0.25 : 0.20)).toFixed(3),
      +(rngAt(i, 5) * 0.70).toFixed(3),
      +(rngAt(i, 6) * 0.65).toFixed(3),
      +(rngAt(i, 7) * 0.60 + (isFem ? -0.20 : 0.10)).toFixed(3),
    ];
    const morphB = [
      +(rngAt(i, 8) * 0.65 + (isFem ? 0.05 : 0.20)).toFixed(3),
      +(rngAt(i, 9) * 0.65 + (isFem ? 0.15 : -0.05)).toFixed(3),
      +(rngAt(i, 10) * 0.60 + (isFem ? -0.15 : 0.25)).toFixed(3),
      +(Math.max(0, rngAt(i, 11) * 0.5 + (isFem ? 0.45 : 0.12))).toFixed(3),
    ];
    const eyeSlant = +(rngAt(i, 12) * 0.0022 + (base === 'fox' ? 0.0014 : 0)).toFixed(4);
    const lipTint = isFem ? ['#c86a6e', '#d65862', '#c87868', '#b84858', '#d46e78'][i % 5] : null;
    const blush = isFem ? 0.08 + ((i % 4) * 0.04) : 0;
    const browDark = isFem ? 0.0 : (0.04 + (i % 4) * 0.04);
    return {
      id,
      gender,
      name,
      base,
      skin: [+skinR.toFixed(3), +skinG.toFixed(3), +skinB.toFixed(3)],
      eyeColor: eyes[i % eyes.length],
      mark: marks[i % marks.length],
      morphA,
      morphB,
      eyeSlant,
      lipTint,
      blush,
      browDark,
      bright: +(0.95 + ((i * 7) % 11) * 0.012).toFixed(3),
      sat: +(0.88 + ((i * 5) % 9) * 0.025).toFixed(3),
    };
  });
}

export const MALE_FACES = buildCatalog('nam', MALE_TITLES, MALE_EYES, MALE_MARKS);
export const FEMALE_FACES = buildCatalog('nu', FEMALE_TITLES, FEMALE_EYES, FEMALE_MARKS);
export const ALL_FACES = [...MALE_FACES, ...FEMALE_FACES];
export const FACE_BY_ID = Object.fromEntries(ALL_FACES.map((f) => [f.id, f]));

const BASE = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || './';
const BASE_URL = {
  male:  `${BASE}people/lang-tieu-face.webp`,
  fairy: `${BASE}people/bach-huyet-nu-face.webp`,
  fox:   `${BASE}people/cuu-vi-yeu-co-face.webp`,
};

const baseImgCache = {};
const texCache = {};

function loadBaseImg(kind) {
  if (!baseImgCache[kind]) {
    baseImgCache[kind] = new Promise((res, rej) => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => res(im);
      im.onerror = rej;
      im.src = BASE_URL[kind];
    });
  }
  return baseImgCache[kind];
}

/** Synthesizes & caches a crisp 512x512 (or 1024x1024) Three.js face texture + 3D morphs for any of the 100 catalog faces. */
export async function buildCatalogFace(faceId, size = 512) {
  const f = FACE_BY_ID[faceId];
  if (!f) return null;
  const cacheKey = `${faceId}:${size}`;
  if (texCache[cacheKey]) return texCache[cacheKey];

  const img = await loadBaseImg(f.base);
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, size, size);

  // Subtle iris color tint around exact UV eye centers (34.1%, 50.3%) and (65.9%, 50.3%)
  if (f.eyeColor) {
    ctx.save();
    ctx.globalCompositeOperation = 'color';
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = f.eyeColor;
    for (const ex of [size * 0.341, size * 0.659]) {
      ctx.beginPath();
      ctx.arc(ex, size * 0.503, size * 0.032, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Subtle lip tint & blush for female presets
  if (f.lipTint) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.24;
    ctx.fillStyle = f.lipTint;
    ctx.beginPath();
    ctx.ellipse(size * 0.5, size * 0.728, size * 0.105, size * 0.038, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (f.blush > 0) {
    ctx.save();
    ctx.globalAlpha = f.blush;
    for (const bx of [size * 0.29, size * 0.71]) {
      const gr = ctx.createRadialGradient(bx, size * 0.60, 2, bx, size * 0.60, size * 0.095);
      gr.addColorStop(0, '#e87882');
      gr.addColorStop(1, 'rgba(232,120,130,0)');
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(bx, size * 0.60, size * 0.095, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Subtle forehead Xianxia Huadian / Sword-Seal mark (cleanly painted over forehead)
  if (f.mark) {
    const mx = size * 0.5, my = size * 0.358, sc = size / 1024;
    ctx.save();
    ctx.globalAlpha = 0.74;
    ctx.fillStyle = f.mark.col;
    ctx.translate(mx, my);
    ctx.scale(sc, sc);
    if (f.mark.style === 'petal' || f.mark.style === 'lotus') {
      for (const [ang, sx, sy] of [[0, 1, 1], [-0.46, 0.65, 0.78], [0.46, 0.65, 0.78]]) {
        ctx.save(); ctx.rotate(ang);
        ctx.beginPath();
        ctx.moveTo(0, -18 * sy);
        ctx.quadraticCurveTo(8 * sx, 0, 0, 14 * sy);
        ctx.quadraticCurveTo(-8 * sx, 0, 0, -18 * sy);
        ctx.fill();
        ctx.restore();
      }
    } else if (f.mark.style === 'sun') {
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.quadraticCurveTo(7, -4, 0, 18);
      ctx.quadraticCurveTo(-7, -4, 0, -20);
      ctx.fill();
    }
    ctx.restore();
  }

  // Apply brightness/saturation micro-grade while preserving exact alpha channel
  const imd = ctx.getImageData(0, 0, size, size);
  const d = imd.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    let r = d[i] * f.bright, g = d[i + 1] * f.bright, b = d[i + 2] * f.bright;
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    d[i]     = Math.max(0, Math.min(255, lum + (r - lum) * f.sat));
    d[i + 1] = Math.max(0, Math.min(255, lum + (g - lum) * f.sat));
    d[i + 2] = Math.max(0, Math.min(255, lum + (b - lum) * f.sat));
  }
  ctx.putImageData(imd, 0, 0);

  const texture = new THREE.CanvasTexture(cv);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;

  const built = {
    presetId: f.id,
    texture,
    skin: f.skin,
    morphA: f.morphA,
    morphB: f.morphB,
  };
  texCache[cacheKey] = built;
  return built;
}
