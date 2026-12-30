// The sects a player can join. One source for the chooser page, the logos and (later) the game.
// people: the figure ids in public/people (nu = female, nam = male). Empty = no figure yet.
// power: 1..5, our own balance guess, not taken from any novel.
// unverified: the name is from memory and has not been checked against a source.
export const SECTS = [
  { id: 'mac-van-cac', name: 'Mặc Vân Kiếm Các', han: '墨云剑阁', kind: 'chinh', element: 'Thủy Mặc · Bút Kiếm', power: 5, accent: '#d8b464',
    blurb: 'Môn phái của Hàn Mặc: lấy thủy mặc làm kiếm khí, nhất bút định sơn hà.', strengths: ['Kiếm khí thủy mặc biến ảo', 'Công thủ toàn diện, chuỗi combo mượt'], weaknesses: ['Đòi hỏi nhịp tay chuẩn', 'Tiêu hao linh lực khi nối đại chiêu'], people: { nam: 'lang-tieu', nu: 'bach-huyet-nu' } },
  { id: 'tan-tu', name: 'Tản tu', han: '散修', kind: 'tan', element: 'Không môn phái', power: 2, accent: '#b9b29a',
    blurb: 'Không theo môn nào. Tự học, tự chọn đường đi.', strengths: ['Tự do chọn đường', 'Không bị ràng buộc'], weaknesses: ['Không được môn trợ giúp', 'Tài nguyên khan hiếm'], people: { nam: 'kim-dan-de', nu: 'bach-huyet-nu' } },
  { id: 'hoang-phong-coc', name: 'Hoàng Phong Cốc', han: '黄枫谷', kind: 'chinh', element: 'Thổ · dược', power: 3, accent: '#b8914e',
    blurb: 'Môn trồng và luyện linh dược.', strengths: ['Trồng và luyện linh dược', 'Hồi phục, bền bỉ'], weaknesses: ['Ra đòn chậm', 'Đánh xa yếu'], people: { nam: 'kim-dan-de', nu: 'bach-huyet-nu' } },
  { id: 'thanh-hu-mon', name: 'Thanh Hư Môn', han: '清虚门', kind: 'chinh', element: 'Thủy · tĩnh', power: 3, accent: '#5f97a4',
    blurb: 'Môn tĩnh tâm, đi nước và gió.', strengths: ['Kiểm soát đám đông', 'Né tránh tốt'], weaknesses: ['Lực đánh thấp'], people: { nu: 'bach-huyet-nu', nam: 'thuy-vu' } },
  { id: 'cu-kiem-mon', name: 'Cự Kiếm Môn', han: '巨剑门', kind: 'chinh', element: 'Lôi · kiếm', power: 4, accent: '#7f8ec7',
    blurb: 'Môn kiếm, đánh nhanh và mạnh.', strengths: ['Đòn mạnh', 'Tốc độ cao'], weaknesses: ['Thủ kém', 'Tốn linh lực'], people: { nam: 'lang-tieu', nu: 'bach-huyet-nu' } },
  { id: 'hoa-dao-o', name: 'Hóa Đao Ổ', han: '化刀坞', kind: 'chinh', element: 'Hỏa · đao', power: 4, accent: '#c4612f',
    blurb: 'Môn đao, sát thương liên tục.', strengths: ['Sát thương liên tục', 'Gây bỏng'], weaknesses: ['Tự hao', 'Kém khi bị kiềm chế'], people: { nu: 'hoa-than-nu', nam: 'kim-dan-de' } },
  { id: 'ngu-linh-tong', name: 'Ngự Linh Tông', han: '御灵宗', kind: 'chinh', element: 'Khôi lỗi', power: 4, accent: '#a88a5c',
    blurb: 'Môn triệu hồi và điều khiển khôi lỗi.', strengths: ['Triệu hồi', 'Đánh từ xa'], weaknesses: ['Người điều khiển yếu khi bị đánh'], people: { nam: 'dai-thua-ton', nu: 'hoa-than-nu' } },
  { id: 'yem-nguyet-tong', name: 'Yểm Nguyệt Tông', han: '掩月宗', kind: 'chinh', element: 'Thôi miên · ảo cảnh', power: 4, accent: '#8a6fb0',
    blurb: 'Môn ảo cảnh, làm đối thủ lạc hướng.', strengths: ['Làm mất tầm nhìn', 'Khống chế'], weaknesses: ['Máu thấp', 'Dễ bị chạm trúng'], people: { nu: 'bach-huyet-nu', nam: 'dai-thua-ton' } },
  { id: 'thien-khuyet-bao', name: 'Thiên Khuyết Bảo', han: '天阙堡', kind: 'chinh', element: 'Phòng thủ · trận', power: 3, accent: '#9aa3a8',
    blurb: 'Bảo vệ đồng đội bằng khiên và trận.', strengths: ['Khiên và trận', 'Bảo vệ đồng đội'], weaknesses: ['Chậm', 'Khó cơ động'], people: { nam: 'kim-dan-de' } },
  { id: 'that-huyen-mon', name: 'Thất Huyền Môn', han: '七玄门', kind: 'chinh', element: 'Đa hệ', power: 2, accent: '#6f8f7a', unverified: true,
    blurb: 'Môn học nhiều kỹ, không nổi trội ở mảng nào.', strengths: ['Cân bằng', 'Học nhiều kỹ'], weaknesses: ['Không nổi trội'], people: { nam: 'lang-tieu' } },
  { id: 'ma-diem-mon', name: 'Ma Diễm Môn', han: null, kind: 'ma', element: 'Lửa âm', power: 4, accent: '#7a2a2a',
    blurb: 'Môn ma đạo, đốt theo thời gian.', strengths: ['Đốt theo thời gian', 'Mạnh về đêm'], weaknesses: ['Yếu ban ngày'], people: { nam: 'nguyen-anh-ma', nu: 'hoa-than-nu' } },
  { id: 'thien-sat-tong', name: 'Thiên Sát Tông', han: null, kind: 'ma', element: 'Sát', power: 4, accent: '#5a2a5a',
    blurb: 'Môn ma đạo, đòn chí mạng.', strengths: ['Đòn chí mạng', 'Hạ đối thủ nhanh'], weaknesses: ['Thủ rất yếu'], people: { nam: 'nguyen-anh-ma' } },
  { id: 'huyet-sat-tong', name: 'Huyết Sát Tông', han: null, kind: 'ma', element: 'Máu', power: 4, accent: '#8a1f22',
    blurb: 'Môn ma đạo, hút máu hồi lại.', strengths: ['Hút máu hồi lại', 'Bền khi chiến đấu'], weaknesses: ['Tự tổn hao'], people: { nam: 'nguyen-anh-ma', nu: 'hoa-than-nu' } },
  { id: 'quy-linh-mon', name: 'Quỷ Linh Môn', han: null, kind: 'ma', element: 'Hồn', power: 4, accent: '#3f5a5a',
    blurb: 'Môn ma đạo, gọi hồn đánh từ xa.', strengths: ['Đánh từ xa', 'Xuyên đòn thường'], weaknesses: ['Khó chơi, cần kỹ năng'], people: { nam: 'nguyen-anh-ma' } },
];

export const KINDS = { all: 'Tất cả', chinh: 'Chính đạo', ma: 'Ma đạo', tan: 'Tản tu' };

// The elements (hệ). Each has a palette and a visual language used by the figures' colours and, later, by effects.
// Kim, Mộc, Phong, Băng are new: no figure or effect uses them yet.
export const ELEMENTS = {
  tho: { name: 'Thổ', color: '#b8914e', look: 'đá, đất, vảy nâu' },
  thuy: { name: 'Thủy', color: '#5f97a4', look: 'sóng, sương, xanh lam' },
  loi: { name: 'Lôi', color: '#7f8ec7', look: 'tia sét, tím xanh' },
  hoa: { name: 'Hỏa', color: '#c4612f', look: 'lửa, than, đỏ cam' },
  khoi: { name: 'Khôi lỗi', color: '#a88a5c', look: 'gỗ, dây, nâu vàng' },
  'thoi-mien': { name: 'Thôi miên', color: '#8a6fb0', look: 'ảo cảnh, tím, sương mờ' },
  kim: { name: 'Kim', color: '#c9c2a8', look: 'kim loại, bạc, ánh sáng lạnh' },
  moc: { name: 'Mộc', color: '#5f8f4a', look: 'cây, lá, xanh lục' },
  phong: { name: 'Phong', color: '#9fc9c4', look: 'gió, lá bay, xanh nhạt' },
  bang: { name: 'Băng', color: '#b8e2ef', look: 'băng, tuyết, trắng xanh' },
};
