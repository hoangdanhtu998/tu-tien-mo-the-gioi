// Authentic Phàm Nhân Tu Tiên 7-Realm Cultivation Progression & 13-Sect Visual Identity Registry.
// Drives character regalia, floating dharma artifacts, spirit aura, and spell spectacle scaling.

export const CULTIVATION_REALMS = [
  {
    level: 0,
    id: 'truc-co-so',
    name: 'Trúc Cơ Sơ Kỳ',
    short: 'Trúc Cơ Sơ',
    title: 'Đạo Tâm Sơ Khởi',
    swords: 0,
    powerBonus: 0,
    vfxScale: 1.0,
    auraRadius: 0,
    desc: 'Vừa bước vào tiên đồ, chân nguyên tinh thuần, chưa ngưng tụ pháp bảo hộ thân.',
  },
  {
    level: 1,
    id: 'truc-co-trung',
    name: 'Trúc Cơ Trung Kỳ',
    short: 'Trúc Cơ Trung',
    title: 'Lục Kiếm Hộ Thân',
    swords: 6,
    powerBonus: 0,
    vfxScale: 1.08,
    auraRadius: 0,
    desc: 'Mão huyền thiết, giáp vai cổ đồng, dải Phi Bạch bản mệnh và 6 thanh phi kiếm quay sau lưng.',
  },
  {
    level: 2,
    id: 'ket-dan',
    name: 'Kết Đan Kỳ (Kim Đan)',
    short: 'Kết Đan Kỳ',
    title: 'Kim Đan Đại Đạo',
    swords: 6,
    powerBonus: 1,
    vfxScale: 1.18,
    auraRadius: 1.4,
    desc: 'Ngưng kết Tam Hoa Kim Đan xoay quanh thân, vòng Pháp Luân sáng rực, chiêu thức tăng uy lực.',
  },
  {
    level: 3,
    id: 'nguyen-anh',
    name: 'Nguyên Anh Kỳ',
    short: 'Nguyên Anh',
    title: 'Nguyên Anh Xuất Khiếu',
    swords: 9,
    powerBonus: 1,
    vfxScale: 1.30,
    auraRadius: 1.9,
    desc: 'Nguyên Anh Pháp Tướng lơ lửng trên vai, Cửu Kiếm Thanh Trúc trận hình, khí tức chấn nhiếp.',
  },
  {
    level: 4,
    id: 'hoa-than',
    name: 'Hóa Thần Kỳ',
    short: 'Hóa Thần',
    title: 'Linh Vực Hóa Thần',
    swords: 12,
    powerBonus: 2,
    vfxScale: 1.44,
    auraRadius: 2.5,
    desc: 'Khai mở Linh Vực Bát Quái dưới chân, 12 thanh phi kiếm song tầng, mỗi chiêu kéo theo Trụ Thiên Quang.',
  },
  {
    level: 5,
    id: 'hop-the',
    name: 'Luyện Hư · Hợp Thể',
    short: 'Hợp Thể Kỳ',
    title: 'Pháp Dực Thiên Địa',
    swords: 18,
    powerBonus: 2,
    vfxScale: 1.60,
    auraRadius: 3.1,
    desc: 'Hiện hóa Đôi Cánh Linh Quang / Hắc Thiết Pháp Dực, 18 thanh phi kiếm Nhật Luân, kiếm khí xé không.',
  },
  {
    level: 6,
    id: 'dai-thua',
    name: 'Đại Thừa · Độ Kiếp',
    short: 'Đại Thừa Đỉnh',
    title: 'Cửu Thiên Đế Tôn',
    swords: 24,
    powerBonus: 3,
    vfxScale: 1.80,
    auraRadius: 3.8,
    desc: 'Đỉnh phong hạ giới: 24 thanh Vạn Kiếm Quy Tông, Tam Luân Thiên Đạo xoay đa trục, mọi chiêu đều bùng nổ cấp đại chiêu!',
  },
];

// Distinct anti-AI-slop visual identity for all 13 sects (no neon cyan/green slop).
export const SECT_THEMES = {
  'mac-van-cac': {
    label: 'Mặc Vân Kiếm Các · Nhất Bút Sơn Hà',
    primary: '#d8b464',   // Antique gold-leaf ink highlight
    silk: '#1c242e',      // Deep sumi-ink charcoal
    trim: '#e8ecee',      // Xuan rice-paper ivory
    metal: '#7c7668',     // Weathered inkstone bronze
    blade: '#181e26',     // Obsidian calligraphy sword
    demonic: false,
  },
  'hoang-phong-coc': {
    label: 'Hoàng Phong Cốc · Thanh Trúc Phong Vân',
    primary: '#d8a642',   // Imperial bamboo gold
    silk: '#7c2b1a',      // Cinnabar-ochre silk
    trim: '#e4be64',      // Antique gold embroidery
    metal: '#5c5234',     // Tarnished bronze
    blade: '#343b2c',     // Dark bamboo-iron
    demonic: false,
  },
  'thanh-hu-mon': {
    label: 'Thanh Hư Môn · Thái Cực Băng Tuyền',
    primary: '#8fb4d4',   // Moonlit silver-slate blue
    silk: '#1e3552',      // Deep indigo silk
    trim: '#d8e4f0',      // Frost silver trim
    metal: '#7c8b9c',     // Cold silver
    blade: '#2c3d4f',     // Tempered frost steel
    demonic: false,
  },
  'cu-kiem-mon': {
    label: 'Cự Kiếm Môn · Cự Kiếm Lôi Đình',
    primary: '#e2bd58',   // Thunder gold
    silk: '#253147',      // Storm-iron blue
    trim: '#f0d486',      // Lightning brass
    metal: '#5a6678',     // Heavy forged steel
    blade: '#222834',     // Blackened heavy blade
    demonic: false,
  },
  'hoa-dao-o': {
    label: 'Hóa Đao Ổ · Liệt Diễm Xích Đao',
    primary: '#e85a24',   // Molten ember orange-red
    silk: '#781d12',      // Blazing crimson silk
    trim: '#f29e44',      // Fire-gold trim
    metal: '#6e3a28',     // Red bronze
    blade: '#2b1b18',     // Charred volcanic iron
    demonic: false,
  },
  'ngu-linh-tong': {
    label: 'Ngự Linh Tông · Khôi Lỗi Linh Thú',
    primary: '#c98e3e',   // Tarnished amber-bronze
    silk: '#383d29',      // Deep olive-umber silk
    trim: '#d9b574',      // Bone-gold trim
    metal: '#756042',     // Relic brass
    blade: '#34332a',     // Ancient iron
    demonic: false,
  },
  'yem-nguyet-tong': {
    label: 'Yểm Nguyệt Tông · Huyễn Nguyệt Mộng Cảnh',
    primary: '#a27ad6',   // Lunar twilight violet
    silk: '#301e4a',      // Midnight plum silk
    trim: '#e0d2f5',      // Moon-silver trim
    metal: '#6c5a85',     // Moonlit pewter
    blade: '#241c33',     // Shadow-moon steel
    demonic: false,
  },
  'thien-khuyet-bao': {
    label: 'Thiên Khuyết Bảo · Thạch Ấn Cổ Trận',
    primary: '#d49c48',   // Imperial ochre gold
    silk: '#4c3522',      // Earth-sienna silk
    trim: '#e0b872',      // Carved bronze trim
    metal: '#856e4d',     // Stone-bronze
    blade: '#363028',     // Basalt iron
    demonic: false,
  },
  'that-huyen-mon': {
    label: 'Thất Huyền Môn · Ngân Ti Cổ Cầm',
    primary: '#c4cddb',   // Silver chord
    silk: '#4f1e28',      // Lacquered burgundy silk
    trim: '#e6d2a2',      // Pale gold trim
    metal: '#7d8594',     // Burnished silver
    blade: '#282630',     // Ink steel
    demonic: false,
  },
  'ma-diem-mon': {
    label: 'Ma Diễm Môn · Hắc Hỏa Ma Diễm',
    primary: '#c43b78',   // Void crimson-magenta flame
    silk: '#2e101f',      // Dark abyssal silk
    trim: '#e87a58',      // Smoldering ember trim
    metal: '#4a2634',     // Dark iron-bronze
    blade: '#1a1218',     // Abyssal obsidian
    demonic: true,
  },
  'thien-sat-tong': {
    label: 'Thiên Sát Tông · Hàn Thiết Ám Sát',
    primary: '#c4382c',   // Blood-iron crimson
    silk: '#191b22',      // Assassin charcoal silk
    trim: '#9aa8b8',      // Cold iron edge
    metal: '#464e5c',     // Gunmetal steel
    blade: '#16181e',     // Shadow iron
    demonic: true,
  },
  'huyet-sat-tong': {
    label: 'Huyết Sát Tông · Huyết Hà Tu La',
    primary: '#d42c22',   // Cinnabar blood red
    silk: '#4d0e12',      // Dried-blood silk
    trim: '#d68246',      // Blood-bronze trim
    metal: '#5c2620',     // Blood-stained bronze
    blade: '#241010',     // Crimson-dark iron
    demonic: true,
  },
  'quy-linh-mon': {
    label: 'Quỷ Linh Môn · U Minh Phiên Hồn',
    primary: '#c2ae78',   // Ghostly bone-amber
    silk: '#1a2326',      // Sepulcher slate silk
    trim: '#d4c494',      // Pale bone-gold trim
    metal: '#4d544c',     // Weathered tomb bronze
    blade: '#1c2120',     // Soul-iron
    demonic: true,
  },
  'tan-tu': {
    label: 'Tản Tu · Tiêu Dao Hành Giả',
    primary: '#cfa056',   // Weathered gold
    silk: '#3d3026',      // Travel-umber silk
    trim: '#dfd0b4',      // Warm ivory trim
    metal: '#786246',     // Worn bronze
    blade: '#2e2b27',     // Forged iron
    demonic: false,
  },
};

export function getSectTheme(sectId) {
  return SECT_THEMES[sectId] ?? SECT_THEMES['tan-tu'];
}
