import { makeSpell } from '../spell.js';
import { makeWireRock } from '../tho-wire.js';

export const palette = ['#f39332', '#ffe6a1'];
export const forms = {
  'hoang-phong-coc-j': 'leaf', // Thảo Phiến
  'hoang-phong-coc-jj': 'leaf2', // Lá Ngã Liên Hoàn
  'hoang-phong-coc-jk': 'slab3', // Đất Dấy Lên
  'hoang-phong-coc-jjk': 'root2,leaf', // Mộc Thụ Nghiêng
  'hoang-phong-coc-jjkl': 'axe,slab3', // Hoàng Thổ Phủ
  'hoang-phong-coc-jjklo': 'root7,leaf11,lotus', // Vạn Thảo Quy Cốc
  'hoang-phong-coc-k': 'rock', // Trọng Thổ
  'hoang-phong-coc-kk': 'rock3', // Thạch Đè
  'hoang-phong-coc-kl': 'lotus', // Dược Hương
  'hoang-phong-coc-klo': 'lotus,leaf7', // Thiên Dược Hồi Thân
  'hoang-phong-coc-l': 'thorn5', // Cỏ Đâm
  'hoang-phong-coc-ll': 'root5', // Rễ Trồi
  'tho': 'earth', // Thổ Bật
  'hoang-phong-coc-uj': 'root3,chain', // Rễ Kéo Xuống
  'hoang-phong-coc-uk': 'rock4,leaf5', // Đá Lá Rơi
  'hoang-phong-coc-ij': 'leaf4,rail', // Lướt Cỏ Đấm
  'hoang-phong-coc-ik': 'leaf3,sweep', // Lướt Cỏ Đá
};

export function makeHoangPhongCoc(origin, scene, start) {
  const form = forms[origin.move.vfx];
  if (form === 'earth') return makeWireRock(origin, scene, start);
  return makeSpell(origin, scene, start, form, palette);
}
