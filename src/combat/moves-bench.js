// Hoàng Phong Cốc: 7 chiêu đưa ra khỏi bộ 10 chiêu của môn phái (trong 17 chiêu cũ).
// Game không đọc file này. Muốn đưa lại chiêu nào: chép dòng đó về MOVES_PILOT['hoang-phong-coc'] trong moves.js,
// và chép form tương ứng từ BENCH_FORMS về src/fx/sects/hoang-phong-coc.js.
// Lý do bỏ: bộ 10 chiêu cần đa dạng về hình. Các chiêu này trùng họ với chiêu đã giữ (lá, rễ, đá, lướt).

export const BENCH_MOVES = [
  { seq: 'JK',    name: 'Đất Dấy Lên',          dmg: 2, desc: 'Chém rồi đập tay xuống đất, đất nhô lên.', vfx: 'hoang-phong-coc-jk' },
  { seq: 'JJK',   name: 'Mộc Thụ Nghiêng',      dmg: 3, desc: 'Hai nhát rồi đập nặng, cây đổ về phía địch.', vfx: 'hoang-phong-coc-jjk' },
  { seq: 'KK',    name: 'Thạch Đè',             dmg: 3, desc: 'Hai đòn nặng liên tiếp, đá đè xuống.', vfx: 'hoang-phong-coc-kk' },
  { seq: 'KL',    name: 'Dược Hương',           dmg: 1, desc: 'Đánh nặng rồi tỏa mùi thuốc, hồi máu nhẹ.', vfx: 'hoang-phong-coc-kl' },
  { seq: 'LL',    name: 'Rễ Trồi',              dmg: 3, desc: 'Hai rễ liên tiếp, gây choáng ngắn.', vfx: 'hoang-phong-coc-ll' },
  { seq: 'IK',    name: 'Lướt Cỏ Đá',           dmg: 2, desc: 'Lướt sát đất rồi đá quét.', vfx: 'hoang-phong-coc-ik' },
  { seq: 'IJ',    name: 'Lướt Cỏ Đấm',          dmg: 2, desc: 'Lướt sát đất rồi đấm.', vfx: 'hoang-phong-coc-ij' },
];

// The effect form of each benched vfx, as src/fx/sects/hoang-phong-coc.js had it.
export const BENCH_FORMS = {
  'hoang-phong-coc-jk': 'slab3',
  'hoang-phong-coc-jjk': 'root2,leaf',
  'hoang-phong-coc-kk': 'rock3',
  'hoang-phong-coc-kl': 'lotus',
  'hoang-phong-coc-ll': 'root5',
  'hoang-phong-coc-ik': 'leaf3,sweep',
  'hoang-phong-coc-ij': 'leaf4,rail',
};
