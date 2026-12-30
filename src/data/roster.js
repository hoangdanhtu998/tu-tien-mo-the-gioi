// Extensible Named Character Roster grouped by Sect (Môn Phái -> Danh Sách Nhân Vật có Tên, Giới Tính, Độ Tuổi, Ngoại Hình)
// Structured as an array per sect so any sect can hold 5–6+ distinct named characters at the same cultivation realm!

export const AGE_GROUPS = [
  { id: 0, label: 'Thiếu Niên', desc: '15–19 tuổi · Thân hình thanh thoát, linh khí sơ khai' },
  { id: 1, label: 'Thanh Niên', desc: '20–32 tuổi · Đỉnh cao khí huyết, dáng chuẩn tiên hiệp' },
  { id: 2, label: 'Trung Niên', desc: '35–55 tuổi · Vai rộng uy nghi, khí thế tông sư' },
  { id: 3, label: 'Cao Nhân', desc: 'Trên trăm tuổi · Tóc điểm sương bạc, đạo cốt tiên phong' },
];

export const SECT_ROSTER = {
  'mac-van-cac': [
    { id: 'han-mac', name: 'Hàn Mặc', title: 'Mặc Vân Kiếm Tiên', gender: 'nam', age: 1, model: 'lang-tieu', dye: 'original', weapon: 'mac-van-but', stance: 'hand', realm: 1 },
    { id: 'mac-thanh-lien', name: 'Tô Thanh Liên', title: 'Trúc Lâm Kiếm Quân', gender: 'nam', age: 1, model: 'thanh-lien-kiem', dye: 'original', weapon: 'mac-van-but', stance: 'hand', realm: 2 },
    { id: 'mac-bach-tuyet', name: 'Mặc Ngưng Sương', title: 'Họa Quyển Tiên Tử', gender: 'nu', age: 1, model: 'bach-huyet-nu', dye: 'bach-ngoc', weapon: 'that-huyen-cam', stance: 'float', realm: 2 },
    { id: 'mac-lao-to', name: 'Hàn Thanh Hư', title: 'Mặc Các Trưởng Lão', gender: 'nam', age: 3, model: 'lang-tieu', dye: 'huyen-mac', weapon: 'cuu-thien-de-kiem', stance: 'float', realm: 5 },
  ],
  'thanh-hu-mon': [
    { id: 'bach-tuyet', name: 'Bạch Tuyết', title: 'Băng Liên Tiên Tử', gender: 'nu', age: 1, model: 'bach-huyet-nu', dye: 'lam-bang', weapon: 'han-bang-truong', stance: 'hand', realm: 3 },
    { id: 'thuy-vu-nam', name: 'Lâm Thanh Vũ', title: 'Thanh Hư Kiếm Sĩ', gender: 'nam', age: 1, model: 'thanh-lien-kiem', dye: 'lam-bang', weapon: 'han-bang-truong', stance: 'hand', realm: 2 },
    { id: 'thanh-hu-nu', name: 'Tần Băng Dao', title: 'Ngọc Lộ Sư Muội', gender: 'nu', age: 0, model: 'bach-huyet-nu', dye: 'bach-ngoc', weapon: 'han-bang-truong', stance: 'hand', realm: 1 },
  ],
  'hoa-dao-o': [
    { id: 'phuong-hoang', name: 'Phượng Cửu Ca', title: 'Hóa Thần Thần Nữ', gender: 'nu', age: 1, model: 'hoa-than-nu', dye: 'chu-sa', weapon: 'phuong-hoang-dao', stance: 'hand', realm: 4 },
    { id: 'hoa-dao-nam', name: 'Viêm Liệt Dương', title: 'Xích Diễm Đao Hoàng', gender: 'nam', age: 2, model: 'kim-dan-de', dye: 'chu-sa', weapon: 'phuong-hoang-dao', stance: 'hand', realm: 4 },
    { id: 'hoa-dao-yeu', name: 'Hồng Lăng', title: 'Chu Tước Đệ Tử', gender: 'nu', age: 0, model: 'cuu-vi-yeu-co', dye: 'chu-sa', weapon: 'phuong-hoang-dao', stance: 'hand', realm: 2 },
  ],
  'hoang-phong-coc': [
    { id: 'kim-dan-ton', name: 'Lý Đan Dương', title: 'Hoàng Kim Đạo Tôn', gender: 'nam', age: 3, model: 'kim-dan-de', dye: 'hoang-gia', weapon: 'tu-kim-phat-tran', stance: 'hand', realm: 2 },
    { id: 'hoang-phong-nam', name: 'Hàn Lập (Thanh Niên)', title: 'Thanh Trúc Dược Sư', gender: 'nam', age: 1, model: 'thanh-lien-kiem', dye: 'original', weapon: 'tu-kim-phat-tran', stance: 'hand', realm: 2 },
    { id: 'hoang-phong-nu', name: 'Nam Cung Uyển', title: 'Linh Dược Tiên Tử', gender: 'nu', age: 1, model: 'bach-huyet-nu', dye: 'bach-ngoc', weapon: 'that-huyen-cam', stance: 'float', realm: 2 },
  ],
  'cu-kiem-mon': [
    { id: 'loi-de', name: 'Lôi Đế · Tử Tiêu', title: 'Tử Tiêu Kiếm Hoàng', gender: 'nam', age: 2, model: 'loi-de-kiem', dye: 'original', weapon: 'cuu-thien-de-kiem', stance: 'hand', realm: 4 },
    { id: 'cu-kiem-nam', name: 'Lăng Tiêu', title: 'Cự Kiếm Kiếm Tôn', gender: 'nam', age: 1, model: 'lang-tieu', dye: 'tinh-ha', weapon: 'cuu-thien-de-kiem', stance: 'float', realm: 4 },
    { id: 'cu-kiem-truc', name: 'Diệp Cô Thành', title: 'Thanh Liên Kiếm Khách', gender: 'nam', age: 2, model: 'thanh-lien-kiem', dye: 'huyen-mac', weapon: 'cuu-thien-de-kiem', stance: 'hand', realm: 4 },
    { id: 'cu-kiem-nu', name: 'Kiếm Linh Nhi', title: 'Hàn Quang Kiếm Nữ', gender: 'nu', age: 0, model: 'bach-huyet-nu', dye: 'tinh-ha', weapon: 'cuu-thien-de-kiem', stance: 'float', realm: 2 },
  ],
  'ngu-linh-tong': [
    { id: 'cuu-thien', name: 'Cửu Thiên Đế Tôn', title: 'Đại Thừa Tinh Hoàng', gender: 'nam', age: 2, model: 'dai-thua-ton', dye: 'tinh-ha', weapon: 'cuu-thien-de-kiem', stance: 'float', realm: 6 },
    { id: 'ngu-linh-nu', name: 'Linh Lung', title: 'Tinh Hà Thánh Nữ', gender: 'nu', age: 1, model: 'hoa-than-nu', dye: 'tinh-ha', weapon: 'that-huyen-cam', stance: 'float', realm: 5 },
  ],
  'yem-nguyet-tong': [
    { id: 'cuu-vi-nu', name: 'Bạch Ly · Cửu Vĩ', title: 'Hồng Trần Yêu Cơ', gender: 'nu', age: 1, model: 'cuu-vi-yeu-co', dye: 'original', weapon: 'that-huyen-cam', stance: 'float', realm: 4 },
    { id: 'yem-nguyet-nam', name: 'Nguyệt Vô Ngân', title: 'Ảo Nguyệt Công Tử', gender: 'nam', age: 1, model: 'dai-thua-ton', dye: 'huyen-mac', weapon: 'mac-van-but', stance: 'hand', realm: 3 },
  ],
  'that-huyen-mon': [
    { id: 'that-huyen-nu', name: 'Cầm Tâm Tiên Tử', title: 'Cửu Tiêu Cầm Sư', gender: 'nu', age: 1, model: 'bach-huyet-nu', dye: 'bach-ngoc', weapon: 'that-huyen-cam', stance: 'float', realm: 2 },
    { id: 'that-huyen-nam', name: 'Mạc Phàm', title: 'Thất Huyền Thiếu Chủ', gender: 'nam', age: 0, model: 'thanh-lien-kiem', dye: 'original', weapon: 'mac-van-but', stance: 'hand', realm: 1 },
  ],
  'thien-khuyet-bao': [
    { id: 'thien-khuyet-nam', name: 'Thiết Chiến Thiên', title: 'Trấn Bảo Kim Cang', gender: 'nam', age: 2, model: 'kim-dan-de', dye: 'huyen-mac', weapon: 'phuong-hoang-dao', stance: 'hand', realm: 3 },
    { id: 'thien-khuyet-nu', name: 'Thẩm Thanh Lan', title: 'Kim Giáp Nữ Tướng', gender: 'nu', age: 1, model: 'hoa-than-nu', dye: 'hoang-gia', weapon: 'phuong-hoang-dao', stance: 'hand', realm: 3 },
  ],
  'ma-diem-mon': [
    { id: 'huyet-nguyet', name: 'Huyết Nguyệt Ma Tôn', title: 'Nguyên Anh Ma Đế', gender: 'nam', age: 2, model: 'nguyen-anh-ma', dye: 'huyet-anh', weapon: 'huyet-nguyet-liem', stance: 'hand', realm: 3 },
    { id: 'ma-diem-nu', name: 'Ma Diễm Yêu Cơ', title: 'Hắc Viêm Thánh Nữ', gender: 'nu', age: 1, model: 'cuu-vi-yeu-co', dye: 'huyet-anh', weapon: 'huyet-nguyet-liem', stance: 'hand', realm: 3 },
  ],
  'huyet-sat-tong': [
    { id: 'huyet-sat-nam', name: 'Lệ Huyết Quân', title: 'Huyết Hải Sát Thần', gender: 'nam', age: 2, model: 'nguyen-anh-ma', dye: 'chu-sa', weapon: 'huyet-nguyet-liem', stance: 'hand', realm: 4 },
    { id: 'huyet-sat-nu', name: 'Huyết La Sát', title: 'Hồng Trần Huyết Cơ', gender: 'nu', age: 1, model: 'cuu-vi-yeu-co', dye: 'chu-sa', weapon: 'huyet-nguyet-liem', stance: 'hand', realm: 4 },
  ],
  'thien-sat-tong': [
    { id: 'thien-sat-nam', name: 'Lãnh Vô Tình', title: 'Thiên Sát Ám Đế', gender: 'nam', age: 1, model: 'nguyen-anh-ma', dye: 'huyen-mac', weapon: 'huyet-nguyet-liem', stance: 'hand', realm: 4 },
    { id: 'thien-sat-nu', name: 'Dạ Mị', title: 'U Ảnh Thích Khách', gender: 'nu', age: 1, model: 'cuu-vi-yeu-co', dye: 'huyen-mac', weapon: 'phuong-hoang-dao', stance: 'hand', realm: 3 },
  ],
  'quy-linh-mon': [
    { id: 'quy-linh-nu', name: 'Hồ U Liên', title: 'Quỷ Linh U Nữ', gender: 'nu', age: 1, model: 'u-minh-nu', dye: 'original', weapon: 'u-hon-dang-truong', stance: 'hand', realm: 3 },
    { id: 'quy-linh-nam', name: 'U Minh Quỷ Tôn', title: 'Vạn Hồn Đăng Chủ', gender: 'nam', age: 3, model: 'lang-tieu', dye: 'huyen-mac', weapon: 'u-hon-dang-truong', stance: 'hand', realm: 4 },
    { id: 'quy-linh-loi', name: 'Âm Lôi Quỷ Sứ', title: 'U Minh Lôi Đế', gender: 'nam', age: 2, model: 'loi-de-kiem', dye: 'huyen-mac', weapon: 'u-hon-dang-truong', stance: 'hand', realm: 4 },
  ],
  'tan-tu': [
    { id: 'tan-tu-nam', name: 'Tiêu Dao Tử', title: 'Thanh Phong Tản Tu', gender: 'nam', age: 1, model: 'thanh-lien-kiem', dye: 'original', weapon: 'tu-kim-phat-tran', stance: 'hand', realm: 1 },
    { id: 'tan-tu-nu', name: 'Vân Mộng Dao', title: 'Hồng Trần Du Tiên', gender: 'nu', age: 1, model: 'cuu-vi-yeu-co', dye: 'bach-ngoc', weapon: 'han-bang-truong', stance: 'hand', realm: 1 },
  ],
};

export function getRosterForSect(sectId, genderFilter = 'all') {
  const list = SECT_ROSTER[sectId] || SECT_ROSTER['mac-van-cac'];
  if (genderFilter === 'nam' || genderFilter === 'nu') {
    const filtered = list.filter((c) => c.gender === genderFilter);
    return filtered.length ? filtered : list;
  }
  return list;
}
