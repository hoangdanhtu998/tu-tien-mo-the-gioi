// node tests/spell-report.mjs after both runs of spell-video.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { SECTS } from '../src/data/sects.js';
import { MOVES } from '../src/combat/moves.js';
import { SPELLS } from '../src/fx/spells.js';
import { buildForm } from '../src/fx/forms.js';
import { paths } from '../src/fx/signatures.js';
const movementNotes={
  unfurl:'Các lớp ở bản lề dễ nhập lại khi nhìn nghiêng.',
  dive:'Điểm đầu cú giáng có thể vượt mép trên nếu camera ở gần.',
  split:'Hai nửa có thể che nhau khi nhìn dọc theo đường tách.',
  surge:'Nhìn từ phía sau làm ngắn quỹ đạo lao tới.',
  clamp:'Tâm đòn có thể khuất trong lúc hai phía khép lại.',
  erupt:'Mục tiêu nhỏ có thể khuất một phần khi hiệu ứng vọt lên.',
  fold:'Các nét mảnh ở trục uốn khó thấy trên màn hình nhỏ.',
  whip:'Vệt quét mỏng khi máy quay nằm ngang tầm đòn.',
  hover:'Các đường sáng mảnh dễ hòa vào nền sáng.',
  shatter:'Các mảnh xa tâm nhanh thu nhỏ khi camera lùi.'
};

const base='proof/spells/';
const read=(mode,id)=>JSON.parse(readFileSync(base+mode+'/'+id+'.json','utf8'));
const notes={
  earth:'Ánh vàng che một phần vân đá lúc chuyển từ lưới sang khối. Đế giả định nền phẳng.',
  void:'Phần đen đặc che cảnh sau lõi. Khi đánh dồn, chỉ tâm mới nhất làm cong nền.',
  hands:'Góc sau lưng làm ngón cái chồng lên lòng bàn tay.',
  wall:'Hai ngọn lửa ngoài rìa có thể che phần chân của quái khi nhìn xiên.',
  ice:'Các gai gần tâm chồng nhau ở góc nhìn thấp.',
  cage:'Mắt xích bên xa khá nhỏ trên màn hình hẹp.',
  leaf:'Gân lá mỏng, phiến lá dễ khuất khi nhìn từ cạnh.',
  slab:'Mảng đất thấp dễ lẫn vào mặt đường có màu gần giống.',
  root:'Các rễ gần gốc khó phân biệt nếu nhìn dọc hướng đánh.',
  axe:'Cán rìu bị cánh tay che khi nhìn thẳng từ sau.',
  rock:'Đá lăn theo quỹ đạo định sẵn, chưa va chạm với vật cản.',
  lotus:'Cánh ở phía sau bị lớp phía trước che nếu camera thấp.',
  thorn:'Gai ở sát tâm dễ nhập vào nhau khi camera lùi xa.',
  fan:'Các dải gió mảnh có thể lẫn với sương và nền sáng.',
  staff:'Thân gậy mảnh khi nhìn dọc trục đánh.',
  helix:'Các dải xoắn giao nhau có thể che tư thế tay.',
  needle:'Mũi kim chiếm ít điểm ảnh nếu thu nhỏ khung nhìn.',
  stream:'Dòng nước mảnh hơi khó tách khỏi vệt mưa.',
  wave:'Đỉnh sóng cao che vật nhỏ phía sau khi sóng mở hết.',
  mist:'Làn sương có độ tương phản thấp trên nền trời xám.',
  fall:'Đầu vệt rơi có thể nằm trên mép khung lúc camera ở gần.',
  sweep:'Mặt quét ngang bị thu mỏng khi nhìn sát nền.',
  crest:'Phần bọt sáng dễ hòa vào những hạt ở đỉnh cột.',
  moon:'Lưỡi trăng rất mỏng khi nhìn ngang từ cạnh.',
  sword:'Mũi kiếm có thể trùng đường ngắm khi camera ở sau lưng.',
  cut:'Cung chém chiếm phần lớn ảnh ở tầm gần, khó thấy vệt phía sau.',
  bolt:'Tia sét ở xa dễ nhập với các hạt chớp sáng.',
  rail:'Vệt lao ngắn lại rõ rệt khi nhìn thẳng dọc quỹ đạo.',
  skyblade:'Phần chuôi kiếm trên cao có thể vượt khung ở cự ly gần.',
  coal:'Than hồng nhỏ dễ lẫn với bụi phát sáng.',
  flame:'Mép lửa mỏng giảm tương phản mạnh trước đèn lồng.',
  orb:'Lõi sáng có thể che đường viền phía sau khi các lớp giao nhau.',
  thread:'Sợi mảnh dễ mất nét ở độ phân giải thấp.',
  hammer:'Mặt búa che một phần cán lúc chạm đất.',
  knot:'Đường dây đan dày ở tâm nên khó đọc từng vòng.',
  wing:'Cánh mở ngang bị thu ngắn từ góc nhìn bên hông.',
  chain:'Mắt xích xa camera khó đọc khi thu nhỏ khung.',
  lamp:'Các đốm sáng nhỏ hòa với đèn nền ở xa.',
  hook:'Móc cong dễ nhìn thành một vòng hở từ phía cạnh.',
  lance:'Mũi thương rút ngắn theo phối cảnh khi đâm trực diện.',
  veil:'Màn mỏng khó tách khỏi sương trong mưa.',
  dome:'Chân vòm có thể chạm thanh phím khi góc máy thấp.',
  shield:'Khiên mỏng nhìn từ cạnh, dễ lẫn với vạch giới hạn.',
  gate:'Xà ngang có thể vượt khung nếu camera ở sát nhân vật.',
  spike:'Gai ở hàng sau dễ bị hàng trước che.',
  pillar:'Trụ ở giữa che mục tiêu nhỏ nếu đặt thẳng hàng với camera.',
  harp:'Dây đàn mảnh, khó phân biệt ở chế độ đồ họa thấp.',
  star:'Các đầu sao trùng vùng lóe sáng ở nhịp đánh.',
  vine:'Dây cong dễ bị thân nhân vật che khi siết vào tâm.',
  heart:'Nhánh sáng trước lõi che một phần các đường bên trong.',
  mirror:'Mặt gương tạo sáng bằng shader, chưa phản chiếu cảnh thật.',
};
const special={
  'thanh-hu-mon-u':'Vây cá và thân dòng nước chồng nhau khi nhìn dọc theo hướng uốn.',
  'ma-diem-mon-j':'Đầu lửa cuộn quanh hạt nhân khó tách trên nền tối.',
  'cu-kiem-mon-jjj':'Ba tia sét trùng một phần với sống kiếm khi cùng lóe sáng.',
  'ma-diem-mon-jklo':'Vành sáng che xích đạo của khối cầu. Chỉ chiêu mới nhất làm cong nền.',
  'quy-linh-mon-kklo':'Mũi xuyên và hai vệt đánh có thể chồng nhau khi nhìn dọc trục. Mảnh gương mô phỏng khiên vỡ, chưa tương tác với khiên của đối thủ.',
  'quy-linh-mon-uio':'Mắt xích và vuốt kéo chồng nhau nếu nhìn từ bên hông.',
  'hoang-phong-coc-jjklo':'Lá và rễ phủ kín gần hết tâm của đóa hoa.',
  'thanh-hu-mon-uo':'Đầu thủy long có thể trùng với cánh Linh dực hoặc nhãn máu khi nhìn thẳng.',
  'hoa-dao-o-jklo':'Chín thanh đao hội tụ sát chân lửa nên khó đếm từng lưỡi khi nhìn gần.',
  'yem-nguyet-tong-jklo':'Cánh chim phía xa dễ lẫn với vệt tím khi đàn chim lướt ngang nhau.',
  'thien-khuyet-bao-llk':'Khi nhìn dọc trục, hai cánh khiên cong nhập vào nhau.',
  'that-huyen-mon-ijklo':'Các dây nhỏ giữa bảy trụ dễ lẫn với nền ở góc xa.',
};
const peak=r=>Math.max(...r);
const all=[];
const wide=read('desktop','stress'),small=read('touch','stress');
for(const {id,name} of SECTS){
  const pc=read('desktop',id),mobile=read('touch',id);
  assert.equal(pc.length,MOVES[id].length);
  assert.equal(pc.length,mobile.length);
  for(const [i,r] of pc.entries()){
    const {vfx,form,seq,t,ages}=r;
    const m=mobile[i];
    assert.equal(vfx,MOVES[id][i].vfx);
    assert.equal(form,SPELLS[id].forms[vfx]);
    assert.equal(form,m.form);assert.equal(vfx,m.vfx);
    for(const [row,mode] of [[r,'desktop'],[m,'touch']]){
      assert(row.clean && row.status.depth && row.status.hdr && row.status.bloom);
      assert.equal(row.calls.length,8);assert.deepEqual(row.ages,ages);
      assert(row.calls.every((c,j)=>c===row.total[j]-row.idle));
      assert(existsSync(base+mode+'/'+vfx+'.png'));
    }
    const hold=Math.round((t.hit-t.lock)*1000);
    assert(hold>=50&&hold<=110);
    const mesh=form==='earth'?null:buildForm(form);
    const path=Object.keys(paths).find(k=>paths[k]===mesh?.userData.path);
    mesh?.dispose();
    const weak=special[vfx]??movementNotes[path]??notes[form.match(/^[a-z]+/)[0]];
    assert(weak,form);
    all.push({id,school:name,name:r.name,seq,vfx,form,ages:ages.map(a=>Math.round(a*1000)),
      hold,weak,times:[t.build,t.lock,t.hit,t.cool,t.life].map(x=>Math.round(x*1000)),
      desktop:r.calls,touch:m.calls});
  }
}
const max=mode=>peak(all.flatMap(r=>r[mode]));
const min=mode=>Math.min(...all.map(r=>peak(r[mode])));
const masks=JSON.parse(readFileSync(base+'silhouettes.json','utf8'));
assert.equal(masks.count,all.length);
assert(!masks.empty.length&&!masks.matched.length);
const md=[
  '# Nghịch Thiên Tu Tiên · Kiểm tra chiêu thức',
  '',
  '[Tra cứu từng chiêu](index.html) · [Video trong mưa](../video/chiêu-thức.mp4) · [Bấm phím U](live/desktop.jpg) · [Thử bằng cảm ứng](live/touch.jpg)',
  '',
  'Đã ghi '+all.length+' chiêu của '+SECTS.length+' môn, gồm 171 chiêu theo danh sách và Thổ Bật. Mỗi ảnh đọc từ trái qua phải, hàng trên trước. Các mốc lấy mẫu nằm dưới từng khung. Mỗi mã vfx có một tổ hợp hình học riêng, có dùng chung nét chém, mũi nhọn, dây, hạt và các tư thế cơ bản. Các biến thể cùng họ có thể khó phân biệt từ xa.',
  '',
  'Kiểm tra hình học cho thấy 179 bộ tọa độ gốc khác nhau. Triều Nâng và Hắc Hỏa Chạm đã tách thành hai hình riêng. Các chiêu cùng họ cũng dùng chung một số thành phần.',
  '',
  '- [Đo đường viền](silhouettes.json) sau khi loại màu, ánh sáng, nhân vật và hạt phụ. Chuẩn hóa tỷ lệ và tâm, giữ biến dạng đỉnh trên GPU. Ghép hai hướng nhìn cho từng chiêu ở lúc mở hết. Có '+masks.count+' cặp ảnh nhị phân khác nhau. Kết quả chỉ xác nhận không trùng khít ở hai góc thử, chưa bảo đảm người chơi nhận ra mọi biến thể.',
  '- [Triều Nâng và Hắc Hỏa Chạm](water-fire.png) theo thứ tự chính diện và bên hông cho mỗi chiêu. Khác '+masks.diff+' trên '+masks.union+' điểm ảnh thuộc ít nhất một bóng.',
  '- Lượt soát đường viền phát hiện Âm Khiên Vỡ và Vòm Hộ Thể cùng đường bao ngoài. Đã thay vòm của Âm Khiên Vỡ bằng hai vệt đánh, một mũi xuyên và tám mảnh gương. [Xem lại 8 khung](desktop/quy-linh-mon-kklo.png).',
  '',
  '## Phép đo',
  '',
  '- Microsoft Edge trên máy tính, WebGL2, đồ họa thấp, trời quang. Desktop 1024 × 576 và cảm ứng giả lập 844 × 390. Chưa đo FPS trên điện thoại thật.',
  '- Số trong bảng là mức tăng draw call lớn nhất trong tám khung so với cảnh nghỉ cùng vị trí, gồm cả ghép cảnh và bloom. Đây là mẫu đo theo mốc, có thể bỏ qua đỉnh nằm giữa hai mốc.',
  '- Mỗi chiêu tăng từ +'+min('desktop')+' đến +'+max('desktop')+' trên desktop và từ +'+min('touch')+' đến +'+max('touch')+' khi giả lập cảm ứng. Ngân sách lần lượt là +45 và +20.',
  '- Gọi 12 Thổ Bật tại cùng thời điểm, đo sau 840 ms. [Desktop](desktop/stress.json) giữ '+wide.concurrent+' hiệu ứng, '+wide.idle+' → '+wide.live+' → '+wide.after+' draw call. [Cảm ứng](touch/stress.json) giữ '+small.concurrent+' hiệu ứng, '+small.idle+' → '+small.live+' → '+small.after+' draw call. Khi đầy, lớp hình ảnh cũ nhất được thu hồi trước.',
  '- Cả hai lượt đều kiểm tra lỗi trang, lỗi WebGL và dọn hiệu ứng. Dùng [mã kiểm tra](../../tests/spell-video.mjs) để lặp lại. Các ảnh dùng cùng nhân vật Tản tu để so sánh.',
  '- Nhịp giữ 60, 80 hoặc 100 ms. Đỉnh sáng sau va chạm 20 ms, hạ trong 30 ms tiếp theo. Sóng xung kích 380 ms. Bloom tách từ lớp chiêu, ngưỡng 1,08, bán kính 0,34 và cường độ 0,44 cho bộ mới. Hai hố đen giữ 0,28 và 0,40. Giảm chuyển động dùng cường độ 0,25. Thiếu HDR sẽ tắt bloom. [Bật](bloom-true.png) · [Tắt](bloom-false.png).',
  '',
  '## Thổ Bật',
  '',
  '- [0,2 giây](tho-6.jpg) · Lưới ngọc đã nhô quanh chân, hai đỉnh cao nằm hai bên. Thân nhân vật ở giữa còn nhìn rõ.',
  '- [0,8 giây](tho-24.jpg) · Hai tay mở, dải sáng vàng chạy từ gốc lên. Các mũi trên cùng còn nét lưới và đá vụn đã bay lên.',
  '- [1,6 giây](tho-48.jpg) · Vách đã hóa đá, có vân sáng. Tay hạ, các mảnh đá rơi xuống và nền ấn vẫn ở điểm xuất chiêu.',
  '- 11 khối lớn, 11 khối nhỏ, 11 vết nứt × 4 đoạn, 18 mảnh đá và 60 hạt khí. Mỗi hạt hoặc mảnh bay 1,4 giây với g = 7 m/s², vận tốc đầu theo chiều dọc 4,9 m/s, đỉnh 1,715 m. Rải thời điểm phóng trong 0,36 giây cho đá và 0,52 giây cho hạt. Đá đặc hoàn toàn ở 0,95 giây, kết thúc ở 2,4 giây.',
  '',
  '## Dữ liệu theo môn',
  '',
  'Cột cuối ghi những hạn chế khi xem và rủi ro theo hình dạng. Các góc máy khác nhau có thể cho kết quả khác. Bảng thời gian và draw call từng khung nằm trong tệp JSON của môn.',
];
for(const s of SECTS){
  const id=s.id;
  md.push('','### '+s.name,'','[Module](../../src/fx/sects/'+id+'.js) · [Xem nhanh](desktop/'+id+'-review.jpg) · [Desktop](desktop/'+id+'.json) · [Cảm ứng](touch/'+id+'.json)','',
    '| Chiêu | Phím | vfx | Desktop | Cảm ứng | Giữ | Ảnh 8 khung | Điểm còn yếu |','|---|---|---|---:|---:|---:|---|---|');
  for(const r of all.filter(r=>r.id===id)){
    md.push('| '+[r.name,r.seq,r.vfx,'+'+peak(r.desktop),'+'+peak(r.touch),r.hold+' ms',
      '[PC](desktop/'+r.vfx+'.png) · [Chạm](touch/'+r.vfx+'.png)',r.weak].join(' | ')+' |');
  }
}
writeFileSync(base+'bao-cao.md',md.join('\n')+'\n');
const template=readFileSync(new URL('./spell-gallery.html',import.meta.url),'utf8');
writeFileSync(base+'index.html',template.replace('/*DATA*/[]',()=>JSON.stringify(all).replaceAll('<','\\u003c')));
console.log('Reported',all.length,'moves. Peaks',max('desktop'),max('touch'));

