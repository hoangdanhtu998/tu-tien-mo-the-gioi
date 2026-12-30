// Run after arena-rules, arena, arena-perf and spell-video for both screen types.
import { readFileSync,writeFileSync,existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { SECTS } from '../src/data/sects.js';
import { shapes,RULES } from '../src/arena/rules.js';

const root='proof/arena/';
const json=path=>JSON.parse(readFileSync(root+path+'.json','utf8'));
const stats=[...json('perf'),...json('perf-cpu4')],play=json('play'),combat=json('rules');
const {idle,every}=play.desktop;
assert.equal(every.covered,172);
const lines=[
  '# Đài Vọng Nguyệt · Kết quả thử chiêu','',
  '[Video 7 chiêu](../video/dau-truong.mp4) · [Ảnh dọc](portrait-ready.jpg) · [Giao đấu cảm ứng](touch-fight.jpg) · [Danh sách điểm yếu từng chiêu](../spells/bao-cao.md) · [Hướng dẫn](../../docs/dau-truong.md)','',
  '## Hiệu năng','',
  'Bản build chạy cục bộ trên Edge không mở cửa sổ, WebGL2 qua D3D11, NVIDIA RTX 3060 Ti. Đo 10 lần tung chiêu liên tục trong mưa sau một lần thử Thổ Bật. Mỗi lần cách nhau khoảng 0,78 giây. Cột P95 cho biết 95% số khung có thời gian không vượt mức ghi trong bảng. Khoảng khung hình lấy từ đồng hồ game, gồm cả khung chậm. Dữ liệu không đo độ trễ tới màn hình vật lý.','',
  '| Chế độ | Khung vẽ cuối | FPS TB | P95 (ms) | Chậm nhất (ms) | Khung >33,4 ms | Đỉnh thêm lúc đánh nối |',
  '|---|---|---:|---:|---:|---:|---:|'
];
const modes=['Vừa','Thấp','Cảm ứng giả lập, thấp','Thấp, CPU giả lập chậm 4 lần'];
for(const [i,s] of stats.entries()){
  lines.push('| '+[modes[i],s.buffer.join(' × '),s.fps,s.p95,s.max,s.over33+'/'+s.frames,'+'+s.peak].join(' | ')+' |');
}
lines.push('','[Dữ liệu đo](perf.json) · [Giới hạn CPU](perf-cpu4.json) · [Lượt trước khi biên dịch sẵn](perf-before.json) · [Thử giao diện](play.json) · [Diễn biến trận](motion.json) · [Mô phỏng từng chiêu](rules.json)','',
  'Các lượt chạy khác nhau có thể hưởng lợi từ bộ nhớ đệm của trình điều khiển. Máy giả lập cảm ứng vẫn dùng cùng GPU với máy tính. Cần đo trên máy cấu hình yếu và điện thoại thật để kết luận về độ mượt trên các thiết bị đó.','',
  'Sân khi đứng yên trời quang dùng '+idle.calls+' draw call. Khi mở mưa và thử từng chiêu ở mốc 0,96 giây, cả cảnh đạt tối đa '+every.calls+' draw call, phần chiêu tăng tối đa +'+every.extra+'. Số tam giác cao nhất trong phép thử này là '+every.triangles+'.','',
  '## Ba thời điểm của Thổ Bật','',
  '- [0,2 giây](film-0-12.jpg) · Khung xanh mọc sát chân Nham vệ. Chưa mất máu.',
  '- [0,8 giây](film-0-30.jpg) · Đá dâng thành chùm, Nham vệ bị hất lên và còn 297/320 máu.',
  '- [1,6 giây](film-0-54.jpg) · Nham vệ đã đáp, còn choáng. Vân đá nâu và vết nứt sáng vẫn bám tại chỗ.','',
  '## Tác động theo môn','',
  'Mỗi lượt mô phỏng bắt đầu lại với 99/160 máu để đo cả hồi phục. Hướng đánh thẳng từ vị trí xuất phát. Sát thương là tổng máu ba quái mất trong 2,2 giây, có thể gồm nhiều mục tiêu và một phần sát thương theo thời gian. Số lần trúng đếm tiếp xúc trực tiếp. Máu và khiên là giá trị còn lại của nhân vật. Quay lưng và đánh ra ngoài vòng không gây sát thương cho quái.','',
  'Hai cột cuối là mức tăng draw call lớn nhất qua 8 khung trong bài thử từng chiêu ngoài làng. Bấm số để mở ảnh. Ngân sách lần lượt là +45 và +20.','');
let total=0;
for(const {name,id} of SECTS){
  const map=mode=>new Map(json('../spells/'+mode+'/'+id).map(r=>[r.vfx,Math.max(...r.calls)]));
  const pc=map('desktop'),touch=map('touch');
  lines.push('### '+name,'','[Xem cả môn qua tám mốc](../spells/desktop/'+id+'-review.jpg)','',
    '| Phím | Chiêu | vfx | Vùng | Phản ứng | Trúng | Sát thương | Máu / Khiên | PC | Chạm |',
    '|---|---|---|---|---|---:|---:|---:|---:|---:|');
  for(const r of combat.filter(x=>x.id===id)){
    const key=r.vfx;
    const link=(mode,n)=>{
      const path='../spells/'+mode+'/'+key+'.png';
      assert(n>0&&n<=(mode==='desktop'?45:20)&&existsSync(root+path));
      return '[+'+n+']('+path+')';
    };
    lines.push('| '+[RULES[key].move.seq,r.move,key,shapes[r.form],r.reaction,r.hits,r.damage,r.health+' / '+r.shield,
      link('desktop',pc.get(key)),link('touch',touch.get(key))].join(' | ')+' |');
    total++;
  }
  lines.push('');
}
assert.equal(total,172);
writeFileSync(root+'bao-cao.md',lines.join('\n'));
console.log('PASS',total,'combat rows with linked measurements');
