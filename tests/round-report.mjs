// Static, offline review. All metrics come from the game and its test captures.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {SECTS} from '../src/data/sects.js';
import {SPELLS} from '../src/fx/spells.js';
import {buildForm} from '../src/fx/forms.js';
import {paths} from '../src/fx/signatures.js';

const dir='proof/round-2/';
const read=k=>JSON.parse(readFileSync(dir+k+'.json','utf8'));
const before=read('before/silhouettes'),after=read('../spells/silhouettes');
const wells=['ma-diem-mon-jklo','yem-nguyet-tong-ljj'];
const overlap=m=>m.similar.filter(([a,b])=>!wells.includes(a)&&!wells.includes(b));
const close=m=>overlap(m).filter(p=>p[2]>=.7).length;
const summary=m=>({pairs:close(m),largest:overlap(m)[0]});
const classes=[];
const snippets=[];
const motions={unfurl:'Bung cánh',dive:'Giáng xuống',split:'Tách đôi',surge:'Lao tới',clamp:'Khép lại',
  erupt:'Trồi lên',fold:'Xoắn theo trục thân',whip:'Quét lệch pha',hover:'Lơ lửng',shatter:'Tỏa mảnh'};
for(const {id,name} of SECTS){
  const rows=read('../spells/desktop/'+id),changed=[];
  assert(existsSync(dir+'before/'+id+'-review.jpg'));
  assert(existsSync(dir+'../spells/desktop/'+id+'-review.jpg'));
  for(const m of rows){
    const shape=SPELLS[id].forms[m.vfx];
    assert.equal(shape,m.form);
    if(shape==='earth')continue;
    const mesh=buildForm(shape),path=mesh.userData.path;
    mesh.dispose();
    if(path){
      const motion=motions[Object.keys(paths).find(k=>paths[k]===path)];
      assert(motion&&!wells.includes(m.vfx));
      changed.push({name:m.name,seq:m.seq,vfx:m.vfx,motion});
      snippets.push('| '+[name,m.seq,'['+m.name+'](../spells/desktop/'+m.vfx+'.png)',m.vfx,motion].join(' | ')+' |');
    }
  }
  classes.push({id,name,changed,count:rows.length});
}
const perf=[...read('../arena/perf'),...read('../arena/perf-cpu4')],game=read('../arena/play'),old=read('before/play');
const stats={before:summary(before),after:summary(after),physics:read('physics'),originalTris:old.touch.idle.triangles,
  currentTris:game.touch.idle.triangles,idle:game.desktop.idle.calls,peak:game.desktop.every.extra,
  perf:perf.map(({mode,fps,p95,max,over33,frames,buffer})=>({mode,fps,p95,max,over33,frames,buffer})),
  count:snippets.length,classes};
assert.equal(game.desktop.every.covered,172);
assert.equal(after.count,172);
assert.equal(stats.after.pairs,0);
assert.deepEqual(after.similar.find(([a,b])=>wells.includes(a)&&wells.includes(b)),
  before.similar.find(([a,b])=>wells.includes(a)&&wells.includes(b)));
const format=n=>n.toLocaleString('vi-VN',{maximumFractionDigits:2});
const p=stats.physics;
const markdown=[
  '# Đài Vọng Nguyệt · Tổng kết ba lượt nâng cấp','',
  '[Xem trước và sau](index.html) · [Video sân](../video/dau-truong.mp4) · [Sát thương và hiệu năng](../arena/bao-cao.md) · [Ảnh và hạn chế của từng chiêu](../spells/bao-cao.md)','',
  '## Đã làm','',
  '- Dựng lại Nham vệ, Hỏa lang, Linh dực. [Lượt một](pass1/preview.jpg), [lượt hai](pass2/preview.jpg), [lượt ba](pass3/preview.jpg). Phần mái điện, đèn, lan can và núi đổi hình. Ngoài làng có thêm sống mái cong. Giữ địa hình và công năng nhà cũ.',
  '- Tạo '+stats.count+' hình chiêu riêng trong 13 môn. Các chiêu còn lại giữ hình chính. Hai chiêu có hố đen giữ công thức, vật liệu và chuyển động. Màu và hình nền của ảnh có thể khác khi thay môi trường.',
  '- Đo hai bóng đã bỏ màu và hạt trên mỗi chiêu ở mốc mở hết. Bỏ các cặp có hố đen, số cặp trùng từ 70% giảm từ '+stats.before.pairs+' xuống '+stats.after.pairs+'. Độ trùng cao nhất còn '+format(stats.after.largest[2]*100)+'%. Chỉ số bằng diện tích giao chia diện tích hợp. Đây là phép thử hai góc nhìn, chưa đo khả năng nhận biết của người chơi.',
  '- Ở ngưỡng 60%, số cặp giảm từ '+overlap(before).filter(x=>x[2]>=.6).length+' xuống '+overlap(after).filter(x=>x[2]>=.6).length+'. Cặp còn gần nhau nhất là [Thành Đá Dâng Lên](../spells/desktop/thien-khuyet-bao-lko.png) và [Liệt Diễm Thiêu Thiên](../spells/desktop/hoa-dao-o-ulo.png). Cùng chắn ngang chiến trường, một bên là tường trụ đá, một bên là mặt lửa. Hai biến thể hố đen vẫn trùng 93,84% như trước.',
  '- Bước vật lý 1/60 giây. Cùng vận tốc 7 m/s, quái trượt '+format(p.slide.x)+' m trên đá khô và '+format(p.wet.x)+' m khi mưa. Với cùng Thổ Bật, khối lượng tương đối 0,88 và 1,22 cho độ cao '+format(p.light.apex)+' m và '+format(p.heavy.apex)+' m. Kiểm tra truyền lực, mất năng lượng, va mép sân, bật nhẹ, hạ trọng tâm rồi hồi thăng bằng. Các quỹ đạo mô phỏng khớp ở 24, 30, 45, 60, 90, 120 và 144 Hz.',
  '- Cánh có khớp, đuôi đổi hướng khi chạy. Cờ và lá nhận sóng xung kích trễ theo khoảng cách. Mảnh vỡ kế thừa một phần vận tốc quái, nảy và trượt tới khi dừng. Nội suy vị trí quái giữa hai bước mô phỏng.',
  '- Sửa tình trạng máy có cảm ứng chạy nhầm cấu hình di động. So sánh cùng màn cảm ứng 844 × 390 khi đứng yên, hình học giảm từ '+format(stats.originalTris)+' xuống '+format(stats.currentTris)+' tam giác. Sân quang dùng '+stats.idle+' draw call. Từng chiêu tăng tối đa +'+stats.peak+' trong phép đo của sân.','',
  '### Tốc độ khi đánh liên tiếp trong mưa','',
  '| Chế độ | Độ phân giải | FPS TB | P95 (ms) | Khung chậm nhất (ms) | Số khung trên 33,4 ms |',
  '|---|---|---:|---:|---:|---:|',
  ...stats.perf.map(s=>'| '+[{desktop:'Vừa',low:'Thấp',touch:'Giả lập cảm ứng',cpu4:'Giảm tốc CPU 4 lần'}[s.mode],s.buffer.join(' × '),format(s.fps),format(s.p95),format(s.max),s.over33+' / '+s.frames].join(' | ')+' |'),'',
  'Ở cấu hình thấp, 3D có độ phân giải tối đa theo thiết lập của thiết bị. Khi tốc độ giảm kéo dài, bộ điều khiển hạ tỷ lệ mỗi chiều tới 63% và giữ chữ ở độ phân giải gốc. Bản mức vừa chạy đúng hồ sơ PC nên số tam giác tăng so với lần nhận nhầm PC thành màn cảm ứng.','',
  '## Chưa làm được','',
  '- Còn khựng khi giả lập CPU chậm, xem số khung vượt 33,4 ms trong bảng. Chưa đo GPU tích hợp yếu, máy Android hoặc iPhone thật. Bài giảm tốc CPU vẫn dùng RTX 3060 Ti. Kết quả FPS trên máy tính là số đo ngắn khi chơi dưới mưa, không gồm lúc khởi động.',
  '- Chưa đạt độ chân thực như phim. Lông thú, lông cánh, giáp và bóng chân dùng hình học và shader giản lược. Mái, vách và núi vẫn có thể lộ cạnh ở góc gần. Chưa dựng lại toàn bộ nhà trong làng.',
  '- Quái dùng thể tích va chạm đơn giản. Các đòn dùng vùng đánh, chưa va chạm từng ngón, lưỡi đao hoặc mắt xích. Mưa ảnh hưởng độ trượt của quái, chưa mô phỏng nước chảy, quần áo thấm nước, gãy cây hay phá công trình. Tán lá và cờ uốn theo hàm sóng.',
  '- Một số chiêu còn chung màu, tư thế và đường chuyển động. Vệt sáng có thể che quái khi đánh dồn. Sát thương từng trận có thể đổi vì quái bị hất ra ngoài vùng đánh. Đã dừng ở vòng 3/3.','',
  '## Danh sách các chiêu đổi hình chính','',
  '| Môn | Phím | Chiêu và ảnh 8 khung | vfx | Chuyển động chính |','|---|---|---|---|---|',...snippets,''
];
writeFileSync(dir+'bao-cao.md',markdown.join('\n'));
writeFileSync(dir+'summary.json',JSON.stringify(stats,null,2));
const doc=readFileSync('tests/round-gallery.html','utf8');
writeFileSync(dir+'index.html',doc.replace('/*REPORT*/null',()=>JSON.stringify(stats).replaceAll('<','\\u003c')));
console.log({...stats,classes:classes.length,physics:'physics.json'});
