# Hoàng Diệp Phiến · quạt lá vàng của Hoàng Phong Cốc

Trạng thái: bản thứ ba, ứng viên tốt nhất sau ba lượt sửa về ấn tượng. **Chưa có chủ dự án duyệt hình.** Chủ dự án đã nói bản đầu "chưa đủ" và muốn ấn tượng hơn, trong ngân sách.

## Ý định

- Vũ khí cho nhân vật Hoàng Phong Cốc (`tho`). Không phải kiếm, không phải kiếm cơ bản.
- Hợp chủ đề đất và thảo mộc của phái: lá ngọc, nan thép, đồng, lụa vàng.
- 100% dựng bằng code. Không tải mô hình, ảnh hay kết cấu, không công cụ AI.

## Hình dáng

- Quạt xòe: **8 lá hình lá** (thon, nhọn ở đầu), lá phủ lên nhau để thành một quạt liền.
- Mỗi lá: lớp ngọc xanh đậm đến xanh lục, vân vàng khảm ở đường giữa, viền vàng là lưỡi sắc ở hai bên, đốm xanh lá mờ theo công thức (không ngẫu nhiên).
- Nan thép đen; cổ nan đồng, đầu nan bạc.
- Đinh tán đồng nằm trong lòng bàn tay phải.
- **Tua lụa vàng**: hai sợi treo sau đinh tán, đung đưa theo gió.
- Chiều dài quạt 0,32 m là **ước chừng về hình, không phải số đo**. Không có nguồn kích thước người thật trong dự án.

## Gắn vào tay

- Điểm đinh tán trong hệ bind: `(-0.205, 0.875, 0.050)`.
- Vertex shader nhân mọi điểm với ma trận của xương `foreR` (cẳng tay phải), như `regalia.js` làm với áo. Quạt đi theo cánh tay.
- Chỉ gắn cho `tho`, trong `src/player/player.js`.

## Chuyển động

- Chỉ đọc `t` (qua `flow`): lá rung theo `FAN.flutter`, sóng chậm chạy qua quạt theo `FAN.ripple`. Tua lụa đung theo cùng `FAN.flutter`.
- Biên độ tăng theo tốc độ đi và gió, cùng nguồn với áo.
- Không `Date.now`, không `Math.random`. Thời gian nằm trong `src/timing.js`.

## Số đo

- Thân nhân vật `tho` đầy đủ: **12.022** tam giác (đọc trường `tri` của `public/people/tho.bin`). Bản thấp: **3.786**.
- Quạt đầy đủ: **928** tam giác. Bản thấp: **348**. Đo trực tiếp từ hình học (`makeFan` trong Node, đếm `index.count / 3`), không phải công thức.
- Tổng người đầy đủ: **12.950**, dưới 13.100 của Medium (CLAUDE.md), còn 150. Tổng bản thấp: **4.134**, dưới 4.300.
- Ảnh kiểm tra (`node tests/who.mjs`, Chrome của harness), cùng góc mỗi vòng:
  - `proof/hoang-diep-phien/redo-3/`: trước mặt, hai góc bên (`side` yaw -1,57 và `fanside` yaw +1,57), đang bước, sau lưng (Medium); trước mặt, hai góc bên (`front-low`, `side-low`, `fanside-low`) (Low). Đây là ứng viên tốt nhất.
  - `redo-before/`, `redo-1/`, `redo-2/`: các vòng trước, để so sánh.
- Kiểm tra `npm test` với `tho` (có quạt): PASS. Lệch điểm ảnh giữa hai trang mới: 0 trên 921.600.
- `npm test` với `tan-tu`: không chạy lại trong vòng này. Đường code của quạt chỉ chạy khi nhân vật là `tho`, nên ảnh `tan-tu` không đổi.

## Ba vòng sửa về ấn tượng

Đây là một vấn đề, ba lượt, theo giới hạn trong CLAUDE.md:

1. **Vòng 1 (`redo-1`): loại.** Chuyển sang vật liệu kim loại bằng phản chiếu bầu trời. Quạt ra màu xanh nhạt như nhựa, mất màu ngọc.
2. **Vòng 2 (`redo-2`): một phần.** Tám lá, tua lụa, nan bạc sáng. Quạt rộng và nổi, nhưng nan bạc quá sáng, lá quá hẹp nên quạt như một chiếc lược trắng, không còn hình lá.
3. **Vòng 3 (`redo-3`): ứng viên.** Lá rộng hơn để phủ lên nhau, nan đổi thành thép đen, bạc chỉ ở đầu nan, phản chiếu bầu trời giảm một nửa. Đọc được là một quạt lá ngọc có viền vàng.

Bản vòng 3 vẫn có điểm yếu: vân vàng và viền vàng hơi dày, nên quạt nhìn hơi rối; tua lụa gần như không thấy từ trước mặt. Chưa đạt mức "ấn tượng" mà chủ dự án muốn. Đây là điều chủ dự án cần quyết định trước khi làm vòng thứ tư.

Nhìn từ hai bên (yaw ±1,57 rad), quạt gần như thẳng cạnh và chỉ hiện như một lát mỏng. Quạt là một mặt phẳng hướng ra trước người, nên đây là tính chất của vật thật, không phải lỗi render. Đó cũng là một điểm yếu nếu chủ dự án muốn quạt đọc được từ bên.

Vòng 4 không được làm nếu chưa có chủ dự án cho phép, theo giới hạn ba vòng trong CLAUDE.md.

## Lựa chọn đã cân nhắc

- Kiếm, đao, thương: bị loại theo yêu cầu.
- Quạt có lá rời: loại, lá phải nối thành một quạt để đọc được là quạt.
- Gắn vào xương cẳng tay, không tạo xương mới: giữ rig 17 xương, không thêm xương bàn tay.

## Đã sửa trong quá trình dựng

1. Màu quá sáng, lam: đổi sang `THREE.Color` như `regalia.js`, vì hằng số trong shader bị chuyển từ tuyến tính sang sRGB.
2. Nan có chấm trắng: nan và lá cùng mặt phẳng gây nhấp nháy. Lớp lá cách nhau 3,5 mm, nan nhấc lên 5 mm. Chấm trắng còn lại do phản chiếu gắt trên ống nan mỏng: bỏ phản chiếu trên nan.
3. Quá nhiều tam giác (1.560 ở Medium) so với giới hạn thân người: giảm lưới trong quạt cho đến khi nằm trong giới hạn. Bản hiện tại 928, còn 150 dư.
4. Tua lụa và lá rộng hơn: xem ba vòng ở trên.

## Chưa làm

- Quạt không xòe và không gấp khi tung chiêu (hiện luôn mở).
- Không đổ bóng (giống áo; `regalia.js` cũng không).
- Chưa đo fps trên điện thoại; số đo trên đây chỉ là số tam giác.
- Cảnh trà quán: `node tests/tour.mjs medium` vẫn không đạt, như đã báo. Chủ dự án chọn giữ nguyên cảnh, không cắt tam giác. Vòng này không chạy lại tour để khỏi ghi đè `proof/tour-medium`.
- Chưa có chủ dự án xem hình. Cần duyệt hướng trước khi làm tiếp.
