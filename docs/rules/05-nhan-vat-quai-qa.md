# Quy chuẩn QA nhân vật và quái · theo lát cắt Vân Mặc VM02

Cập nhật 27/12/2026. Đây là quy trình cho nhân vật người và sinh vật 3D từ concept tới bản thử trong game. VM02 cung cấp cách làm và cách ghi bằng chứng; không sao chép số đo, rig người hoặc tạo hình của Vân Mặc sang nhân vật khác. D18 gỡ hạn mức số lượt sửa.

## 1. Preflight

- Đọc yêu cầu, `CLAUDE.md`, `HANDOFF.md`, quyết định liên quan trong `DECISIONS.md`, `docs/rules/00-chi-muc.md` và tài liệu chuyên môn được dẫn.
- Xác định bản gốc, ứng viên tốt nhất, route đang chạy, tệp đang ghi, phiên khác, Blender, server preview và render/GPU job. Không dừng hoặc điều khiển ứng dụng của chủ dự án. Nếu một phiên khác đang sửa hoặc render, chỉ đọc và làm phần tài liệu độc lập.
- Ghi phiên bản Blender, Node, Three.js, Vite và công cụ thật sự dùng. Ghi riêng “tiến trình đang chạy” với “MCP callable”; không suy ra kết nối chỉ từ process hoặc cổng đang nghe.
- Tạo staging tách biệt, sao lưu đúng phạm vi và SHA-256. Giữ nguyên tệp gốc cùng bằng chứng trước khi sửa. Không dùng Hunyuan hay asset ngoài trong bản game theo D4.
- Nếu tạo concept bằng dịch vụ hình ảnh, chỉ làm khi được chủ dự án cho phép. Khóa ảnh tham chiếu và prompt bằng SHA-256. Concept chỉ là đích thị giác, không phải asset trong game.

## 2. Khóa brief và silhouette

Viết một câu có vai trò, hành động, đạo cụ hoặc bộ phận dẫn động, và điều người chơi phải đọc được. Sau đó ghi:

- Tên, loài/thân phận, môn phái, cảnh giới nếu đã xác minh; phân biệt dữ kiện với đề xuất mỹ thuật.
- Ba hình khối lớn, ba màu theo diện tích, chất liệu và điểm nhận diện từ sau lưng.
- Tỷ lệ theo mét, điểm tựa, trọng tâm, chiều dài chi, khớp, điểm gắn vũ khí hoặc phụ kiện.
- Hành động chủ đạo và các trạng thái gameplay cần hỗ trợ.
- Phần phải giữ: damage, hit-confirm, collider, điều khiển, UI, thời gian và nội dung đã chốt.

Tạo bóng đen ở chính diện, 3/4, bên, sau và cỡ camera gameplay. Nhìn được body plan và hướng chuyển động trước khi thêm màu hoặc hiệu ứng. Nếu silhouette không đọc được, sửa khối lớn; không dùng glow để cứu hình.

## 3. Blockout và hình học Blender

- Dựng theo mét, khóa trục và hướng game/Blender, ghi phép đổi trục trong script. Dùng Blender bằng script có thể chạy lại từ scene trống; staging không điều khiển file Blender GUI đang mở.
- Dựng clay trước: cơ thể, cấu trúc chịu lực, khớp, điểm tiếp xúc và đạo cụ. Xem trước, bên, sau, gameplay và tư thế cực trị. Ghi rõ số đo nào là đo, số nào là giả định.
- Với người, dùng rig 17 xương hiện có khi đúng cấu trúc. Với quái, thiết kế rig theo body plan: trục thân, vai/hông, từng chi, cánh, đuôi, hàm hoặc râu nếu có. Không ép rig người lên sinh vật khác.
- Không ráp các cầu/capsule/ống lộ rõ thành cơ thể cuối. Mỗi khối cần chuyển tiếp hình học có chủ đích; kiểm biên kín, normal, khớp, khe xuyên và điểm neo. Phụ kiện phải gắn đúng xương và không xuyên khi pose.
- Chỉ tăng chi tiết sau khi clay và silhouette đạt. Bevel, vật liệu, vết mòn, rêu, vân, lông và phát sáng phải có cấu trúc hoặc nguyên nhân trong thế giới.

## 4. Rig, pose, chuyển động và vật lý

- Kiểm hierarchy, hướng xương, đơn vị, weights hữu hạn và tổng weight mỗi vertex bằng 1. Nhập lại GLB trong Blender nền, kiểm trục, scale, material, xương và mọi clip đã xuất.
- Dựng pose cực trị trước khi bake clip: điểm tựa, gập duỗi khớp, tay cầm vũ khí, chân/cánh/đuôi chạm vật cản. Không sửa animation để che mesh xuyên.
- Kiểm chuỗi khô khi tắt tóc/vải/lông/VFX: idle, walk, run, turn, anticipation, telegraph, hold, attack/travel, impact, recovery, hurt, knockback; thêm freeze/pull/launch nếu luật game hiện có hỗ trợ.
- Chân trụ phải bám mặt sàn; đo drift trong tọa độ thế giới. Thân truyền lực trước phần phụ. Tóc, vải, lông, cánh, đuôi và dây có điểm neo, độ trễ riêng và chuyển động xác định từ cùng `t`/fixed step.
- Mọi va chạm trình bày phải ăn khớp với collision proxy và sự kiện combat hiện có. Không đổi damage hoặc hit-confirm để làm VFX đẹp hơn. Kiểm miss, hit, nhiều mục tiêu, né, reset và mute nếu có âm.
- Phân biệt phép đo đại diện với vật lý đầy đủ. Ghi rõ nếu chỉ kiểm point-to-capsule, mặt phẳng nền, một số tư thế hoặc không kiểm tự va chạm lưới.

## 5. Chất liệu và VFX

- Đánh giá vật liệu ở cùng camera và thời điểm, bloom-off, clay và ánh sáng trung tính; sau đó mới xem look phát hành. Phân biệt kim loại, đá, da, chitin, vải, lông, màng và năng lượng bằng roughness, độ phản xạ, normal, cạnh và cấu trúc bề mặt.
- Chỉ thêm chiêu qua TsubuNova hoặc đường tích hợp đã được dự án chốt. VFX có điểm phát, hướng lực, silhouette, timing và khoảng trống cho mục tiêu/HUD. SFX trúng chỉ phát sau xác nhận trúng.
- Tách tác động của mesh, rig, material, motion và VFX trong nhật ký. Nếu gom nhiều thay đổi trong một lượt, ghi đó là một thử nghiệm phối hợp.

## 6. Bộ ảnh và gate

Chụp cùng camera, t, seed, thời tiết, ánh sáng, bloom, độ phân giải và quality tier. Tạo ảnh trước/sau và mở xem thật. Tối thiểu:

1. Gameplay 1600×900 Medium và 390×844 Low giả lập.
2. Chính diện, 3/4, bên và sau.
3. Clay, silhouette đen, bloom-off và trạng thái vật liệu cuối.
4. Idle, walk/run, turn, telegraph, hold, hit và recovery; clip đủ dài để thấy chuyển động phụ hồi về trạng thái ổn định.
5. Khung trúng sáng nhất có mục tiêu, HP, sát thương và HUD cùng nhìn được.

Ghi tên ảnh/video, camera, `t`, seed, tier, browser, SHA-256 của manifest/source. Ghi từng lỗi theo ảnh và vùng; sửa lỗi silhouette, xuyên hình, điểm tựa và đọc gameplay trước chi tiết nhỏ.

## 7. Số đo và test

- Ghi tam giác, mesh, material, bones, clips và byte GLB đo từ file thật. Đo draw calls và triangles cả toàn cảnh lẫn chênh lệch có/không có nhân vật; nêu cách đo `renderer.info` và phép đo có tính cả shadow/reflect/post hay không.
- Chạy 60 giây cùng route và số lần gọi chiêu cho Low/Medium/High khi môi trường cho phép. Báo FPS trung bình, frame-time P95/P99, max, frame >33,4 ms, GPU P95 nếu timer query hợp lệ, cùng GPU/driver/browser/độ phân giải. Tách số PC, giả lập dọc và điện thoại thật.
- Chạy `node --check` cho từng tệp JS sửa trước khi mở trình duyệt; chạy build và test sát phạm vi: export/reimport, renderer/errors, determinism, route preview, combat hit/miss, disposal và desktop/touch nếu tích hợp ảnh hưởng tới chúng.
- Không suy diễn “60 FPS trên điện thoại” từ PC hoặc viewport giả lập. Không gọi PASS toàn dự án nếu chỉ chạy preview nhân vật.

## 8. Phiếu tự chấm và điều kiện giao

Chấm có dẫn chứng, tổng 100:

| Hạng mục | Điểm tối đa |
|---|---:|
| Silhouette, nhận dạng và độ đọc ở cỡ game | 20 |
| Tỷ lệ, giải phẫu, trọng tâm và điểm neo | 15 |
| Chất liệu, ánh sáng và đọc được khi bloom-off | 15 |
| Rig, animation và độ trễ chuyển động | 15 |
| Tiếp xúc, va chạm và phản ứng theo combat | 15 |
| Hiển thị gameplay, mục tiêu và HUD | 10 |
| Hiệu năng, tài nguyên và dispose | 10 |

Mục tiêu tự đánh giá là trên 90/100, không mục nào dưới 80% điểm tối đa và không còn blocker gameplay. Đây là phiếu nội bộ, không phải chứng nhận AAA. Nếu không đạt, tiếp tục sửa đến khi đạt hoặc nêu blocker có bằng chứng. Không nâng điểm để hợp thức hóa bàn giao.

Bàn giao gồm brief, concept đã khóa, Blender, GLB, mã preview, before/after, clip, manifest SHA-256, test PASS/FAIL/CHƯA KIỂM, số đo thực tế, điểm yếu và trạng thái tích hợp. Chỉ thay mặc định sau khi chủ dự án duyệt bản preview; ghi riêng “đã duyệt mỹ thuật” và “đã tích hợp source”.

## 9. Roster nhiều nhân vật theo môn và cảnh giới

- Khi roster yêu cầu nam/nữ và nhiều cấp, lập ma trận trước khi dựng: một ô cho từng môn × giới × cấp. Không dùng chung ID, mặt, tóc, tỷ lệ hoặc bộ phục sức rồi đổi màu giữa các ô.
- Với roster hiện tại, hai cấp đầu là Trúc Cơ Sơ kỳ và Trúc Cơ Trung kỳ. Trung kỳ cần có bước tiến hình ảnh rõ qua phom, vật liệu, tư thế và độ kiểm soát; Vân Mặc VM02 là mốc mỹ thuật cao hơn Trung kỳ, không phải mẫu để nhân bản.
- Mỗi ô phải có hồ sơ riêng: tên đề xuất hay tên đã xác minh, môn, giới, cấp, silhouette, tỷ lệ, vai trò, lớp phục sức, vật liệu, đạo cụ, điểm nhận diện sau lưng và nhịp chuyển động.
- Cấp bậc phải đọc bằng cấu trúc trang phục, cách mang vật dụng, tư thế và chuyển động. Không tăng glow/độ bóng làm dấu cấp duy nhất. Không tự gắn stage vào đại cảnh giới ngoài mốc chủ dự án đã nêu.
- Có thể chia sẻ skeleton nền và code solver. Mỗi nhân vật cần xuất và QA asset riêng; điều chỉnh proportion, weight, gear attachment và pose cực trị theo người đó. Không áp rig người lên quái.
- Báo cáo số lượng riêng theo trạng thái: concept, model đã dựng, QA preview, duyệt mỹ thuật và đã tích hợp. Không tính concept hoặc placeholder là nhân vật hoàn thành.
