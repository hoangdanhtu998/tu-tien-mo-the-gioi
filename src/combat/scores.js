// Each pair lists lead arm then supporting arm. First pair is the
// anticipation, followed by one destination per confirmed-or-missed swing.
// Keys are defined in techniques.js. Signed half-span, crest and bow are
// in metres, relative to the locked cast plane, not the camera.
function score(school,path,keys,span,rise,bow){
  return {school,path,keys:keys.split(' '),span,rise,bow};
}
export const SCORES={
// mac-van-cac (Mặc Vân Kiếm Các · Hàn Mặc)
  'mac-van-cac-j':     score('mac-van-cac','glint','TI EN',0.52,1.34,-0.22), // Nhất Điểm Mặc
  'mac-van-cac-jj':    score('mac-van-cac','shears','SR CX AO',2.25,1.88,-0.84), // Song Bút Hoành Giang
  'mac-van-cac-jk':    score('mac-van-cac','cleave','HR LX',-1.72,3.42,-0.52), // Khai Sơn Đề Tự
  'mac-van-cac-jjk':   score('mac-van-cac','branch','FO NP VE CL',-1.85,2.75,0.82), // Mặc Vân Cuốn Sóng
  'mac-van-cac-k':     score('mac-van-cac','skate','FW XO',1.98,0.34,0.64), // Hoành Bút Quét Mây
  'mac-van-cac-kl':    score('mac-van-cac','lotus','LR FG',-1.38,2.42,0.42), // Sơn Hà Hộ Thân
  'mac-van-cac-l':     score('mac-van-cac','skewer','TB NP',-0.48,1.22,0.58), // Thủy Mặc Hóa Kiếm
  'mac-van-cac-u':     score('mac-van-cac','draw','XL HW',-0.72,3.28,0.41), // Bút Khởi Cửu Tiêu
  'mac-van-cac-uj':    score('mac-van-cac','split','KC AR CE',2.15,2.92,-0.75), // Không Trung Điểm Mặc
  'mac-van-cac-ij':    score('mac-van-cac','diagonal','XC EL',-2.28,2.45,0.66), // Đạp Mặc Lướt Sóng
  'mac-van-cac-ik':    score('mac-van-cac','skate','VS TX',-1.52,0.52,-0.78), // Mặc Ảnh Quét Tàn
  'mac-van-cac-ulo':   score('mac-van-cac','cataract','RX AO',2.32,3.15,0.68), // Bút Lạc Kinh Phong Vũ
  'mac-van-cac-jklo':  score('mac-van-cac','lotus','VV FC OA PD',2.72,3.92,1.24), // Nhất Bút Sơn Hà
  'mac-van-cac-ijklo': score('mac-van-cac','tempest','MA DL HC OE',2.95,4.35,0.96), // Vạn Cổ Mặc Kiếm Đồ

// cu-kiem-mon
  'cu-kiem-mon-j': score('cu-kiem-mon','glint','TI EN',0.45,1.3,-0.2), // Kiếm Quang Điểm
  'cu-kiem-mon-jj': score('cu-kiem-mon','shears','SR CX AO',2.2,1.85,-0.86), // Tia Chớp Song Trảm
  'cu-kiem-mon-k': score('cu-kiem-mon','skate','FW XO',1.95,0.28,0.62), // Cước Kiếm Hất Lùi
  'cu-kiem-mon-kl': score('cu-kiem-mon','burst','LI AV',2.1,2.92,0.38), // Điện Tán Hất Bay
  'cu-kiem-mon-l': score('cu-kiem-mon','skewer','TB NP',-0.42,1.14,0.54), // Điện Ngân Phóng
  'cu-kiem-mon-lj': score('cu-kiem-mon','petals','TF CN OG',1.74,2.08,-0.34), // Điện Hoa Nối Trảm
  'cu-kiem-mon-ij': score('cu-kiem-mon','diagonal','XC EL',-2.3,2.43,0.65), // Sấm Bước Trảm
  'cu-kiem-mon-ijk': score('cu-kiem-mon','ram','WH DS',0.54,0.28,0.91), // Lôi Độn Đạp Kích
  'cu-kiem-mon-u': score('cu-kiem-mon','draw','XL HW',-0.68,3.26,0.39), // Kiếm Nâng Lên Trời
  'cu-kiem-mon-uj': score('cu-kiem-mon','split','KC AR CE',2.11,2.88,-0.77), // Trảm Giữa Không
  'cu-kiem-mon-ul': score('cu-kiem-mon','bind','LB GA',1.29,3.27,-0.56), // Kiếm Điện Quấn Không
  'cu-kiem-mon-uio': score('cu-kiem-mon','comet','HT NR',0.97,4.14,0.62), // Ánh Sấm Xuyên Không
  'cu-kiem-mon-jklo': score('cu-kiem-mon','tempest','MA DL',2.86,4.26,0.95), // Thiên Lôi Phá Vân

// hoang-phong-coc
  'hoang-phong-coc-j': score('hoang-phong-coc','feather','CR OD',1.65,1.36,0.27), // Thảo Phiến
  'hoang-phong-coc-jj': score('hoang-phong-coc','spiral','SK CL AG',-1.71,1.94,0.61), // Lá Ngã Liên Hoàn
  'hoang-phong-coc-jk': score('hoang-phong-coc','teeth','BI HV',1.56,2.36,0.74), // Đất Dấy Lên
  'hoang-phong-coc-jjk': score('hoang-phong-coc','branch','FO NP VE',-1.4,2.69,0.86), // Mộc Thụ Nghiêng
  'hoang-phong-coc-jjkl': score('hoang-phong-coc','cleave','HR LX',-1.65,3.57,-0.48), // Hoàng Thổ Phủ
  'hoang-phong-coc-jjklo': score('hoang-phong-coc','grove','VV FC',2.6,3.88,1.36), // Vạn Thảo Quy Cốc
  'hoang-phong-coc-k': score('hoang-phong-coc','hammer','MT DB',-0.83,2.22,0.46), // Trọng Thổ
  'hoang-phong-coc-kk': score('hoang-phong-coc','plummet','AG PD LS',1.55,3.32,0.89), // Thạch Đè
  'hoang-phong-coc-kl': score('hoang-phong-coc','pollen','FB OW',1.31,1.93,0.72), // Dược Hương
  'hoang-phong-coc-klo': score('hoang-phong-coc','lotus','LR FG',-1.25,2.35,0.38), // Thiên Dược Hồi Thân
  'hoang-phong-coc-l': score('hoang-phong-coc','bramble','LS KF',0.84,1.78,0.56), // Cỏ Đâm
  'hoang-phong-coc-ll': score('hoang-phong-coc','roots','FC VO PT',1.91,2.17,0.65), // Rễ Trồi
  'tho': score('hoang-phong-coc','fissure','LL AH',-1.46,1.89,0.86), // Thổ Bật
  'hoang-phong-coc-uj': score('hoang-phong-coc','anchor','NP IT',-1.26,3.21,0.74), // Rễ Kéo Xuống
  'hoang-phong-coc-uk': score('hoang-phong-coc','hail','RL KO',2.32,2.49,0.96), // Đá Lá Rơi
  'hoang-phong-coc-ij': score('hoang-phong-coc','dart','IR PB',-1.03,1.1,0.62), // Lướt Cỏ Đấm
  'hoang-phong-coc-ik': score('hoang-phong-coc','frond','BV TS',-2.4,0.64,-0.37), // Lướt Cỏ Đá

// thanh-hu-mon
  'thanh-hu-mon-j': score('thanh-hu-mon','skewer','BD NK',0.56,1.46,0.31), // Thủy Thoa
  'thanh-hu-mon-jj': score('thanh-hu-mon','braid','WO GP TV',1.24,1.84,-0.65), // Dòng Chảy Liên Hoàn
  'thanh-hu-mon-k': score('thanh-hu-mon','crest','RC XA',1.72,1.51,0.84), // Đá Nước Dâng
  'thanh-hu-mon-kj': score('thanh-hu-mon','tide','BI PE OB',2.59,2.36,0.99), // Triều Ngược Đẩy
  'thanh-hu-mon-l': score('thanh-hu-mon','veil','FH OK',-2.18,2.09,-0.83), // Vân Vụ Tỏa
  'thanh-hu-mon-lk': score('thanh-hu-mon','glacier','CF OP',2.14,2.72,0.85), // Hàn Sương Đẩy
  'thanh-hu-mon-jkl': score('thanh-hu-mon','cataract','HH LD',1.82,3.74,-0.93), // Thác Đổ Đầu
  'thanh-hu-mon-ijl': score('thanh-hu-mon','vortex','EV IF',1.96,2.45,0.68), // Trôi Theo Dòng Nước
  'thanh-hu-mon-ik': score('thanh-hu-mon','skate','SK BR',-2.28,0.44,-0.64), // Lướt Sóng Quét
  'thanh-hu-mon-u': score('thanh-hu-mon','spring','TX HO',1.23,2.69,0.62), // Triều Nâng
  'thanh-hu-mon-ul': score('thanh-hu-mon','surge','LK AC',-2.11,3.36,0.88), // Sóng Cuốn Trên Không
  'thanh-hu-mon-uo': score('thanh-hu-mon','leviathan','GH PD',2.97,3.9,-1.22), // Thủy Triều Giáng Xuống
  'thanh-hu-mon-jklo': score('thanh-hu-mon','lotus','WB CF',2.7,2.27,1.14), // Đàm Nguyệt Thu Hồn

// hoa-dao-o
  'hoa-dao-o-j': score('hoa-dao-o','cleave','AS CB',-1.87,1.51,0.48), // Đao Hỏa Chạm
  'hoa-dao-o-jj': score('hoa-dao-o','crest','XB HK DP',1.86,2.04,0.79), // Nhịp Đao Cháy
  'hoa-dao-o-jjj': score('hoa-dao-o','diagonal','OW LC GA DX',2.67,2.42,0.99), // Tam Nhịp Hỏa Đao
  'hoa-dao-o-jk': score('hoa-dao-o','hail','IK LO',-1.53,0.47,0.35), // Hỏa Đá Bụi Than
  'hoa-dao-o-k': score('hoa-dao-o','frond','RG XS',2.18,0.66,0.92), // Hỏa Cước Dội
  'hoa-dao-o-ko': score('hoa-dao-o','burst','BF OS',2.31,2.27,-0.55), // Than Hồng Bùng Nổ
  'hoa-dao-o-l': score('hoa-dao-o','plume','LX BW',0.86,2.48,0.67), // Tự Đốt Huyết Hỏa
  'hoa-dao-o-lj': score('hoa-dao-o','comet','KW NX',-0.92,1.84,0.86), // Hỏa Cầu Theo Đao
  'hoa-dao-o-ij': score('hoa-dao-o','skate','TS CE',-2.05,0.69,1.27), // Lướt Đao Lửa
  'hoa-dao-o-ijl': score('hoa-dao-o','dart','TT NE PS',1.59,1.68,-0.95), // Lửa Đuổi Theo Đao
  'hoa-dao-o-ikl': score('hoa-dao-o','blaze','BB EV',2.79,1.88,0.72), // Lướt Đốt Liên Đới
  'hoa-dao-o-u': score('hoa-dao-o','spring','LT AA',-0.73,3.58,0.46), // Hỏa Trụ Phun Trời
  'hoa-dao-o-uk': score('hoa-dao-o','plummet','GK LD',-2.08,2.28,0.33), // Cước Đao Rơi Lửa
  'hoa-dao-o-ulo': score('hoa-dao-o','phoenix','LC SO',3.21,3.34,1.15), // Liệt Diễm Thiêu Thiên
  'hoa-dao-o-jklo': score('hoa-dao-o','furnace','HG LX AW DD',2.74,4.03,-0.88), // Vạn Đao Hỏa Hải

// ngu-linh-tong
  'ngu-linh-tong-j': score('ngu-linh-tong','whip','KS BT',1.26,1.74,0.58), // Tơ Linh Quất
  'ngu-linh-tong-k': score('ngu-linh-tong','hammer','MG PE',-1.13,2.72,0.31), // Mộc Ngẫu Nện
  'ngu-linh-tong-l': score('ngu-linh-tong','lantern','BW FG',1.63,2.45,-0.56), // Triệu Linh Ấn
  'ngu-linh-tong-jj': score('ngu-linh-tong','bind','AO KC TF',-1.27,2.08,0.46), // Song Tơ Siết
  'ngu-linh-tong-jk': score('ngu-linh-tong','split','LX SC',2.22,1.19,-0.77), // Dây Đứt Quét Ngang
  'ngu-linh-tong-lu': score('ngu-linh-tong','wings','LB GV',1.58,2.68,0.84), // Linh Thú Vút Lên
  'ngu-linh-tong-uk': score('ngu-linh-tong','dive','HA TL',-1.74,3.52,0.65), // Hạc Ngẫu Đá Xuống
  'ngu-linh-tong-ij': score('ngu-linh-tong','stitch','IB NW',-0.86,1.43,0.57), // Lướt Tơ Khâu Kim
  'ngu-linh-tong-jjk': score('ngu-linh-tong','hammer','MB DT EM LB',2.06,2.14,1.04), // Ngẫu Ba Nhịp
  'ngu-linh-tong-klo': score('ngu-linh-tong','feather','CF NG',-1.63,2.97,-0.74), // Hồn Ngẫu Dẫn Hướng
  'ngu-linh-tong-ujo': score('ngu-linh-tong','cage','HV WP IL',1.42,3.85,0.93), // Ngẫu Rơi Từ Trời
  'ngu-linh-tong-ljko': score('ngu-linh-tong','hunt','OS FC KV TN',2.58,2.38,-1.52), // Đàn Thú Vây Săn
  'ngu-linh-tong-jlo': score('ngu-linh-tong','anchor','EK BT',-1.21,2.26,0.74), // Ngẫu Móc Tơ Kéo

// yem-nguyet-tong
  'yem-nguyet-tong-j': score('yem-nguyet-tong','crescent','CI OW',-1.63,1.84,-0.45), // Nguyệt Ảnh Vỗ
  'yem-nguyet-tong-k': score('yem-nguyet-tong','shards','WB DX',1.59,1.06,0.38), // Đạp Vỡ Gương Sương
  'yem-nguyet-tong-l': score('yem-nguyet-tong','veil','GH OK',1.89,2.54,0.94), // Vọng Nguyệt Mê
  'yem-nguyet-tong-jj': score('yem-nguyet-tong','shears','OO BC VR',-1.88,1.82,-0.65), // Ảnh Đôi Chồng
  'yem-nguyet-tong-kj': score('yem-nguyet-tong','braid','HV BL',1.73,1.08,0.43), // Sương Quấn Chân
  'yem-nguyet-tong-ij': score('yem-nguyet-tong','mist','IS PA',-1.5,2.09,0.89), // Lướt Mờ Sương
  'yem-nguyet-tong-ik': score('yem-nguyet-tong','skate','OF XL',1.91,0.92,-0.62), // Bước Ảnh Đạp
  'yem-nguyet-tong-jkl': score('yem-nguyet-tong','spiral','LV HC',-1.98,2.65,-0.98), // Vòng Mê Xoáy
  'yem-nguyet-tong-jlu': score('yem-nguyet-tong','wings','BL VA',1.64,3.18,0.93), // Nhân Ảnh Bay
  'yem-nguyet-tong-uk': score('yem-nguyet-tong','draw','FC XB AG',-1.81,2.51,0.52), // Trăng Nâng Bóng Ảo
  'yem-nguyet-tong-ljj': score('yem-nguyet-tong','iris','AV FK IT',2.37,2.82,0.64), // Mắt Xoáy Hút Hồn
  'yem-nguyet-tong-ulo': score('yem-nguyet-tong','shatter','HA SV',-2.69,3.87,0.91), // Trăng Tan Rơi Xuống
  'yem-nguyet-tong-jklo': score('yem-nguyet-tong','mirrors','KF NO CA WS',2.78,3.46,-1.31), // Vạn Ảnh Chiếu Trăng

// thien-khuyet-bao
  'thien-khuyet-bao-j': score('thien-khuyet-bao','shield','BT EP',1.34,1.62,0.32), // Thuẫn Đẩy
  'thien-khuyet-bao-k': score('thien-khuyet-bao','fissure','GK DI',-1.42,0.58,-0.87), // Đạp Nền Đá
  'thien-khuyet-bao-l': score('thien-khuyet-bao','dome','LR BW',1.72,2.14,0.76), // Vòm Hộ Thể
  'thien-khuyet-bao-jj': score('thien-khuyet-bao','gates','VV FC OP',2.21,2.4,-0.62), // Hai Nhịp Cửa
  'thien-khuyet-bao-kk': score('thien-khuyet-bao','teeth','BG LT KD',-1.86,1.66,0.46), // Đại Địa Dậm
  'thien-khuyet-bao-ij': score('thien-khuyet-bao','ram','WI PP',1.04,1.17,-0.43), // Bước Trận Tiến
  'thien-khuyet-bao-kl': score('thien-khuyet-bao','pillar','SS WA',1.31,2.86,0.72), // Trụ Đá Trợ Lực
  'thien-khuyet-bao-lu': score('thien-khuyet-bao','lift','LL AV',-1.58,2.54,0.99), // Thuẫn Dâng Hất Bay
  'thien-khuyet-bao-llk': score('thien-khuyet-bao','brace','LB PE',1.92,2.06,0.44), // Hai Tầng Khiên
  'thien-khuyet-bao-ujk': score('thien-khuyet-bao','anvil','MH DL',1.93,3.69,-0.62), // Cổng Đè Từ Trên
  'thien-khuyet-bao-lko': score('thien-khuyet-bao','wall','FK VO',3.14,2.65,0.78), // Thành Đá Dâng Lên
  'thien-khuyet-bao-jklo': score('thien-khuyet-bao','fortress','OG CB',-2.46,3.24,1.45), // Cổng Trận Khép Lại
  'thien-khuyet-bao-uo': score('thien-khuyet-bao','crown','MM LP',1.78,3.63,0.95), // Thiên Môn Ép Xuống

// that-huyen-mon
  'that-huyen-mon-j': score('that-huyen-mon','stitch','WF NL',0.43,1.63,0.41), // Thủy Châm
  'that-huyen-mon-k': score('that-huyen-mon','ram','FR XB',1.53,0.55,0.82), // Thạch Cước
  'that-huyen-mon-l': score('that-huyen-mon','strings','BW OG',-1.54,1.98,0.62), // Phong Huyền Âm
  'that-huyen-mon-jk': score('that-huyen-mon','lotus','AK LP',1.39,1.34,-0.92), // Mộc Liên Đạp
  'that-huyen-mon-jl': score('that-huyen-mon','skewer','WT NO',-0.55,1.01,0.74), // Hỏa Tuyến Phóng
  'that-huyen-mon-ki': score('that-huyen-mon','dart','IT EP',0.71,0.74,-0.38), // Thiết Bộ Xông
  'that-huyen-mon-uj': score('that-huyen-mon','wings','LD GO',2.24,3.27,0.78), // Đàn Bay Lên
  'that-huyen-mon-uo': score('that-huyen-mon','rainbow','HV LS',2.76,3.64,0.95), // Cầu Vồng Rơi
  'that-huyen-mon-lo': score('that-huyen-mon','star','IT WW',1.88,2.58,0.45), // Kim Tâm Vang
  'that-huyen-mon-jjk': score('that-huyen-mon','pollen','FT NW OC NA',2.02,1.63,-0.61), // Ba Nhịp Kim Sa
  'that-huyen-mon-klj': score('that-huyen-mon','braid','GB DP AC VR',-2.25,2.38,1.31), // Xoay Tơ Đổi Sắc
  'that-huyen-mon-lju': score('that-huyen-mon','surge','TX AH',1.96,3.32,0.66), // Nước Lửa Hất Lên
  'that-huyen-mon-ijklo': score('that-huyen-mon','zither','FW NG OC VA PN',2.99,3.86,1.33), // Thất Huyền Hợp Tấu

// ma-diem-mon
  'ma-diem-mon-j': score('ma-diem-mon','plume','TB PW',0.83,1.82,0.39), // Hắc Hỏa Chạm
  'ma-diem-mon-k': score('ma-diem-mon','skate','WV TL',-1.48,0.36,0.42), // Thiêu Gót Đen
  'ma-diem-mon-l': score('ma-diem-mon','crown','LL SV',1.91,2.11,1.14), // Vòng Lửa Đêm
  'ma-diem-mon-jj': score('ma-diem-mon','comet','IK NT PO',-1.3,2.17,0.74), // Ngọn Đuổi Bóng
  'ma-diem-mon-jk': score('ma-diem-mon','bramble','OP KL',-1.18,1.26,-0.52), // Bám Lửa Quấn Chân
  'ma-diem-mon-ki': score('ma-diem-mon','dive','TF ED',0.79,1.56,1.28), // Hắc Hỏa Lao
  'ma-diem-mon-li': score('ma-diem-mon','blaze','KD PP',-2.5,1.72,0.6), // Lửa Theo Bước
  'ma-diem-mon-uj': score('ma-diem-mon','burst','XL AG',1.42,3.23,0.78), // Thiêu Trên Không
  'ma-diem-mon-uo': score('ma-diem-mon','crescent','MG XL',1.85,3.1,-0.77), // Nguyệt Tàn Thiêu
  'ma-diem-mon-jjk': score('ma-diem-mon','hail','IN PB TE DX',1.55,1.67,0.55), // Ba Nhịp Tàn Than
  'ma-diem-mon-jlk': score('ma-diem-mon','vortex','EO TB',3.09,2.31,1.14), // Lan Hỏa Vòng
  'ma-diem-mon-llo': score('ma-diem-mon','furnace','GW VX CA PL',-2.63,3.02,1.38), // Đêm Cháy Liên Hoàn
  'ma-diem-mon-jklo': score('ma-diem-mon','eclipse','HO FI',3.12,3.6,-1.54), // Trăng Đen Thiêu Tận

// thien-sat-tong
  'thien-sat-tong-j': score('thien-sat-tong','glint','RI NX',-0.39,1.5,0.63), // Điểm Sát
  'thien-sat-tong-k': score('thien-sat-tong','teeth','AK XT',-1.47,0.69,-0.62), // Phá Xương Cước
  'thien-sat-tong-l': score('thien-sat-tong','diagonal','SX CR',-1.81,1.84,0.63), // Tinh Trảm Đơn
  'thien-sat-tong-jj': score('thien-sat-tong','stitch','IL ET NC',-0.66,1.66,0.49), // Hai Nhát Chí Mạng
  'thien-sat-tong-jk': score('thien-sat-tong','dart','RW IX',1.06,0.85,0.32), // Đạp Kích Tử Huyệt
  'thien-sat-tong-ki': score('thien-sat-tong','skewer','TW EX',0.36,1.32,1.06), // Xuyên Tâm Lao
  'thien-sat-tong-li': score('thien-sat-tong','comet','HR NT',-1.27,2.79,-0.84), // Sao Băng Xuyên Thể
  'thien-sat-tong-uj': score('thien-sat-tong','plummet','AH NX',0.52,3.9,0.49), // Giáng Mệnh Từ Trên
  'thien-sat-tong-uo': score('thien-sat-tong','star','HM DB',2.24,3.71,0.98), // Tinh Vẫn Nghiền
  'thien-sat-tong-jjk': score('thien-sat-tong','split','XR CX AO LP',-2.14,2.36,0.53), // Ba Nhát Đoạt Mạng
  'thien-sat-tong-klj': score('thien-sat-tong','iris','WT NP HK DN',-1.43,2.39,0.81), // Điểm Huyệt Xoay Vòng
  'thien-sat-tong-ljo': score('thien-sat-tong','shards','IW NT SE PX',1.8,2.25,0.92), // Tinh Quang Đoạt Mệnh
  'thien-sat-tong-ijlko': score('thien-sat-tong','execution','TC NO AE LX NT',-2.85,3.16,1.61), // Một Đường Tuyệt Mệnh

// huyet-sat-tong
  'huyet-sat-tong-j': score('huyet-sat-tong','dart','FK NI',-0.84,1.74,0.52), // Huyết Châm
  'huyet-sat-tong-k': score('huyet-sat-tong','shards','BT LX',1.61,0.69,0.47), // Đá Huyết Vỡ
  'huyet-sat-tong-l': score('huyet-sat-tong','anchor','EN IW',1.04,2.16,0.68), // Hút Huyết Ấn
  'huyet-sat-tong-u': score('huyet-sat-tong','pillar','LT HO',-0.92,3.21,0.43), // Huyết Trụ Dâng
  'huyet-sat-tong-jj': score('huyet-sat-tong','shears','SW CX AR',1.91,1.97,0.75), // Song Huyết Đoạn
  'huyet-sat-tong-jk': score('huyet-sat-tong','frond','GA DT',-1.91,0.53,0.79), // Máu Theo Chân
  'huyet-sat-tong-jl': score('huyet-sat-tong','whip','NC PV',1.37,1.42,-0.46), // Tự Rạch Lấy Lực
  'huyet-sat-tong-jjk': score('huyet-sat-tong','braid','LS CO AX DP',-2.36,1.77,0.86), // Ba Nhát Xích Hà
  'huyet-sat-tong-uj': score('huyet-sat-tong','spring','HG PD',1.32,2.94,0.67), // Máu Rơi Ngược
  'huyet-sat-tong-il': score('huyet-sat-tong','wings','PO KT',1.59,1.91,-0.87), // Hồi Huyết Phi
  'huyet-sat-tong-uio': score('huyet-sat-tong','roots','OV TH',1.63,3.52,0.94), // Trụ Máu Bay Ngược
  'huyet-sat-tong-llo': score('huyet-sat-tong','anvil','AM DB',-2.28,3.81,-1.16), // Tế Huyết Đại Trụ
  'huyet-sat-tong-jklo': score('huyet-sat-tong','heart','VV FS PI TB',2.56,2.87,1.28), // Hấp Huyết Cuồng Tâm
  'huyet-sat-tong-jjko': score('huyet-sat-tong','rain','HG LX AV DL',-2.97,4.16,1.19), // Vạn Huyết Nhuộm Trời

// quy-linh-mon
  'quy-linh-mon-j': score('quy-linh-mon','stitch','BT NF',0.62,1.58,-0.61), // Hồn Châm
  'quy-linh-mon-k': score('quy-linh-mon','mist','WG XL',1.41,0.57,0.64), // Đá Âm Hồn
  'quy-linh-mon-l': score('quy-linh-mon','lantern','IK PN',-0.72,2.35,0.59), // Đèn Hồn Bay
  'quy-linh-mon-u': score('quy-linh-mon','lift','LO KG',1.17,2.72,-0.41), // Hồn Kéo Lên
  'quy-linh-mon-jj': score('quy-linh-mon','grasp','VO CC',2.24,2.45,0.91), // Ma Thủ Song Điệp
  'quy-linh-mon-jl': score('quy-linh-mon','anchor','EH TB',-1.42,2.13,0.66), // Đèn Dẫn Hồn
  'quy-linh-mon-kj': score('quy-linh-mon','skewer','TF EO',-0.77,1.25,0.69), // Xuyên Giáp Hồn
  'quy-linh-mon-ij': score('quy-linh-mon','veil','IC PV',1.79,2.12,0.63), // Bóng Ma Thoáng
  'quy-linh-mon-il': score('quy-linh-mon','comet','XW CA',1.36,2.17,-0.88), // Hồn Lướt Đèn
  'quy-linh-mon-uk': score('quy-linh-mon','cage','MG DD',-1.56,3.36,0.77), // Lồng Hồn Quật
  'quy-linh-mon-jkl': score('quy-linh-mon','lantern','LG WF EP CB',1.91,2.87,-0.72), // Ba Đèn Tụ Hồn
  'quy-linh-mon-kklo': score('quy-linh-mon','shatter','BK PE VO',-2.11,2.19,0.93), // Âm Khiên Vỡ
  'quy-linh-mon-uio': score('quy-linh-mon','chains','LV HF',2.08,3.81,-1.16), // Kéo Hồn Lên Trời
  'quy-linh-mon-lljo': score('quy-linh-mon','vigil','CF OG NA EE',3.11,3.93,1.42), // Trăm Đèn Xuyên Hồn

// tan-tu
  'tan-tu-j': score('tan-tu','split','VO CP',1.45,1.21,0.46), // Gió Vỗ Tay
  'tan-tu-k': score('tan-tu','skip','RB TX',-0.68,0.39,0.79), // Đá Cuội Lăn
  'tan-tu-l': score('tan-tu','whip','KD NL',1.65,0.98,-0.42), // Gậy Điểm Nước
  'tan-tu-u': score('tan-tu','spiral','XB AC',1.53,2.82,0.84), // Lốc Nâng Người
  'tan-tu-jk': score('tan-tu','ram','IT PE XK',1.41,1.23,-0.58), // Quyền Cước Đều
  'tan-tu-lj': score('tan-tu','crest','KO AL DW',1.79,1.92,0.63), // Nước Gậy Đập
  'tan-tu-kj': score('tan-tu','hail','WB NX DP',1.35,2.72,-0.84), // Cuội Rơi Tay
  'tan-tu-ij': score('tan-tu','mist','FI EO',1.09,1.64,0.58), // Lướt Gió Qua
  'tan-tu-ik': score('tan-tu','skate','VS TX',-1.42,0.54,-0.79), // Lướt Đá Trôi
  'tan-tu-uk': score('tan-tu','cataract','RX AO LD',2.16,2.89,0.62), // Gió Đá Rơi
  'tan-tu-jjk': score('tan-tu','burst','BT PO LE NX',-1.97,1.95,0.58), // Ba Chưởng Lộn Xộn
  'tan-tu-uio': score('tan-tu','cleave','MM DT GK',1.24,3.7,0.92), // Gậy Rơi Giữa Trời
  'tan-tu-llo': score('tan-tu','vortex','SV II',2.32,2.61,-1.14), // Gió Đá Hợp Lưu
  'tan-tu-jklo': score('tan-tu','convergence','TP OO FC ED',2.63,3.44,0.89), // Tạp Sức Hội Tụ
};
