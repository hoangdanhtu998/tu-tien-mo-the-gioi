# Đối chiếu các bài X và cách dùng

Đây là bản diễn giải cho game. Liên kết dẫn tới bản gốc. Ba bài dài Movez, Roman và Dither đã được mở lại và đọc theo từng mục trong phiên tổng hợp. Carnage được đọc theo các mục của bài dài. Với các bài còn lại, bằng chứng trước đây chủ yếu là ảnh, mô tả hoặc ghi chú nghiên cứu trong dự án. Chưa có phép đo độc lập cho các tuyên bố hiệu năng của tác giả.

## Movez — quy trình dựng cảnh

[Bài Movez](https://x.com/0xMovez/status/2133949526553567667) trình bày chín phần, sau đó có 12 mẫu yêu cầu. Áp dụng như sau.

1. **Bộ công cụ.** Dùng hệ sẵn có để chụp và xem ảnh. Three.js dành cho game chơi được. Blender chạy script khi cần dựng hình nặng. Unreal, bộ sinh tài sản, MCP và trình dựng phim là những lựa chọn của tác giả, cần quyền riêng nếu dùng. Không cài tự động.
2. **Chọn cách dựng.** Cảnh tương tác cần chạy trong trình duyệt. Dựng ngoại tuyến có thể dùng chiếu sáng và lấy mẫu nặng hơn. Giữ mã game và định dạng hiện tại. Chỉ cân nhắc bộ dựng riêng khi nhiệm vụ thực sự đòi hỏi.
3. **Ảnh và thời gian.** Dùng một thời điểm `t`, camera và seed cố định. Chụp các khung ở mốc đã chọn. Khi cần phim, xuất từng khung từ cùng dữ liệu rồi ghép bằng công cụ có sẵn. Giữ bản tốt trước khi thử bản mới. Phát lại cùng đầu vào khi so ánh sáng.
4. **Mô tả cảnh.** Viết bối cảnh, vật liệu và nguyên nhân mòn, hướng và màu ánh sáng, vị trí máy, sự kiện và cách nghiệm thu. Dùng ngôn ngữ của người thiết kế cảnh. Nếu chia việc, chốt đơn vị, trục, điểm neo và tên vật liệu trước. Mỗi phần có đầu ra và người chịu trách nhiệm rõ. Hiện không tự mở subagent.
5. **Điều chỉnh giữa chừng.** Xem bố cục thô sớm. Gửi ghi chú cụ thể về vùng ảnh, giữ góc và phơi sáng khi so vật liệu. Khi cần, xem riêng mặt râm hoặc góc cận. Nhận xét hình ảnh trước khi chọn kỹ thuật.
6. **Blender bằng mã.** Tách cảnh thành các script có thể dựng lại từ file mới, theo địa hình, kiến trúc, đạo cụ, ánh sáng và camera. Xem clay, wireframe và bản hoàn thiện cùng góc. Kiểm kích thước, tiếp xúc và giao cắt. Chỉ xuất về game khi đã kiểm hình và ngân sách.
7. **Tài sản sinh bên ngoài.** Bài gợi ý ảnh tham chiếu, lưới sinh tự động, rig và âm qua dịch vụ. Dự án dùng code và tài nguyên đã cho phép. Nếu một ngày cần dịch vụ, nêu rõ dữ liệu gửi, chi phí và quyền trước khi gọi.
8. **Unreal.** Bài mô tả blockout, camera, ánh sáng, kiểm tra và xuất bản trong Unreal. Học thứ tự làm việc. Dự án vẫn chạy Three.js. Không chuyển engine, cài MCP hay mở máy chủ chỉ vì bài gợi ý.
9. **Dựng phim riêng.** Bộ ray tracing ngoại tuyến có thể dùng BVH, lấy mẫu, khử nhiễu và âm tổng hợp. Phù hợp cảnh phim được giao riêng. Không lấy thời gian render ngoại tuyến làm FPS của game.

### 12 mẫu yêu cầu rút ra

1. Với cảnh chơi, nêu nơi chốn, cảm giác, điều khiển và mốc đo được.
2. Khi hoàn thiện, chỉ rõ vật thể sơ sài, vị trí và tiêu chí sửa.
3. Với cảnh thiên nhiên tái tạo, nêu tỷ lệ, hướng sáng, hơi ẩm và chất mòn có nguyên nhân. Xác định phần nào có thể tính trước.
4. Với không gian ướt, phân biệt chỗ khô, chỗ đọng nước, ánh hắt và góc nhìn khi quay lại.
5. Với kiểm tra chiến đấu, lưu seed và đầu vào. Phát lại đúng mốc va chạm trong các điều kiện khác nhau.
6. Với trailer, kiểm số khung, thời lượng, đồng bộ âm và định dạng. Giữ cảnh chơi thật và kiểm xem phim.
7. Khi chọn ý tưởng, so vài bối cảnh theo cấu trúc, ánh sáng và một sự kiện có chuyển động.
8. Với cảnh dài, chốt thời lượng, độ phân giải, sự kiện và thời điểm xem khối thô. Thời lượng render không thay gate nghiệm thu; D18 của dự án bỏ hạn mức lượt sửa.
9. Khi tìm dấu hiệu đồ họa giả, rà vật lơ lửng, mẫu lặp, mép sắc đều, độ nhám đồng nhất, ánh sáng và tỷ lệ. Xếp theo ảnh hưởng rồi sửa lỗi lớn nhất.
10. Khi bố cục yếu, thử vài vị trí máy ở tầm mắt. Xem tiền cảnh, chủ thể và hậu cảnh trước khi sửa shader.
11. Với thay đổi chi tiết, liệt kê vùng cần chỉnh và giữ nguyên phần đã đạt.
12. Khi bàn giao, kiểm điều khiển, tải, hiệu năng và ảnh ở máy tính lẫn cảm ứng. Ghi đúng điều đã đo. Không ép gói một file khi kiến trúc hiện tại cần nhiều tệp.

## Roman — đo, dựng, xem và sửa

[Bài Roman](https://x.com/RomanFedyshyn_/status/2136823511486218535) có chín phần và 12 mẫu yêu cầu.

1. **Chuẩn bị mắt nhìn.** Dùng bộ chụp Playwright đang có. Tạo góc xem cố định trên máy tính và màn dọc. Chỉ dùng Blender/MCP khi có nhu cầu và quyền phù hợp. Kiểm đường kết nối trên bản sao.
2. **Mục tiêu và điểm kiểm.** Nêu rõ thứ phải chạy, điều không được phá, kích thước và bằng chứng hình. Để người dựng chọn cách thực hiện trong các giới hạn dự án.
3. **Ảnh tham chiếu.** Đặt ảnh đã được chủ dự án cung cấp cạnh ảnh game. Ghi phần khớp, phần mâu thuẫn và phần chưa biết. Một góc ảnh không chứng minh độ sâu hoặc mặt sau.
4. **Chọn công cụ.** Dùng Three.js cho tương tác web, Blender bằng code cho công đoạn hình học phù hợp. CAD chỉ có ích với chi tiết cơ khí cần kích thước. Không thay nền tảng game vì một demo.
5. **Kiểm hình.** Dựng bản thô hoàn chỉnh, mở ảnh, tìm lỗi lớn nhất và sửa. Một lượt xem độc lập có thể hữu ích khi được phép; ghi vị trí ảnh, độ nghiêm trọng và bằng chứng. Giữ bản trước nếu bản mới kém.
6. **Chia việc lớn.** Chia theo kết quả có thể kiểm riêng, thống nhất giao diện và kiểm tra trước khi ghép. Không tự mở agent trong phiên hiện hành. Nếu cần skill hoặc phiên khác mà không thể gọi, báo rõ việc cần và đầu ra mong muốn.
7. **Kiểm vừa đủ.** Chạy kiểm tra liên quan phần sửa, rồi bộ chung một lần khi thích hợp. Tránh chạy lại bài đã đạt nếu không có thay đổi liên quan. Lỗi khó tái hiện cần kiểm sâu hơn.
8. **Sửa theo phản hồi.** Dùng ảnh có đánh dấu, ghi phần phải giữ, phần phải đổi và ảnh so sánh mới. Kiểm mọi góc bị ảnh hưởng, không chỉ góc đẹp nhất.
9. **Bàn giao.** Kiểm tương tác, màn hình nhỏ, thời gian tải và số đo khi có công cụ. Giữ mã, ảnh và danh sách hạn chế cùng báo cáo.

### 12 mẫu yêu cầu rút ra

1. Brief theo mục tiêu và tiêu chí đo.
2. Mô tả địa điểm theo các chi tiết quan sát được.
3. Cảnh có thể xoay, tạo bằng code, ghi nhật ký lượt.
4. Bản thô, xem ảnh và sửa lỗi lớn nhất.
5. Bố trí camera và công cụ chụp lặp lại.
6. Kiểm kích thước và giao cắt các bộ phận cơ khí.
7. Ghi nguồn kích thước, đánh dấu ước lượng.
8. Đo nguyên nhân chậm trước khi sửa.
9. Thử tối ưu từng thay đổi và đối chiếu chức năng.
10. Áp dụng ảnh đánh dấu, giữ phần còn lại.
11. Nêu cụ thể vài cải thiện và rà các góc còn lỗi.
12. Kiểm tương tác, ảnh, số đo và việc chưa làm khi bàn giao.

## Dither — mô hình và Blender

[Bài Dither](https://x.com/ditherxyz/status/2136229468687503637) dẫn tới bài hướng dẫn Blender. Các phần đã đối chiếu gồm hai cách kết nối, phân công, file kích thước, dựng từng lượt và kiểm va chạm.

1. Chọn làm trực tiếp trong Blender khi thực sự cần tương tác. Với dựng nhiều lần, ưu tiên script có thể chạy lại và bản sao riêng.
2. Kết nối trực tiếp cần kiểm đúng ứng dụng và quyền chạy code. Chỉ mở hoặc cài add-on khi được phép. Không chạy hai kết nối cùng cổng.
3. Với chạy nền, xác định phiên bản Blender và Python đã có. Không tự cài thêm môi trường. Dùng bản sao để giữ file đang mở.
4. Chốt kích thước và phần nối trước hình học. Phân việc thiết kế khó, đọc tham chiếu, dựng, kiểm, và phần biến thể đã chốt. Chỉ gọi mô hình ngoài khi được phép.
5. Giữ quy tắc ngắn trong file dự án. Ghi trục, đơn vị, mặt đất, tên bộ phận, phần đỡ và cách kiểm. Hình và script có thể dựng lại từ dữ liệu.
6. Khi có ảnh tham chiếu, lấy ít nhất một kích thước biết chắc và các góc liên quan. Ước lượng phần chưa đo và đánh dấu. Không tự khẳng định số đo từ một ảnh.
7. Lưu danh sách bộ phận, vị trí, kích thước, vật liệu và điểm tiếp xúc vào dữ liệu có cấu trúc. Kiểm phép cộng chiều cao và điểm đỡ trước khi tạo lưới.
8. Dựng theo thứ tự hình xám, mép bo, vật liệu và ánh sáng. Giữ camera khi so. Dừng ở mốc thật sự cần chủ dự án duyệt hoặc khi các gate đạt; D18 bỏ hạn mức lượt sửa cố định.
9. Kiểm khoảng hở bằng code. Hộp bao chỉ là phép lọc ban đầu với vật nghiêng hoặc cong. Xem cận và kiểm hình chính xác khi cần.
10. Chia script theo trách nhiệm. Với phim dài, thử khung nhỏ, lưu từng khung và tiếp tục từ khung chưa xong. Nếu chỉ một vùng lỗi, cân nhắc render lại vùng đó.
11. Bảo vệ dữ liệu gốc, lưu bản sao và không chạy script lạ. Bài có gợi ý tài nguyên bên ngoài, dự án này giữ quy tắc code và xin phép riêng.
12. Khi lỗi kết nối, kiểm tiến trình và cổng. Khi quá lâu, chia giai đoạn. Khi sai tỷ lệ, kiểm đơn vị. Khi ảnh đen, kiểm camera và đèn. Khi nhựa, kiểm mép, độ nhám và hướng sáng. Khi sửa lan rộng, quay về bản tốt rồi sửa một phần.

## Carnage — cách giao việc và kết thúc

[Bài Carnage](https://x.com/0xCarnagee/status/2135116518019190854) tập trung cách dùng trợ lý. Những phần phù hợp được chuyển thành quy trình làm việc tại đây.

1. Nêu vai trò, bối cảnh thật và kết quả cần nhận. Viết yêu cầu rõ, tránh lặp câu chữ in hoa.
2. Lưu quy tắc bền vững trong file dự án. Tránh nhồi lịch sử và các chỉ dẫn mâu thuẫn.
3. Ghi rõ phần chưa hoàn thành, số liệu chưa chắc và lý do. Hoàn thành phần độc lập khi một phần bị chặn.
4. Chọn mức kiểm tra tương ứng độ khó. Tác giả mô tả các mức công sức và lệnh riêng của Claude. Tên lệnh và hành vi tùy công cụ, không mặc định có trong Codex.
5. Nêu lý do đằng sau giới hạn, chẳng hạn giữ ảnh gốc để so hoặc tránh gửi dữ liệu ra ngoài. Bỏ quy tắc văn phong làm mất nghĩa.
6. Với phản hồi quá ngắn, rà danh sách yêu cầu đã đáp ứng và còn thiếu. Cung cấp đủ nội dung cần thiết, giữ cảnh báo thực sự ảnh hưởng quyết định.
7. Dùng một bộ câu kiểm thử từ công việc thật để đánh giá hướng dẫn. Sửa chỉ dẫn khi có bằng chứng nó làm giảm chất lượng.
8. Với dự án lớn, có kiểm tra phù hợp và bản xem độc lập khi được phép. Không cấu hình hook tự chạy vô hạn hoặc sửa cấu hình ngoài dự án.
9. Với việc dài, cập nhật ngắn rồi tiếp tục làm. Dừng khi hoàn tất, gặp chặn thực sự hoặc cần quyền mới. Không lặp kiểm tra và mở rộng phạm vi vô hạn.
10. Các công cụ lập lịch và bot bên ngoài là lựa chọn riêng. Chúng cần quyền và phạm vi rõ. Không đăng, gửi tin hoặc chi tiền theo mặc định.
11. Khi công cụ từ chối, làm rõ bối cảnh hợp lệ và hoàn thành phần có thể. Không sử dụng các hướng dẫn vượt giới hạn, vai giả hay yêu cầu tiết lộ suy luận riêng.

## Các bài hình và VFX ngắn

- [Dken](https://x.com/dken_w/status/2134978224845365700) cho thấy đường chém với đường cong và đầu vệt. Dùng hướng lực và độ thuôn riêng, đọc được mục tiêu. Bằng chứng trong phiên trước là khung ảnh.
- [Kevin Ngo](https://x.com/kevin_t_ngo/status/2136180513711026574) cho thấy cây lớn, đèn ấm và sương lạnh. Dùng tỷ lệ và lớp chiều sâu. Các thuật ngữ về ánh sáng, rig và va chạm là gợi ý kỹ thuật, cần kiểm riêng trong Three.js.
- [Omed](https://x.com/OmedVibeCodes/status/2136523619945587023) cho thấy sét có hướng rõ và mục tiêu còn đọc được. Dùng lõi hẹp, viền có chiều sâu, kiểm khung sáng nhất và HUD.
- [Kensei, quy trình](https://x.com/0xKense1/status/2118717647357395170) và [brief](https://x.com/0xKense1/status/2129221195480355047) gợi ý chốt tỷ lệ, tách vạt áo theo xương và kiểm tiếp đất. Dùng rig sẵn có và kiểm xuyên hình.
- [Terry](https://x.com/terrylinooo/status/2134257707192553522) gợi ý đặt nhân vật mới cạnh hình trong game để kiểm sự đồng nhất. [Mason](https://x.com/masonblake26/status/2136473230395208079) cho thấy nhân vật dựng bằng code và thay trang phục. Tư liệu giới thiệu chưa đủ chứng minh chi tiết cách dựng.
- [Elle](https://x.com/Elleelledu/status/2136317568814358713) nhắc kiểm khối xám trước vật liệu. Kiểm độ nhám, mép và ánh sáng khi hình còn giống nhựa.
- [Erce](https://x.com/erce_subasi/status/1970755565271019819) gợi ý tách vùng mặt khỏi thân. [Alex](https://x.com/alexfredo87/status/2031558590754894104) và [demo](https://x.com/alexfredo87/status/2134777203925917820) gợi ý biến dạng lưới theo chiều sâu. Dự án giữ cách lưu mặt riêng đã chốt và quy tắc tránh cận mặt.
- Chi tiết và mức tin của từng nguồn ở [tài liệu nghiên cứu nhân vật](../nghien-cuu-nhan-vat.md). Nguồn lịch sử có thể chỉ được đọc qua mô tả hoặc khung hình. Một ảnh hoặc video giới thiệu chưa chứng minh được quy trình hay FPS.

Các con số, model, giá, phiên bản và thành tích trong bài X là lời của tác giả. Chỉ sử dụng làm thông tin dự án khi được xác minh theo đúng điều kiện.
