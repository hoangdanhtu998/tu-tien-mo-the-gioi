# HANDOFF — Nghịch Thiên Tu Tiên 3D (`tu-tien-mo-the-gioi`)

> **Cập nhật:** 2026-12-30 · **Nhánh:** `main` · **Commit gần nhất:** `cd6afbf`  
> **Trạng thái:** Build PASS (`vite build`), 0 lỗi Console / WebGL / Network, đã tự động deploy live trên Cloudflare Workers.

---

## 1. Đường Dẫn & Hạ Tầng Live

- **Thư mục local:** `C:\Users\hoang\Documents\tu-tien-mo-the-gioi`
- **Dev server local:** `http://127.0.0.1:5179/` (`npx vite --host 127.0.0.1 --port 5179`)
- **GitHub Repo (Auto-deploy `main` → Cloudflare):** https://github.com/hoangdanhtu998/tu-tien-mo-the-gioi
- **Cloudflare Workers Live URLs:**
  - **Thế Giới Mở 3D (chính):** https://tu-tien-mo-the-gioi.tutien-hdtu.workers.dev/
  - **Trang Admin + Cổng Tổng Hợp 8 Link + Phân loại Người thật/Bot theo IP (PIN `8888`):** https://tu-tien-mo-the-gioi.tutien-hdtu.workers.dev/admin
  - **Xưởng Nhân Vật & Trang Phục:** https://tu-tien-mo-the-gioi.tutien-hdtu.workers.dev/nhan-vat.html
  - **Kho Assets 3D (xoay 360°):** https://tu-tien-mo-the-gioi.tutien-hdtu.workers.dev/assets.html
  - **Thư Viện Môn Phái:** https://tu-tien-mo-the-gioi.tutien-hdtu.workers.dev/mon-phai.html
  - **Đấu Trường · Tiên Cảnh:** https://tu-tien-mo-the-gioi.tutien-hdtu.workers.dev/?arena=1
- **Cloudflare Account:** `hdtu0026@gmail.com` (`5b276c9d1dd9d59ec951e55365debd2d`)
  - Subdomain: `tutien-hdtu.workers.dev`
  - KV Namespace: `TU_TIEN_KV` (`d24c2b191d514557aa92d9d1f1235155`) — lưu cấu hình Admin, lệnh remote, danh sách IP & phân loại Người thật / Bot (24h).
  - Zone tên miền phụ đã khởi tạo (đang `pending` chờ đổi NS ở Hostinger): `luatyte.online` → NS: `andy.ns.cloudflare.com`, `desi.ns.cloudflare.com`.

---

## 2. Những Gì Đã Hoàn Thành & Kiểm Chứng

### A. Nhân Vật, Vũ Khí, Trang Phục & Kho Assets 3D
- **11 Nhân vật 3D điêu khắc bằng Blender 5.3** (`art/people/people.py`, `public/people/`), phân loại theo **14 Môn phái · Giới tính (Nam/Nữ) · Độ tuổi (4 bậc)** trong `nhan-vat.html` (`src/data/roster.js`, `src/studio/main.js`).
- **8 Thần Binh 3D** (`src/player/weapons.js`) với 2 tư thế (`Cầm tay` / `Ngự khí hộ thân`), **8 bảng nhuộm lụa** & **12 bộ Preset** (`src/player/wardrobe.js`, `src/player/person.js`).
- **Kho Assets 3D (`assets.html`, `src/assets-page.js`)** gồm 5 tab soi 360° trực tiếp: Nhân vật (11), Thần binh (8), Pháp Bảo & Linh Thú (8), Chiêu thức (14 phái · 193 chiêu), Preset & Nhuộm.

### B. Vòng Lặp Gameplay Tu Tiên RPG & Thế Giới Mở
- **Đã xóa toàn bộ quái cũ khỏi Đấu Trường** (`src/arena/battle.js`, `src/arena/stage.js`, `src/arena/hud.js`) để tập trung xây khung game trước.
- **Vòng lặp cày tu luyện thật** (`src/world/game-rpg.js`, `src/main.js`):
  - Thẻ nhân vật góc dưới trái (`Sinh Lực`, `Linh Lực`, `Tu Vi`, `Linh Thảo`, `Linh Thạch`), khóa cảnh giới theo tiến độ cày (`rpg_realm`).
  - **16 điểm Linh Thảo / Linh Thạch** có cột linh quang dọc để tìm & thu thập.
  - **Tọa Thiền (`T`)** (tốc độ 3× tại `Trận tụ linh`, 2.5× tại `Động phủ`), **Lò Luyện Đan (`B`)** với 3 công thức đan dược + Uống nhanh (`Q`), **Đột Phá 3D** có hiệu ứng kim quang & âm thanh ngũ cung Web Audio.
  - **5 Nhiệm vụ chính tuyến**, **La Bàn Bát Quái Mini-Map**, **Banner thư pháp địa danh** (8 khu vực), **Bộ đếm `✦ Liên Kích ×N`**, **Nút chuyển Thiên Tượng 1 chạm** (`Trời Quang / Hoàng Hôn / Đêm Trăng / Mưa Bụi`), và dãy phím combo `J K L U I O` bấm được trực tiếp.

### C. Cảnh Quan AAA & Kỳ Quan Viễn Cảnh
- **3 Kỳ Quan Viễn Cảnh** hòa sương núi `litMaterial()` (`throughAir`) trong `src/world/epic-landmarks.js` *(đã gỡ 2 con rồng viễn cảnh theo yêu cầu)*:
  - **Thái Cổ Cự Kiếm 95m** cắm chéo đỉnh núi Tây + 2 vòng kiếm khí vàng xoay.
  - **Cửu Trùng Bạch Ngọc Tiên Tháp (9 tầng)** phát sáng đèn lồng + màn mây sương ôm chân tháp.
  - **Vân Đỉnh Tiên Cung** sau Cổng Sơn Môn + hoành phi chữ vàng `仙 門`.
- **Thác nước đôi GLSL**, **4 đèn lồng Giang Nam quầng sáng mềm + chụp đồng cổ trên Bến đò**, **bọt sóng mép bờ & ánh lụa mặt nước** (`src/world/water.js`), **biển mây, đàn hạc, tia nắng & hoa đào rơi** (`src/world/xianxia-sky-vista.js`, `src/world/xianxia-scenery.js`).

### D. Hệ Thống Pháp Bảo, Thú Cưỡi, Linh Thú & Bay 3D Tự Do
- **Bay 3D tự do (`Ngự Không Phi Hành`)** trong `src/player/mover.js`, `src/player/follow.js`, `src/main.js`:
  - Bấm **`V`** (hoặc nút `🐉 Pháp Bảo · Thú Cưỡi (V)`) để triệu hồi; giữ **`Space`/`E`** bay lên tới **`120m`**, **`C`/`Ctrl`** hạ xuống, bay tự do qua sông/vách đá/mái nhà, camera tự lùi góc rộng (`camReach: 9.0–19.5m`), nghiêng cánh theo góc rẽ.
- **Loader `.glb` + Shader VFX** (`src/player/mounts.js`):
  - **3 Pháp Bảo cỡ lớn:** `Thanh Liên Cự Kiếm`, `Cửu Phẩm Kim Liên Đài`, `Huyền Thiên Cổ Hồ Lô`.
  - **2 Thú Cưỡi cỡ Đại (`public/mounts/`):** `celestial-dragon.glb` (26m + live GPU serpentine swimming shader + 190 hạt kim quang), `fire-phoenix.glb` (sải cánh 20m, cánh `WingL`/`WingR` vỗ động, map lông vũ 512×512 + lửa GLSL + 220 tàn lửa).
  - **3 Linh Thú đồng hành:** `Tiểu Thanh Long`, `Cửu Vĩ Linh Hồ` (`nine-tail-fox.glb`), `Kim Ô Linh Điểu`.

### E. Cloudflare Worker & Trang Admin (`/admin`)
- `cloudflare/worker.js` + `wrangler.jsonc` + `src/data/admin-store.js` + `admin.html` + `src/admin/admin.js`:
  - Phục vụ static `./dist` qua `env.ASSETS` và API `/api/*` qua `env.TU_TIEN_KV`.
  - **Phân loại Người thật vs Bot & gom nhóm theo IP** dùng `cf-connecting-ip`, `req.cf.city/country/asOrganization`, `navigator.webdriver` và bộ đếm tương tác chuột/phím/chạm thật.

---

## 3. Điểm Tồn Đọng & Hướng Nâng Cấp Tiếp Theo (Priority)

1. **Thay 3 model `.glb` Thú Cưỡi / Linh Thú chuẩn AAA (Ưu tiên #1 — người dùng chê bản dựng bằng Python Blender còn "phèn"):**
   - Hệ thống bay, camera, VFX và loader đã hoàn chỉnh — chỉ cần sinh hoặc tải 3 model `.glb` chất lượng cao (từ **Hunyuan3D local**, **Tripo3D**, **Meshy**, hoặc **Sketchfab CC0**) rồi thay trực tiếp vào:
     - `public/mounts/celestial-dragon.glb`
     - `public/mounts/fire-phoenix.glb`
     - `public/mounts/nine-tail-fox.glb`
   - Hoặc chuyển thú cưỡi sang phong cách **Linh Khí / Thủy Mặc nghệ thuật** (shader khói mực & ánh sáng) nếu không dùng mesh ngoài.
2. **Xây hệ thống Quái / Boss mới cho Thế Giới Mở & Đấu Trường** (sau khi chốt xong mặt hình ảnh nhân vật & thú cưỡi).
3. **Nâng cấp cảnh quan / ánh sáng sâu hơn với Astra** (nếu người dùng bàn giao cho Astra): các file trọng tâm là `src/world/epic-landmarks.js`, `src/world/water.js`, `src/world/ground.js`, `src/world/look.js`, `src/player/mounts.js`.

---

## 4. Quy Tắc Kỹ Thuật Cần Tuân Thủ (`CLAUDE.md`)

- **KHÔNG đụng vào cảnh Quán Trà (`tea`)** trừ khi người dùng yêu cầu rõ.
- **Mọi vật thể viễn cảnh trong Thế Giới Mở** bắt buộc dùng `litMaterial()` từ `src/world/air.js` để ăn sương mù `throughAir()` (tránh dùng `MeshStandardMaterial` trơn ở xa).
- **No-EnvMap PBR:** Scene không gắn `scene.environment`, nên giữ `metalness <= 0.58` + chút `emissive` để kim loại không bị đen.
- **Deterministic single time `t`:** Không dùng `Date.now()` hay `Math.random()` không seed trong render loop.
- **Windows PowerShell:** Dùng `npm.cmd` / `npx.cmd`; sau mỗi thay đổi luôn chạy `npx.cmd vite build`, kiểm chứng trực quan bằng ảnh chụp, rồi `git push origin main` để Cloudflare tự deploy.
