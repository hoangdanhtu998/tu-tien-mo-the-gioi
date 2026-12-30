# Bộ quy tắc và quy trình dự án

Ngày tổng hợp 27/12/2026. Bộ này dẫn đến văn bản gốc để giữ đầy đủ chi tiết và trạng thái từng đợt. Khi quyết định thay đổi, cập nhật tài liệu gốc và mục tương ứng ở đây. Không coi lời khuyên từ X là quyết định của chủ dự án.

## Đọc theo thứ tự

1. Yêu cầu mới nhất của chủ dự án và giới hạn hệ thống hiện hành.
2. [CLAUDE.md](../../CLAUDE.md) giữ quy tắc nền của dự án. [DECISIONS.md](../../DECISIONS.md) ghi quyết định và lịch sử D1–D14. [HANDOFF.md](../../HANDOFF.md) ghi trạng thái, số lượt và bằng chứng mới nhất.
3. [Quy trình thực hiện](01-quy-trinh.md) cho từng bước và loại công việc.
4. [Đối chiếu nguồn X](02-nguon-x.md) ghi riêng nội dung, cách áp dụng và phần không dùng của từng nguồn.
5. [Bảng tra tài liệu và trạng thái](03-bang-tra.md) chỉ tới hướng dẫn chuyên môn, phép đo, hạng mục đang khóa và các skill.
6. [Mẫu brief và bàn giao](04-mau-brief.md) dùng cho cảnh, chiêu, Blender và đánh giá độc lập khi được phép.
7. [Chuẩn QA nhân vật và quái](05-nhan-vat-quai-qa.md) áp dụng pipeline Blender → GLB → Three.js theo bài VM02; thay số đo và rig theo đúng body plan.
8. [Roster 52 nhân vật](../nhan-vat/roster-52.md) ghi mục tiêu bốn nhân vật độc lập cho mỗi lựa chọn môn phái/Tản tu ở Trúc Cơ Sơ kỳ và Trung kỳ.

## Quy tắc chung

- Giữ Three.js 0.187.0, Vite, JavaScript thuần ES module, WebGL 2 và ba mức Low, Medium, High. Điện thoại yếu là mốc ngân sách. Mọi số hiệu năng phải có điều kiện đo.
- Hình, âm, texture và font do code tạo. Blender có thể dùng cho công đoạn dựng bằng code đã có. Chiêu đi qua TsubuNova theo dự án. Không tự tải asset, gọi dịch vụ tạo hình, gửi prompt tính phí, tạo tài khoản hoặc lấy khóa.
- Mọi chuyển động đọc một `t`. Mốc thời gian ở `src/timing.js`, chỉ `src/render/clock.js` nhận timestamp từ vòng vẽ. Không dùng `Date.now()`, timer hay `Math.random()` không seed trong mã game.
- Nhân vật trưởng thành. Không dựng cận mặt người, kể cả anime. Chỉ dùng ảnh mặt do chủ dự án tự lưu trong xưởng nhân vật theo thiết kế hiện có. Không gửi ảnh ra ngoài.
- Vũ khí do code dựng, có dáng riêng, gắn đúng khớp. Không tự thay bằng kiếm cơ bản hay model tải về.
- Tiếng Việt khi trao đổi. Chữ tiêu đề do chủ dự án viết, chỗ chưa có dùng `[TEXT]`.
- Tự chọn phương án trong phạm vi đã rõ, tự xem ảnh và kiểm thử. Hỏi khi cần quyền mới, tài nguyên ngoài, chi phí, đăng hoặc deploy, hoặc khi quyết định chưa có căn cứ để tiếp tục. Không sửa thư mục game cũ hay đọc tệp mật khẩu đã cấm trong HANDOFF.
- Không đặt hạn mức cố định số lượt sửa. Ghi từng lượt, giữ ứng viên tốt nhất và tiếp tục QA đến khi đạt cổng hoặc có blocker thực tế. Không tuyên bố đạt nếu còn lỗi nhìn thấy. Hai hố đen được đánh giá cùng các chiêu khác theo D12.
- Với nhân vật/quái, `docs/rules/05-nhan-vat-quai-qa.md` là quy chuẩn QA. VM02 là ví dụ về quy trình và bằng chứng, không phải chuẩn tạo hình duy nhất. Điểm tự chấm chỉ có ý nghĩa khi từng mục trỏ tới ảnh hoặc phép đo; không thay kiểm tra trên thiết bị mục tiêu.
- Cảnh trà quán được chủ dự án giữ nguyên dù vượt ngân sách. Không cắt hay chỉnh cảnh đó chỉ để làm bài đo đạt. Với hạng mục khác, xử lý ngân sách theo `docs/budget.md` và quyết định hiện hành.
- Khi nhiều phiên cùng làm, kiểm tra job, cổng và tệp đang ghi. Nếu phiên khác đang sửa hoặc render, chỉ đọc. Làm bản sao staging, ghi SHA-256, so lại trước khi chép đúng tệp đã duyệt kiểm tra. Không tranh GPU với render khác.
- Dự án không dùng Git làm mốc quản lý. Lưu bản gốc và bằng chứng có định danh trong `proof/`. Không commit, đăng, deploy hay thay cấu hình bên ngoài khi chưa được phép.
