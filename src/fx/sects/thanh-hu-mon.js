import { makeSpell } from '../spell.js';

export const palette = ['#18bdff', '#beffff'];
export const forms = {
  'thanh-hu-mon-j': 'needle', // Thủy Thoa
  'thanh-hu-mon-jj': 'stream2', // Dòng Chảy Liên Hoàn
  'thanh-hu-mon-k': 'wave', // Đá Nước Dâng
  'thanh-hu-mon-kj': 'wave2,crest', // Triều Ngược Đẩy
  'thanh-hu-mon-l': 'mist', // Vân Vụ Tỏa
  'thanh-hu-mon-lk': 'ice7', // Hàn Sương Đẩy
  'thanh-hu-mon-jkl': 'fall5,crest', // Thác Đổ Đầu
  'thanh-hu-mon-ijl': 'stream3,rail', // Trôi Theo Dòng Nước
  'thanh-hu-mon-ik': 'sweep,wave', // Lướt Sóng Quét
  'thanh-hu-mon-u': 'crest', // Triều Nâng
  'thanh-hu-mon-ul': 'wave,helix', // Sóng Cuốn Trên Không
  'thanh-hu-mon-uo': 'fall8,wave3', // Thủy Triều Giáng Xuống
  'thanh-hu-mon-jklo': 'moon,lotus,stream5', // Đàm Nguyệt Thu Hồn
};

export function makeThanhHuMon(origin, scene, start) {
  const form = forms[origin.move.vfx];
  return makeSpell(origin, scene, start, form, palette);
}
