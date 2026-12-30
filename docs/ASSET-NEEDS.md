# ASSET-NEEDS — Danh Sách Tài Sản 3D Blender Cần Vẽ / Thay Thế Mô Hình Thử

Tệp này liệt kê các tài sản 3D cần được điêu khắc chuẩn AAA bằng Blender 5.3 (hoặc Hunyuan3D / Tripo3D) để thay thế các mesh placeholder hiện đang chạy trong game.

## 1. Linh Viên (6 Loại Cây & 6 Sinh Vật — `src/world/sanctuary.js`)
- `public/sanctuary/thanh-linh-thao.glb` — Khóm linh thảo lá ngọc phát sáng dịu.
- `public/sanctuary/huyet-sam.glb` — Nhân sâm đỏ thẫm rễ cổ thụ.
- `public/sanctuary/bang-tam-lien.glb` — Hoa sen băng tinh thể trong suốt.
- `public/sanctuary/chu-qua.glb` — Cây chu quả trái lửa rực sáng.
- `public/sanctuary/cuu-diep-linh-chi.glb` — Nấm linh chi 9 tán vàng cổ.
- `public/sanctuary/ngo-dao-co-tra.glb` — Cổ thụ trà ngộ đạo tán lá tím vàng.
- 6 Linh vật nuôi: `linh-diep.glb`, `ngoc-tho.glb`, `hoa-quy.glb`, `thanh-loan.glb`, `kim-thiem.glb`, `huyen-vu.glb`.

## 2. 6 Công Trình & 3 Trận Pháp (`src/world/retreats.js`)
- `public/buildings/dong-phu-altar.glb` — Bồ đoàn bạch ngọc & lư hương Động Phủ Cá Nhân.
- `public/buildings/dan-phong-furnace.glb` — Bát Quái Thanh Đồng Đan Lô 3 chân (thay thế mô hình thử).
- `public/buildings/hon-nguc-cage.glb` — Tháp Hồn Ngục huyền thiết khóa xiềng xích phù văn.
- `public/buildings/tu-linh-tran.glb` — Trận bàn Bát Quái tụ linh có 8 cột linh thạch.
- `public/buildings/an-linh-tran.glb` — Trụ sương mờ & phù văn Ẩn Linh Trận.
- `public/buildings/ho-phu-tran.glb` — Tượng thú trấn trạch & kết giới Hộ Phủ Trận.
- `public/buildings/thuong-hoi-stall.glb` — Sạp Thương Hội mái cong treo đèn lồng & kệ pháp bảo.

## 3. Thú Cưỡi & Linh Thú AAA (`public/mounts/`)
- Tiếp tục tinh chỉnh hoặc thay bằng bản điêu khắc high-poly (baking normal 2K):
  - `celestial-dragon.glb`, `storm-dragon.glb`
  - `fire-phoenix.glb`, `moon-phoenix.glb`
  - `nine-tail-fox.glb`

## Quy Chuẩn Xuất GLB
- Y-up, mặt hướng `+Z` (hoặc `-Z` thống nhất theo `mounts.js`), tâm đáy ở `Y = 0`.
- Không dùng `metalness > 0.60` (scene không bind `scene.environment`), giữ kích thước `< 1.5 MB / file`.
