# Hướng dẫn làm việc trong dự án

Trả lời chủ dự án bằng tiếng Việt. Đọc `CLAUDE.md`, `HANDOFF.md`, các quyết định liên quan trong `DECISIONS.md` và [bộ quy tắc tổng hợp](docs/rules/00-chi-muc.md) trước khi sửa.

- Giữ kiến trúc Three.js r187, Vite và JavaScript ES module. Mọi chuyển động dùng chung `t`, thời gian ở `src/timing.js`.
- Dựng hình và âm bằng code. Chiêu dùng TsubuNova theo quyết định dự án. Không tải tài nguyên hoặc gọi dịch vụ trả phí nếu chưa được phép.
- Kiểm tra phiên khác và job đang chạy. Làm trong staging, lưu mốc và SHA-256, kiểm lại trước khi cập nhật nguồn.
- Xem khung tĩnh thật trước khi kết luận. Tiếp tục sửa và tự QA đến khi qua yêu cầu hoặc có blocker cụ thể; không đặt hạn mức lượt. Giữ bản gốc, ứng viên tốt nhất và bằng chứng trước/sau.
- Giữ các quyết định hiện hành, đặc biệt cảnh trà quán. Đọc lịch sử theo thứ tự để tránh áp dụng lại ngoại lệ đã bỏ.
- Khi làm nhân vật/quái, đọc `docs/rules/05-nhan-vat-quai-qa.md`; tái dùng pipeline và phép đo VM02 nhưng thiết kế body plan, rig, điểm neo và thông số mới cho đúng đối tượng.
- Chạy kiểm tra phù hợp với phần sửa, ghi rõ số thực đo và phần chưa kiểm. Không đăng, deploy, tạo tài khoản hoặc dùng khóa API khi chưa được phép.

Các bước theo loại việc và đối chiếu từng nguồn nằm trong `docs/rules/`. Giữ tài liệu gốc để tra cứu chi tiết.
