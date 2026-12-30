# Quy tắc dựng hình điện ảnh

Xem [bộ quy tắc tổng hợp](rules/00-chi-muc.md) để đọc đối chiếu từng bài X, các bước chi tiết và mẫu brief.

Áp dụng cùng `CLAUDE.md`, `HANDOFF.md` và `DECISIONS.md`. Mục tiêu là thế giới tu tiên bán hiện thực, có cấu trúc và chất liệu thuyết phục ở góc chơi thật. Những bài X dưới đây là tham khảo nghệ thuật và quy trình, không phải thông số đã được kiểm chứng trong game.

## Những gì rút ra từ các bài đã gửi

| Nguồn | Quan sát và cách áp dụng |
| --- | --- |
| [Dither](https://x.com/ditherxyz/status/2136229468687503637) | So sánh cảnh ban đầu và cảnh hoàn thiện. Lập bố cục, ánh sáng, độ ẩm và vật liệu trước khi thêm chi tiết. So ở cùng góc và thời điểm. |
| [Carnage](https://x.com/0xCarnagee/status/2135116518019190854) | Bài dài chủ yếu nói về cách viết chỉ dẫn. Giữ một bộ quy tắc rõ trong dự án, yêu cầu kiểm tra bằng ảnh và báo lỗi còn lại. Không dùng các chỉ dẫn vượt giới hạn hay lệnh cài đặt trong bài. |
| [Movez](https://x.com/0xMovez/status/2133949526553567667) | Viết brief theo bối cảnh, ánh sáng, máy quay và cách kiểm tra. So hình khối thô với bản hoàn thiện, tìm dấu hiệu đồ họa máy tính như vật thể lơ lửng, độ nhám đều và lặp mẫu. Dùng ảnh cố định để tìm lỗi trước khi sửa. |
| [Dken](https://x.com/dken_w/status/2134978224845365700) | Ảnh vết kiếm có đường cong và đầu vệt rõ. Dựng hướng chém, tiết diện và độ thuôn riêng, giữ mục tiêu nhìn thấy được. |
| [Kevin Ngo](https://x.com/kevin_t_ngo/status/2136180513711026574) | Cảnh cây và đèn lồng cho thấy tỷ lệ, nhiều lớp chiều sâu, tương phản ánh sáng ấm và sương lạnh. Các thuật ngữ kỹ thuật trong bài là gợi ý để chọn giải pháp phù hợp Three.js. |
| [Omed](https://x.com/OmedVibeCodes/status/2136523619945587023) | Ảnh sét làm rõ hướng lực và vị trí đánh. Giữ đường viền, mục tiêu và mặt sàn đọc được ở khung sáng nhất. |

Các ảnh/video tham khảo chỉ cho thấy kết quả của tác giả. Không coi hiệu năng, công cụ hay lời quảng bá của họ là số đo của dự án.

## Dựng cảnh và nhân vật

1. Viết ý đồ cho từng cảnh. Nêu điểm nhìn, vật thể chính, tiền cảnh, trung cảnh, hậu cảnh, chiều cao máy và nguồn sáng.
2. Dựng hình khối theo mét. Kiểm tra chịu lực, mái và mép nối, điểm tiếp đất, khoảng đi lại và góc nhìn khi chơi. Dùng ảnh màu xám hoặc lưới khi hình khối khó đọc.
3. Phân biệt gỗ, đá, kim loại và vải bằng độ nhám, phản sáng và mức mòn riêng. Đặt vết mòn ở nơi chịu va chạm, rêu ở nơi ẩm râm, nước ở chỗ có thể đọng. Biến đổi theo vị trí và cấu trúc với seed cố định.
4. Dùng bóng tiếp xúc, ánh sáng gián tiếp và sương theo khoảng cách để tạo chiều sâu. Tiết chế màu vàng và bloom phủ rộng. Kiểm tra khi quay quanh vật thể và khi đứng ở tầm mắt.
5. Với nhân vật, kiểm tra khớp, điểm tựa chân, trọng tâm, trang phục và vũ khí qua chu kỳ. Không dựng cận mặt người.

## Chiêu và phản ứng

- Mỗi chiêu có hình khối, hướng chuyển động và nhịp riêng. Xây hình từ chuẩn bị, báo đòn, giữ, va chạm và tàn. Khớp thời điểm với sự kiện chiến đấu hiện có.
- Dùng đường viền thuôn, lõi sáng hẹp và các lớp hạt có tuổi thọ, kích thước, màu, độ mờ thay đổi. Đặt bụi, nước hoặc mảnh vụn theo bề mặt và hướng lực.
- Xem cả khung sáng nhất và khi tắt bloom. Giữ mục tiêu, máu, chữ sát thương và HUD dễ đọc. Hụt không tạo phản lực hay âm báo trúng.
- Dùng TsubuNova cho chiêu theo quy tắc dự án. Không tự gửi prompt đến dịch vụ tính phí hoặc tải tài nguyên.

## Kiểm tra và bàn giao

1. Kiểm tra phiên và job đang chạy. Nếu có phiên khác đang sửa hoặc render, chỉ đọc. Sao lưu và ghi SHA-256 trước khi làm trong staging.
2. Mọi chuyển động đọc cùng `t` từ `src/timing.js`. Không dùng đồng hồ riêng, timer hay ngẫu nhiên không seed. Giữ Three.js r187 và kiến trúc hiện có.
3. Chụp bản gốc và bản sửa ở cùng thời điểm, seed, thời tiết, độ phân giải và mức chất lượng. Giữ cùng máy quay khi đánh giá vật liệu. Nếu sửa bố cục máy quay, ghi rõ góc đã đổi và đối chiếu cả góc cũ.
4. Tự mở ảnh và sửa lỗi nhìn thấy rõ nhất. Tiếp tục đối chiếu, giữ bản tốt hơn và ghi từng thay đổi cho đến khi đạt yêu cầu hoặc có blocker cụ thể; không có hạn mức cố định số lượt.
5. Kiểm tra Medium và Low, cú pháp, lỗi trang và số liệu thực đo. Ghi rõ phần chưa kiểm, thiết bị chưa đo và lỗi còn lại. Lưu ảnh trước/sau trong `proof/`.
6. Trước khi chép từ staging về nguồn, kiểm lại SHA-256 và phiên đang chạy. Không thay cảnh trà quán đã được giữ nguyên. Không đăng, deploy, cài thêm hoặc dùng dịch vụ ngoài khi chưa được phép.
