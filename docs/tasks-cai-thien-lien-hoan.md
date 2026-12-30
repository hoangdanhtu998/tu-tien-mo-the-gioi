# Công việc cải thiện thế giới và chuyển động

Danh sách ngày 26/12/2026. Giữ nguyên quy tắc trong `CLAUDE.md`, `AGENTS.md`, `HANDOFF.md` và `docs/rules/`. Mỗi vấn đề tối đa ba lượt sửa. Đánh dấu hoàn thành khi có bằng chứng trong game và đã tự xem ảnh. Việc đang chờ có tiêu chí riêng, chưa được tính là đã dựng.

## T01 · Cụm né theo hướng

Trạng thái · đã đưa vào nguồn, một lượt thực hiện.

- Nối sự kiện né với tư thế dồn trọng lượng, lướt, ghìm chân và trở về dáng đi. Hướng đầu và thân đọc từ hướng né thực tế.
- Giữ thời gian miễn nhiễm, hồi né và luật dịch chuyển hiện có. Kiểm né ngang và lùi ở cùng camera, bloom tắt.
- Bằng chứng trong `proof/lien-hoan-di-chuyen-01/compare-final.jpg`.

## T02 · Cụm di chuyển khi ra chiêu

Trạng thái · đã đưa vào nguồn, một lượt thực hiện.

- Áp dụng cho 10 chiêu có đường `skate` hoặc `ram` trong bảng diễn hoạt. Chân và hông theo nhịp lấy đà, tiến và hãm. Tay vẫn do tư thế chiêu điều khiển.
- Caster dịch chuyển theo bước cố định trong đoạn phóng. Dừng ở biên sân hoặc trước cơ thể quái, hủy khi né. Vùng đánh tiếp tục dùng mặt phẳng đã khóa lúc thi triển.
- Kiểm hai chiêu đại diện bằng ảnh `proof/lien-hoan-di-chuyen-01/lunge-compare.jpg` và bài `tests/lunge-logic.mjs`. Cần xem thêm các chiêu còn lại khi duyệt mỹ thuật toàn bộ.

## T03 · Mặt sân phản ứng với chuyển động

Trạng thái · đã đưa vào nguồn, một lượt thực hiện.

- Vệt hai bên đế xuất hiện ở vị trí né hoặc lướt thật, phai theo thời gian. Đá ướt sẫm và phản ứng khác đá khô. Shader sàn hiện có vẽ vệt, không thêm lượt vẽ lưới.
- Xem ảnh đầy đủ trong `proof/lien-hoan-di-chuyen-01/after-final/` và `lunge-after/`. Vệt ở góc chơi xa còn nhẹ, cần đánh giá trên màn hình thật.

## T04 · Kiến trúc và lớp cảnh quanh làng

Trạng thái · chờ.

- Chọn một góc nhìn mới chưa bị khóa, đo tỷ lệ mái, chân cột, dầm, bậc và điểm tiếp xúc. Tạo khác biệt silhouette theo công năng, giữ lối đi và collider.
- Chụp trước/sau cùng camera ở tầm mắt và góc rộng, Medium và Low. Cảnh trà quán giữ nguyên. Kiểm đường đi bằng `tests/places.mjs` và `tests/travel.mjs`.

## T05 · Chất liệu và hình thể nhân vật

Trạng thái · chờ.

- Chọn một vấn đề mới chưa khóa ở vải, đường may hoặc tóc. Phân biệt độ nhám, độ dày và độ thấm của vải, da và kim loại. Không dựng cận mặt người.
- So đứng, chạy, né và ra chiêu từ sau và bên. Dùng `tests/who.mjs`, `tests/strip.mjs` và ảnh game thật. Quạt đã đủ ba lượt, giữ nguyên cho đến khi chủ dự án mở thêm.

## T06 · Chuyển hướng và dừng bước

Trạng thái · chờ.

- Dựng cụm giảm tốc, đổi chân trụ và xoay tại chỗ. Pha chân theo góc quay và khoảng đường thật, tránh trượt chân khi dừng.
- Kiểm tiến, lùi, quay 90° và 180° bằng chuỗi ảnh cùng góc. Đối chiếu đường đi và sàn dốc bằng `tests/feet.mjs` và `tests/replay.mjs`.

## T07 · Liên kết nhịp chiêu và phản ứng

Trạng thái · chờ.

- Rà từng chiêu di chuyển với sự kiện nạp, phóng, chạm, hụt, tiếp đất và hồi phục. Giữ thời điểm xác nhận sát thương. Dùng phản hồi bề mặt và âm thanh có nguyên nhân.
- So ảnh ở nhịp phóng/chạm và chuỗi đa mục tiêu. Đo chi phí ở Medium và Low. Bất kỳ chiêu mới nào cần đi qua quy trình chiêu hiện hành.

## T08 · Ba quái mới và một nhân vật mới

Trạng thái · đang làm. Đã thêm nhân vật Vũ Thủy của Thanh Hư Môn và biến thể Lướt Sóng Quét. Ba quái mới còn chờ. Xem `proof/hoa-thuy-lien-dong-01/bao-cao.md`.

- Quái 1 · thú đào đá thân thấp, vai nặng, móng trước rộng, giáp khoáng mọc theo chiều chịu lực. Đào, dừng và tiếp đất theo trọng lượng.
- Quái 2 · linh điểu chân dài, cánh gập nhiều tầng, đuôi lái hẹp. Cất cánh, lượn, hãm và đáp có nhịp riêng.
- Quái 3 · sinh vật rừng thân mềm có vỏ gỗ và rễ bám, dáng cao lệch. Bước kéo rễ, giật lùi và hồi thế theo phản lực.
- Nhân vật mới · người trưởng thành, dáng và lớp trang phục riêng, cấu trúc khớp phù hợp rig hiện có. Không dựng cận mặt. Phụ kiện phải có điểm neo và quán tính.
- Dựng hình bằng code hoặc Blender theo quy trình dự án. Không tải mẫu ngoài. Không thay ba quái hiện có. Mỗi mẫu có collider, điểm tiếp xúc chân, trạng thái đi/đánh/nhận đòn và mức Low/Medium/High.
- Nộp ảnh trước/sau cùng cảnh, ba góc nhìn và chuỗi chuyển động từng mẫu. Kiểm xuyên hình, tiếp đất, silhouette khi tắt bloom và số draw call thực đo. Tên trên là mô tả thiết kế, tên hiển thị chờ chủ dự án đặt.

## T09 · Kiểm tra hiệu năng và hình ảnh theo lát cắt

Trạng thái · chờ sau từng đợt dựng.

- Lưu ảnh cùng camera, thời điểm, thời tiết, mức đồ họa. Ghi frame-time P95/P99 và draw call cho cùng kịch bản khi có điều kiện đo.
- Chạy desktop và touch khi thay điều khiển. Giả lập cảm ứng không đại diện cho FPS trên điện thoại thật.
