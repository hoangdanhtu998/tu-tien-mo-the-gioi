import { makeSpell } from '../spell.js';

// Mặc Vân Kiếm Các (墨云剑阁) — Hàn Mặc · Thủy Mặc Bút Kiếm (Sumi-ink & antique gold-leaf palette)
export const palette = ['#3c4e5c', '#f2d484'];
export const forms = {
  'mac-van-cac-j':     'sword',                   // Nhất Điểm Mặc
  'mac-van-cac-jj':    'cut2,stream',             // Song Bút Hoành Giang
  'mac-van-cac-jk':    'axe,slab3',               // Khai Sơn Đề Tự
  'mac-van-cac-jjk':   'cut3,stream3',            // Mặc Vân Cuốn Sóng
  'mac-van-cac-k':     'sword,sweep',             // Hoành Bút Quét Mây
  'mac-van-cac-kl':    'lotus,veil',              // Sơn Hà Hộ Thân
  'mac-van-cac-l':     'stream2,veil',            // Thủy Mặc Hóa Kiếm
  'mac-van-cac-u':     'sword3',                  // Bút Khởi Cửu Tiêu
  'mac-van-cac-uj':    'cut,skyblade',            // Không Trung Điểm Mặc
  'mac-van-cac-ij':    'rail,cut',                // Đạp Mặc Lướt Sóng
  'mac-van-cac-ik':    'sweep,wave',              // Mặc Ảnh Quét Tàn
  'mac-van-cac-ulo':   'fall8,wave3',             // Bút Lạc Kinh Phong Vũ
  'mac-van-cac-jklo':  'moon,lotus,stream5',      // Nhất Bút Sơn Hà
  'mac-van-cac-ijklo': 'skyblade9,wall,cut2',     // Vạn Cổ Mặc Kiếm Đồ
};

export function makeMacVanCac(origin, scene, start) {
  return makeSpell(origin, scene, start, forms[origin.move.vfx], palette);
}
