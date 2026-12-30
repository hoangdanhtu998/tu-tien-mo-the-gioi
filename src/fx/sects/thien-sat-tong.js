import { makeSpell } from '../spell.js';

export const palette = ['#6294be', '#edffff'];
export const forms = {
  'thien-sat-tong-j': 'star', // Điểm Sát
  'thien-sat-tong-k': 'spike2,sweep', // Phá Xương Cước
  'thien-sat-tong-l': 'cut,star', // Tinh Trảm Đơn
  'thien-sat-tong-jj': 'cut2,star2', // Hai Nhát Chí Mạng
  'thien-sat-tong-jk': 'needle,sweep', // Đạp Kích Tử Huyệt
  'thien-sat-tong-ki': 'lance', // Xuyên Tâm Lao
  'thien-sat-tong-li': 'lance,star', // Sao Băng Xuyên Thể
  'thien-sat-tong-uj': 'skyblade', // Giáng Mệnh Từ Trên
  'thien-sat-tong-uo': 'star5,fall3', // Tinh Vẫn Nghiền
  'thien-sat-tong-jjk': 'cut3,star3', // Ba Nhát Đoạt Mạng
  'thien-sat-tong-klj': 'needle6,helix', // Điểm Huyệt Xoay Vòng
  'thien-sat-tong-ljo': 'star6,rail2', // Tinh Quang Đoạt Mệnh
  'thien-sat-tong-ijlko': 'lance3,cut2,star', // Một Đường Tuyệt Mệnh
};

export function makeThienSatTong(origin, scene, start) {
  const form = forms[origin.move.vfx];
  return makeSpell(origin, scene, start, form, palette);
}
