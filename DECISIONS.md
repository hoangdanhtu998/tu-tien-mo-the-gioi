# Quyết định: game tu tiên thế giới mở (dự án mới)

Cập nhật 25/12/2026. Tên làm việc: `tu-tien-mo-the-gioi`. Tên hiển thị chưa chốt.

Dự án này tách khỏi `Documents\Nghịch Thiên Tu Tiên\Nghịch Thiên Tu Tiên` (game web đang có, có tài khoản và lưu đám mây) và khỏi Vân Kiếm. Không dùng lại code hay ràng buộc của hai dự án đó.

## D1. Nền tảng chính: trình duyệt web (đổi từ Unity 6 sang Three.js)

- **Chọn**: chạy trên trình duyệt là mục tiêu chính. Engine: **Three.js** (WebGL 2) với Vite, đóng gói thành một trang tĩnh phục vụ qua Cloudflare Worker, cùng kiểu với repo cũ.
- **Lý do**:
  - Người chơi mở link là chơi được, không tải bản dựng lớn.
  - Repo cũ đã chạy Three.js 0.187 + Vite trên Worker. Có sẵn quy trình và kinh nghiệm.
  - Unity WebGL vẫn làm được, nhưng bản dựng thường nặng hơn nhiều (tải về chậm, bộ nhớ trình duyệt điện thoại hạn chế). Với ưu tiên web, lợi thế của Unity là ít hơn.
- **Đánh đổi**: trên điện thoại, WebGL có trần hiệu năng thấp hơn native. Các nguồn tìm được đều là diễn đàn và case study cũ, chưa có số đo đáng tin cho thế giới mở. Phải đo trên máy thật ở mốc M1.
- **Giữ cửa mở**: nếu sau này cần bản cài đặt native (PC/mobile), có thể cân nhắc Unity 6 URP. Chưa làm bây giờ.
- **Đã bỏ**: Unity 6 làm nền chính. Lý do bỏ: trọng tâm là web, không phải app native.

## D2. Mục tiêu phần cứng

- Ngân sách tính theo điện thoại yếu nhất, chạy trên trình duyệt điện thoại (Chrome, Safari).
- Ba cấp đồ họa: Thấp, Vừa, Cao. Cấp Thấp chạy được trên máy yếu.
- Đo fps thật trên máy thật trước khi ghi con số nào vào README.

## D3. Online theo giai đoạn

| Giai đoạn | Nội dung | Nền tảng đề xuất | Trạng thái |
|---|---|---|---|
| G1 | Thế giới mở một người chơi, lưu cục bộ | Three.js trên web | Làm trước |
| G2 | Tài khoản, lưu đám mây, bảng xếp hạng, chat | Cloudflare Worker + D1 (cùng kiểu repo cũ) | Chờ bạn đồng ý |
| G3 | Nhiều người thấy nhau trong thời gian thực | Durable Objects theo khu vực | Chưa định, cần tính chi phí |

- **G2**: không cần Durable Objects. Worker và D1 đã có trong repo cũ, nên không tạo tài khoản mới.
- **G3, chi phí**: theo tài liệu Cloudflare (tra cứu ngày 25/12/2026), Durable Objects chỉ dùng được trên gói Workers trả phí. Tin nhắn WebSocket đến được tính với hệ số giảm (50.000 yêu cầu cho 1 triệu tin nhắn). Phí thời gian kết nối tính theo giờ, và hibernation chỉ giúp khi lưu lượng thưa. Game có nhịp tick đều thì hibernation ít tác dụng. Phải tính lại bằng trang giá hiện hành trước khi chốt G3.

## D4. Tài sản

- Mọi tài sản làm bằng code và Blender. Không tải mô hình, ảnh, âm thanh về (quy tắc của bạn).
- Không dùng tài sản Hunyuan. Đã đọc giấy phép: mục 5(c) không cho dùng hay phân phối kết quả ở EU, Anh, Hàn Quốc, mà game web thì nơi nào cũng mở được. Nhân vật dựng bằng `art/people` (công thức, chạy trong Blender).
- Hiệu ứng chiêu đi qua TsubuNova.
- Mô hình nhân vật và cảnh ở dạng GLB, đủ nhẹ để tải trên web.

## D5. Phong cách

- Ngắm cảnh là trọng tâm. Phong cách mục tiêu chưa chốt; cần ảnh tham chiếu bạn tự chọn.
- Nhân vật người trưởng thành. Không cận mặt người (quy tắc của bạn).

## D6. Quy trình

- Làm theo `tai-lieu\Bo-rule-va-prompt-Opus.md` trong thư mục `Documents\Nghịch Thiên Tu Tiên\tai-lieu`.
- Mỗi mốc có tiêu chí đo được. Không ghi "đã hỗ trợ" nếu chưa đo.

## D7. Việc còn mở

1. Tên hiển thị của game.
2. Phong cách hình ảnh (cần ảnh tham chiếu bạn chọn).
3. Duyệt G2: tạo tài khoản, dùng gói trả phí Cloudflare. Đây là việc đối ngoại, chờ bạn đồng ý.
4. Đo hiệu năng WebGL trên điện thoại thật ở mốc M1, để quyết định có cần Unity native hay không.

## D5 (2026-12-25) Moving faces, pasted faces, cloth
- Face: a separate picture on the head, bent in the shader, plus a small move of chin and cheeks. Not chosen: a face rig with bones (more vertices and data for seven people), a strip of ready-made faces (cannot follow a photograph).
- Pasting: 29 points, a thin-plate bend from picture to head, light evened out, skin matched by ratio, soft edge. Points are set by hand (four quick ones, then each one). Automatic face finding would need a downloaded model: waits for the owner's yes.
- Cloth and hair: at most 64 points per person, Verlet with fixed steps of 1/60 s, body as capsules, points hang from the skeleton so nothing can come loose. Real cloth against cloth is not solved: sleeve and skirt can pass through each other.
- A saved face stays in this browser (localStorage) or in a file the owner exports. When the game goes online, other players seeing a pasted face needs its own decision (consent, moderation).


## D6 (2026-12-25) Combo: PC only
- The combo system (keys J, K, L, U, I, O) is for PC (keyboard). Mobile and touch do not get it: they keep the current controls.
- Why: a keyboard chain of four keys with a timing window does not fit a phone screen. Any touch version would be a separate design.
- How to apply: when the combat is wired into the game, enable it only on a keyboard device; the touch build must still pass `node tests/play.mjs touch`.

- Cập nhật 26/12/2026. Nút **Thử chiêu** cho phép xem từng chiêu trên máy tính và cảm ứng. Tổ hợp phím, thời gian nhận phím và sát thương giữ nguyên.

## D7. Chiêu 3D mặc định cho 13 môn

- Ngày 26/12/2026, chủ dự án chọn bộ mới cho tất cả các môn. Thổ Bật dùng lưới 3D hóa đá theo mặc định. Giữ `?tho=sheet` và `?tho=code` để so sánh.
- Mỗi chiêu có mã `vfx` trỏ đến một công thức trong `src/fx/sects/`. Các lớp vẽ theo thời gian chung, năm nhịp và tư thế theo kiểu ra đòn. Hệ cũ trong `families.js` tiếp tục phục vụ những lời gọi theo tên họ hiệu ứng.
- Độ sâu cảnh làm mềm hạt. Bloom chỉ lấy từ lớp chiêu HDR. Ngân sách thêm tối đa 45 draw call desktop và 20 mobile. Giới hạn hình ảnh tồn tại đồng thời là 8 và 3. Khi vượt mức, bỏ lớp hình ảnh cũ nhất trước.
- [Báo cáo](proof/spells/bao-cao.md) ghi phép đo trên Edge, giới hạn khi giả lập cảm ứng và các ảnh đối chiếu của 179 chiêu.

## D8. Đấu trường thử chiêu

- Đài Vọng Nguyệt chạy riêng khi chọn **Đấu trường**. Tập chiêu là chế độ mặc định, có thể chuyển sang giao đấu. Cả hai dùng cùng luật sát thương và va chạm. Thông số máu, hồi chiêu, phạm vi và sức đẩy là giá trị thử nghiệm.
- Dùng lại bộ 179 chiêu. Chốt vùng đánh khi ra chiêu và xét vị trí thật của quái ở mỗi lần chạm. Hiệu ứng hết thời gian hiển thị không hủy sát thương đang chờ. Giữ hình ảnh hai chiêu có hố đen, thêm lực kéo trong sân.
- Cảnh mới dùng hình học và vật liệu tạo bằng code. Tính trước che khuất trên giáp, gom hình học tĩnh, dùng chung lô mảnh vỡ. Giảm độ phân giải phần 3D khi khung chậm kéo dài. [Hướng dẫn](docs/dau-truong.md) và [số đo](proof/arena/bao-cao.md).

## D9. Ba lượt làm lại quái, kiến trúc và chiêu

- Ở thời điểm D9, hai chiêu hút xoáy được loại khỏi đợt chỉnh hình. Đổi hình chính của 131 chiêu, đối chiếu bóng không màu ở hai góc và chuỗi tám khung. Không dùng điểm trùng bóng để thay thế đánh giá bằng mắt.
- Mô phỏng quái theo bước cố định, nội suy vị trí khi vẽ. Tính khối lượng, truyền lực, ma sát khô và ướt, nảy và tiếp đất. Vùng sát thương vẫn theo luật của chiêu.
- Đã dùng hết 3/3 lượt. [Đối chiếu ảnh](proof/round-2/index.html) và [kết quả, giới hạn](proof/round-2/bao-cao.md).

## D10. Vật liệu, chuyển động và xác nhận sát thương

- Trên Three.js r187, kết hợp lông nhiều lớp, sợi viền, bóng chân, độ ướt theo chất liệu và phản lực khi tiếp đất. [Ảnh cận](proof/round-3/pass3/preview.jpg) và [chuyển động khi tắt bloom](proof/round-3/chuyen-dong.mp4). Dừng ở lượt 3/3. [Bản mã trước đợt VFX tiếp theo](proof/round-4/before/game/three-pass3.zip).
- Quy tắc mới thay phần xét từng lần chạm ở D8. Xác nhận trước khi gây sát thương hoặc hất lùi. 35 liên kích giữ mục tiêu của nhát đầu đến hết chuỗi, kiểm tra đời sống và miễn nhiễm mỗi nhát. Vùng nhiều đợt xét lại. Hai hố đen giữ cách chọn vùng cũ.
- 177 chiêu có đường diễn hoạt và màu riêng, dùng chung 41 nhóm động tác. Bộ [kiểm tra liên kích và diễn hoạt](tests/arena-tracks.mjs) đo mẫu tư thế trong game.

## D11. Đợt hiệu ứng sau khi chọn hướng hình ảnh của Motzify

- Áp dụng cho toàn bộ 177 chiêu còn lại. Hai hố đen giữ công thức hình, cách kéo, tư thế và thông số bloom. Dùng mã Three.js và shader, không nhập tài nguyên của video. Đã dừng ở lượt 3/3.
- Giữ hình ảnh và sát thương độc lập. Tính hạt theo thời gian tuyệt đối, dùng chung bộ đệm của từng chiêu. Mức thấp giảm số hạt. Nền tối theo nhịp đòn, giữ nhãn máu và bảng phím ngoài hậu kỳ. [Trang xem](proof/round-4/index.html) và [kết quả](proof/round-4/bao-cao.md).

<a id="d12"></a>
## D12. Đồng bộ hình, động tác và âm thanh sau R4

- Tú bỏ ngoại lệ mỹ thuật của hai chiêu hút xoáy. Các mục D8–D11 là lịch sử. Đánh giá tất cả chiêu theo cùng tiêu chí. Trong đợt này, không đổi luật chiến đấu.
- Tú cho phép thêm 3 lượt cho đợt nâng cấp sau R4. Xem bộ đếm, nguyên tắc làm việc, kiểm tra và quản lý staging ở đầu HANDOFF.md.
- Dùng hệ tiếng trong đấu trường theo sự kiện cast, impact, hurt, land, hồi phục và né. Phân biệt tiếng vung và tiếng trúng. Âm thanh có thể tắt trong Võ điển.
- Riêng Lôi Vũ Tam Trảm có đường tay và đường chém mới trong đấu trường. Mỗi lần trừ máu có phản ứng vật liệu. Chỉ lần trúng đầu tiên của mỗi nhát kích hoạt rung máy và khựng tay. Thời gian mô phỏng giữ nguyên. Ngoài đấu trường vẫn dùng hiệu ứng của bộ môn.
- Bản gốc đang chạy trước đợt này khác manifest R4 ở hai file đèn và làng. Dùng snapshot mới làm mốc so sánh.

<a id="d13"></a>
## D13. Động tác và hiệu ứng theo từng chiêu của 13 môn

- Mỗi chiêu bổ sung có một chuỗi cặp tay, độ rộng, chiều cao, độ uốn và đường chuyển động. 178 chuỗi dùng chung các tư thế khớp, 80 kiểu đường và bộ dựng lưới. Dùng hình và vệt riêng cho Mắt Xoáy Hút Hồn và Trăng Đen Thiêu Tận. Lôi Vũ Tam Trảm tiếp tục chạy theo ba nhát tham chiếu ở đấu trường.
- Thời điểm khóa tư thế, phóng, nhịp va chạm và hồi phục lấy từ `src/timing.js`. VFX đọc xác nhận của trận đấu. Đòn trượt vẫn có tiếng phóng, không tạo rung máy và âm trúng. Đa mục tiêu chỉ phát một xung chung cho mỗi nhát, mỗi mục tiêu giữ phản hồi vật liệu và số máu riêng. Kỹ năng tự dùng nhận nhịp không cần mục tiêu.
- Giới hạn bộ nhớ đệm lưới tĩnh trên CPU ở 16 mẫu và 8 MiB, mỗi lượt thi triển sở hữu bộ đệm GPU riêng. Bản thấp giảm hạt và độ chia đường. Không thay luật sát thương, hitbox, tick hay thời gian hồi.
- Bản so sánh gốc là `VongNguyet-0a59720d64`. Xem ảnh, phim, phép đo và điểm yếu còn lại trong thư mục ThapTamMon-QA-1226 ghi tại HANDOFF.md.

<a id="d14"></a>
## D14. Sơn Thủy · lối phục sức và cảnh trí

- `src/player/regalia.js` dùng khớp ngực và hông của nhân vật, đồng hồ của game và tham số thấm mưa. Bảy đường cắt đi cùng bảy kiểu hình gốc. Bản nam dùng cùng cách cắt với bản gốc tương ứng. Dùng một lưới phụ cho mỗi nhân vật, không tạo rig hoặc mô hình mặt mới. Phụ kiện sau lưng là chi tiết trang phục.
- `src/world/vows.js` và `square-lights.js` phụ trách gốc cổ thụ, đèn treo, cánh hoa và giếng. `src/world/landmarks.js` dựng bảy điểm còn lại trên nền có sẵn. Chỉ thêm hình, không tạo vật cản, điểm tương tác hay luật chiến đấu. Mọi vị trí dựa vào `getSites()`. `src/world/details.js` và `textures.js` tạo ngọn cỏ. Dùng `SILK` trong `src/timing.js` cho chuyển động.
- Mỗi điểm ngoài quảng trường có một lưới chi tiết. Sáu điểm trên cạn có thêm một lưới cho bóng tiếp xúc và ánh hắt. Đây là lớp màu bám mặt, không phải nguồn sáng vật lý. Bản nhẹ giảm mật độ hoa lá, số cạnh và cự ly vẽ từ 104 còn 62 m. Dùng chung vật liệu giữa các điểm, không hủy vật liệu của riêng từng điểm khi ra khỏi tầm nhìn.
- Hình so sánh chiêu ở `review.html` thuộc đợt D13. Ảnh mới sau khi thêm phục sức và cảnh trí ở `son-thuy.html` cùng thư mục. Xem hàm băm ở `release.json` cho bản tổng hợp, `locked/release.json` cho D13. Chưa đo lại hiệu năng bản tổng hợp. Không dùng số đo của D13 cho D14.
# D15 · Chuyển động liên hoàn trong đấu trường

- Cụm né đọc hướng từ sự kiện né. Mười chiêu có đường `ram` và `skate` dùng bước tiến có giới hạn, dừng ở biên hoặc trước thân quái, hủy khi né. Vùng đánh tiếp tục khóa tại điểm thi triển.
- Vệt sàn dùng vị trí chuyển động thực. Mười chiêu cần được duyệt hình riêng khi mở rộng kiểm tra. Xem `proof/lien-hoan-di-chuyen-01/bao-cao.md`.

## D16 · Vũ Thủy và Lướt Sóng Quét

- Nhân vật Thanh Hư Môn mới dùng hình học thủ tục, rig chung và phục sức riêng. Biến thể nước và thế đánh riêng chỉ chạy khi chọn Vũ Thủy.
- Mặt nước và giọt đọc cùng thời điểm với nhịp chiến đấu. Hình học nước không thay đổi hitbox hay luật sát thương.
- Đã dùng ba lượt chỉnh hình cho lát cắt này. Xem `proof/hoa-thuy-lien-dong-01/bao-cao.md` và ảnh trước/sau để đánh giá phần còn yếu.

## D17 · Vật liệu shader cho ba quái đấu trường

- Sau khi ghép tạo hình T08, có một lát cắt riêng cho shader: phân biệt đá, đồng cũ, vải và lớp vỏ; thêm vân ngọc xanh lệch, đứt nhánh trên vùng tay có vật liệu đá của Lục Thủ; tăng biến thiên khoáng nhẹ trên Xích Hạt; giữ ánh lụa ở U Đăng.
- Dùng ánh sáng và màu trời sẵn trong cảnh, không thêm texture ngoài, mesh hay pass hậu kỳ. Mọi nhịp sáng đọc `motion.w`; không thêm draw call. Shader ở `src/arena/guardians.js`.
- Đã dùng 3/3 lượt cho lát cắt shader. So sánh cùng camera, bloom tắt ở `proof/tam-linh-01/bao-cao-staging.md` và `proof/tam-linh-01/shader-r3/`. Preview sau tích hợp ghi 13 draw calls, không có lỗi trang; đây không phải số FPS hay benchmark GPU. Vân còn nhỏ ở góc gameplay và mai Xích Hạt vẫn hơi trơn ở xa.

## D18 · Không giới hạn số lượt sửa

- Ngày 27/12/2026, chủ dự án gỡ hạn mức số lượt sửa cho mọi hạng mục. Tự QA, giữ baseline và ứng viên tốt nhất, tiếp tục đến khi đạt các cổng đã nêu hoặc có blocker thực tế. Không dùng số lượt lịch sử làm điều kiện dừng hiện hành.

## D19 · Chốt mỹ thuật Vân Mặc VM02 và chuẩn QA nhân vật

- Chủ dự án xác nhận VM02 trong `proof/van-mac-02/` là bản Vân Mặc đã chốt về mỹ thuật. Báo cáo VM02 là snapshot được viết trước xác nhận này; quyết định D19 mới hơn và ghi đè trạng thái chờ duyệt trong snapshot. Giữ snapshot nguyên để bảo toàn manifest; việc chốt mỹ thuật không tự ghi nhận việc thay nhân vật mặc định trong source.
- Dùng quy trình VM02 làm chuẩn staging/QA cho lát cắt nhân vật tiếp theo: concept và silhouette cố định, Blender dựng lại được, rig/pose/clip, GLB nhập lại, preview Three.js, ảnh trước/sau cùng điều kiện, số đo thực và giới hạn.
- Không tái dùng thiết kế, số đo, vật liệu hoặc rig người cho quái. Dùng `docs/rules/05-nhan-vat-quai-qa.md`; chỉ chép phần phù hợp body plan.
- Điểm tự đánh giá trên 90/100 là cổng nội bộ, không phải chứng nhận AAA. Phải kèm bằng chứng cho từng mục và ghi rõ test/device chưa chạy.

## D20 · Roster nam/nữ theo hai bậc Trúc Cơ

- Chủ dự án yêu cầu đủ người cho 13 lựa chọn đang có trong `src/data/sects.js` (12 môn phái và Tản tu), mỗi lựa chọn có nam/nữ ở Trúc Cơ Sơ kỳ và Trúc Cơ Trung kỳ: mục tiêu 52 nhân vật riêng.
- Mỗi ô phải có asset/model, silhouette, tỷ lệ, trang phục, mặt, tóc, đạo cụ và nhịp diễn riêng. Có thể dùng chung code/solver/skeleton nền; không được lấy một model đổi màu hoặc chỉ đổi body slider để tính thành nhân vật khác.
- Trung kỳ cần nâng độ tinh luyện và sang qua thiết kế, chất liệu, cấu trúc trang phục, tư thế và cách kiểm soát chuyển động. Vân Mặc VM02 là mốc mỹ thuật ở bậc cao hơn Trúc Cơ Trung kỳ. Giữ nguyên Vân Mặc đã duyệt; không gán stage hay tích hợp source nếu chưa có quyết định riêng.
- Lát đầu làm Hoàng Phong Cốc bốn người trong `proof/character-roster-01/`. Concept là đích thị giác, không phải asset game. Mọi model mới ở staging và chỉ chép vào game sau preview được chủ dự án duyệt.
- Tên trong `docs/nhan-vat/roster-52.md` là tên đề xuất. Chưa tính concept, placeholder hoặc asset legacy chưa qua gate là nhân vật hoàn thành.

