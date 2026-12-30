import { makeSpell } from '../spell.js';

export const palette = ['#9227ff', '#ff8ecf'];
export const forms = {
  'ma-diem-mon-j': 'flame', // Hắc Hỏa Chạm
  'ma-diem-mon-k': 'flame2,sweep', // Thiêu Gót Đen
  'ma-diem-mon-l': 'flame5,crown', // Vòng Lửa Đêm
  'ma-diem-mon-jj': 'orb2,flame', // Ngọn Đuổi Bóng
  'ma-diem-mon-jk': 'vine2,flame2', // Bám Lửa Quấn Chân
  'ma-diem-mon-ki': 'rail2,flame', // Hắc Hỏa Lao
  'ma-diem-mon-li': 'flame4,rail', // Lửa Theo Bước
  'ma-diem-mon-uj': 'flame2,helix', // Thiêu Trên Không
  'ma-diem-mon-uo': 'moon,flame4', // Nguyệt Tàn Thiêu
  'ma-diem-mon-jjk': 'coal3,flame3', // Ba Nhịp Tàn Than
  'ma-diem-mon-jlk': 'wall,helix', // Lan Hỏa Vòng
  'ma-diem-mon-llo': 'orb3,wall', // Đêm Cháy Liên Hoàn
  'ma-diem-mon-jklo': 'void', // Trăng Đen Thiêu Tận
};

export function makeMaDiemMon(origin, scene, start) {
  const form = forms[origin.move.vfx];
  return makeSpell(origin, scene, start, form, palette);
}
