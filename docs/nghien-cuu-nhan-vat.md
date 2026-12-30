# Nghiên cứu: cách tạo nhân vật đẹp cho game này

Đọc ngày 25/12/2026. Bài trên X là kinh nghiệm cá nhân, một số có link giới thiệu bán hàng; con số trong bài là của tác giả, mình chưa đo lại.

## Đã đọc và rút ra gì

| Nguồn | Điều dùng được | Độ tin |
|---|---|---|
| [Kensei, 15 bước Blender](https://x.com/0xKense1/status/2118717647357395170) | Nhân vật ghép từ khối cơ bản dễ thành robot đồ chơi. Chốt số đo trước khi dựng, tối đa 3 vòng sửa. Thân áo không theo xương tay, vạt áo cần xương riêng, mỗi đỉnh tối đa 4 xương | Khá: có số đo và nói cả chỗ hỏng |
| [Kensei, prompt nhân vật](https://x.com/0xKense1/status/2129221195480355047) | Nghiệm thu bằng số: chân chạm đất, vải giãn dưới 3 lần, vũ khí không xuyên người | Khá |
| [Maxim Esipov, găng tay ren](https://github.com/Qwinty/lace-glove-webgpu) | Không tải mẫu nào: hình khối bằng công thức, hoa văn vẽ bằng code, ánh sáng nướng sẵn trong Blender, 38 vòng tự chấm. Cảnh đó nặng 445.295 tam giác nên chỉ học cách làm, không học độ nặng | Cao: có mã nguồn |
| [Terry L., quái hợp phong cách](https://x.com/terrylinooo/status/2134257707192553522) | Lấy ảnh trong game làm chuẩn, đặt nhân vật mới cạnh nhân vật cũ để so | Khá |
| [Mason Blake, nhân vật chỉ bằng code](https://x.com/masonblake26/status/2136473230395208079) | Nhân vật thay được trang phục, dựng không cần Blender. Bài không nói cách làm | Thấp: chỉ có video |
| [Elle, vì sao trông như nhựa](https://x.com/Elleelledu/status/2136317568814358713) | Xem khối xám trước, vật liệu sau | Thấp: danh sách công cụ |
| [Polycount, nếp vải cách điệu](https://polycount.com/discussion/comment/2809714) | Nếp vải nên đặt có chủ ý thay vì để mô phỏng tự quyết | Khá: diễn đàn nghề |
| [Diễn đàn three.js](https://discourse.threejs.org/t/how-to-batch-skinned-mesh/30348) | Gộp cả bộ đồ vào một lưới, một bộ ảnh để vẽ một lần | Khá |
| Linh căn: [bilibili](https://www.bilibili.com/opus/1108269920814104585); linh dược: [bilibili](https://www.bilibili.com/opus/1121184363482972160) | Một hệ thì nhanh, nhiều hệ thì chậm; thuốc càng lâu năm càng quý | Người hâm mộ tổng hợp, mới đọc qua tóm tắt tìm kiếm |

## Hunyuan 3D

Máy có sẵn bản 2mini (một ảnh) và 2mv (nhiều góc). Chưa dùng, vì:

1. Giấy phép mục 5(c) cấm dùng và phân phối kết quả ở EU, Anh, Hàn Quốc. Game web mở cho mọi nơi.
2. Kết quả thử trước trên máy là một khối liền 133.712 tam giác, chưa có xương. Ngân sách mỗi nhân vật ở đây khoảng 9.000.
3. Cần ảnh vẽ nhân vật làm đầu vào.

Chỉ xét lại nếu cách bằng code không đạt sau ba vòng, và khi đó phải chặn các khu vực trên.

## Cách làm đã chốt

1. Mỗi món (áo, tay áo, cổ áo, vạt, tóc, giày) là một tấm lưới sinh từ công thức. Đầu theo nét phim hoạt hình tiên hiệp: khối mặt trơn từ hàm khoảng cách; mắt phượng, mày, môi vẽ bằng công thức lên ảnh màu. Bản mặt tả thực đã bỏ vì chủ dự án chê xấu.
2. Giữ đúng 17 khớp đang có trong game, để dáng đi, chỗ ngồi và các bài kiểm tra cũ vẫn dùng được.
3. Màu, viền, hoa văn, nếp vải nhỏ vẽ bằng code vào một bộ ảnh. Bóng khuất tính bằng tia trong Blender.
4. Mỗi nhân vật: một lưới, một lần vẽ. Mục tiêu bản đủ 9.000 tam giác, bản nhẹ 3.600, dùng chung ảnh. Đo ở bản dựng hiện tại: đủ 12.022 đến 13.642, nhẹ 3.786 đến 4.304, tức còn vượt, phải giảm khi đưa vào game.
5. Dáng ngoài khác nhau trước, màu và hoa văn sau: che hết màu vẫn phải nhận ra môn phái.
6. Xem khung tĩnh trước, tối đa ba vòng sửa, rồi mới cho đi lại trong game.

## Dán mặt, nét mặt, vật lý (25/12/2026)
Đọc kỹ bài viết, bài báo và bài trên X. Với YouTube chỉ xem được tiêu đề và phần mô tả, không lấy được lời thoại, nên không trích gì từ nội dung video.

| Nguồn | Điều dùng được | Mình dùng thế nào |
|---|---|---|
| [Erce, X](https://x.com/erce_subasi/status/1970755565271019819) | Không cần xương mặt: tách vật liệu mặt khỏi thân, đổi ảnh trên UV theo cảm xúc | Tách ảnh mặt riêng, nhưng bẻ cong ảnh liên tục thay vì đổi khung |
| [Alex, X](https://x.com/alexfredo87/status/2031558590754894104) | Chiếu ảnh mặt lên mặt nạ rồi dời đỉnh lưới theo độ sâu | Dời thêm cằm và má trên lưới khi nói, cười |
| [Alex, demo three.js](https://x.com/alexfredo87/status/2134777203925917820) | Làm được ngay trong trình duyệt | Xưởng chạy bằng three.js |
| [Sebastien Paviot](https://dev.to/sebastien_paviot_f5f17d74/i-turned-my-face-into-a-3d-avatar-without-uploading-a-single-photo-1ndl) | Làm mờ dần ở má theo hướng mặt, chỗ thiếu thì lấy màu da, không tải ảnh lên mạng | Như vậy, thêm khử bóng và hòa màu da mà bài đó còn thiếu |
| [MeInGame](https://arxiv.org/abs/2102.02371) | Dùng điểm mốc để bẻ ảnh, chuyển màu da trung bình, lấy đối xứng chỗ bị che | Như vậy, không dùng mạng nơ-ron |
| [VRM spring bone](https://raw.githubusercontent.com/vrm-c/vrm-specification/master/specification/VRMC_springBone-1.0/README.md) | Quán tính, độ cứng, giữ chiều dài, viên nang va chạm, bước thời gian cố định | Như vậy, thêm gió, mặt đất và ràng buộc ngang cho vạt áo |

Video để tự xem thêm: [PIXXO 3D, chiếu mặt lên lưới](https://www.youtube.com/watch?v=iEDsK6L0CLA), [Fallen Sun Arcade, dán mặt kiểu game cổ](https://www.youtube.com/watch?v=Su2o1vuljA0), [mặt 2D cử động trong Blender](https://www.youtube.com/watch?v=E96m9Z4iTcc).

