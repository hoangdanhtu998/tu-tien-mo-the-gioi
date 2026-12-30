import { makeSpell } from '../spell.js';

export const palette = ['#ff420a', '#ffda65'];
export const forms = {
  'hoa-dao-o-j': 'cut', // Đao Hỏa Chạm
  'hoa-dao-o-jj': 'cut2', // Nhịp Đao Cháy
  'hoa-dao-o-jjj': 'cut3', // Tam Nhịp Hỏa Đao
  'hoa-dao-o-jk': 'sweep,coal6', // Hỏa Đá Bụi Than
  'hoa-dao-o-k': 'sweep,flame', // Hỏa Cước Dội
  'hoa-dao-o-ko': 'coal9,flare', // Than Hồng Bùng Nổ
  'hoa-dao-o-l': 'flame3', // Tự Đốt Huyết Hỏa
  'hoa-dao-o-lj': 'orb,cut', // Hỏa Cầu Theo Đao
  'hoa-dao-o-ij': 'cut,flame2', // Lướt Đao Lửa
  'hoa-dao-o-ijl': 'rail,flame5', // Lửa Đuổi Theo Đao
  'hoa-dao-o-ikl': 'sweep,flame6', // Lướt Đốt Liên Đới
  'hoa-dao-o-u': 'flame,helix', // Hỏa Trụ Phun Trời
  'hoa-dao-o-uk': 'skyblade,flame3', // Cước Đao Rơi Lửa
  'hoa-dao-o-ulo': 'wall', // Liệt Diễm Thiêu Thiên
  'hoa-dao-o-jklo': 'skyblade9,wall,cut2', // Vạn Đao Hỏa Hải
};

export function makeHoaDaoO(origin, scene, start) {
  const form = forms[origin.move.vfx];
  return makeSpell(origin, scene, start, form, palette);
}
