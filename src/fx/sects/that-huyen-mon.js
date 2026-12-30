import { makeSpell } from '../spell.js';

export const palette = ['#19c2bb', '#ffdd81'];
export const forms = {
  'that-huyen-mon-j': 'needle2', // Thủy Châm
  'that-huyen-mon-k': 'rock,sweep', // Thạch Cước
  'that-huyen-mon-l': 'harp', // Phong Huyền Âm
  'that-huyen-mon-jk': 'lotus,sweep', // Mộc Liên Đạp
  'that-huyen-mon-jl': 'rail,flame', // Hỏa Tuyến Phóng
  'that-huyen-mon-ki': 'rail,slab2', // Thiết Bộ Xông
  'that-huyen-mon-uj': 'harp,wing', // Đàn Bay Lên
  'that-huyen-mon-uo': 'fall7,veil', // Cầu Vồng Rơi
  'that-huyen-mon-lo': 'harp,star', // Kim Tâm Vang
  'that-huyen-mon-jjk': 'star3,coal5', // Ba Nhịp Kim Sa
  'that-huyen-mon-klj': 'thread5,helix', // Xoay Tơ Đổi Sắc
  'that-huyen-mon-lju': 'flame3,wave2', // Nước Lửa Hất Lên
  'that-huyen-mon-ijklo': 'harp7,stream7,star7', // Thất Huyền Hợp Tấu
};

export function makeThatHuyenMon(origin, scene, start) {
  const form = forms[origin.move.vfx];
  return makeSpell(origin, scene, start, form, palette);
}
