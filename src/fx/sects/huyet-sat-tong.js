import { makeSpell } from '../spell.js';

export const palette = ['#ff1130', '#ffb284'];
export const forms = {
  'huyet-sat-tong-j': 'needle5', // Huyết Châm
  'huyet-sat-tong-k': 'sweep,thorn4', // Đá Huyết Vỡ
  'huyet-sat-tong-l': 'knot,vine3', // Hút Huyết Ấn
  'huyet-sat-tong-u': 'pillar,stream2', // Huyết Trụ Dâng
  'huyet-sat-tong-jj': 'cut2,stream', // Song Huyết Đoạn
  'huyet-sat-tong-jk': 'vine2,sweep', // Máu Theo Chân
  'huyet-sat-tong-jl': 'cut,knot', // Tự Rạch Lấy Lực
  'huyet-sat-tong-jjk': 'cut3,stream3', // Ba Nhát Xích Hà
  'huyet-sat-tong-uj': 'fall6,thorn3', // Máu Rơi Ngược
  'huyet-sat-tong-il': 'wing2,stream', // Hồi Huyết Phi
  'huyet-sat-tong-uio': 'pillar3,stream4', // Trụ Máu Bay Ngược
  'huyet-sat-tong-llo': 'pillar5,knot', // Tế Huyết Đại Trụ
  'huyet-sat-tong-jklo': 'heart,root4,needle7', // Hấp Huyết Cuồng Tâm
  'huyet-sat-tong-jjko': 'fall11,thorn8,heart', // Vạn Huyết Nhuộm Trời
};

export function makeHuyetSatTong(origin, scene, start) {
  const form = forms[origin.move.vfx];
  return makeSpell(origin, scene, start, form, palette);
}
