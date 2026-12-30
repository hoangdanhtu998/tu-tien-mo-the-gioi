# Roster nhân vật môn phái · 52 thiết kế độc lập

Cập nhật 27/12/2026. Mục tiêu theo yêu cầu chủ dự án: 13 lựa chọn trong `src/data/sects.js` (12 môn phái và Tản tu) × nam/nữ × Trúc Cơ Sơ kỳ/Trúc Cơ Trung kỳ = 52 nhân vật riêng. Tên bên dưới là tên mỹ thuật đề xuất, không phải dữ kiện truyện đã xác minh.

## Quy tắc

- Mỗi ô có ID, tên, khuôn mặt, tóc, tỷ lệ, silhouette, phục sức, đồ mang theo và nhịp diễn riêng. Mỗi ô xuất thành asset nhân vật riêng; không đổi màu cùng một model để giả thành người khác.
- Có thể dùng chung công cụ tạo mesh, bộ xương nền, shader và solver vải. Mỗi nhân vật vẫn cần hình khối, tỷ lệ, trang phục, weight và pose được thiết kế riêng.
- Trung kỳ phải nhìn tinh luyện và mạnh hơn Sơ kỳ qua phom cắt, cấu trúc chịu lực, vật liệu, cách mang đạo cụ, tư thế và độ kiểm soát chuyển động. Không chỉ tăng glow, màu vàng hoặc độ bóng.
- Mốc Vân Mặc VM02 là mỹ thuật cấp cao **trên Trúc Cơ Trung kỳ**. Giữ asset VM02 đã được duyệt; dùng làm mốc phân cấp cao hơn, không sao chép đồ, dáng hoặc mặt vào 52 người và không tự sửa/gán lại stage cho VM02.
- Nam/nữ là hai nhân vật riêng, không dùng cùng mesh rồi đổi body shape. Không ép mọi người thành dáng mẫu giống nhau; tỷ lệ theo nghề, vũ khí và cách di chuyển.
- Hiện vật trong `public/people/` là legacy cho đến khi qua QA ở `docs/rules/05-nhan-vat-quai-qa.md`. Concept hoặc placeholder không được tính là nhân vật đã hoàn thành.

## Mỗi môn phái

Mỗi dòng ghi bốn người riêng: nữ Sơ kỳ, nam Sơ kỳ, nữ Trung kỳ, nam Trung kỳ. Các đặc điểm là brief tạo hình, không thay đổi damage hoặc luật chiến đấu.

| Môn | Trúc Cơ Sơ kỳ · nữ | Trúc Cơ Sơ kỳ · nam | Trúc Cơ Trung kỳ · nữ | Trúc Cơ Trung kỳ · nam |
|---|---|---|---|---|
| Tản tu | `tan-tu-nu-so` · Tạ Miên — áo vá lệch, túi đồ và khăn vai, dáng gọn thực dụng | `tan-tu-nam-so` · Lâm Dã — áo chắp nhiều lớp, găng lệch bên, kiếm ngắn bọc vải | `tan-tu-nu-trung` · Khương Vãn — áo dài xẻ hai tầng, khăn vai dẫn lực, hộp kim châm | `tan-tu-nam-trung` · Bùi Hành Chu — áo du hành ghép da-vải, kiếm gập, dây cuộn sau hông |
| Hoàng Phong Cốc | `hoang-phong-nu-so` · Thẩm Dược Nhi — áo điền vụ ngắn, giỏ thuốc thấp, gấu áo dính đất | `hoang-phong-nam-so` · Từ Mộc Sinh — áo chần lệch vạt, bao tay đào đất, túi thảo dược cứng | `hoang-phong-nu-trung` · Cố Thanh La — trường sam có vai dựng lệch, hộp dược chạm, trâm đá | `hoang-phong-nam-trung` · Ninh Túc — áo cổ gập, giáp vai gỗ sẫm, hồ lô khóa sát đai |
| Thanh Hư Môn | `thanh-hu-nu-so` · Tô Liên Khê — áo quấn gọn, tay áo chống vướng, tóc tết thấp | `thanh-hu-nam-so` · Hà Tử Ngôn — giao lĩnh vải thô, nút đai lệch, đoản kiếm vỏ gỗ | `thanh-hu-nu-trung` · Diệp Vân Châu — tay áo tách tà, nẹp chìm, trâm ngọc mờ | `thanh-hu-nam-trung` · Lạc Trường Phong — áo choàng ngắn sau lưng, đai rộng, trường kiếm đặt thấp |
| Cự Kiếm Môn | `cu-kiem-nu-so` · Hạ Thiết Tâm — vai/cẳng tay khỏe, giáp vải đệm, kiếm nặng đeo xéo | `cu-kiem-nam-so` · Mạc Sơn — chân trụ rộng, giáp tập còn dấu dũa, bao kiếm thô | `cu-kiem-nu-trung` · Kỷ Ninh Sương — phiến giáp theo xương vai, vạt ngắn, đại kiếm đặt thấp | `cu-kiem-nam-trung` · Tạ Trầm Nhạc — giáp sắt đen mòn cạnh, chuôi dài, đai giữ hông |
| Hóa Đao Ổ | `hoa-dao-nu-so` · Chu Hồng Diệp — áo ngắn nhiều nếp, đai đỏ sẫm, đoản đao sém vỏ | `hoa-dao-nam-so` · La Bất Bình — áo chéo ngực, bọc cổ tay, đao cong còn dấu mài | `hoa-dao-nu-trung` · Tần Chiêu Dung — tà áo mở theo hướng chém, giáp ngực chia lớp, đao bản rộng | `hoa-dao-nam-trung` · Ôn Kính Đường — áo khoác lệch vai, miếng che cẳng tay chịu nhiệt, đao dọc hông |
| Ngự Linh Tông | `ngu-linh-nu-so` · Lục Thanh Tước — áo nhiều điểm buộc, hộp khớp gỗ trước ngực, tay giữ dây | `ngu-linh-nam-so` · Phùng Tử Mặc — cổ hơi cúi vì dụng cụ, chốt đồng trên đai, búp bê gấp gọn | `ngu-linh-nu-trung` · Tống Nhược Cầm — áo ngoài như khung điều khiển, hộp lệnh bên sườn, dây có nút chặn | `ngu-linh-nam-trung` · Dư Trọng Huyền — vai rộng chịu lực, đai đối trọng, giáp gỗ-bạc và trượng ngắn |
| Yểm Nguyệt Tông | `yem-nguyet-nu-so` · Bạch Dạ Lan — khăn gáy, vạt bất đối xứng, gương mờ trong tay áo | `yem-nguyet-nam-so` · Sầm Hạc Ảnh — áo tối lót tím, dải tay ngắn, dao mảnh ở đai | `yem-nguyet-nu-trung` · Ninh Tử Nguyệt — màn vai lệch, lụa có trọng lượng, đường may bán nguyệt | `yem-nguyet-nam-trung` · Tạ Vô Thanh — vạt sau nặng, vòng tay khắc trận, kiếm thẳng mảnh |
| Thiên Khuyết Bảo | `thien-khuyet-nu-so` · Vệ Tố Cầm — áo vải dày, hộ tâm gỗ-đá ghép, cọc trận bên hông | `thien-khuyet-nam-so` · Đỗ Quan Sơn — giáp vải đệm, khiên gấp, dây đo trận ở cổ tay | `thien-khuyet-nu-trung` · Lâm Tĩnh Uyên — áo có cấu trúc vai-cổ, giáp đá nhạt đặt tại điểm chịu lực | `thien-khuyet-nam-trung` · Văn Mặc — bản VM02 đã duyệt, hiện chưa gán stage; chỉ tính vào ô này sau khi chủ dự án xác nhận |
| Thất Huyền Môn | `that-huyen-nu-so` · Trình Tiểu Khúc — áo ngắn, dây đàn ở cổ tay, hộp gỗ mỏng | `that-huyen-nam-so` · Dư Minh Sinh — áo vải chàm-nâu, hộp đàn dọc lưng, ống tiêu bên đai | `that-huyen-nu-trung` · Tạ Ngân Tranh — dải dây qua vai-eo, nếp áo theo tay gảy, vòng gỗ khắc âm | `that-huyen-nam-trung` · Kha Trường Cung — áo xẻ vạt, đàn hộp ngang hông, bao tay chống trượt |
| Ma Diễm Môn | `ma-diem-nu-so` · Hỏa Yên — vai áo che cổ, vải than xám, bình dầu nhỏ xước | `ma-diem-nam-so` · Cừu Tẫn — áo cháy cạnh, dây bấc cuộn kín, đao ngắn bọc vải | `ma-diem-nu-trung` · La Huyền Chúc — áo đen-nâu lót đỏ thẫm, giáp xương nhỏ, bấc nghi lễ | `ma-diem-nam-trung` · Hàn Cốt Minh — áo khoác than dày, găng kim loại rỗ, mặt nạ treo bên hông |
| Thiên Sát Tông | `thien-sat-nu-so` · Tịch Dao — dáng thấp nghiêng trước, áo gọn, dây buộc đùi, dao tập lệch cân | `thien-sat-nam-so` · Lương Tử Sát — giao lĩnh ngắn, đai khóa dao, giày đế bám | `thien-sat-nu-trung` · Mộ Dung Tuyết — áo cắt chéo kín thân, giáp sườn nhỏ, kiếm ngắn sống dày | `thien-sat-nam-trung` · Tần Khuyết — áo trước gọn sau dài, bao kiếm kép, dây áo theo hướng lao |
| Huyết Sát Tông | `huyet-sat-nu-so` · Tô Hồng Lăng — áo đỏ nâu bạc mép, băng tay có vết thuốc, ống trích linh | `huyet-sat-nam-so` · Mạnh Tàn — giáp vải buộc lệch, dây bảo cổ tay, trường đao thô | `huyet-sat-nu-trung` · Đàm Yên Chi — áo ôm gọn hông, dải đỏ sẫm nối cổ tay, vòng đá đen | `huyet-sat-nam-trung` · Bùi Huyết Hà — giáp da tại điểm chịu lực, áo choàng ngắn, đai khóa gọn |
| Quỷ Linh Môn | `quy-linh-nu-so` · Lạc U Lan — khăn xám ngọc, lồng hồn móp, chuông bọc vải | `quy-linh-nam-so` · Kỷ Dạ Minh — áo phủ vai không che mặt, thẻ hồn buộc chéo, gậy tối | `quy-linh-nu-trung` · Mục Thanh Hồn — áo rủ nặng, đèn nan cong, ngọc chỉ ở khe lõi | `quy-linh-nam-trung` · Sở Vô Kỵ — cổ áo dựng lệch, lót xanh ngọc, đèn linh thấp và trượng khóa |

## Trạng thái và thứ tự

- Tổng mục tiêu 52. Ban đầu mọi ô đều là **đề xuất**, chưa có model nào được tính hoàn thành chỉ vì có dòng trong bảng.
- Lát đầu là Hoàng Phong Cốc với bốn người. Concept được lưu ở `proof/character-roster-01/design/hoang-phong-coc-concept.png`; đây là đích thị giác, không phải asset game.
- Theo từng người, ghi riêng: concept → blockout → model/rig → preview → duyệt mỹ thuật → tích hợp. “Duyệt mỹ thuật” không tự đổi trạng thái tích hợp.
- Trước khi sang môn kế, ghi bài học về silhouette, chất liệu, pose, công cụ và test; không nhân bản cấu trúc thất bại cho cả roster.
