// Structured 52-Character Roster Registry (13 sects x Female/Male x Trúc Cơ Sơ kỳ / Trung kỳ)
// Each entry defines distinct hair architecture, hairpin/crown, robe palette, and cultivation tier
// aligned with docs/nhan-vat/roster-52.md.

export const ROSTER_52 = [
  // 1. Tản tu
  { id: 'tan-tu-nu-so', sect: 'tan-tu', gender: 'nu', stage: 'so', name: 'Tạ Miên', baseId: 'tan-tu', hair: { style: 'buoc-thap-tu-nhien', pin: 'go-moc', tint: '#1b1817' } },
  { id: 'tan-tu-nam-so', sect: 'tan-tu', gender: 'nam', stage: 'so', name: 'Lâm Dã', baseId: 'tan-tu', hair: { style: 'bui-roi-du-hanh', pin: 'day-vai', tint: '#1d1a18' } },
  { id: 'tan-tu-nu-trung', sect: 'tan-tu', gender: 'nu', stage: 'trung', name: 'Khương Vãn', baseId: 'tan-tu', hair: { style: 'tet-lech-dai-lua', pin: 'tram-bac', tint: '#14151a' } },
  { id: 'tan-tu-nam-trung', sect: 'tan-tu', gender: 'nam', stage: 'trung', name: 'Bùi Hành Chu', baseId: 'tan-tu', hair: { style: 'cao-ma-vi-day-da', pin: 'vong-dong', tint: '#17171c' } },

  // 2. Hoàng Phong Cốc
  { id: 'hoang-phong-nu-so', sect: 'hoang-phong-coc', gender: 'nu', stage: 'so', name: 'Thẩm Dược Nhi', baseId: 'tho', hair: { style: 'song-bui-duoc-dong', pin: 'tram-tre', tint: '#1f1914' } },
  { id: 'hoang-phong-nam-so', sect: 'hoang-phong-coc', gender: 'nam', stage: 'so', name: 'Từ Mộc Sinh', baseId: 'tho', hair: { style: 'bui-thap-khan-vai', pin: 'day-gai', tint: '#1c1713' } },
  { id: 'hoang-phong-nu-trung', sect: 'hoang-phong-coc', gender: 'nu', stage: 'trung', name: 'Cố Thanh La', baseId: 'tho', hair: { style: 'bui-van-dai-ngoc', pin: 'tram-da-ngoc', tint: '#151311' } },
  { id: 'hoang-phong-nam-trung', sect: 'hoang-phong-coc', gender: 'nam', stage: 'trung', name: 'Ninh Túc', baseId: 'tho', hair: { style: 'mao-go-tram-cung', pin: 'mao-hoang-dong', tint: '#161412' } },

  // 3. Thanh Hư Môn
  { id: 'thanh-hu-nu-so', sect: 'thanh-hu-mon', gender: 'nu', stage: 'so', name: 'Tô Liên Khê', baseId: 'thuy', hair: { style: 'tet-thap-thanh-nha', pin: 'tram-ngoc-bich', tint: '#121820' } },
  { id: 'thanh-hu-nam-so', sect: 'thanh-hu-mon', gender: 'nam', stage: 'so', name: 'Hà Tử Ngôn', baseId: 'thuy-nam', hair: { style: 'dao-bui-don-gian', pin: 'tram-go-xanh', tint: '#141922' } },
  { id: 'thanh-hu-nu-trung', sect: 'thanh-hu-mon', gender: 'nu', stage: 'trung', name: 'Diệp Vân Châu', baseId: 'thuy-vu', hair: { style: 'phi-tien-dai-thuy', pin: 'tram-ngoc-mo', tint: '#0f1620' } },
  { id: 'thanh-hu-nam-trung', sect: 'thanh-hu-mon', gender: 'nam', stage: 'trung', name: 'Lạc Trường Phong', baseId: 'thuy-nam', hair: { style: 'ban-bui-tha-lung', pin: 'mao-thanh-ngoc', tint: '#111824' } },

  // 4. Cự Kiếm Môn
  { id: 'cu-kiem-nu-so', sect: 'cu-kiem-mon', gender: 'nu', stage: 'so', name: 'Hạ Thiết Tâm', baseId: 'loi', hair: { style: 'duoi-ngua-cao-gon', pin: 'vong-sat', tint: '#14161e' } },
  { id: 'cu-kiem-nam-so', sect: 'cu-kiem-mon', gender: 'nam', stage: 'so', name: 'Mạc Sơn', baseId: 'loi', hair: { style: 'bui-chien-toc-day', pin: 'dai-da-den', tint: '#16171d' } },
  { id: 'cu-kiem-nu-trung', sect: 'cu-kiem-mon', gender: 'nu', stage: 'trung', name: 'Kỷ Ninh Sương', baseId: 'loi', hair: { style: 'cao-bui-kiem-tram', pin: 'kiem-tram-bac', tint: '#121722' } },
  { id: 'cu-kiem-nam-trung', sect: 'cu-kiem-mon', gender: 'nam', stage: 'trung', name: 'Tạ Trầm Nhạc', baseId: 'loi', hair: { style: 'mao-huyen-thiet', pin: 'mao-loi-van', tint: '#11141c' } },

  // 5. Hóa Đao Ổ
  { id: 'hoa-dao-nu-so', sect: 'hoa-dao-o', gender: 'nu', stage: 'so', name: 'Chu Hồng Diệp', baseId: 'hoa', hair: { style: 'bui-nghieng-dai-do', pin: 'tram-dong-do', tint: '#201312' } },
  { id: 'hoa-dao-nam-so', sect: 'hoa-dao-o', gender: 'nam', stage: 'so', name: 'La Bất Bình', baseId: 'hoa-nam', hair: { style: 'toc-xoan-buoc-cao', pin: 'day-do-sam', tint: '#1e1311' } },
  { id: 'hoa-dao-nu-trung', sect: 'hoa-dao-o', gender: 'nu', stage: 'trung', name: 'Tần Chiêu Dung', baseId: 'hoa', hair: { style: 'phuong-vi-cao-bui', pin: 'tram-hoa-diem', tint: '#1c1010' } },
  { id: 'hoa-dao-nam-trung', sect: 'hoa-dao-o', gender: 'nam', stage: 'trung', name: 'Ôn Kính Đường', baseId: 'hoa-nam', hair: { style: 'bui-chien-xich-dong', pin: 'mao-xich-dong', tint: '#19100f' } },

  // 6. Ngự Linh Tông
  { id: 'ngu-linh-nu-so', sect: 'ngu-linh-tong', gender: 'nu', stage: 'so', name: 'Lục Thanh Tước', baseId: 'hinh-nhan', hair: { style: 'song-hoan-chuong-dong', pin: 'chuong-linh', tint: '#17191a' } },
  { id: 'ngu-linh-nam-so', sect: 'ngu-linh-tong', gender: 'nam', stage: 'so', name: 'Phùng Tử Mặc', baseId: 'hinh-nhan-nam', hair: { style: 'bui-thap-chot-go', pin: 'chot-khoi-loi', tint: '#181819' } },
  { id: 'ngu-linh-nu-trung', sect: 'ngu-linh-tong', gender: 'nu', stage: 'trung', name: 'Tống Nhược Cầm', baseId: 'hinh-nhan', hair: { style: 'bui-long-khop-bac', pin: 'tram-khop-bac', tint: '#131618' } },
  { id: 'ngu-linh-nam-trung', sect: 'ngu-linh-tong', gender: 'nam', stage: 'trung', name: 'Dư Trọng Huyền', baseId: 'hinh-nhan-nam', hair: { style: 'mao-go-bac-cao', pin: 'mao-ngu-linh', tint: '#14161a' } },

  // 7. Yểm Nguyệt Tông
  { id: 'yem-nguyet-nu-so', sect: 'yem-nguyet-tong', gender: 'nu', stage: 'so', name: 'Bạch Dạ Lan', baseId: 'thoi-mien', hair: { style: 'tha-dai-khan-gay', pin: 'tram-ban-nguyet', tint: '#151320' } },
  { id: 'yem-nguyet-nam-so', sect: 'yem-nguyet-tong', gender: 'nam', stage: 'so', name: 'Sầm Hạc Ảnh', baseId: 'thoi-mien-nam', hair: { style: 'ban-bui-che-mai', pin: 'tram-tim-bac', tint: '#14121e' } },
  { id: 'yem-nguyet-nu-trung', sect: 'yem-nguyet-tong', gender: 'nu', stage: 'trung', name: 'Ninh Tử Nguyệt', baseId: 'thoi-mien', hair: { style: 'van-nguyet-dai-lua', pin: 'mao-nguyet-anh', tint: '#12101c' } },
  { id: 'yem-nguyet-nam-trung', sect: 'yem-nguyet-tong', gender: 'nam', stage: 'trung', name: 'Tạ Vô Thanh', baseId: 'thoi-mien-nam', hair: { style: 'truong-phat-bac-nguyet', pin: 'mao-nguyet-bac', tint: '#13111d' } },

  // 8. Thiên Khuyết Bảo
  { id: 'thien-khuyet-nu-so', sect: 'thien-khuyet-bao', gender: 'nu', stage: 'so', name: 'Vệ Tố Cầm', baseId: 'tho', hair: { style: 'bui-tron-chat-che', pin: 'tram-da-trang', tint: '#1a1a1c' } },
  { id: 'thien-khuyet-nam-so', sect: 'thien-khuyet-bao', gender: 'nam', stage: 'so', name: 'Đỗ Quan Sơn', baseId: 'tho', hair: { style: 'bui-vuong-vung-chac', pin: 'vong-da-dong', tint: '#18181a' } },
  { id: 'thien-khuyet-nu-trung', sect: 'thien-khuyet-bao', gender: 'nu', stage: 'trung', name: 'Lâm Tĩnh Uyên', baseId: 'thuy', hair: { style: 'cao-bui-tran-van', pin: 'mao-thach-ngoc', tint: '#14161a' } },
  { id: 'thien-khuyet-nam-trung', sect: 'thien-khuyet-bao', gender: 'nam', stage: 'trung', name: 'Văn Mặc', baseId: 'thuy-nam', hair: { style: 'cao-bui-mac-van', pin: 'mao-thanh-dong', tint: '#111419' } },

  // 9. Thất Huyền Môn
  { id: 'that-huyen-nu-so', sect: 'that-huyen-mon', gender: 'nu', stage: 'so', name: 'Trình Tiểu Khúc', baseId: 'thuy', hair: { style: 'tet-nhi-day-dan', pin: 'tram-go-cam', tint: '#1b1718' } },
  { id: 'that-huyen-nam-so', sect: 'that-huyen-mon', gender: 'nam', stage: 'so', name: 'Dư Minh Sinh', baseId: 'tan-tu', hair: { style: 'bui-thu-sinh-thuong', pin: 'tram-tieu-truc', tint: '#18161a' } },
  { id: 'that-huyen-nu-trung', sect: 'that-huyen-mon', gender: 'nu', stage: 'trung', name: 'Tạ Ngân Tranh', baseId: 'thuy', hair: { style: 'van-cam-ngan-ti', pin: 'tram-ngan-huyen', tint: '#14141c' } },
  { id: 'that-huyen-nam-trung', sect: 'that-huyen-mon', gender: 'nam', stage: 'trung', name: 'Kha Trường Cung', baseId: 'thuy-nam', hair: { style: 'ban-bui-nha-si', pin: 'mao-that-huyen', tint: '#15151e' } },

  // 10. Ma Diễm Môn
  { id: 'ma-diem-nu-so', sect: 'ma-diem-mon', gender: 'nu', stage: 'so', name: 'Hỏa Yên', baseId: 'hoa', hair: { style: 'toc-chay-canh-buoc-lech', pin: 'tram-than-den', tint: '#1a1114' } },
  { id: 'ma-diem-nam-so', sect: 'ma-diem-mon', gender: 'nam', stage: 'so', name: 'Cừu Tẫn', baseId: 'hoa-nam', hair: { style: 'toc-roi-tro-tan', pin: 'day-bac-den', tint: '#181012' } },
  { id: 'ma-diem-nu-trung', sect: 'ma-diem-mon', gender: 'nu', stage: 'trung', name: 'La Huyền Chúc', baseId: 'hoa', hair: { style: 'cao-bui-ma-diem', pin: 'tram-xuong-do', tint: '#140c10' } },
  { id: 'ma-diem-nam-trung', sect: 'ma-diem-mon', gender: 'nam', stage: 'trung', name: 'Hàn Cốt Minh', baseId: 'hoa-nam', hair: { style: 'truong-phat-am-hoa', pin: 'mao-huyen-thiet', tint: '#120b0f' } },

  // 11. Thiên Sát Tông
  { id: 'thien-sat-nu-so', sect: 'thien-sat-tong', gender: 'nu', stage: 'so', name: 'Tịch Dao', baseId: 'thoi-mien', hair: { style: 'duoi-ngua-sat-thu', pin: 'dao-tram-nho', tint: '#131216' } },
  { id: 'thien-sat-nam-so', sect: 'thien-sat-tong', gender: 'nam', stage: 'so', name: 'Lương Tử Sát', baseId: 'loi', hair: { style: 'toc-ngan-buoc-sau', pin: 'khoa-sat-den', tint: '#121215' } },
  { id: 'thien-sat-nu-trung', sect: 'thien-sat-tong', gender: 'nu', stage: 'trung', name: 'Mộ Dung Tuyết', baseId: 'thoi-mien', hair: { style: 'ban-bui-han-tuyet', pin: 'tram-han-thiet', tint: '#1a1c24' } },
  { id: 'thien-sat-nam-trung', sect: 'thien-sat-tong', gender: 'nam', stage: 'trung', name: 'Tần Khuyết', baseId: 'loi', hair: { style: 'truong-phat-sat-khi', pin: 'mao-sat-anh', tint: '#101014' } },

  // 12. Huyết Sát Tông
  { id: 'huyet-sat-nu-so', sect: 'huyet-sat-tong', gender: 'nu', stage: 'so', name: 'Tô Hồng Lăng', baseId: 'hoa', hair: { style: 'bui-lech-dai-huyet', pin: 'tram-huyet-ngoc', tint: '#221014' } },
  { id: 'huyet-sat-nam-so', sect: 'huyet-sat-tong', gender: 'nam', stage: 'so', name: 'Mạnh Tàn', baseId: 'hoa-nam', hair: { style: 'toc-xu-buoc-day-do', pin: 'vong-sat-ri', tint: '#1d0f12' } },
  { id: 'huyet-sat-nu-trung', sect: 'huyet-sat-tong', gender: 'nu', stage: 'trung', name: 'Đàm Yên Chi', baseId: 'hoa', hair: { style: 'van-huyet-tram-den', pin: 'tram-da-den-do', tint: '#1a0c10' } },
  { id: 'huyet-sat-nam-trung', sect: 'huyet-sat-tong', gender: 'nam', stage: 'trung', name: 'Bùi Huyết Hà', baseId: 'hoa-nam', hair: { style: 'mao-huyet-dong', pin: 'mao-huyet-sat', tint: '#170a0d' } },

  // 13. Quỷ Linh Môn
  { id: 'quy-linh-nu-so', sect: 'quy-linh-mon', gender: 'nu', stage: 'so', name: 'Lạc U Lan', baseId: 'hinh-nhan', hair: { style: 'tha-dai-khan-u-linh', pin: 'chuong-ngoc-xam', tint: '#12191c' } },
  { id: 'quy-linh-nam-so', sect: 'quy-linh-mon', gender: 'nam', stage: 'so', name: 'Kỷ Dạ Minh', baseId: 'hinh-nhan-nam', hair: { style: 'mai-dai-bui-thap', pin: 'the-hon-go', tint: '#101619' } },
  { id: 'quy-linh-nu-trung', sect: 'quy-linh-mon', gender: 'nu', stage: 'trung', name: 'Mục Thanh Hồn', baseId: 'hinh-nhan', hair: { style: 'bui-u-dang-ngoc-chi', pin: 'tram-thanh-hon', tint: '#0e171a' } },
  { id: 'quy-linh-nam-trung', sect: 'quy-linh-mon', gender: 'nam', stage: 'trung', name: 'Sở Vô Kỵ', baseId: 'hinh-nhan-nam', hair: { style: 'cao-bui-u-ngoc', pin: 'mao-quy-linh', tint: '#0d1518' } },
];
