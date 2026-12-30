// Move lists per sect. Each sect should have at least 10 combos. Names are ours (Vietnamese, original); sequences use the keys J K L U I O R.
// Keys: J punch, K kick, L skill, U launch (air), I dash, O finisher. See KEY_ROLE in combo.js. dmg: our balance guess, 1 (weak) .. 5 (strong).
// vfx: the move's key in src/fx/sects/. The original Thổ Bật id is kept for comparisons.
// This file is the pilot: Hoàng Phong Cốc (earth, herbs). Other sects follow the same shape.

export const MOVES_PILOT = {
  'mac-van-cac': [
    { seq: 'J',     name: 'Nhất Điểm Mặc',          dmg: 1, desc: 'Vung bút điểm một nét kiếm khí thủy mặc.', vfx: 'mac-van-cac-j' },
    { seq: 'JJ',    name: 'Song Bút Hoành Giang',   dmg: 2, desc: 'Hai nét mực chéo rạch ngang mặt sông.', vfx: 'mac-van-cac-jj' },
    { seq: 'JK',    name: 'Khai Sơn Đề Tự',         dmg: 3, desc: 'Đánh rồi bổ dọc như nét bút xẻ núi.', vfx: 'mac-van-cac-jk' },
    { seq: 'JJK',   name: 'Mặc Vân Cuốn Sóng',      dmg: 3, desc: 'Ba nét mực liên hoàn cuộn mây áp đảo.', vfx: 'mac-van-cac-jjk' },
    { seq: 'K',     name: 'Hoành Bút Quét Mây',     dmg: 2, desc: 'Quét ngang đẩy lùi đối thủ bằng dải mực.', vfx: 'mac-van-cac-k' },
    { seq: 'KL',    name: 'Sơn Hà Hộ Thân',         dmg: 2, desc: 'Trải bức tranh thủy mặc che chắn và hồi linh.', vfx: 'mac-van-cac-kl' },
    { seq: 'L',     name: 'Thủy Mặc Hóa Kiếm',      dmg: 2, desc: 'Phóng dải mực hóa thành luồng kiếm khí.', vfx: 'mac-van-cac-l' },
    { seq: 'U',     name: 'Bút Khởi Cửu Tiêu',      dmg: 2, desc: 'Hất kiếm mực tung địch lên không trung.', vfx: 'mac-van-cac-u' },
    { seq: 'UJ',    name: 'Không Trung Điểm Mặc',   dmg: 3, desc: 'Chém nối trên không bằng kiếm ảnh mực đen.', vfx: 'mac-van-cac-uj' },
    { seq: 'IJ',    name: 'Đạp Mặc Lướt Sóng',      dmg: 2, desc: 'Lướt nhanh như mực loang trên giấy rồi chém.', vfx: 'mac-van-cac-ij' },
    { seq: 'IK',    name: 'Mặc Ảnh Quét Tàn',       dmg: 2, desc: 'Lướt sát mặt đất quét tung bụi mực.', vfx: 'mac-van-cac-ik' },
    { seq: 'ULO',   name: 'Bút Lạc Kinh Phong Vũ',  dmg: 4, desc: 'Giáng mực thành thác đổ chấn động phong vũ.', vfx: 'mac-van-cac-ulo' },
    { seq: 'JKLO',  name: 'Nhất Bút Sơn Hà',        dmg: 5, desc: 'Tuyệt kỹ: một nét bút vẽ cả sơn hà thu hồn.', vfx: 'mac-van-cac-jklo' },
    { seq: 'IJKLO', name: 'Vạn Cổ Mặc Kiếm Đồ',     dmg: 5, desc: 'Đại tuyệt kỹ: vạn thanh mặc kiếm giáng trời.', vfx: 'mac-van-cac-ijklo' },
  ],
  'hoang-phong-coc': [
    { seq: 'J',     name: 'Thảo Phiến',           dmg: 1, desc: 'Chém nhẹ bằng lá cỏ sắc.', vfx: 'hoang-phong-coc-j' },
    { seq: 'JJ',    name: 'Lá Ngã Liên Hoàn',     dmg: 2, desc: 'Hai nhát lá quét ngang.', vfx: 'hoang-phong-coc-jj' },
    { seq: 'JK',    name: 'Đất Dấy Lên',          dmg: 2, desc: 'Chém rồi đập tay xuống đất, đất nhô lên.', vfx: 'hoang-phong-coc-jk' },
    { seq: 'JJK',   name: 'Mộc Thụ Nghiêng',      dmg: 3, desc: 'Hai nhát rồi đập nặng, cây đổ về phía địch.', vfx: 'hoang-phong-coc-jjk' },
    { seq: 'JJKL',  name: 'Hoàng Thổ Phủ',        dmg: 3, desc: 'Đất vàng bao phủ vùng trước mặt, làm địch chậm lại.', vfx: 'hoang-phong-coc-jjkl' },
    { seq: 'JJKLO', name: 'Vạn Thảo Quy Cốc',     dmg: 5, desc: 'Tuyệt kỹ: cả cốc cỏ cuốn địch vào giữa.', vfx: 'hoang-phong-coc-jjklo' },
    { seq: 'K',     name: 'Trọng Thổ',            dmg: 2, desc: 'Đánh nặng, đất rung nhẹ.', vfx: 'hoang-phong-coc-k' },
    { seq: 'KK',    name: 'Thạch Đè',             dmg: 3, desc: 'Hai đòn nặng liên tiếp, đá đè xuống.', vfx: 'hoang-phong-coc-kk' },
    { seq: 'KL',    name: 'Dược Hương',           dmg: 1, desc: 'Đánh nặng rồi tỏa mùi thuốc, hồi máu nhẹ.', vfx: 'hoang-phong-coc-kl' },
    { seq: 'KLO',   name: 'Thiên Dược Hồi Thân',  dmg: 1, desc: 'Hồi máu lớn trong vài giây.', vfx: 'hoang-phong-coc-klo' },
    { seq: 'L',     name: 'Cỏ Đâm',               dmg: 2, desc: 'Rễ cỏ trồi lên từ dưới chân địch.', vfx: 'hoang-phong-coc-l' },
    { seq: 'LL',    name: 'Rễ Trồi',              dmg: 3, desc: 'Hai rễ liên tiếp, gây choáng ngắn.', vfx: 'hoang-phong-coc-ll' },
    { seq: 'U',     name: 'Thổ Bật',              dmg: 2, desc: 'Đất bật địch lên không trung.', vfx: 'tho' },
    { seq: 'UJ',    name: 'Rễ Kéo Xuống',         dmg: 3, desc: 'Khi địch còn trên không, rễ kéo xuống đập đất.', vfx: 'hoang-phong-coc-uj' },
    { seq: 'UK',    name: 'Đá Lá Rơi',            dmg: 3, desc: 'Đá vào địch đang bay, lá cuốn theo.', vfx: 'hoang-phong-coc-uk' },
    { seq: 'IJ',    name: 'Lướt Cỏ Đấm',          dmg: 2, desc: 'Lướt sát đất rồi đấm.', vfx: 'hoang-phong-coc-ij' },
    { seq: 'IK',    name: 'Lướt Cỏ Đá',           dmg: 2, desc: 'Lướt sát đất rồi đá quét.', vfx: 'hoang-phong-coc-ik' },
  ],
};

import { MOVES_GROUP1 } from './moves-group1.js';
import { MOVES_GROUP2 } from './moves-group2.js';
import { MOVES_GROUP3 } from './moves-group3.js';
import { MOVES_GROUP4 } from './moves-group4.js';

// Every sect's moves in one table. Keys are the sect ids in src/data/sects.js.
export const MOVES = { ...MOVES_PILOT, ...MOVES_GROUP1, ...MOVES_GROUP2, ...MOVES_GROUP3, ...MOVES_GROUP4 };
