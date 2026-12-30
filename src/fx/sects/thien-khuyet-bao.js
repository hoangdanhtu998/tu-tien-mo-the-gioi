import { makeSpell } from '../spell.js';

export const palette = ['#a79767', '#fff5c8'];
export const forms = {
  'thien-khuyet-bao-j': 'shield', // Thuẫn Đẩy
  'thien-khuyet-bao-k': 'slab2', // Đạp Nền Đá
  'thien-khuyet-bao-l': 'dome', // Vòm Hộ Thể
  'thien-khuyet-bao-jj': 'gate2', // Hai Nhịp Cửa
  'thien-khuyet-bao-kk': 'spike6', // Đại Địa Dậm
  'thien-khuyet-bao-ij': 'rail,shield', // Bước Trận Tiến
  'thien-khuyet-bao-kl': 'pillar3', // Trụ Đá Trợ Lực
  'thien-khuyet-bao-lu': 'shield3', // Thuẫn Dâng Hất Bay
  'thien-khuyet-bao-llk': 'shield2,dome', // Hai Tầng Khiên
  'thien-khuyet-bao-ujk': 'gate,hammer', // Cổng Đè Từ Trên
  'thien-khuyet-bao-lko': 'pillar7,slab5', // Thành Đá Dâng Lên
  'thien-khuyet-bao-jklo': 'gate2,chain2', // Cổng Trận Khép Lại
  'thien-khuyet-bao-uo': 'gate,crown,spike3', // Thiên Môn Ép Xuống
};

export function makeThienKhuyetBao(origin, scene, start) {
  const form = forms[origin.move.vfx];
  return makeSpell(origin, scene, start, form, palette);
}
