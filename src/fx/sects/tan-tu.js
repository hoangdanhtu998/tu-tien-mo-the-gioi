import { makeSpell } from '../spell.js';

export const palette = ['#68ccba', '#ffedbf'];
export const forms = {
  'tan-tu-j': 'fan', // Gió Vỗ Tay
  'tan-tu-k': 'rock2', // Đá Cuội Lăn
  'tan-tu-l': 'staff', // Gậy Điểm Nước
  'tan-tu-u': 'helix', // Lốc Nâng Người
  'tan-tu-jk': 'fan,sweep', // Quyền Cước Đều
  'tan-tu-lj': 'staff,wave', // Nước Gậy Đập
  'tan-tu-kj': 'rock3,fan', // Cuội Rơi Tay
  'tan-tu-ij': 'fan,rail', // Lướt Gió Qua
  'tan-tu-ik': 'rock2,rail', // Lướt Đá Trôi
  'tan-tu-uk': 'fall3,rock3', // Gió Đá Rơi
  'tan-tu-jjk': 'fan3', // Ba Chưởng Lộn Xộn
  'tan-tu-uio': 'staff3,fall3', // Gậy Rơi Giữa Trời
  'tan-tu-llo': 'rock5,helix', // Gió Đá Hợp Lưu
  'tan-tu-jklo': 'fan3,rock4,staff', // Tạp Sức Hội Tụ
};

export function makeTanTu(origin, scene, start) {
  const form = forms[origin.move.vfx];
  return makeSpell(origin, scene, start, form, palette);
}
