import { makeSpell } from '../spell.js';

export const palette = ['#db880b', '#fff3a2'];
export const forms = {
  'ngu-linh-tong-j': 'thread', // Tơ Linh Quất
  'ngu-linh-tong-k': 'hammer', // Mộc Ngẫu Nện
  'ngu-linh-tong-l': 'knot', // Triệu Linh Ấn
  'ngu-linh-tong-jj': 'thread2', // Song Tơ Siết
  'ngu-linh-tong-jk': 'thread3,sweep', // Dây Đứt Quét Ngang
  'ngu-linh-tong-lu': 'wing,thread', // Linh Thú Vút Lên
  'ngu-linh-tong-uk': 'wing2,fall2', // Hạc Ngẫu Đá Xuống
  'ngu-linh-tong-ij': 'needle3,thread', // Lướt Tơ Khâu Kim
  'ngu-linh-tong-jjk': 'hammer3', // Ngẫu Ba Nhịp
  'ngu-linh-tong-klo': 'wing3,knot', // Hồn Ngẫu Dẫn Hướng
  'ngu-linh-tong-ujo': 'hammer,chain3', // Ngẫu Rơi Từ Trời
  'ngu-linh-tong-ljko': 'wing7,thread4', // Đàn Thú Vây Săn
  'ngu-linh-tong-jlo': 'chain2,hook', // Ngẫu Móc Tơ Kéo
};

export function makeNguLinhTong(origin, scene, start) {
  const form = forms[origin.move.vfx];
  return makeSpell(origin, scene, start, form, palette);
}
