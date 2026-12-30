# Bàn giao Nghịch Thiên Tu Tiên · 26/12/2026

## Quyết định hiện hành · gỡ hạn mức lượt sửa

- Ngày 27/12/2026, chủ dự án gỡ giới hạn số lượt sửa cho mọi hạng mục. Tiếp tục làm và tự QA cho đến khi đạt cổng đã định hoặc gặp blocker thực tế; giữ baseline, ứng viên tốt nhất và toàn bộ bằng chứng. Các số lượt trong mục lịch sử chỉ ghi lại trạng thái lúc đó, không còn là điều kiện dừng hiện hành.
- Chủ dự án đã chốt mỹ thuật Vân Mặc VM02 ở `proof/van-mac-02/`; xem D19. Báo cáo trong VM02 là snapshot có trước lời chốt và được giữ nguyên. Source chính chưa tích hợp VM02.
- Roster nhân vật mới theo D20: 13 lựa chọn × nam/nữ × Trúc Cơ Sơ kỳ/Trung kỳ = mục tiêu 52 model riêng. Sơ kỳ → Trung kỳ phải tăng độ tinh luyện bằng cấu trúc, vật liệu và cách diễn; mốc Vân Mặc ở trên Trung kỳ. Lát đầu là Hoàng Phong Cốc bốn người tại `proof/character-roster-01/`; concept hiện có chưa phải model game.
- Quái chưa phải lát hiện tại. Prototype `stone-warden-20261227` bị chủ dự án chê và không được xem là ứng viên đạt. Không thay source chính hoặc mặc định nhân vật nếu chủ dự án chưa duyệt preview.

- Quy trình dựng hình và QA đã lưu tại [docs/visual-direction.md](docs/visual-direction.md). Đọc cùng `CLAUDE.md` và các quyết định hiện hành.
- Bộ quy tắc đầy đủ, bảng đối chiếu X và các bước thực hiện nằm ở [docs/rules/00-chi-muc.md](docs/rules/00-chi-muc.md). `AGENTS.md` dẫn phiên Codex tới bộ này. Đã cài hai skill hỗ trợ kiểm hình và dựng Blender theo giai đoạn. Xem nguồn và giới hạn dùng tại [bảng tra](docs/rules/03-bang-tra.md).
- Đã tổng hợp sáu bài X chủ dự án gửi vào quy trình trên. Áp dụng cho góc ngắm đình núi, đã dùng 3/3 lượt. Xem [báo cáo và ảnh trước/sau](proof/pavilion-framing/report.md). Góc máy khi điều khiển nhân vật giữ nguyên.

Dự án `C:\Users\hoang\Documents\tu-tien-mo-the-gioi`. Trả lời bằng tiếng Việt.

## Hiệu ứng đòn quái

- Đã ghép vết nứt, đá và bụi của Nham vệ, cung cắn của Hỏa lang và luồng áp lực của Linh dực. [Báo cáo và ảnh](proof/thuong-son-boss-01/bao-cao.md).
- Thú đào đá từng dừng sau ba lượt theo quy tắc cũ, chưa đạt hình dáng trùm và chưa ghép. Quy tắc lượt đã được gỡ ngày 27/12/2026; có thể tiếp tục khi nằm trong phạm vi công việc được giao. Hiệu ứng của Hỏa lang và Linh dực còn mảnh ở góc chơi.

## Vũ Thủy · lát cắt hình, lực và động tác

- Đã ghép nhân vật Vũ Thủy và biến thể Lướt Sóng Quét vào mã nguồn. Xem [báo cáo](proof/hoa-thuy-lien-dong-01/bao-cao.md) và [ảnh đối chiếu](proof/hoa-thuy-lien-dong-01/compare.jpg).
- Ba lượt chỉnh hình của lát cắt đó đã dùng. Vũ Thủy và Lướt Sóng Quét giữ trong mã nguồn.

## T08 · Vũ Thủy, ba quái và shader vật liệu

- Vũ Thủy và ba quái Lục Thủ, Xích Hạt, U Đăng đã được ghép vào `src/arena/` và `public/people/` sau preflight SHA-256. Báo cáo, backup và bằng chứng ở `proof/tam-linh-01/bao-cao-staging.md`.
- Tạo hình quái đã dùng 3/3 lượt. Lát cắt shader riêng sau đó cũng đã dùng 3/3 lượt: phản xạ bề mặt theo màu trời hiện có, vân ngọc nứt lệch trên phần tay đá Lục Thủ, màu đồng cũ và rỗ khoáng nhẹ trên mai Xích Hạt, độ bóng lụa tiết chế cho U Đăng. Shader tại `src/arena/guardians.js`.
- Ảnh trước/sau cùng camera: `proof/tam-linh-01/after-r3/mob-0-front.jpg` và `proof/tam-linh-01/shader-r3/mob-0-front.jpg`; ảnh sau khi nhập vào game ở `proof/tam-linh-01/shader-root-review/`. Bloom tắt. Shader chỉ làm vân rõ ở cận; ở góc chơi vân còn nhỏ. Mai Xích Hạt vẫn khá trơn từ xa.
- `node --check src/arena/guardians.js` PASS; preview nguồn gốc `node tests/tam-linh-review.mjs ..\shader-root-review ..\..\..` PASS, không lỗi trang, preview ghi 13 draw calls. Chưa chạy lại desktop/touch suite hoặc benchmark GPU/FPS sau shader.
- Đây là giới hạn và trạng thái lịch sử của lát cắt T08. D18 đã gỡ hạn mức lượt; không điều khiển Blender GUI đang mở. Nếu làm tiếp, dùng staging và QA theo yêu cầu mới.

## Sơn Thủy · bản tổng hợp

- Ưu tiên dựng hình theo yêu cầu mới nhất. Đã ghép thay đổi chiêu của D13 với [D14](DECISIONS.md#d14) về phục sức, cây, nhà, ánh sáng và bến sông. Xem `C:\Users\hoang\Documents\ThapTamMon-QA-1226\son-thuy.html`, `bao-cao.md` và `release.json`. Đợt chiêu có riêng ảnh và phim trước khi thêm phục sức. Bản sao gốc nằm ở `baseline` bên cạnh báo cáo.
- Lịch sử các lượt dựng quảng trường, bờ nước, cây và phục sức được giữ để tra cứu. Các mốc 3/3 và câu “dừng sửa” ghi trạng thái lúc đó; D18 cho phép tiếp tục khi được giao. Chưa chạy lại toàn bộ test sau khi thêm phục sức và cảnh trí.
- Giữ bản chạy bằng Vite ở địa chỉ cũ, không deploy. Nếu cần dùng bản đóng gói, dựng lại từ mã nguồn hiện tại. `dist` ở thư mục gốc có thể cũ. Đọc D12 khi có phiên khác đang chạy.

## Thập Tam Môn · đợt chiêu sau Lôi Vũ Tam Trảm

- Đọc [D13](DECISIONS.md#d13) cùng D12. Các số 3/3 và mô tả từng lượt là lịch sử của đợt chỉnh 178 chiêu; D18 đã gỡ hạn mức. Báo cáo cũ vẫn ghi phần kiểm thử và lỗi lúc đó.
- 179 chiêu gồm 178 mục trong `src/combat/scores.js` và bản tham chiếu Lôi Vũ Tam Trảm. Tất cả dùng tiêu chí chung. Ở đấu trường, mở **Võ điển**, chọn môn và chiêu rồi bấm **Thi triển · Gán phím 6**. Tốc độ máy thật cần đo thêm. Bộ mẫu đầy đủ nằm tại `C:\Users\hoang\Documents\ThapTamMon-QA-1226\review.html`. Xem `bao-cao.md`, `chi-tiet.md` và `release.json` cùng thư mục.
- Tú cho phép dùng prompt TsubuNova trong đợt chiêu này. Đã làm bằng code, dùng mẫu âm sẵn có, không cần gọi dịch vụ tạo mới. Không suy rộng quyền này sang các đợt sau.
- Chạy `node tests/score-logic.mjs` cho tư thế, hit, hụt và bộ đệm. Chạy `node tests/score-preview.mjs` rồi `node tests/score-sheets.mjs final pc all` và `node tests/score-sheets.mjs final touch all` cho bằng chứng ở `proof/score/final`. Làm trong bản sao độc lập, kiểm SHA-256 và tình trạng phiên khác như D12 trước khi cập nhật.

## Hướng dẫn đang áp dụng · bản sau R4

- Đọc [D12](DECISIONS.md#d12) trước các ghi chú lịch sử. Mọi chiêu dùng chung tiêu chí đánh giá, kể cả hai chiêu hút xoáy. Giữ logic sát thương và va chạm của đợt này. Thời điểm duy nhất là t.
- Các con số 3/3 và mô tả những thay đổi sau R4 là lịch sử. Câu “dừng chỉnh hình/không tự bắt đầu lại” không còn hiệu lực theo D18. Nhát chém, dừng tay, rung máy và tiếng trúng đọc cùng mốc chiến đấu; xem `src/fx/thunder.js` và báo cáo đối chiếu.
- Trước khi sửa tiếp, kiểm tra thread, job, cổng, file đang ghi. Nếu còn phiên khác làm hoặc render, chỉ đọc. Khi an toàn, giữ snapshot đủ file với SHA-256, làm trong staging riêng và chỉ đưa phần đạt QA về thư mục game. Không đổi server gốc. Bản đối chiếu nằm tại `C:\Users\hoang\Documents\VongNguyet-QA-1226\review.html`.
- Giữ ánh trăng lạnh, ngọc làm điểm lực, đồng tiết chế. Kiểm tra chân trụ, tiếp đất, tư thế, áo và vũ khí bằng chuyển động. Xem cả khi tắt bloom. Chụp cùng thời điểm và góc máy trước/sau ở 1600×900 và 390×844. Xem nhãn khi nhiều mục tiêu và sát thương chồng thời gian.
- Âm đấu trường nằm trong `src/arena/foley.js`, bật/tắt trong Võ điển. Mẫu chém nguyên bản do Sound tạo theo một lần được cho phép, còn lại tổng hợp bằng code. Hỏi Tú trước mỗi lần gửi prompt mới. Không tải tài nguyên, cài thêm hoặc dùng âm có bản quyền. Kiểm tra mute, reset, seek, độ lớn và thời điểm âm so với khung nhận đòn.
- Dùng bài kiểm tra đang có, bổ sung khi thiếu bằng chứng. Ghi riêng PASS, FAIL, CHƯA KIỂM. Đo 60 giây mỗi cấu hình nếu có thể, gồm P95, P99, số khung trên 33,4 ms, draw calls, CPU, GPU và độ phân giải. Ghi rõ giả lập và máy thật.

## Đài Vọng Nguyệt

- Vào từ nút **Đấu trường** hoặc `/?arena=1&p=tho`. Thêm `&duel` để giao đấu hoặc `&q=low` cho cấu hình nhẹ. [Hướng dẫn](docs/dau-truong.md) và [báo cáo đo](proof/arena/bao-cao.md).
- Quái, sát thương và phản ứng của 179 chiêu chỉ chạy trong sân. Về làng khôi phục vị trí. Phím 1–5 thử nhanh, mở Võ điển để gán chiêu vào phím 6. Phím cách hoặc E để né, R để đặt lại.
- Đã khóa đợt quái và vật liệu 3/3, sau đó đợt VFX theo hướng Motzify 3/3. Ở bản R4, 177 chiêu dùng hệ mới và 2 chiêu dùng lối diễn hoạt cũ. Thổ Bật cũ có trong tùy chọn ngoài làng. [Đối chiếu ảnh và video](proof/round-4/index.html) · [Kết quả và giới hạn](proof/round-4/bao-cao.md). Đợt đổi hình chính của 131 chiêu trước đó ở [round-2](proof/round-2/index.html).
- Mã mới gồm `src/arena/contact.js` và `battle.js` cho xác nhận tiếp xúc, `src/combat/styles.js` và `src/player/techniques.js` cho 177 bộ tham số thuộc 41 nhóm động tác, `src/fx/legends.js` cho hình khối đặc biệt, `src/fx/motes.js` cho hạt và `src/fx/pass.js` cho hậu kỳ. Kiểm tra 35 liên kích khóa mục tiêu bằng `node tests/arena-tracks.mjs`.
- Trong `src/arena/`, `rules.js` gán phản ứng theo chiêu, `battle.js` tính va chạm và ma sát, `game.js` nội suy chuyển động và nối nhân vật với hiệu ứng. Cảnh trong `stage.js`, `scape.js`, `floor.js`, `guardians.js`, `beasts.js`, `debris.js`, `kit.js`. Giao diện trong `hud.js` và `hud.css`. `src/render/scale.js` điều chỉnh độ phân giải lúc chơi.

## Chiêu thức đã chốt

- Người dùng chọn bộ 3D mới làm mặc định cho cả 13 môn. Có 179 chiêu gồm 178 dòng của danh sách gốc `proof/chieu-chua-co-hieu-ung.md` và Thổ Bật. Giữ danh sách để đối chiếu khi chạy test.
- Thổ Bật mặc định giống `?tho=wire`. Lưới thô → lưới mịn → đá có vân, vết nứt, mảnh vỡ và hạt khí. Số 3/3 là lịch sử; D18 gỡ hạn mức. Người dùng muốn giữ cả `?tho=sheet` (TsubuNova vòng 2) lẫn `?tho=code` (đá đặc cũ).
- Từ quảng trường, mở **Thử chiêu** để chọn môn, chiêu và thời tiết. Không đổi nhân vật hoặc môn đã lưu. Có thể chạy `?p=tho&weather=rain` và nhấn U hoặc dùng `?mon=ma-diem-mon` cho môn chưa có nhân vật riêng. Combo phím vẫn dành cho PC. Chế độ xem thử dùng được với cảm ứng.
- Ngoài làng vẫn là chế độ xem thử. Bộ luật đấu trường là bản cân bằng thử nghiệm độc lập.
- Mưa theo thời gian hoặc `?weather=clear` và `?weather=rain`. Đèn lồng, vệt sáng trên nền ướt, gợn nước và lá đều dựng bằng code. Dùng `?bloom=0` để so sánh. Bloom chỉ lấy màu HDR của lớp chiêu.
- Nhân vật `figure-wire` đã được bỏ trước đây. Các video cũ vẫn ở `proof/video/`.

## Đường dẫn

| Hạng mục | Nơi chỉnh hoặc xem |
|---|---|
| Theo môn | `src/fx/sects/`, `src/fx/spells.js`, `src/combat/moves*.js` |
| Hình khối và hạt | `src/fx/forms.js`, `signatures.js`, `current.js`, `spell.js`, `cast.js` |
| Độ sâu và bloom | `src/fx/pass.js` |
| Nhịp chiêu và tư thế | `src/timing.js`, `src/player/cast-pose.js`, `gait.js`, `player.js` |
| Tích hợp | `src/main.js` qua `fxFor`, `spawn`, `launch` và `src/ui/spell-preview.js` |
| Thổ Bật | `src/fx/tho-wire.js`, `tho-sheet.js`, `tho-rock.js`, `public/fx/tho-bat/` |
| Môi trường | `src/world/rain.js`, `square-lights.js`, `sky.js`, `air.js`, `village.js`, `forest.js`, `src/render/scene.js` |
| Báo cáo và khung hình | [Võ điển](proof/spells/index.html), [bảng số liệu](proof/spells/bao-cao.md), [video 7 chiêu](proof/video/chiêu-thức.mp4) |
| Thư viện code cục bộ | `vendor/00gamedevs-vfx-1.0.0.tgz` được khai báo trong `package.json`. Giữ tệp này để cài lại được. |

## Dữ liệu TsubuNova

- Dự án vòng 2 (bản so sánh): `fx-d350fa6e213d07a6ab62`. Các dự án bị loại có ID trong lịch sử; không cần dùng lại.
- Khung xuất: 6×6, 256 px, 16,36 fps, 2,2 giây. Bảng ở `THO_SHEET`.
- Phát hiện: khung xuất TsubuNova làm phẳng các lớp sáng mạnh (glow ≥ ~0.5) thành đĩa cam hoặc hình kim cương trắng. Bản vòng 2 đã bỏ các lớp đó.
- Editor: `http://127.0.0.1:4317` (tab-34 trong trình duyệt tích hợp). **Không bấm "Refine with AI"** (gửi lên Gemini, tốn phí).

## Quy tắc cần giữ

- Mọi thứ chuyển động đọc từ một thời điểm `t`. `src/render/clock.js` là file duy nhất gọi `requestAnimationFrame`. Không dùng `Date.now()`, timer, hoặc `Math.random()` không seed.
- Thời gian nằm trong `src/timing.js`. `node --check` trước khi mở trình duyệt.
- Hiệu ứng chiêu đi qua TsubuNova hoặc code trong game. Không tải model, ảnh hay âm thanh bên ngoài nếu chưa xin phép.
- **Không vẽ mặt người** (kể cả anime). Video X ngày 25/12/2026 (`@toyxyz3`) là đầu nhân vật anime có mặt, nên không làm lại.
- Không còn hạn mức cố định số lượt sửa. Tự QA và tiếp tục sửa đến khi đạt yêu cầu; nếu blocker khiến không thể đạt, ghi rõ bằng chứng và phần còn thiếu.
- Không đăng, không deploy, không tạo tài khoản, không lấy hay nhập API key nếu chưa hỏi.
- Không đọc hay công bố `C:\Users\hoang\Documents\Nghịch Thiên Tu Tiên\mat-khau-admin.txt`. Không sửa repo cũ `Documents\Nghịch Thiên Tu Tiên\Nghịch Thiên Tu Tiên`.
- Trình duyệt: tab-27 là X (đã đăng nhập; chỉ đọc, không đăng, không đổi cài đặt hay đăng xuất). tab-28 là YouTube (đã đăng nhập).

## Kiểm tra gần nhất

- Chạy `tests/arena-rules.mjs`, `tests/arena-scale.mjs`, `tests/arena.mjs`, `tests/arena-film.mjs` bằng Node. Build vào `output/playwright/build` rồi chạy `node tests/arena-perf.mjs`, `node tests/arena-perf.mjs --cpu4` và `node tests/arena-report.mjs`. [Video trong sân](proof/video/dau-truong.mp4).

- `node tests/spell-video.mjs desktop` và `node tests/spell-video.mjs touch` kiểm tra 179 chiêu mỗi lượt. Tám mốc mỗi chiêu. Tăng +6 đến +9 draw call cho từng chiêu tính cả hậu kỳ. Gọi dồn 12 Thổ Bật, có 8 hiệu ứng trên desktop (+43) và 3 khi giả lập cảm ứng (+18). Thu hồi hiệu ứng cũ nhất khi đạt giới hạn.
- `node tests/spell-life.mjs` kiểm tra vòng đời, đế, nhịp giữ, phát lại và 179 lưới riêng. `node tests/spell-silhouette.mjs` đo độ trùng hình từ hai hướng sau khi chạy vertex shader. Khi loại các cặp liên quan đến hai hố đen, tỉ lệ giao trên hợp cao nhất còn 61,16%.
- Chạy `node tests/arena-cinema.mjs review` để soát 12 chiêu ở sân và `node tests/arena-film.mjs showcase` để xuất video 8 chiêu. Sau khi tạo đủ ảnh 179 chiêu, chạy `node tests/arena-review.mjs --vfx`, `node tests/arena-readability.mjs --vfx` và `node tests/arena-fire.mjs proof/round-4/fire`. Giữ nguyên các ảnh gốc của ba lượt thử.
- Thử nghiệm cũ ở round-2. `node tests/arena-physics.mjs` đo quỹ đạo ở 7 tần số. `node tests/arena-art.mjs pass3` xuất góc nhìn quái và điện. Sau khi có đủ ảnh, dữ liệu đo chiêu và hiệu năng, chạy `node tests/round-report.mjs` rồi `node tests/round-smoke.mjs`. Giữ nguyên ảnh và số liệu gốc trong `proof/round-2/before/`.
- `node tests/spell-motion.mjs` thử phím U, chạy khi ra chiêu, nút cảm ứng và xuất phim qua ffmpeg. `node tests/spell-report.mjs` tạo lại báo cáo từ dữ liệu đo. `node tests/spell-smoke.mjs` kiểm tra trang tra cứu ngoại tuyến, qua Vite và các bản Thổ Bật.
- `node tests/play.mjs desktop` đạt 23/23. `node tests/play.mjs touch` đạt 18/18. Các bài fight, combo, feet, fx và fx-families đạt. Build Vite vào `output/playwright/build` đạt.

## Còn mở

- Chưa có FPS trên thiết bị di động thật. Mưa chưa tính hết mái che. Dấu chiêu giả định mặt đất tại gốc là phẳng. Nhiều chiêu dùng chung mô-típ và bộ tư thế. Xem ghi chú từng chiêu trong báo cáo.
- Tùy chọn neon và shader toàn cảnh còn mở. Hệ thống cảnh giới ở bản nháp bước 7 chưa duyệt. Bước 8 và 9 cần người dùng đồng ý. Tên Thất Huyền Môn chưa được xác minh. Khuôn mặt được lưu theo từng trình duyệt.
# Liên hoàn chuyển động · lượt 1 ngày 26/12/2026

- Đã tích hợp cụm né theo hướng, bước tiến cho 10 chiêu `ram`/`skate` và vệt bề mặt theo chuyển động thật. Vùng đánh giữ mốc khóa. Xem `proof/lien-hoan-di-chuyen-01/bao-cao.md` và ảnh đối chiếu trong cùng thư mục.
- Danh sách công việc ở `docs/tasks-cai-thien-lien-hoan.md`, gồm task ba quái và một nhân vật mới đang chờ. Quy tắc hiện hành giữ nguyên.
- TsubuNova đã thử riêng Lướt Sóng Quét, bản sửa `fx-e7b1f30fc5cbb9e5b79f`. Chưa ghép atlas vào game. Atlas đã xuất là bản trước sửa. Xem báo cáo để biết giới hạn và kết quả kiểm tra.


## Bàn giao bổ sung · Mặc Giang Hồi Triều

- Ứng viên mới nhất nằm trong `proof/mac-giang-hoi-trieu-01/r10/work/`. Source chính chưa tích hợp. Chiêu cũ Nhất Bút Sơn Hà giữ nguyên.
- Xem [video R10](proof/mac-giang-hoi-trieu-01/r10/Mac-Giang-Hoi-Trieu.mp4), [khung đỉnh](proof/mac-giang-hoi-trieu-01/r10/stills/1440-tide-1.72.png), [khung chiêu cũ](proof/mac-giang-hoi-trieu-01/r10/stills/1440-original-1.45.png). Concept ở `proof/mac-giang-hoi-trieu-01/concept/`.
- R10 dùng nét bút đi ra, cuộn hồi thành xoắn mực, có lớp sóng và hạt. Chủ dự án thấy ổn hơn nhưng còn đơn điệu, thiếu cảm giác đắt giá như chiêu cũ. Bản R10 đã điều chỉnh nhịp sáng và độ dày nét, chưa được duyệt mỹ thuật.
- TsubuNova revision `fx-566c461984fb30730afc`; JSON tại `r10/work/src/van-mac/tide.json`. Code ở `tide-ink.js`, nhịp tại `src/timing.js`, âm tổng hợp tại `sound.js`. Chạy staging bằng `npm run build` rồi `npm run preview -- --port 5634 --strictPort` trong `r10/work`. Mở `/van-mac.html?clip=Show&spell=tide` trên localhost. Nút chọn chiêu chuyển qua lại bản cũ.
- `node qa-tide.mjs` kiểm 14 khung, không lỗi trang, sai khác khi seek tối đa 1/255 trong lần đo. Build và `node qa-controls.mjs` đạt ở 1440 và 390 px. Báo cáo ở `r10/stills/qa.json` và `r10/qa-controls.json`. Video 1280×720, 24 fps, có AAC. Chưa đo FPS trên điện thoại thật.
- Baseline R09 có 208 tệp đối chiếu SHA-256, không sai khác khi kiểm. Giữ R08–R10 để so sánh. Bước tiếp theo là xem phim cạnh chiêu cũ, tăng tương phản và điểm nhấn có chủ đích nếu còn đơn điệu, tự xem khung tĩnh trước khi sửa tiếp. Chưa thay mặc định hoặc triển khai source.
