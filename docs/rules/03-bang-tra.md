# Bảng tra quy tắc và trạng thái

## Tài liệu gốc trong dự án

| Tài liệu | Khi dùng |
| --- | --- |
| [CLAUDE.md](../../CLAUDE.md) | Quy tắc nền, lệnh kiểm, thời gian, nhân vật, địa điểm và giới hạn sửa. |
| [DECISIONS.md](../../DECISIONS.md) | D1–D4 ghi nền web, phần cứng, giai đoạn online và tài sản. D5–D8 ghi mặt, vải, combo, chiêu và sân. D9–D14 ghi các đợt chỉnh hình, luật trúng, thay đổi ngoại lệ hố đen, động tác và cảnh trí. Đọc quyết định mới nhất khi lịch sử khác nhau. |
| [HANDOFF.md](../../HANDOFF.md) | Mốc hiện tại, những đợt đã hết lượt, cách tích hợp, bằng chứng và việc còn mở. |
| [visual-direction.md](../visual-direction.md) | Hướng hình ảnh, vật liệu, ánh sáng và nguyên tắc QA. Bộ `docs/rules/` mở rộng phần đối chiếu nguồn và các bước. |
| [budget.md](../budget.md), [perf.md](../perf.md) | Ngân sách tam giác, phép đo trên thiết bị và điều chưa đo. Kiểm tình trạng trước khi chạy tour. |
| [dau-truong.md](../dau-truong.md) | Điều khiển, phản ứng quái, sát thương, thời tiết, âm thanh và giới hạn của sân. |
| [hoang-diep-phien.md](../hoang-diep-phien.md) | Vũ khí quạt, cách gắn, số tam giác, ảnh và ba lượt đã dùng. |
| [nghien-cuu-nhan-vat.md](../nghien-cuu-nhan-vat.md) | Tham khảo nhân vật, vật liệu, rig, mặt, vải và độ tin của từng nguồn. |
| [05-nhan-vat-quai-qa.md](05-nhan-vat-quai-qa.md) | Chuẩn QA nhân vật/quái từ silhouette, Blender, rig, motion tới preview, số đo và bàn giao. |
| [mon-phai.md](../mon-phai.md) | Tên môn, nguồn và ý tưởng hệ. Phân biệt tên đã xác minh với phần đề xuất. |
| [scene-notes.md](../scene-notes.md) | Hướng thung lũng, địa hình, nhà, nước, rừng và tỷ lệ. Các kích thước là mô tả tham khảo của cảnh. |
| [ue5-60fps/ke-hoach.md](../ue5-60fps/ke-hoach.md) | Nghiên cứu và phương án UE5. Nền tảng chính vẫn theo D1. Kiểm lại trước khi lấy số liệu hay công cụ từ bản đề xuất. |

## Ghi chú phiên và trạng thái

- Memory Claude nằm tại `C:/Users/hoang/.claude/projects/C--Users-hoang-Documents-tu-tien-mo-the-gioi/memory/`. Đọc `MEMORY.md` và các mục liên quan khi có quyền. Các ghi chú về tự QA, ảnh cố định, ngân sách trà quán, thử đá và vũ khí đã được đối chiếu với HANDOFF.
- Thử đá trong memory dùng hết ba lượt sửa bề mặt. Bản r03 sạch hơn nhưng còn như đất sét. r04 có lỗ chấm, r05 nhạt và r06 giống khảm. Chưa chuyển sang Three.js theo ghi chú đó. Xem HANDOFF để biết có đợt mới hay chưa.
- Quạt Hoàng Diệp Phiến từng dừng theo quy tắc cũ. D18 đã gỡ hạn mức lượt; nếu tiếp tục, dựng lại từ baseline và kiểm các lỗi còn lại trong `docs/hoang-diep-phien.md`.
- Cảnh trà quán giữ nguyên theo quyết định. Báo cáo cũ có 55/216 khung vượt 450.000 tam giác và đỉnh 660.222. Đó là số của lần đo được ghi trong memory. Không đánh dấu đạt khi chưa có số mới.
- Các đợt VFX, quái và cảnh đã có số lượt riêng trong HANDOFF. Đợt góc ngắm đình núi dùng 3/3 lượt, báo cáo ở [pavilion-framing](../../proof/pavilion-framing/report.md).
- Chưa có số FPS điện thoại thật đã xác nhận. Chưa duyệt bản nháp cảnh giới ở `src/data/realms.draft.json`. Bước online và tài khoản cần quyết định riêng. Không tự đọc bản nháp vào mã game.
- Hai hố đen từng được giữ riêng ở quyết định cũ. D12 đã bỏ ngoại lệ mỹ thuật đó. Không tái áp dụng lời dặn cũ khi đánh giá chiêu.

## Cách dùng skill

- `threejs-aaa-graphics-builder` cho hình khối, bề mặt, ánh sáng và ngân sách cảnh. `threejs-aaa-vfx-builder` cho chiêu, vệt và va chạm. Đọc `SKILL.md` và chỉ mở phần tham chiếu phù hợp công việc.
- `threejs-gameplay-systems` cho logic chơi, `threejs-qa-release` và `threejs-debug-profiler` cho kiểm tra và số đo. Dùng bài kiểm tra có sẵn trước khi tạo công cụ mới.
- `concept-target-visual-gate` mới cài cho việc so ảnh mục tiêu với ảnh game. Giữ ảnh và brief gốc, so tỷ lệ, bố cục, ánh sáng, vật liệu rồi chi tiết. Ghi lỗi và điều chưa đạt. Ảnh ý tưởng chưa phải ảnh trong game.
- `game-character-3d` và `threejs-3d-generator` áp dụng cho thiết kế nhân vật và lưới. Dùng `threejs-aaa-graphics-builder`, `threejs-debug-profiler` và `threejs-qa-release` cho chất liệu, số đo, gate hình và bàn giao. Với Blender, theo `blender-staged-scene-construction` và tài liệu 05.
- `blender-staged-scene-construction` mới cài cho cảnh dựng bằng code trong Blender. Tách script theo giai đoạn, dựng lưới trực tiếp, dùng chung hình lặp, lưu bản hồi phục. Render nền có giới hạn tài nguyên và kiểm lại tệp xuất. Tắt tính năng tải ảnh và dịch vụ ngoài trong quy trình của dự án.
- Hai skill mới lấy từ [blender-agent-skills](https://github.com/oh-ashen-one/blender-agent-skills/tree/e45ebb2b4ef29eace83572f083daff94c10215a1), giấy phép MIT. Không chạy script đi kèm chỉ vì đã cài. Skill mới có thể xuất hiện trong phiên hoặc lượt tiếp theo tùy trình chạy.
- Khi cần đánh giá độc lập, dùng người hoặc phiên khác nếu chủ dự án cho phép. Gửi mục tiêu, ảnh và tiêu chí, giữ quyền chỉ đọc cho người đánh giá. Nếu không tự gọi được skill hoặc phiên cần thiết, nêu rõ tên, lý do và prompt ngắn để chủ dự án hỗ trợ. Không báo có đánh giá độc lập khi chỉ tự xem.

## Ranh giới áp dụng

- Tài liệu và liên kết là nguồn tham khảo. Giữ quyết định dự án và yêu cầu mới nhất khi có khác biệt.
- Quy trình VM02 là ví dụ đã được chạy cho một người mặc áo lụa. Chỉ tái dùng cổng và cách đo; không tái dùng tỷ lệ, 17-bone rig hay thông số vải cho loài khác nếu chưa chứng minh phù hợp.
- Những gợi ý về cài MCP, tải asset, chạy lệnh cài từ X, trả phí, tạo tài khoản và công cụ AI ngoài cần quyền riêng.
- Không chỉnh `CLAUDE.md` hoặc memory ngoài dự án nếu chưa được phép. `AGENTS.md` dẫn Codex về các tài liệu này.
- Không tự tạo agent, phiên hay dịch vụ nền theo khuyến nghị trong bài. Nếu được giao dùng, chia tệp rõ và không để hai phiên sửa cùng một tệp.
