import { makeSpell } from '../spell.js';

export const palette = ['#536dff', '#c2faff'];
export const forms = {
  'cu-kiem-mon-j': 'sword', // Kiếm Quang Điểm
  'cu-kiem-mon-jj': 'cut2,bolt', // Tia Chớp Song Trảm
  'cu-kiem-mon-jjj': 'cut3,bolt3', // Lôi Vũ Tam Trảm
  'cu-kiem-mon-k': 'sword,sweep', // Cước Kiếm Hất Lùi
  'cu-kiem-mon-kl': 'bolt5', // Điện Tán Hất Bay
  'cu-kiem-mon-l': 'bolt', // Điện Ngân Phóng
  'cu-kiem-mon-lj': 'sword2,bolt2', // Điện Hoa Nối Trảm
  'cu-kiem-mon-ij': 'rail,cut', // Sấm Bước Trảm
  'cu-kiem-mon-ijk': 'rail,bolt,spike4', // Lôi Độn Đạp Kích
  'cu-kiem-mon-u': 'sword3', // Kiếm Nâng Lên Trời
  'cu-kiem-mon-uj': 'cut,skyblade', // Trảm Giữa Không
  'cu-kiem-mon-ul': 'sword4,helix', // Kiếm Điện Quấn Không
  'cu-kiem-mon-uio': 'rail3,bolt2', // Ánh Sấm Xuyên Không
  'cu-kiem-mon-jklo': 'skyblade5,bolt7,crown', // Thiên Lôi Phá Vân
};

export function makeCuKiemMon(origin, scene, start) {
  const form = forms[origin.move.vfx];
  return makeSpell(origin, scene, start, form, palette);
}
