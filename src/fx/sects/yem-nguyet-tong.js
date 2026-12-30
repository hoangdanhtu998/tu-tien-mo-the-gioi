import { makeSpell } from '../spell.js';

export const palette = ['#a361ff', '#ffe0ff'];
export const forms = {
  'yem-nguyet-tong-j': 'moon', // Nguyệt Ảnh Vỗ
  'yem-nguyet-tong-k': 'mirror5', // Đạp Vỡ Gương Sương
  'yem-nguyet-tong-l': 'moon,mist', // Vọng Nguyệt Mê
  'yem-nguyet-tong-jj': 'moon2', // Ảnh Đôi Chồng
  'yem-nguyet-tong-kj': 'mist,vine3', // Sương Quấn Chân
  'yem-nguyet-tong-ij': 'veil,rail', // Lướt Mờ Sương
  'yem-nguyet-tong-ik': 'mirror2,sweep', // Bước Ảnh Đạp
  'yem-nguyet-tong-jkl': 'helix,veil', // Vòng Mê Xoáy
  'yem-nguyet-tong-jlu': 'wing2,moon', // Nhân Ảnh Bay
  'yem-nguyet-tong-uk': 'moon3', // Trăng Nâng Bóng Ảo
  'yem-nguyet-tong-ljj': 'void,thread4', // Mắt Xoáy Hút Hồn
  'yem-nguyet-tong-ulo': 'mirror7,moon2', // Trăng Tan Rơi Xuống
  'yem-nguyet-tong-jklo': 'moon5,mirror4,veil', // Vạn Ảnh Chiếu Trăng
};

export function makeYemNguyetTong(origin, scene, start) {
  const form = forms[origin.move.vfx];
  return makeSpell(origin, scene, start, form, palette);
}
