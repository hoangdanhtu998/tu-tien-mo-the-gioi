// Long-Term Idle Cultivation Progression System (Phàm Nhân -> 7 Đại Cảnh Giới × 4 Tiểu Cảnh Giới)
// Design lock:
//   - Starts at Phàm Nhân (no spirit root; choose a sect to enter Luyện Khí Sơ kỳ).
//   - Each Major Realm has 4 sub-realms: Sơ kỳ -> Trung kỳ -> Hậu kỳ -> Viên mãn.
//   - Realm 1 (Luyện Khí) requires ~200 hours of base meditation (720,000 Tu Vi at 1/s base).
//   - Each subsequent Major Realm scales Tu Vi requirement by ×1.45.
//   - Background/offline meditation accumulates cleanly using real elapsed timestamps.

export const BASE_STAGE_HOURS = 200;
export const BASE_MEDITATION_PER_SEC = 1.0;
export const REALM_GROWTH_FACTOR = 1.45;
export const BASE_REALM_TU_VI = BASE_STAGE_HOURS * 3600 * BASE_MEDITATION_PER_SEC; // 720,000

export const SUB_REALMS = [
  { id: 'so',       name: 'Sơ kỳ',    weight: 0.20 },
  { id: 'trung',    name: 'Trung kỳ', weight: 0.24 },
  { id: 'hau',      name: 'Hậu kỳ',   weight: 0.26 },
  { id: 'vien-man', name: 'Viên mãn', weight: 0.30 },
];

export const MAJOR_REALMS = [
  { id: 'luyen-khi',  name: 'Luyện Khí',  visualLevel: 0, hpBase: 160,  mpBase: 100, stoneCost: 1 },
  { id: 'truc-co',    name: 'Trúc Cơ',    visualLevel: 1, hpBase: 280,  mpBase: 160, stoneCost: 2 },
  { id: 'kim-dan',    name: 'Kim Đan',    visualLevel: 2, hpBase: 480,  mpBase: 260, stoneCost: 4 },
  { id: 'nguyen-anh', name: 'Nguyên Anh', visualLevel: 3, hpBase: 820,  mpBase: 420, stoneCost: 6 },
  { id: 'hoa-than',   name: 'Hóa Thần',   visualLevel: 4, hpBase: 1380, mpBase: 680, stoneCost: 9 },
  { id: 'luyen-hu',   name: 'Luyện Hư',   visualLevel: 5, hpBase: 2300, mpBase: 1100, stoneCost: 14 },
  { id: 'dai-thua',   name: 'Đại Thừa',   visualLevel: 6, hpBase: 3800, mpBase: 1800, stoneCost: 20 },
];

export const STAGES = [
  {
    index: 0,
    id: 'pham-nhan',
    majorIndex: -1,
    subIndex: -1,
    majorName: 'Phàm Nhân',
    subName: 'Chưa có Linh Căn',
    name: 'Phàm Nhân',
    short: 'Phàm Nhân',
    visualLevel: 0,
    tuViNeed: 0,
    maxHp: 100,
    maxMp: 40,
    stoneCost: 0,
    isMortal: true,
    desc: 'Phàm thai tục cốt, chưa thức tỉnh linh căn. Hãy chọn một Môn Phái để Nhập Môn và bước vào tiên đồ!',
  },
];

for (let m = 0; m < MAJOR_REALMS.length; m++) {
  const maj = MAJOR_REALMS[m];
  const realmTotal = Math.round(BASE_REALM_TU_VI * Math.pow(REALM_GROWTH_FACTOR, m));
  for (let s = 0; s < SUB_REALMS.length; s++) {
    const sub = SUB_REALMS[s];
    const index = 1 + m * 4 + s;
    const subScale = 1 + s * 0.14;
    STAGES.push({
      index,
      id: `${maj.id}-${sub.id}`,
      majorIndex: m,
      subIndex: s,
      majorName: maj.name,
      subName: sub.name,
      name: `${maj.name} ${sub.name}`,
      short: `${maj.name} · ${sub.name}`,
      visualLevel: maj.visualLevel,
      tuViNeed: Math.round(realmTotal * sub.weight),
      maxHp: Math.round(maj.hpBase * subScale),
      maxMp: Math.round(maj.mpBase * subScale),
      stoneCost: s === 3 ? maj.stoneCost * 2 : maj.stoneCost,
      isMortal: false,
      desc: `${maj.name} ${sub.name} — cần ${Math.round((realmTotal * sub.weight) / 3600)} giờ thiền cơ bản (có thể rút ngắn mạnh nhờ Linh Viên, Trận Pháp, Luyện Đan & Diệt Quái).`,
    });
  }
}

export function getStage(index) {
  const i = Math.max(0, Math.min(STAGES.length - 1, Math.floor(Number(index) || 0)));
  return STAGES[i];
}

export function formatTuVi(n) {
  const v = Math.floor(Number(n) || 0);
  if (v >= 1e9) return `${(v / 1e9).toFixed(2)}B`;
  if (v >= 1e6) return `${(v / 1e6).toFixed(2)}M`;
  if (v >= 1e4) return `${(v / 1e3).toFixed(1)}K`;
  return v.toLocaleString('vi-VN');
}

/**
 * Compute background / offline meditation gains safely (capped by Động Phủ max offline hours).
 */
export function computeBackgroundMeditation(lastTs, nowTs, ratePerSec, maxHours = 24) {
  if (!lastTs || !nowTs || nowTs <= lastTs) return { seconds: 0, tuVi: 0 };
  const rawSec = Math.floor((nowTs - lastTs) / 1000);
  if (rawSec < 3) return { seconds: 0, tuVi: 0 };
  const seconds = Math.min(rawSec, Math.max(1, maxHours) * 3600);
  return { seconds, tuVi: Math.floor(seconds * Math.max(0, ratePerSec)) };
}
