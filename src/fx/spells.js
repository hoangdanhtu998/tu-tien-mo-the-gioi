import * as TanTu from './sects/tan-tu.js';
import * as HoangPhongCoc from './sects/hoang-phong-coc.js';
import * as ThanhHuMon from './sects/thanh-hu-mon.js';
import * as CuKiemMon from './sects/cu-kiem-mon.js';
import * as HoaDaoO from './sects/hoa-dao-o.js';
import * as NguLinhTong from './sects/ngu-linh-tong.js';
import * as YemNguyetTong from './sects/yem-nguyet-tong.js';
import * as ThienKhuyetBao from './sects/thien-khuyet-bao.js';
import * as ThatHuyenMon from './sects/that-huyen-mon.js';
import * as MaDiemMon from './sects/ma-diem-mon.js';
import * as ThienSatTong from './sects/thien-sat-tong.js';
import * as HuyetSatTong from './sects/huyet-sat-tong.js';
import * as QuyLinhMon from './sects/quy-linh-mon.js';
import * as MacVanCac from './sects/mac-van-cac.js';

export const SPELLS = {
  'tan-tu': { ...TanTu, make: TanTu.makeTanTu },
  'hoang-phong-coc': { ...HoangPhongCoc, make: HoangPhongCoc.makeHoangPhongCoc },
  'thanh-hu-mon': { ...ThanhHuMon, make: ThanhHuMon.makeThanhHuMon },
  'cu-kiem-mon': { ...CuKiemMon, make: CuKiemMon.makeCuKiemMon },
  'hoa-dao-o': { ...HoaDaoO, make: HoaDaoO.makeHoaDaoO },
  'ngu-linh-tong': { ...NguLinhTong, make: NguLinhTong.makeNguLinhTong },
  'yem-nguyet-tong': { ...YemNguyetTong, make: YemNguyetTong.makeYemNguyetTong },
  'thien-khuyet-bao': { ...ThienKhuyetBao, make: ThienKhuyetBao.makeThienKhuyetBao },
  'that-huyen-mon': { ...ThatHuyenMon, make: ThatHuyenMon.makeThatHuyenMon },
  'ma-diem-mon': { ...MaDiemMon, make: MaDiemMon.makeMaDiemMon },
  'thien-sat-tong': { ...ThienSatTong, make: ThienSatTong.makeThienSatTong },
  'huyet-sat-tong': { ...HuyetSatTong, make: HuyetSatTong.makeHuyetSatTong },
  'quy-linh-mon': { ...QuyLinhMon, make: QuyLinhMon.makeQuyLinhMon },
  'mac-van-cac': { ...MacVanCac, make: MacVanCac.makeMacVanCac },
};
