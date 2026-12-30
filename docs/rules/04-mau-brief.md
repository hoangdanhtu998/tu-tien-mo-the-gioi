# Mẫu giao việc và kiểm hình

## Brief cảnh hoặc nhân vật

```text
Mục tiêu và phạm vi
- Hạng mục cần cải thiện, nơi xuất hiện, người chơi nhìn từ đâu.
- Hình khối chính, tỷ lệ theo mét, cấu trúc đỡ và điểm tiếp xúc.
- Chất liệu, vị trí mòn hoặc ướt, hướng sáng, lớp gần và xa.
- Chuyển động hoặc sự kiện, thời điểm, điểm neo, phản lực.
- Phần cần giữ nguyên và trạng thái duyệt riêng: concept, preview, mỹ thuật, tích hợp source.

Tiêu chí kiểm
- Góc rộng, tầm mắt, góc bên và cận thích hợp.
- Cùng thời điểm, seed, thời tiết, cấu hình khi so vật liệu.
- Low và Medium, số đo đã xác nhận và bài kiểm tra liên quan.
- Mở ảnh trước/sau, ghi lỗi thấy được, giữ bản tốt nhất.
- Báo PASS, FAIL, chưa kiểm và giới hạn còn lại.
- Ghi điểm tự đánh giá theo từng mục có bằng chứng nếu task yêu cầu; không dùng điểm thay cho gate.
```

## Brief nhân vật hoặc quái hoàn chỉnh

```text
Vai trò và hành động: [một câu có động từ, loài/người, gameplay role]
Nhận diện: [silhouette ở gameplay, 3 hình lớn, 3 màu theo diện tích, vật liệu]
Đo đạc: [đơn vị, chiều cao/chiều dài, trọng tâm, điểm tựa, khớp, scale]
Concept: [các góc cố định, SHA-256, concept có phải ảnh tham chiếu hay asset]
Blender: [script có thể chạy lại, clay, mesh kín, điểm neo, materials]
Rig: [body plan, hierarchy, weights, IK, vùng va chạm]
Motion: [idle, đi/chạy/quay, cast/attack, hit, recovery, reaction theo luật sẵn có]
Preview: [Three.js r187 route riêng, cùng t, seed, camera và tier]
QA: [ảnh trước/sau, clay, silhouette, bloom-off, bốn góc, hit/miss, draw calls,
      triangles, GLB bytes, frame P95/P99 và phần nào là giả lập]
Giao: [SHA-256, Blender, GLB, source, proof, PASS/FAIL/chưa kiểm, điểm yếu]
```

## Brief chiêu

```text
Chiêu và môn phái
- Hệ, cấp, hình dáng nhận ra khi tắt bloom.
- Nhịp tụ khí, báo trước, giữ, đánh, tàn.
- Đường đi, tư thế nhân vật, bề mặt chịu tác động.
- Mốc cast, hit, miss và hồi phục theo luật chiến đấu hiện có.
- Giữ mục tiêu, nhãn và HUD đọc được ở khung sáng nhất.
- Dùng TsubuNova theo quy tắc dự án. Chỉ gửi prompt ngoài khi có quyền.
- Kiểm số draw call thêm, thời gian khung nếu đo được, màn cảm ứng.
```

## Brief dựng Blender bằng code

```text
1. Đọc kích thước, trục, điểm neo và phần phải giữ.
2. Dựng hình xám theo script có thể tái tạo từ bản trống.
3. Xem góc rộng, bên và cận. Kiểm tiếp xúc và giao cắt.
4. Thêm mép bo, vật liệu và nguồn sáng có nguyên nhân.
5. Lưu mốc từng giai đoạn, kiểm ảnh nhỏ trước render lớn.
6. Nếu xuất GLB, nhập lại trong phiên nền và kiểm vật liệu, tỷ lệ, khớp.
7. Báo tệp nguồn, cách dựng, số đo và giới hạn.
```

Không chạy script thay thế cảnh đang mở. Không tranh GPU với job khác. Giữ script tạo lại được và ghi rõ giai đoạn nào không thể chạy chồng lên cảnh đã dựng.

## Phiếu nhận xét hình độc lập

Chỉ dùng phiên hoặc người đánh giá khác khi được phép. Gửi mục tiêu và ảnh gốc, ảnh mới, góc chụp, thời điểm. Yêu cầu người đánh giá chỉ đọc và nêu lỗi theo ảnh, vị trí, mức độ, lý do. Chấm theo thứ tự bố cục, ánh sáng, vật liệu, chi tiết. Ghi rõ ảnh nào chưa xem và điểm nào chưa đạt. Không sửa mã trong lượt nhận xét.

## Chuyển việc sang phiên khác

Khi chủ dự án cho phép mở phiên, ghi mục tiêu, tệp được sửa, tệp chỉ đọc, bản sao SHA-256, tiêu chí hình và lệnh kiểm tra. Phiên nhận trả đường dẫn bằng chứng, thay đổi và giới hạn. Kiểm SHA-256 và tình trạng job trước khi ghép. Khi cần skill chưa truy cập được, nêu tên, mục đích và brief cần đưa vào phiên có skill đó. Không ghi hạn mức lượt sửa cố định.
```
