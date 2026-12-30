# Đài Vọng Nguyệt • Thiết kế Unreal Engine 5 ở 60 FPS

[Bảng tra 179 chiêu và bộ tính GPU](index.html) · [CSV](chieu.csv) · [Mẫu xác nhận đòn chạy bằng Node](xac-nhan.mjs) · [Số đo Three.js hiện có](../../proof/arena/bao-cao.md)

**Đề nghị dựng một cảnh thử UE5 riêng.** Chọn góc máy qua vai trong sân, đặt Hỏa lang cách máy 2 m trước cổng điện, Linh dực lướt ngang nguồn sáng và Nham vệ đáp xuống đá ướt. Một cảnh này kiểm tra được lông ngược sáng, cánh đang chuyển động, mép giáp, bóng chân, khe mái, phản xạ, mưa và khả năng đọc đòn. So sánh cả cảnh đứng yên, chạy vòng và đánh dồn. Dùng cùng góc máy, phơi sáng và thời tiết cho mỗi lần đối chiếu.

**Phạm vi.** Đây là thiết kế và mã tham chiếu. Dự án gốc dùng Three.js r187. Chưa có bản UE5 đã biên dịch, asset xương, material instance, plugin cài sẵn hay số đo console trong tài liệu này. Tên bắt đầu bằng `M_`, `MF_`, `BP_`, `PA_`, `NS_` và `DA_` bên dưới là tài sản đề xuất tạo. Các con số hình ảnh và ms là điểm khởi đầu cho thử nghiệm, trừ khi ghi rõ là phép đo. Chọn một bản UE5 ổn định được SDK máy đích hỗ trợ rồi khóa phiên bản plugin sau khi build thử.

**Cách chuyển dữ liệu.** Giữ tên `vfx`, mã môn, chỉ số và các mốc trong [timing.js](../../src/timing.js). Chuyển mét sang cm. Nếu trục thuận web là +Z, phải là −X và lên là +Y, dùng `UE(X,Y,Z) = 100 × (web.z, −web.x, web.y)` cho vị trí, bỏ hệ số 100 với hướng đơn vị. Kiểm tra lại chiều tam giác và tangent khi đổi hệ trục. Từ hình học sinh bằng code, xuất riêng mesh tĩnh, vùng vật liệu và đường dẫn khớp, sau đó dựng skeleton, skin, UV và socket cho từng quái. Biến dạng trong vertex shader không tự tạo xương cho Physics Asset. Mọi nhịp lấy từ một đồng hồ mô phỏng, bước 1/60 s. Hình ảnh nội suy, seed theo trận và mã lần thi triển.

## 1. Lông, lông cánh, giáp và điểm tiếp đất

### Hỏa lang • độ dày nằm ở đường viền

- **Miễn phí để thử trong UE.** [gFurPro](https://github.com/GiM-GamesInMotion/gFurPro) có sẵn lớp lông dạng shell. Tác giả cho dùng trong dự án UE thương mại, đồng thời giới hạn chuyển mã sang phần mềm khác và phân phối plugin phái sinh. Không chép mã sang Three.js. Chưa xác minh khả năng build với SDK console. [Điều khoản của tác giả](https://github.com/GiM-GamesInMotion/gFurPro/blob/Master/License.md)
- **Phương án tự dựng.** Tạo các lớp từ mesh lông đã skin, giữ nguyên bone weights, truyền chỉ số lớp bằng UV phụ. Gộp theo vật liệu và vùng cơ thể, không tạo 32 component độc lập. Dùng dải tứ giác bám cạnh thân, gáy, đuôi để lấp khe khi nhìn tiếp tuyến. Phương pháp dựa trên nghiên cứu gốc về [shell và fin](https://pixl.cs.princeton.edu/pubs/Lengyel_2001_RFO/index.php).
- **Chuẩn bị dữ liệu.** `T_FlowLen` tuyến tính lưu RG hướng chải trong tangent space, B độ dài, A mật độ. `T_Fiber` lặp lưu mặt cắt sợi, seed, độ dài biến thiên, độ cong. Giữ seed ổn định dọc từng sợi và qua từng khung. Dùng mip bảo toàn độ phủ mask. Mesh thân kín luôn hiện, đổ bóng. Chỉ một lớp đại diện hoặc thân đổ bóng ở xa.
- **Chia vùng.** Chân 0,5–1,2 cm, sườn 2–4 cm, bờm 5–9 cm tùy hình. Dùng 16–24 lớp ở mép gần, 8–12 lớp tầm giữa, xa chỉ giữ thẻ lông và nền. 32 lớp chỉ thử trên một mảng bờm cận cảnh còn dư GPU. Thử ngưỡng theo chiều dài sợi chiếu lên màn hình, dưới 2 px dùng nền, 2–6 px dùng 8 lớp, 6–12 px dùng 16, trên 12 px dùng 24. Thêm vùng trễ 15% và hòa độ phủ bằng dither ổn định.
- **Fin.** Cố định hai đỉnh gốc theo xương. Hướng dải theo hướng chải và quay hạn chế phần ngọn về máy. Tăng độ phủ ở góc sượt, hạ khi nhìn vuông góc. Tránh billboard toàn thân xoay theo camera. Nối màu và mật độ với shell tại gốc.

### Sơ đồ vật liệu `M_Fur` và `MF_Strand`

`UV1 → LayerFraction`, `VertexNormalWS + FlowLen → World Position Offset`, `Fiber + LayerFraction → Opacity Mask`, `RootAO → Base Color / AO`, `Wet → Roughness / Length`. Dùng Masked, hai mặt chỉ ở fin. Lưu biến dạng khung trước để tính vận tốc cho TSR. Mở bounds vừa đủ cho bờm khi gió mạnh.

```hlsl
// Phác thảo. Mọi hướng cùng hệ thế giới. h = 0 ở gốc, 1 ở ngọn.
// combWS đã chuyển từ texture RG qua TBN. G hướng xuống. WindWS có biên độ chuẩn hóa.
h = (layer + 1.0) / layerCount
len = maxLengthCm * maskLength * lerp(0.72, 1.16, strandSeed) * (1 - 0.22*wet)
D = normalize(N + combWS * combStrength)
F = DownWS * sag + WindWS(P0, t, seed) * gust + bendWS * curvature
B = F - D * dot(F, D)
offset = len * (h*D + 0.5*h*h*B) / sqrt(1 + 0.25*h*h*dot(B,B))
T = normalize(D + h*B)
radius = radiusRoot * pow(max(0.0, 1-h*0.94), 0.66)
coverage = radius - distanceToSeedInCell
mask = step(0, coverage) * step(h, strandHeight) * densityMask
rootOcclusion = lerp(1 - 0.52*density, 1, smoothstep(0, 0.8, h))
finOpacity = 1 - smoothstep(0.12, 0.46, abs(dot(N,V)))
// Biến thể Kajiya–Kay dùng half vector. T theo sợi, L và V hướng ra khỏi điểm tô.
H = normalize(L + V)
spec = pow(saturate(1 - dot(T,H)*dot(T,H)), 0.5*exponent)
spec *= visibility * saturate(dot(N,L)*0.7+0.3) * rootOcclusion
```

Với lớp chỉ đùn từ một mesh, độ dài từng sợi còn được giới hạn bằng `strandHeight` trong mask. Làm mềm biên bằng đạo hàm màn hình và dither nếu có nhấp nháy. `rootOcclusion` là gần đúng che khuất giữa sợi. Không nhân AO hai lần. Tránh độ bóng đều bằng hai dải phản sáng hẹp và rộng, thử số mũ 36 và 12 với tỷ trọng 75/25. [Tài liệu dựng tóc của NVIDIA](https://developer.download.nvidia.com/presentations/2008/SIGGRAPH/RealTimeHairRendering_SponsoredSession2.pdf)

**Giới hạn shader.** Material Custom thông thường trong deferred không tự có `L` và `visibility` của mọi đèn. Bản thử dùng Default Lit + Tangent + Anisotropy với normal sợi. Nếu cần đúng hàm trên, tính ở bước lighting có hướng sáng và bóng, hoặc dựng lobe giới hạn cho một đèn chính với dữ liệu truyền riêng và kiểm soát che sáng. Đừng đưa toàn bộ spec vào Emissive để rồi lông vẫn sáng trong bóng. Giữ phương án không phải sửa engine làm mốc hiệu năng.

### Linh dực, Nham vệ và bóng

| Hạng mục | Cách dựng | Dấu hiệu cần kiểm tra |
|---|---|---|
| Linh dực | Lông tơ ngực dùng 8–12 shell. Cánh sơ cấp, thứ cấp và lông phủ dùng dải có sống cong, rãnh tách, đầu thuôn. Trọng số xương vai, khuỷu và cổ cánh truyền đến từng dải. Đầu cánh chịu lực cản trễ theo pha đập. | Nhìn ngược sáng phải thấy khoảng hở giữa lông chính. Không đùn shell dày trên phiến cánh. |
| Nham vệ | Bo giáp dày 2–5 mm, 2–4 phân đoạn. Dùng Blender Bevel rồi Weighted Normal, giữ đường gấp thiết kế. Bake normal theo tangent và curvature từ mesh thật. Đóng gói R lõm, G lồi, B bẩn, A vật liệu. Ghép micro-normal qua `BlendAngleCorrectedNormals`. | Mép tròn bắt sáng khi xoay. Mòn ở vị trí va quệt, bẩn trong khe. Thử roughness đồng 0,34–0,52, đá 0,65–0,83. Rỉ và bùn có metallic thấp. |
| Bóng chính | Đèn mặt trời dùng Virtual Shadow Maps và SMRT. Bắt đầu Source Angle 0,6–1,3°, đèn địa phương dùng Source Radius theo kích thước nguồn. Thử lớp tiếp xúc ngắn 2–5 cm khi chân gần nền, kiểm tra tăng phí khi có nhiều đèn. | Kiểm tra ở bậc thềm, mép màn hình, khi cất chân. Tăng độ mềm theo khoảng cách giữa vật và mặt nhận. [VSM](https://dev.epicgames.com/documentation/en-us/unreal-engine/virtual-shadow-maps-in-unreal-engine) · [Contact Shadows](https://dev.epicgames.com/documentation/en-us/unreal-engine/contact-shadows-in-unreal-engine) |
| Bóng gián tiếp | Tạo `PA_Shadow` ít capsule cho thân và chi. Thử Capsule Indirect Shadow khi đường chiếu sáng hỗ trợ. Nếu tổ hợp GI đang chọn bỏ qua, dùng mặt nạ AO cục bộ chiếu theo chân, giảm theo độ cao. | Direct Capsule Shadow cần shadow map thông thường. Tránh chồng capsule trực tiếp lên VSM hoặc đè ba lớp đen dưới chân. [Giới hạn Capsule Shadows](https://dev.epicgames.com/documentation/en-us/unreal-engine/capsule-shadows-in-unreal-engine) |

## 2. Mái điện, vách đá và núi

1. **Sửa đường bao trước.** Dựng lại sống mái theo spline, đặt mẫu dày tại đầu đao, tạo chiều dày viên ngói và đầu rui. Bo mép gỗ 3–10 mm, bậc đá 1–3 cm, vách gần 4–15 cm có vết mẻ thật. Dùng weighted normals ở mặt lớn, khóa mặt phẳng tiếp xúc. Normal map không sửa đường bao.
2. **Cụm gần.** Bật Nanite cho khối điện tĩnh, đá, vách và nền đục phù hợp. Tách cờ, mái vỡ, lá và phụ kiện động. Mesh gốc cần đủ chi tiết. Dùng Nanite Visualization để dò đoạn đổi cụm, overdraw và lỗi chia mảng. [Cấu trúc cụm Nanite](https://dev.epicgames.com/documentation/en-us/unreal-engine/nanite-virtualized-geometry-in-unreal-engine)
3. **Khe địa hình.** Chỉ bật Nanite Skirt trên Landscape dùng Nanite, điều chỉnh chiều sâu vừa qua khe đo được giữa proxy. Với vách ghép mesh và mái, dùng mép chồng kín, nẹp, chân tường, thống nhất normal và UV đường nối. [Nanite Landscape](https://dev.epicgames.com/documentation/en-us/unreal-engine/using-nanite-with-landscapes-in-unreal-engine)
4. **Xa.** Với World Partition, HLOD Layer gom cụm nhà xa và núi ở ô chưa tải. Không gom vật thể có thể phá đang trong vùng chiến đấu. Sân độc lập nhỏ dùng instancing, proxy xa thường là đủ. LOD thủ công cho vật thể ngoài Nanite dùng dither 0,15–0,25 s và ngưỡng trễ theo kích thước màn hình. [HLOD và proxy](https://dev.epicgames.com/documentation/unreal-engine/world-partition-hierarchical-level-of-detail-in-unreal-engine)
5. **Nghiệm thu.** Quay quanh mái, cột và đá ở 0,75 / 2 / 5 m với góc nhìn chơi thật. So mặt nạ đường bao với mesh gốc độ phân giải cao. Mục tiêu sai số dưới 1 px ở đường cong chủ đạo tại độ phân giải nội bộ. Khoảng thế giới cho 1 px xấp xỉ `2 × z × tan(FOVy/2) / chiều_cao_px`. Ở 5 m, FOV dọc 60° và 1080 px, con số này xấp xỉ 5,35 mm. Giữ cạnh sắc hữu ý của lưỡi và đường ghép. Đo cả lúc xoay máy để bắt hiện tượng nhảy LOD.

## 3. Va chạm và xác nhận trước khi gây sát thương

**Chẩn đoán bản hiện tại.** [rules.js](../../src/arena/rules.js) xét cung, làn, tường và bán kính trên XZ. [battle.js](../../src/arena/battle.js) lưu hướng lúc thi triển và gọi lại `intersects` ở từng nhịp. `connected` ghi chỉ số quái đã chạm, chưa dùng để khóa liên kích. Lực đẩy của chính combo thường đặt ở nhịp cuối. Chạy, trượt hoặc một đòn khác vẫn có thể đưa quái ra ngoài trước nhịp sau.

**Thử có thể lặp lại.** Chạy `node docs/ue5-60fps/xac-nhan.mjs` và `node tests/arena-tracks.mjs`. Bài thử đặt Hỏa lang trước người chơi, dùng Lôi Vũ Tam Trảm rồi chủ động đưa nó ra xa sau nhát thứ nhất. Bản trước sửa ghi 12. [Bộ luật hiện hành](../../src/arena/battle.js) và mẫu độc lập cùng ghi 12 + 11 + 12 = 35 khi mục tiêu còn sống. [Dữ liệu kiểm tra](../../proof/round-3/tracks.json) bao gồm 177 chuyển động trên Three.js. Dự án chưa tích hợp Chaos.

### Cấu hình va chạm

- `CapsuleComponent` chính điều khiển đi lại, cản tường và đẩy lẫn nhau. Kênh `AttackTrace` bỏ qua capsule chính. `PA_Hurt` có thân, cánh tay, chân theo xương, chỉ truy vấn bằng capsule và hộp xoay. Giữ asset đổ bóng riêng. Khi dùng xương để đánh cần đảm bảo pose chiến đấu vẫn cập nhật nếu bị che hoặc bị giảm tốc hoạt ảnh. [Physics Asset Editor](https://dev.epicgames.com/documentation/en-us/unreal-engine/physics-asset-editor-in-unreal-engine)
- Nham vệ dùng hộp ngực và vai, capsule cẳng tay, đùi và cẳng chân. Hỏa lang dùng hai capsule theo sống lưng và bụng, cổ, từng cặp chi. Linh dực dùng thân, cổ và hai đoạn mỗi cánh. Chỉ vùng xương cánh có tác dụng trúng, bỏ đầu lông dài. Thử khoảng 8–14 khối/quái. Đuôi và vải trang trí mặc định không nhận đòn.
- `AttackTrace` cho thân quái là Overlap, tường là Block, chủ vũ khí là Ignore. Đọc mảng `OutHits` kể cả khi boolean trả về false do chỉ có overlap. Một trace đa điểm dừng tại vật chặn đầu. Để ngăn đánh xuyên góc tường, xét phần vũ khí từ chuôi đến điểm chạm ở cùng thời điểm, kiểm tra xuyên thấu theo luật từng chiêu. [SphereTraceMulti](https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/Engine/UKismetSystemLibrary/SphereTraceMulti)
- Thử plugin [MeleeTrace](https://github.com/rlewicki/MeleeTrace) theo [MIT](https://github.com/rlewicki/MeleeTrace/blob/master/LICENSE) cho bản mẫu. Phương án tích hợp sẵn dùng [Anim Notify State](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-notifies-in-unreal-engine) để đánh dấu đầu và cuối cửa sổ. Lưu trạng thái riêng ở combat component mỗi lượt tung chiêu. Bộ đếm thời gian mô phỏng quyết định phát đòn. Không phát sát thương trực tiếp trong callback render hay Niagara.

### Sweep và hai bước xử lý

Bố trí 5 socket ở 0, 25, 50, 75, 100% phần sắc của kiếm hoặc 3 trên vũ khí ngắn. Với xích dùng điểm theo chiều dài đường cong từng mắt xích quan trọng. 5 vị trí trên lưỡi dài 120 cm cách nhau 30 cm. Bán kính 4 cm để lại khe lớn. Bổ sung capsule dọc đoạn giữa socket hoặc nội suy thêm tâm quét. Chia nhỏ thời gian không tự lấp khe dọc lưỡi.

```text
Mỗi bước mô phỏng 1/60 s
  lấy snapshot pose, vị trí, sống/chết và miễn nhiễm của tất cả mục tiêu
  lấy mọi cửa sổ tấn công giao với (t0, t1], kể cả khi tụt khung
  cho mỗi cửa sổ
    nếu ConfirmChain và đã qua nhịp đầu, lấy tập đã khóa của lần thi triển
    nếu là AoE, lấy ứng viên theo vùng, kiểm tra chiều cao và vật chắn
    nếu là lưỡi hoặc xích
      ước tính quãng đường = dịch chuôi + góc xoay radian × tầm xa nhất
      cộng thêm chuyển động tương đối của mục tiêu trong bước
      số bước con = ceil(quãng đường / maxSaiSố), tối thiểu 1
      lấy pose tại từng mốc, ưu tiên track socket đã bake theo thời gian clip
      với vũ khí cứng dùng SLERP xoay chuôi và nội suy vị trí, dựng lại socket
      với xích dùng mẫu từng đoạn, giữ độ dài mắt xích
      sweep sphere giữa hai mẫu và xét đoạn dọc lưỡi với hitbox chuyển động
      nếu vượt ngân sách bước con, dùng bao quét bảo thủ và kiểm tra hẹp bổ sung
    sắp theo thời điểm va chạm, ID ổn định, ưu tiên vùng rồi chỉ số xương
    giữ một tiếp xúc hợp lệ sớm nhất cho mỗi (actorId, lifeId) trong cửa sổ
    ConfirmChain khóa danh sách một lần, kể cả nếu danh sách rỗng
    AlreadyHitActor kiểm tra khóa (castId, hitIndex, actorId, lifeId)
    lưu bản ghi bất biến có điểm, pháp tuyến, xương, hướng lực, thời điểm, lượng đòn
  sau khi xác nhận toàn bộ đòn của bước
    giải quyết HP, giáp, khiên, trạng thái theo thứ tự ổn định
    cộng xung lực cho mục tiêu sống, áp vận tốc sau khi chốt HP
    phát sự kiện hình và âm theo kết quả, nghỉ hoạt ảnh không đổi đồng hồ sát thương
```

Bộ bước con có thể thử từ 1 đến 6 trong ca thường. Nếu dùng scene query của UE chỉ ở pose cuối, chưa quét được hitbox đang lao qua lưỡi ở giữa bước. Dùng lịch sử biến đổi của capsule/OBB và truy vấn tương đối, hoặc va chạm liên tục trên các proxy tự quản lý. Không coi tăng substep của rigid body là tự tăng số mẫu socket. Cắt lịch sử khi dịch chuyển tức thời. Với nhiều người chơi, máy chủ sở hữu kết quả, client dự đoán hình ảnh.

| Chính sách đề xuất | Số chiêu | Luật |
|---|---:|---|
| Once | 126 | Một nhịp, một lần trên mỗi mục tiêu hợp lệ. Đòn trượt trước tiếp xúc vẫn trượt. |
| ConfirmChain | 35 | Chốt tập nạn nhân ở nhịp đầu. Không xét lại bán kính khi quái bị đẩy. Hủy trên mục tiêu chết, khác đời, hoặc bị ngắt hợp lệ. Miễn nhiễm tiêu thụ nhịp tương ứng. |
| PerPulse | 13 | Mỗi đợt lấy lại vùng, đánh một lần trong đợt. Ra khỏi vùng thì tránh được các đợt sau. |
| Self | 3 | Tự dùng, không truy vấn quái. |
| Keep | 2 | Hai hố đen giữ luật và hình hiện tại, đối chiếu riêng. |

Với sát thương tổng D qua n nhịp, lấy hiệu hai mốc làm tròn tích lũy. Nếu tính giáp cho cả combo, khóa tổng sau giáp trước khi chia. Khi chuyển từ cách làm tròn từng nhịp phải so lại với bảng 179 đòn. Tách cháy sau trúng khỏi vùng cháy đang tồn tại. **Liệt Diễm Thiêu Thiên hiện là một lần trúng kèm hiệu ứng cháy và hất**, không tự đổi thành nhiều lần. Một ví dụ PerPulse phù hợp hơn là Đêm Cháy Liên Hoàn. Với đòn choáng/hất cuối chuỗi, ghi rõ áp trạng thái ở lần đầu hay cuối. Giải phóng danh sách khóa khi kết thúc, hủy hoặc đặt lại trận.

## 4. Mưa, thấm nước, gió và hư hại

### Thiết lập Niagara và vật liệu

1. `BP_Weather` lấy `t` chung và seed, gửi `RainRate`, `WindWS`, `WetGround`, `SimTime` qua `MPC_Weather`. Từng nhân vật có `WetTop`, `WetFront`, `WetBottom`, `Shelter` bằng Custom Primitive Data hoặc dynamic material instance riêng. Nhân vật đứng dưới mái không bị ướt theo người ngoài sân. [Material Parameter Collections](https://dev.epicgames.com/documentation/en-us/unreal-engine/using-material-parameter-collections-in-unreal-engine)
2. `NS_RainNear` dùng GPU emitter quanh camera, phân bố ổn định trong không gian thế giới. `Spawn → Location → Velocity (gió + rơi) → Collision → Sprite Renderer`. Vệt bám vận tốc, chiều dài theo vận tốc và thời gian phơi sáng có giới hạn. Vùng xa dùng ít lớp hạt trên nền tối. Depth Buffer rẻ nhưng mất dữ liệu ngoài khung. Thử distance field cho hình khối lớn và bản đồ cao độ mái nhìn từ trên cho vùng có mái che. Kiểm tra mái mỏng lọt mưa. [Va chạm GPU Niagara](https://dev.epicgames.com/documentation/en-us/unreal-engine/gpu-raytracing-collisions-in-niagara-for-unreal-engine)
3. `NS_Drop` giữ một cờ `Splashed`. Khi chạm lần đầu, đưa vị trí ra ngoài mặt một khoảng nhỏ, đặt trục theo normal, chuyển chính hạt từ streak thành splash bằng thuộc tính renderer, dừng vệt cũ và giới hạn thời gian sống. Gợn nước chỉ ở mặt có mask vũng. Hạt bắn đặc biệt tại bước chân dùng một nhóm CPU nhỏ hoặc sự kiện từ combat. Tránh nối GPU emitter vào Event Handler kiểu CPU. [Giới hạn Niagara Events](https://dev.epicgames.com/documentation/en-us/unreal-engine/events-and-event-handlers-in-niagara-effects-for-unreal-engine)
4. `MF_WetLayer` dùng độ cao chuẩn hóa lưu trong vertex color ở tư thế nghỉ để tránh mặt ướt nhảy theo animation. Phân chất liệu từ mask. Chỉ thay roughness, độ đậm, chi tiết normal và độ kết cụm. Không biến vải thành kim loại.

```hlsl
// TopDistance = 0 ở vai/đầu, 1 ở lai áo. dt theo bước chung.
// Cập nhật trạng thái trên CPU hoặc buffer theo nhân vật, không tích lũy trong material.
exposure = rainRate * (1 - shelter)
progress = saturate(progress + dt * (exposure / soakSeconds - (1-exposure) / drySeconds))
front = lerp(-0.16, 1.16, progress)
wet = (1 - smoothstep(front-0.12,front+0.12,TopDistance + fiberNoise*0.03)) * absorbMask
albedo = dryAlbedo * lerp(1, isFabric ? 0.72 : 0.97, wet)
roughness = lerp(dryRoughness, isFabric ? 0.53 : 0.24, wet)
flowWS = DownWS - normalWS * dot(DownWS,normalWS)
flowUV = float2(dot(flowWS,T),dot(flowWS,B))
```

Đặt `soakSeconds` ban đầu 3,6 s cho áo và 2,2 s cho mặt giáp. Vải ngấm, khô chậm. Giáp tạo hạt nước chảy nhanh. Dùng hai lớp normal lệch nửa chu kỳ cuộn theo flow map đã vẽ, đổi hướng theo dốc và rãnh. Khi mặt nằm ngang, triệt dòng, ưu tiên gợn. Gom nước về mép ngói có socket thả giọt, không cho chảy xuyên mái. Ma sát lấy từ cùng trạng thái ướt trên nền, không phụ thuộc hạt mưa có được render hay không.

### Cây, cờ và phá hủy nhẹ

- `MF_Wind` dùng mask cố định gốc, sóng uốn thân tần số thấp, phấp phới mép vải tần số cao và nhiễu không gian có hướng. Gửi 4–8 xung lực gần nhất qua buffer nhỏ, ưu tiên xung mạnh gần camera. `age = t − hitTime − distance / waveSpeed`. Chỉ khi age dương mới thêm `dir × strength × exp(−d/radius) × exp(−age/decay) × sin(omega × age)`. Sử dụng khoảng cách đến đoạn vũ khí đã quét và capsule người chơi. Clamp biên độ, cố định cột cờ và chân cây, truyền vị trí khung trước cho motion vectors.
- Cây nhỏ có hai trạng thái. Nếu xung lực vượt ngưỡng, thay cây nguyên bằng gốc, thân quay quanh vết gãy và cành văng theo hướng lực. Cột đèn, ngói và lan can dùng 3–8 mảnh dựng sẵn. Dùng [Chaos Geometry Collection và clustering](https://dev.epicgames.com/documentation/unreal-engine/destruction-overview) riêng cho cấu kiện gần có giá trị thị giác. Thử tối đa 2 cụm đang vỡ, 12 mảnh động, ngủ khi đứng yên. Mảnh trang trí không gây sát thương.
- Tách phần vỡ khỏi mesh đã gộp. Vật cản thật đổi collision một lần ở tick gãy và cập nhật đường đi khi cần. `Reset` phục hồi cả mesh, collision, hạt và seed. Không phá sàn đấu hoặc chắn đường thoát.

## 5. Chiêu thức, tư thế và độ rõ khi đánh dồn

[Bảng 179 chiêu](index.html) dùng ảnh tám khung hiện tại để đối chiếu. 177 chiêu có mô tả riêng cho tư thế, đường đi và vệt. Ba màu được sinh theo tông môn với sáu chiêu đặt màu thủ công, cần thử dưới ánh sáng thật và khi bỏ màu. Hai dòng `ma-diem-mon-jklo` và `yem-nguyet-tong-ljj` để trống màu và đánh dấu Keep. Đường đi, tư thế và màu là ý tưởng dàn dựng, chưa tạo đủ animation hoặc kiểm tra khả năng phân biệt của người chơi. Không đổi gameplay theo độ dài của hiệu ứng.

- **Dữ liệu.** Nhập [chieu.csv](chieu.csv) vào bảng nháp với `Name` làm row key. Tên, mã và màu dùng chuỗi, cột ms và số lần dùng số nguyên. Đổi hex sRGB sang linear trước khi nhân HDR. Mỗi `DA_Skill` sau khi duyệt tham chiếu Montage, pose bồi, đường CurveVector, Niagara System, width curve, ID cửa sổ, chính sách trúng và mask ưu tiên. CSV không chứa clip, mesh hay tham chiếu asset đã tạo.
- **Diễn hoạt.** Thân dưới khóa chân trụ bằng IK, tay dẫn đi trước, vai và hông theo sau, chuyển trọng tâm khi trúng rồi hồi thế. Dùng Control Rig author pose và bake các track cần cho sweep. Giữ 5 nhịp từ [timing.js](../../src/timing.js). Thổ Bật tụ 0–220 ms, báo 220–320, giữ 320–400, va ở 400, đỉnh 420, mảnh và bụi tắt hết ở 2400. Liên kích Lôi Vũ Tam Trảm có mốc logic 400 / 552 / 704 ms. Khi rơi giữa hai tick, xử lý một lần trên bước cắt qua mốc và nội suy pose đúng lúc đó.
- **Đọc hình.** Thành Đá Dâng Lên đặt nhịp dọc nặng, trụ so le và then đá sập. Liệt Diễm Thiêu Thiên có khe giữa tách ra như hai cánh, gió xé phần ngọn. Hàn Sương Đẩy có gai xòe thấp, bụi tuyết trượt khỏi chân. Lồng Hồn Quật đóng từ trên, xích chạy trễ rồi bật chùng. Quỹ đạo hạt và đường vũ khí đi cùng nhịp va. Khóa hai hố đen bằng ảnh và đường cong gốc khi đối chiếu.
- **Niagara.** `NS_Trail` đọc vị trí socket từng bước, ngắt ribbon khi teleport, reset hoặc đổi vũ khí. Tách lớp lõi, dải và bụi. Dải dùng [Ribbon Renderer](https://dev.epicgames.com/documentation/en-us/unreal-engine/how-to-create-a-ribbon-effect-in-niagara-for-unreal-engine) với ID riêng từng lần thi triển. `M_Trail` dùng Translucent, giữ `Disable Depth Test` tắt. [DepthFade](https://dev.epicgames.com/documentation/en-us/unreal-engine/depth-material-expressions-in-unreal-engine) làm mềm giao tuyến với hình đục. Nó không tự giảm dải đang nằm trước ngực quái.

```text
a = alphaByAge × edgeSoftness × DepthFade(1, 4–12 cm)
nếu pixel có stencil của mục tiêu còn thấy và dải nằm trước mục tiêu
    a *= 0,22 cho vệt phụ, 0,65 cho lõi trong 1–3 khung trúng
a *= 1 / sqrt(max(1, số lớp cùng phủ vùng này))
Emissive = HDRCore × coreMask × fadeByAge
```

So sánh cùng đơn vị linear depth của cảnh, Custom Depth và pixel, loại stencil bị bức tường che. Có thể thay đếm lớp theo pixel bằng số hiệu ứng chồng vùng trên CPU. Tránh nhân alpha hai lần khi chọn vật liệu additive hoặc premultiplied. Lớp phụ giảm trước, giữ vạch báo đòn và khoảnh khắc trúng. Ngưỡng HDR riêng của [pass.js](../../src/fx/pass.js) ở web là 1,08, bán kính 0,28 và cường độ 0,40. Trong UE dùng mặt nạ lõi riêng, blur thu nhỏ rồi composite trước tone map ở mức phơi sáng đã khóa. Hiệu chỉnh theo ảnh, không quy đổi trực tiếp thanh trượt bloom giữa hai engine. Dùng [Niagara Effect Type và culling](https://dev.epicgames.com/documentation/unreal-engine/scalability-and-best-practices-for-niagara) để cắt bụi xa. Cắt hình không hủy ticket sát thương.

## 6. Ngân sách 60 FPS

**Mốc thử.** UE5 deferred, một người chơi, ba quái, một đèn chính, mưa, 10 đòn nối tiếp, đầu vào 1920 × 1080, thử TSR lên 1440p trước. Một khung có 16,67 ms. Phân 15,0 ms cho GPU và để dự phòng 1,67 ms. Epic nêu mục tiêu 4 ms ở 1080p cho nhóm GI, phản xạ và sương ở cấu hình Lumen hướng tới 60 FPS. Các dòng khác dưới đây là chỉ tiêu của cảnh thử. [Lumen Performance Guide](https://dev.epicgames.com/documentation/en-us/unreal-engine/lumen-performance-guide-for-unreal-engine)

| Nhóm chi phí GPU độc lập | ms | Khi vượt mức |
|---|---:|---|
| Depth, Nanite, nền, vật liệu chính, ánh sáng trực tiếp | 3,00 | Kiểm tra overdraw, bớt lớp vật liệu và đèn phụ |
| VSM, tiếp xúc, bóng gần | 1,80 | Tắt đổ bóng lớp lông, hạn chế light động và WPO xa |
| GI, phản xạ, sương | 4,00 | Thử High, giới hạn phản xạ mặt nhám, SSR hoặc ánh sáng bake cho máy thấp |
| Lông, cánh, chi tiết giáp tăng thêm | 1,20 | Giảm số shell theo pixel, giữ fin và lông cánh chính |
| Mưa, cây cỏ, vật liệu ướt tăng thêm | 0,80 | Giảm splash xa, vệt mưa và mật độ cập nhật |
| Kỹ năng, bụi, vệt, glow riêng | 1,60 | Hạ fill rate, độ phân giải blur và dải phụ |
| TSR, tone map và hậu kỳ khác | 2,00 | So mức TSR và tắt hiệu ứng ống kính phụ |
| HUD, ghép ảnh, phần còn lại | 0,60 | Cache UI và giảm số lần sao chép màn hình |
| **Tổng kế hoạch** | **15,00** | **Dự phòng 1,67 ms** |

[Dùng bộ tính tương tác](index.html#gpu). Đo phần tăng bằng A/B cùng camera và seed. Khi đã ghi shell vào nhóm tăng thêm, loại chi phí đó khỏi nhóm nền. Không cộng hai lần phần GPU chạy bất đồng bộ hoặc cộng thẳng CPU với GPU. Mục tiêu CPU riêng là Game Thread và Render Thread mỗi bên dưới 12 ms ở p95. Dành 0,6 ms CPU cho xác nhận, quét và hiệu ứng trạng thái trong trận ba quái. Cần đo lại khi tăng số quái.

**Cách nghiệm thu.** Dùng bản đóng gói trên máy đích. Ghi cảnh lạnh riêng để phát hiện biên dịch shader. Sau làm nóng chạy 3 lượt × 60 giây cho từng cảnh khô, mưa, giao đấu dồn và cận bờm. Ghi frame time GPU, Game, Render, present, p50/p95/p99, số lần hụt VSync, VRAM đỉnh và tải streaming. Dùng `stat unit`, `stat gpu`, GPU Visualizer và Unreal Insights để xác định pass chậm. Lấy lại số cuối khi tắt công cụ nặng. [Tài liệu đo của Epic](https://dev.epicgames.com/documentation/unreal-engine/introduction-to-performance-profiling-and-configuration-in-unreal-engine)

Chỉ gọi đạt mục tiêu thử khi p95 GPU ≤ 15 ms, p99 khung trình bày ≤ 16,67 ms theo độ chính xác của đồng hồ đo, ghi riêng mọi lần hụt nhịp và không có khựng lặp lại lúc tung chiêu. Không suy ra tốc độ UE từ [số đo Edge với RTX 3060 Ti](../../proof/arena/bao-cao.md). Nếu cần máy yếu, giữ bản web nhẹ độc lập, giới hạn +45/+20 draw call hiện hữu và đo lại trên điện thoại thật.

## 7. Ba sprint thực hiện

| Sprint | Hạng mục theo thứ tự | Mốc chấp nhận trước khi mở rộng |
|---|---|---|
| 1 • Chuẩn hình và đo | Dựng đúng một sân, rig và skin ba quái. Làm Hỏa lang 8/16/24 shell, bóng và giáp. So cánh hạc, bo mái, vách gần, Nanite và hai góc sáng. Đồng thời viết test khóa đòn bằng snapshot. | Có ảnh A/B 0,75–5 m, ít nhấp nháy khi lia camera, bóng không trượt, có bảng ms nền và phần tăng riêng. Nếu lông quá 1,2 ms thì hạ trước khi nhân số quái. |
| 2 • Đánh trúng và mưa | Gắn Physics Asset, socket, quét và xác nhận. Chạy Thổ Bật, Lôi Vũ Tam Trảm, Hàn Sương Đẩy, Lồng Hồn Quật, hai tường, một vùng nhiều đợt và hai hố đen làm đối chứng. Làm mặt ướt, mái che, giọt bắn, cờ và một cây gãy. | Kiểm tra 24/30/45/60/90/120/144 Hz, mục tiêu chạy ngang, trúng nhiều xương, chết, hồi sinh và cùng tick. Tách quái đứng dưới mái và ngoài trời. Xác nhận quá tải hạt không đổi HP. |
| 3 • Đọc đòn và mở rộng | Chốt các chiêu mẫu, áp bảng theo từng môn, thử hư hại lan can, phân mức chất lượng, chạy trên console. Ưu tiên cặp trùng hình và 35 liên kích trước. | Xem 8 khung mỗi chiêu và video tốc độ thường của ca khó. So bản bỏ màu, kiểm tra mục tiêu còn đọc được. Lưu báo cáo GPU/CPU và ca hụt 60. Chỉ phát hành nhóm đã qua duyệt. |

Ba sprint là thứ tự và các mốc duyệt. Thời lượng phụ thuộc đội dựng hình, rig, animation và thiết bị. Không mặc định 177 hoạt ảnh hoàn chỉnh sẽ xong sau ba sprint.

## 8. Prompt vật liệu tùy chọn

Ưu tiên tạo bằng node thủ tục và bake từ chính mesh. Những prompt này dùng khi cần thử họa tiết nền, chưa gọi công cụ sinh ảnh hoặc lấy tài nguyên ngoài.

- **Bờm Hỏa lang** — “Seamless orthographic short rust-red guard hair clumps, sparse warm tips, dark undercoat, directional comb from top to bottom, subtle length breakup, no baked illumination, no perspective, isolated material swatch, 2048 square.” Tạo riêng flow, density và seed có thể lặp. Tránh đưa màu vào kênh dữ liệu.
- **Giáp Nham vệ** — “Seamless aged blackened bronze, fine planishing marks, shallow peening pits, sparse blue-green oxidation in pores, physically plausible micro scale, neutral flat albedo, no highlights, no cast shadows, no borders, 2048 square.” Lấy curvature và AO từ mesh, đặt mòn theo tiếp xúc thật.
- **Ngói và đá sau mưa** — “Seamless dry blue-grey fired clay with thin mineral veins, chipped granular pores, drainage streaks aligned vertically, orthographic flat base color only, no painted reflections, no puddles, 2048 square.” Tách chỗ ướt bằng roughness, cao độ và flow map. Để ánh đèn phản chiếu từ scene.

## 9. Chạy lại và ranh giới chuyển sang web

Từ thư mục dự án chạy lần lượt các lệnh sau để tạo bảng và kiểm tra. Bộ kiểm tra trang sử dụng Edge hoặc Chrome đã có và Vite của dự án.

```powershell
node docs/ue5-60fps/tao-bang.mjs
node docs/ue5-60fps/xac-nhan.mjs
node docs/ue5-60fps/xuat-huong-dan.mjs
node docs/ue5-60fps/kiem-tra.mjs
```

- [y-tuong.txt](y-tuong.txt) ghi mỗi dòng theo phím, tư thế, đường đi và vệt. Dấu bằng ở hai dòng hố đen nghĩa là giữ nguyên. [tao-bang.mjs](tao-bang.mjs) ghép với bộ luật có sẵn, kiểm tra mã, xuất CSV và dữ liệu cho trang.
- Có thể thử xác nhận đòn, trạng thái ướt và giảm độ che của vệt ngay trong Three.js sau khi duyệt. Điểm nối là [battle.js](../../src/arena/battle.js), [rules.js](../../src/arena/rules.js), [rain.js](../../src/world/rain.js), [guardians.js](../../src/arena/guardians.js) và [pass.js](../../src/fx/pass.js). Với shader khớp tự viết, cần lấy cùng pose trên CPU để tạo hitbox. Không suy từ tọa độ mesh nghỉ.
- Vẫn cần dựng lại asset và đo trong UE để có Nanite, Niagara, Chaos và VSM. Trong bản web có thể dùng mesh LOD, đường mép chồng, hạt GPU và geometry instancing, nhưng phải đo lại hiệu năng và bộ nhớ theo từng cấp.
