import { makeSpell } from '../spell.js';

export const palette = ['#05c88a', '#acffdc'];
export const forms = {
  'quy-linh-mon-j': 'needle,orb', // Hồn Châm
  'quy-linh-mon-k': 'mist,sweep', // Đá Âm Hồn
  'quy-linh-mon-l': 'lamp', // Đèn Hồn Bay
  'quy-linh-mon-u': 'hook,vine2', // Hồn Kéo Lên
  'quy-linh-mon-jj': 'hands', // Ma Thủ Song Điệp
  'quy-linh-mon-jl': 'lamp2,thread', // Đèn Dẫn Hồn
  'quy-linh-mon-kj': 'lance,orb', // Xuyên Giáp Hồn
  'quy-linh-mon-ij': 'veil,wing', // Bóng Ma Thoáng
  'quy-linh-mon-il': 'lamp3,rail', // Hồn Lướt Đèn
  'quy-linh-mon-uk': 'cage', // Lồng Hồn Quật
  'quy-linh-mon-jkl': 'lamp3,knot', // Ba Đèn Tụ Hồn
  'quy-linh-mon-kklo': 'rail2,lance,mirror8', // Âm Khiên Vỡ
  'quy-linh-mon-uio': 'hands,chain3', // Kéo Hồn Lên Trời
  'quy-linh-mon-lljo': 'lamp9,thread6,crown', // Trăm Đèn Xuyên Hồn
};

export function makeQuyLinhMon(origin, scene, start) {
  const form = forms[origin.move.vfx];
  return makeSpell(origin, scene, start, form, palette);
}
