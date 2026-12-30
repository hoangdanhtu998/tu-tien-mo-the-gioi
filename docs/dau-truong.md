# Đài Vọng Nguyệt

## Trải nghiệm

Thử từng chiêu của 13 môn trên ba linh thú bằng đá. Thấy vùng đánh trước khi chiêu nổ, đọc số máu và xem quái thực sự dịch chuyển. Tập trong sân không bị phản công, sau đó chuyển sang giao đấu để kiểm tra né đòn và khả năng nối chiêu. Giữ nguyên nhân vật ngoài làng.

## Vòng chơi

Chọn chiêu, hướng tầm nhìn tới mục tiêu, ra đòn rồi đổi vị trí hoặc nối chiêu khi quái còn trên không. Quái tập hồi sinh. Khi giao đấu, né vùng đỏ, đỡ đòn hoặc ngắt đòn để sống sót. Hạ sạch cả ba để thắng. Hết máu thì dừng trận. Chọn đấu lại để bắt đầu ngay.

## Sân và cuộc chạm trán

Đài đá tròn giữa biển mây, dải đồng đánh dấu mép. Tượng đá ở giữa, hai bên là thú săn và linh điểu. Mỗi loại có bán kính, khối lượng và tốc độ riêng. Kẻ đánh gần áp sát, kẻ đánh xa giữ khoảng cách. Khi còn ít địch, thời gian nghỉ giữa các đòn giảm. Vòng báo đòn đứng yên sau khi khóa, cho phép né. Dùng thể tích va chạm dọc thân và các chi khi xét đòn, bán kính nền khi đẩy nhau và bước mô phỏng 1/60 giây. Vệt đáp đất, ánh sáng và phản ứng của bụi, lá lấy từ sự kiện trúng đòn.

## Vào sân

Từ làng chọn **Đấu trường**, hoặc mở [sân tập](http://127.0.0.1:5173/?arena=1&p=tho), [cấu hình nhẹ](http://127.0.0.1:5173/?arena=1&p=tho&q=low) hay [giao đấu dưới mưa](http://127.0.0.1:5173/?arena=1&p=tho&weather=rain&duel). Chọn **Về làng** để quay lại vị trí đã rời đi.

| Điều khiển | Tác dụng |
|---|---|
| WASD, phím mũi tên hoặc kéo nửa trái màn hình cảm ứng | Di chuyển |
| Kéo chuột hoặc nửa phải màn hình | Quay góc nhìn và đổi hướng chọn mục tiêu |
| Bấm tên quái | Ưu tiên mục tiêu trước mặt, bấm lại để bỏ chọn |
| 1, 2, 3, 4, 5 | Thổ Bật, Hàn Sương Đẩy, Lôi Vũ Tam Trảm, Liệt Diễm Thiêu Thiên, Trăng Đen Thiêu Tận |
| M hoặc Võ điển | Tạm dừng, chọn môn và thời tiết. Bấm Thi triển để dùng chiêu và gán phím 6 |
| J, K, L, U, I, O | Nối tổ hợp của môn đang chọn |
| Phím cách, E hoặc Né | Lướt theo hướng di chuyển, sang ngang khi đứng yên |
| R hoặc Đặt lại | Trở về đầu trận trong chế độ hiện tại |

## Thông số thử nghiệm

- Nhân vật có 160 máu. Nham vệ có 320 máu, Hỏa lang 210 và Linh dực 185. Ở chế độ tập, quái trở lại sau 3 giây. Mỗi lần bấm giao đấu hoặc tập chiêu đều bắt đầu lại.
- Tầm chiêu và phản ứng do `src/arena/rules.js` quy định. Tối đa 4 nhịp, cách nhau 152 ms. Chốt tiếp xúc trước khi đẩy. Với 35 liên kích, mục tiêu trúng nhát đầu vẫn nhận các nhát kế khi văng xa, trừ khi đã chết, hồi sinh hoặc miễn nhiễm. Vùng nhiều đợt xét lại từng lần. Hất lên, dập đất, va mép sân, đóng băng 2,15 giây, trói 1,65 giây, tê liệt 0,95 giây, hút xoáy và sát thương kéo dài được mô phỏng trong `battle.js`. Hồi máu và tạo khiên có thể dùng khi không có mục tiêu.
- Sân có bán kính va chạm 10,85 m. Trọng lực của quái và mảnh vỡ khi va chạm là 18 m/s². Đá vụn và hạt riêng của Thổ Bật giữ trọng lực 7 m/s² với thời gian bay 1,4 giây. Mỗi chiêu chốt vùng lúc ra đòn. Né ra ngoài có thể khiến chiêu đánh hụt.
- Phím 5 hút cả ba quái từ vị trí đầu trận. Thử tiếp phím 1 khi chúng còn gần nhau, rồi dùng 2 để giữ mục tiêu tại chỗ. Chuyển sang giao đấu để tập né vùng đỏ.

## Hình ảnh và tải máy

Hình học, bề mặt, hoa văn đồng, vết nứt, lá, cờ và thời tiết được dựng bằng code. Góc nhìn qua vai tránh che tâm đòn. Bóng tiếp xúc theo hai bàn chân và bóng chiếu đơn giản có ở mọi mức. Mức vừa và cao thêm bóng mềm từ lưới chuyển động. Các hõm trên giáp được tính trước ở tư thế nghỉ. Vân đồng, đá và gỗ nhận sáng khác nhau khi ướt. Núi xa, thác và ngọn cây giảm chi tiết ở cấu hình thấp.

Lớp phép dùng độ sâu cảnh để làm mềm hạt sát vật thể. Bloom tách từ vùng HDR trên 1,08 với bán kính 0,34 và cường độ 0,44. Hai hố đen giữ mức 0,28 và 0,40. Khi bật giảm chuyển động, cường độ còn 0,25 và bỏ rung, méo màn hình. Thiếu HDR sẽ bỏ bloom. Chỉ giữ tối đa 8 hiệu ứng đồng thời trên desktop và 3 trên cảm ứng. Bản thấp giảm độ phân giải khâu làm mờ và bỏ khử răng cưa đa mẫu trong sân.

Khi chơi, nếu tốc độ dưới 36 FPS trong cửa sổ 1,25 giây, giảm dần độ phân giải 3D tới 63% theo mỗi chiều, giữ chữ ở độ phân giải giao diện. Tăng dần trở lại sau mỗi 5 giây ổn định trên 54 FPS. Biên dịch trước shader khi vào sân có thể làm tăng thời gian vào lần đầu.

## Vật lý trong sân

Hướng đẩy được xác định lúc ra chiêu. Quái nhẹ văng cao hơn, quái nặng nhận ít thay đổi vận tốc hơn khi cùng chịu một xung lực. Khi va nhau, quái trao đổi động lượng và mất một phần động năng. Khi đáp đất, chúng nảy nhẹ, chùng người rồi lấy lại thăng bằng. Mảnh đá mang theo một phần vận tốc của quái. Cờ và lá nhận đợt gió trễ theo khoảng cách từ điểm trúng.

Mô phỏng tiến từng bước 1/60 giây. Hình ảnh nội suy giữa hai bước. Với vận tốc ban đầu 7 m/s, quái trượt 1,56 m trên đá khô và 1,99 m trên nền mưa trong bài đo. [Xem phép đo](../proof/round-2/physics.json).

## Chiêu và vật liệu hiện tại

[Xem tám chiêu, kéo so sánh](../proof/round-4/index.html) · [Kết quả và giới hạn](../proof/round-4/bao-cao.md). Thử Thanh Hư Môn UO, Thiên Khuyết Bảo L, Yểm Nguyệt Tông JKLO, Hóa Đao Ổ ULO và Cự Kiếm Môn JJJ. Mưa làm ướt giáp trước vải. Đòn mạnh sát mép sân có thể làm gãy cây và lan can. Vành va chạm vẫn giữ nguyên.

## Đối chiếu trực quan của đợt 2

[Kéo để so sánh hai phiên bản](../proof/round-2/index.html) · [Ba quái và mái điện](../proof/round-2/pass3/bon-goc.jpg) · [Danh sách 131 chiêu đổi hình](../proof/round-2/bao-cao.md)

Đối chiếu [lần dựng đầu](../proof/arena/tho.jpg) và [lần cuối](../proof/arena/desktop-earth.jpg), cùng [video chuyển động](../proof/video/dau-truong.mp4) và [màn dọc](../proof/arena/portrait-ready.jpg). Đây là hai phiên bản của sân mới. Bản kỹ năng cục bộ thiếu bộ ảnh chuẩn nên bảng dùng nhận xét trực tiếp thay cho điểm chuẩn hóa.

| Hạng mục | Lần đầu | Bản hiện tại |
|---|---|---|
| Mỹ thuật | Sân đá, đồng sáng, cờ đỏ | Giảm vàng trên giáp và tách khối bằng màu ấm, lạnh |
| Nhân vật | Góc nhìn qua vai | Giữ dáng ra đòn, theo dõi mục tiêu bị hất và lùi trên màn dọc |
| Địch | Ba hình dáng khác nhau | Khe giáp tối hơn, viền đồng xỉn, rõ tình trạng đóng băng |
| Tương tác | Ô chiêu 6 có nhãn chung | Hiện tổ hợp chọn trong Võ điển, ưu tiên quái theo tên |
| Môi trường | Vách xa khá đều | Thêm lớp sương theo thung lũng, vân đá và độ nhám cạnh gạch |
| Vật liệu | Đồng bắt sáng đều | Mòn, oxy hóa và phản sáng cục bộ theo độ ướt |
| Chiếu sáng | Bóng chân tròn | Bóng có hướng, mềm dần, giảm khi bị hất lên |
| Chuyển động | Dải phụ hay che hình chính | Tách vệt theo nhóm chiêu, giảm độ dày, giữ hình hố đen |
| Giao diện | Thanh máu chồng khi bị hút | Dời nhãn theo vị trí trên màn hình, vẫn có thể chồng số sát thương |
| Hiệu năng | Có khung chậm ở lượt đầu | Chuẩn bị shader khi vào sân, xem số đo cả hai lượt bên dưới |

## Kiểm tra và giới hạn

[Bảng sát thương và hiệu năng](../proof/arena/bao-cao.md) · [Khung hình và điểm yếu theo từng chiêu](../proof/spells/bao-cao.md) · [Võ điển](../proof/spells/index.html)

Giáp, cánh, bờm và sống mái đã bo cong. Ở cự ly gần vẫn thấy mặt đa giác, vân lặp và bóng giản lược. Tường lửa có thể che quái thấp. Các biến thể dùng chung mô-típ đôi khi khó phân biệt từ xa. Mưa thay đổi độ trượt của quái, chưa áp dụng cho giày nhân vật hay mô phỏng nước chảy trên mái. Chưa đo trên điện thoại thật. Đã dừng chỉnh hình ảnh ở vòng thứ ba.

