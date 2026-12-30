// Chỉ xuất hồ sơ thiết kế. Không sửa dữ liệu chiến đấu.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {RULES,shapes} from '../../src/arena/rules.js';
import {SPELLS} from '../../src/fx/spells.js';
import {SECTS} from '../../src/data/sects.js';
import {ARENA} from '../../src/timing.js';
import {Color} from 'three';
const dir=name=>new URL(name,import.meta.url);
const ideas=readFileSync(dir('y-tuong.txt'),'utf8').trim().replaceAll('\r','').split('\n\n');
const locked=new Set(('tan-tu-jk tan-tu-lj tan-tu-kj tan-tu-uk tan-tu-jjk tan-tu-uio hoang-phong-coc-jj hoang-phong-coc-jjk hoang-phong-coc-kk thanh-hu-mon-jj cu-kiem-mon-jj cu-kiem-mon-jjj cu-kiem-mon-lj cu-kiem-mon-uj hoa-dao-o-jj hoa-dao-o-jjj ngu-linh-tong-jj ngu-linh-tong-jjk ngu-linh-tong-ujo yem-nguyet-tong-jj yem-nguyet-tong-uk thien-khuyet-bao-jj that-huyen-mon-jjk that-huyen-mon-klj ma-diem-mon-jj ma-diem-mon-jjk thien-sat-tong-jj thien-sat-tong-jjk thien-sat-tong-klj thien-sat-tong-ljo thien-sat-tong-ijlko huyet-sat-tong-jj huyet-sat-tong-jjk quy-linh-mon-jkl quy-linh-mon-kklo').split(' '));
const special={
 tho:['#49312c','#d68d41','#ffebb6'],
 'thien-khuyet-bao-lko':['#24374a','#829a99','#e2bc78'],
 'hoa-dao-o-ulo':['#51152c','#fe532b','#ffed9d'],
 'cu-kiem-mon-jjj':['#162753','#6dafff','#fcf4ff'],
 'quy-linh-mon-uk':['#092531','#19c592','#e0ffa3'],
 'thanh-hu-mon-lk':['#243354','#65dbea','#f6fdff']
};
function palette(id,i,key){
 if(special[key])return special[key];
 const [base,core]=SPELLS[id].palette;
 const shift=[0,-.027,.039,-.063,.02,-.045,.071,-.012,.055,-.075,.029,-.036,.084,-.052,.009,.061,-.088][i];
 const tint=(hex,k,s,l)=>'#'+new Color(hex).offsetHSL(k,s,l).getHexString();
 return [tint(base,shift-.018,-.15,-.32),tint(base,shift,-.06+.025*(i%3),.034*((i%4)-1)),tint(core,shift*.64,0,-.035*(i%3))];
}
const rows=[],ms=t=>Math.round(1000*t);
for(const chunk of ideas){
 const [id,...lines]=chunk.split('\n'),sect=SECTS.find(s=>s.id===id);
 lines.forEach((line,i)=>{
  const [seq,pose,path,trail]=line.split('|');
  const rule=Object.values(RULES).find(r=>r.id===id&&r.move.seq===seq);
  const {move,area,hits,damage,timing:t,voidWell,label}=rule,key=move.vfx;
  assert((voidWell&&pose==='='&&path==='='&&trail==='=')||(!voidWell&&pose&&path&&trail&&pose!=='='));
  const policy=voidWell?'Keep':area==='S'?'Self':hits===1?'Once':locked.has(key)?'ConfirmChain':'PerPulse';
  const [shade,body,core]=voidWell?['','','']:palette(id,i,key);
  rows.push({Name:key,School:sect.name,Input:seq,Skill:move.name,Volume:shapes[area],Reaction:label,Hits:hits,BaseDamage:damage,
    BuildMs:ms(t.build),HoldStartMs:ms(t.lock),HoldMs:ms(t.hit-t.lock),HitMs:ms(t.hit),IntervalMs:hits>1?ms(ARENA.nextHit):0,LifeMs:ms(t.life),
    ProposedPolicy:policy,Shade:shade,Body:body,Core:core,
    Pose:voidWell?'Giữ nguyên':pose,Path:voidWell?'Giữ nguyên':path,Trail:voidWell?'Giữ nguyên':trail});
 });
}
assert.deepEqual(rows.map(r=>r.Name).sort(),Object.keys(RULES).sort());
assert.equal(rows.length,179);
const authored=rows.filter(r=>r.ProposedPolicy!=='Keep');
assert.equal(authored.length,177);
assert.equal(authored.filter(r=>r.ProposedPolicy==='ConfirmChain').length,locked.size);
for(const k of ['Pose','Path','Trail'])assert.equal(new Set(authored.map(r=>r[k])).size,177,k);
assert.equal(new Set(authored.map(r=>r.Shade+r.Body+r.Core)).size,177);
assert(rows.every(r=>r.HoldMs>=50&&r.HoldMs<=110));
const keys=Object.keys(rows[0]),cell=v=>'"'+String(v).replaceAll('"','""')+'"';
writeFileSync(dir('chieu.csv'),'\ufeff'+[keys,...rows.map(r=>Object.values(r))].map(a=>a.map(cell).join(',')).join('\r\n')+'\r\n');
writeFileSync(dir('du-lieu.js'),'window.moves='+JSON.stringify(rows,null,1)+';\n');
console.log('PASS',rows.length,'rows',Object.fromEntries(['Keep','Once','Self','ConfirmChain','PerPulse'].map(k=>[k,rows.filter(r=>r.ProposedPolicy===k).length])));
