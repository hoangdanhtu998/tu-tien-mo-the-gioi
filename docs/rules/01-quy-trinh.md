# Các bước làm

## 1. Xác định việc và trạng thái

1. Đọc yêu cầu mới, `CLAUDE.md`, `HANDOFF.md`, mục D liên quan trong `DECISIONS.md` và báo cáo gần nhất. Tìm mã đang chạy, ảnh gốc, ứng viên tốt nhất và hạn chế đã chốt.
2. Kiểm tra phiên, tiến trình render, cổng và tệp đang ghi. Nếu có phiên khác đang làm, chỉ đọc phần không tranh chấp. Khi đã an toàn, sao lưu và ghi SHA-256 cho mã nguồn trước khi sửa.
3. Viết mục tiêu ngắn theo kết quả cần thấy. Nêu vật thể, cấu trúc, tỷ lệ, ánh sáng, bề mặt, chuyển động, góc nhìn và điều phải giữ. Phân biệt số đo có nguồn với giả định.
4. Chọn một lát cắt kiểm chứng được. Ghi tiêu chí hình ảnh, chức năng, ngân sách và phạm vi. Với việc nhỏ, dùng phép kiểm tra nhỏ tương ứng. Với thay đổi lớn, lập kế hoạch theo từng phần có đầu ra rõ.
5. Giải quyết các lựa chọn thông thường trong phạm vi đã được giao. Chỉ hỏi khi cần quyền mới hoặc thông tin thực sự chặn việc. Nêu bước đang làm và tiếp tục phần độc lập.

## 2. Dựng và xem

1. Làm bản thô chạy được từ đầu đến cuối trong staging. Dùng hình học theo mét, mặt phẳng đỡ, điểm nối và trục rõ. Không thêm vật liệu để che lỗi hình khối.
2. Chụp khung tĩnh nhỏ, xem góc rộng, tầm mắt, bên và cận khi phù hợp. Với hình khó đọc, dùng clay hoặc wireframe nếu có thể. Ghi thời điểm, seed, thời tiết, cấu hình và camera.
3. Chỉnh hình trước, sau đó bevel và mép tiếp xúc, vật liệu, ánh sáng, sương, cuối cùng mới thêm hiệu ứng. Mỗi vết mòn hoặc độ ướt cần nguyên nhân và vị trí hợp lý.
4. Mở ảnh thực tế. Ghi lỗi theo ảnh, vị trí, mức độ và nguyên nhân có thể kiểm chứng. Ưu tiên lỗi phá hình hoặc che gameplay. Nếu sửa kém hơn, quay về bản tốt nhất.
5. Giữ cùng góc và `t` khi so vật liệu. Nếu chính bố cục camera là phần sửa, ghi rõ góc đổi và giữ ảnh góc cũ. Kiểm tra cả bloom tắt khi đánh giá bề mặt và chiêu.
6. Chỉ sau khi khung tĩnh đạt mới kiểm chuyển động. Dùng cùng đầu vào và seed, tua tới các mốc, xem tốc độ thường và chậm khi cần. Kiểm tiếp đất, xuyên hình, quán tính, va chạm và hồi phục.
7. Ghi từng lượt sửa. Không có hạn mức lượt cố định. Giữ ứng viên tốt nhất và tiếp tục sửa, chụp lại cùng điều kiện, tự kiểm cổng hình, chức năng và hiệu năng đến khi đạt yêu cầu hoặc blocker thực tế. Báo chủ dự án bằng bằng chứng và không đổi tên lỗi để che blocker.

## 3. Dựng môi trường

- Mô tả địa hình và kiến trúc theo kết cấu thật. Mái có dầm và mép, đá có mặt nứt theo khối, nhà có chân tiếp đất. Tỷ lệ phải hợp đường đi và nhân vật.
- Phân lớp tiền cảnh, trung cảnh và hậu cảnh. Chọn điểm nhìn, hướng sáng và sương theo khoảng cách. Tránh lặp cùng dáng cây, hoa văn và vết bẩn.
- Đá khô, đá ướt, gỗ, kim loại và vải có độ nhám riêng. Cho ánh phản và vết ẩm theo địa hình, hướng mưa và vùng được che. Kiểm cả vùng râm.
- Dùng mô hình lặp, instancing, LOD và culling khi phù hợp. Giữ collider, lối đi và điểm ngồi đồng bộ với hình. Không cắt cảnh trà quán để đạt số tam giác.
- Xem Medium và Low ở góc chơi. Dùng bài `tests/place-stills.mjs`, `tests/feet.mjs`, `tests/places.mjs`, `tests/travel.mjs` theo phạm vi. Chỉ chạy tour đo ngân sách khi cần, vì bài này ghi đè thư mục bằng chứng mặc định.

## 4. Nhân vật và vũ khí

- Dùng pipeline và gate đầy đủ ở [05-nhan-vat-quai-qa.md](05-nhan-vat-quai-qa.md). Chốt hành động và silhouette trước mesh; sau đó blockout, anatomy, vật liệu, rig, pose, clip, physics và preview.
- Giữ rig người 17 khớp khi phù hợp. Quái cần rig theo body plan riêng, không ép skeleton người. Mọi số đo, collision proxy, weight, clip và vật liệu phải được kiểm theo chính ứng viên.
- So before/after cùng camera, `t`, seed, tier; xem gameplay, bốn góc, clay, silhouette, bloom-off và trạng thái cuối. Xuất GLB rồi nhập lại để kiểm scale, trục, vật liệu, xương và clip.
- Dùng bài test hiện có, đo hiệu năng trong route gameplay, ghi điều kiện thật và hạn chế. Không coi điểm tự chấm trên 90 là thay thế cho gate hình ảnh hoặc test chức năng.
- Hoàng Diệp Phiến từng dừng theo quy tắc cũ. Hạn mức đã được gỡ theo D18; nếu tiếp tục, giữ baseline, ứng viên tốt nhất và đối chiếu ảnh.

## 5. Chiêu, giao đấu và âm thanh

- Thiết kế silhouette, hướng lực, bảng màu và tư thế riêng cho chiêu. Theo các nhịp chuẩn bị, báo trước, giữ, va chạm và tàn. Mốc thời gian lấy từ `src/timing.js`.
- Tạo chiêu qua TsubuNova hoặc hệ code tích hợp đã được chốt. Hạt, vệt và lưới phải có chiều sâu. Giữ lõi sáng hẹp, tránh phủ trắng mặt sàn hoặc mục tiêu. Chỉ bloom vùng HDR cần thiết.
- VFX đọc sự kiện chiến đấu. Xác nhận trúng trước sát thương và hất. Hụt vẫn có tiếng phóng nếu phù hợp nhưng không có phản lực hoặc tiếng trúng. Giữ luật liên kích, miễn nhiễm và hồi chiêu.
- Tiếng và phản ứng bám sự kiện cast, impact, hurt, land, né và hồi phục. Kiểm mute, reset, seek và nhiều mục tiêu. Không gọi Sound hoặc gửi prompt tạo ngoài khi chưa được phép cho lần đó.
- Dùng các bài logic, vòng đời, tư thế và ảnh theo chiêu trong HANDOFF. Kiểm màn máy tính và cảm ứng, bloom bật/tắt, và đọc nhãn khi gọi dồn. Ngân sách VFX đã chốt là tối đa 45 draw call thêm trên desktop và 20 trên mobile, ghi số đo thực.
- Đấu trường thử nghiệm có luật riêng. Bảo toàn chuyển cảnh về làng. Các hố đen cùng dùng tiêu chí chất lượng như mọi chiêu theo D12.

## 6. Kiểm tra và đưa vào nguồn

1. Chạy `node --check` cho mọi tệp JavaScript sửa trước khi mở trình duyệt. Chạy bài kiểm tra trực tiếp phần thay đổi một lần.
2. Chụp ảnh trước/sau có định danh, tự mở ảnh. Kiểm lỗi trang, hình khối, chất liệu, giao cắt và độ rõ HUD. Khi cần, đo draw call, tam giác và thời gian khung với điều kiện cụ thể.
3. Với hiệu năng, giữ cùng cảnh, seed, độ phân giải, mức đồ họa và kịch bản. Báo P95/P99 khi đã đo được. Giả lập cảm ứng hoặc CPU chậm không chứng minh FPS điện thoại thật.
4. Chạy bộ kiểm tra chung một lần khi phạm vi thay đổi đủ lớn. `npm test` gồm ảnh và tính xác định. Dùng `tests/play.mjs desktop` và `touch` khi thay điều khiển hoặc tích hợp gameplay. Không lặp bài đã đạt nếu mã liên quan không đổi.
5. So SHA-256 nguồn với mốc ban đầu, kiểm lại phiên khác. Chỉ chép tệp đạt từ staging, giữ bản gốc và bằng chứng. Nếu nguồn đã đổi, đối chiếu trước khi ghép.
6. Cập nhật HANDOFF và quyết định liên quan. Báo phần đã làm, PASS, FAIL, chưa kiểm, số đo và điều còn yếu. Đính ảnh trước/sau bằng đường dẫn. Không nhận đã đạt chất lượng 3A chỉ từ một bài test cú pháp.

## 7. Mẫu báo cáo ngắn

- Phạm vi và tệp thay đổi
- Ảnh trước/sau cùng điều kiện và đường dẫn
- Số lượt đã dùng và ứng viên giữ lại
- Kiểm tra PASS, FAIL hoặc chưa kiểm, kèm lệnh và điều kiện đo
- Điểm yếu còn lại, việc cần quyền mới nếu có
