// Mẫu độc lập. Đầu vào của từng bước là danh sách tiếp xúc sau khi quét.
// Chạy từ thư mục dự án bằng node docs/ue5-60fps/xac-nhan.mjs
import assert from 'node:assert/strict';
import {RULES} from '../../src/arena/rules.js';
import {ARENA} from '../../src/timing.js';
import {makeBattle,spawnPoint} from '../../src/arena/battle.js';

const uid=m=>m.id+'/'+m.generation;
const compare=(a,b)=>a.toi-b.toi || a.id-b.id || a.body-b.body;
export function castState(castId,policy,rule){
  assert(['ConfirmChain','Once','PerPulse'].includes(policy));
  if(policy==='Once')assert.equal(rule.hits,1);
  return {castId,policy,rule,roster:null,paid:new Set()};
}
// Mỗi hit index chỉ vào đây sau khi đã gom đủ socket và substep của cửa sổ.
// actor.id ổn định trong trận. Tăng generation mỗi lần hồi sinh.
export function confirm(c,i,contacts,actors){
  assert(Number.isInteger(i)&&i>=0&&i<c.rule.hits);
  const live=new Map(actors.filter(a=>a.hp>0).map(a=>[uid(a),a]));
  const unique=new Map();
  for(const h of [...contacts].sort(compare)){
    const key=uid(h);
    if(live.has(key)&&!h.blocked&&!unique.has(key))unique.set(key,{...h});
  }
  if(c.policy==='ConfirmChain'&&i===0&&c.roster===null)c.roster=[...unique.values()];
  if(c.policy==='ConfirmChain')assert(c.roster!==null,'Phải xử lý nhịp đầu trước');
  const out=[];
  for(const h of c.roster??unique.values()){
    const id=uid(h),a=live.get(id),payment=[c.castId,i,id].join(':');
    if(!a||c.paid.has(payment))continue;
    c.paid.add(payment);
    if(a.immune)continue; // miễn nhiễm tại nhịp trả sát thương tiêu thụ nhịp này
    // Đây là sát thương cơ bản. Muốn đổi giáp, xét một lần khi khóa hoặc ở mỗi xung theo thiết kế.
    const d=c.rule.damage,n=c.rule.hits;
    const amount=Math.round((i+1)*d/n)-Math.round(i*d/n);
    out.push(Object.freeze({target:id,body:h.body,amount,last:i===n-1}));
  }
  return out;
}
function test(){
  const r=RULES['cu-kiem-mon-jjj'];
  // Tạo cùng tình huống trong bản Three.js, ép mục tiêu ra xa giữa hai nhịp.
  const current=makeBattle(spawnPoint());current.restart();
  const m=current.state.mobs[1];m.x=0;m.z=-2.45;
  const c=current.attack(r.move.vfx,0,1),hp=m.hp;
  for(let k=1;k*ARENA.step<1;k++){
    current.tick(k*ARENA.step);
    if(c.step>0){m.x=8;m.z=0;}
  }
  const observed=hp-m.hp;
  const actor={id:1,generation:1,hp:210},a=[actor],h={id:1,generation:1,body:6,toi:.71};
  const hits=[h,{...h,body:1,toi:.33},{...h,body:2,toi:.33}];
  const chain=castState(10,'ConfirmChain',r),first=confirm(chain,0,hits,a);
  assert.equal(first.length,1);assert.equal(first[0].body,1);
  assert.equal(confirm(chain,0,[h],a).length,0);
  const result=[...first,...confirm(chain,1,[],a),...confirm(chain,2,[],a)];
  assert.equal(result.reduce((s,x)=>s+x.amount,0),r.damage);
  const empty=castState(11,'ConfirmChain',r);
  assert.deepEqual(confirm(empty,0,[],a),[]);
  assert.deepEqual(confirm(empty,1,hits,a),[]);
  const pulse=castState(12,'PerPulse',r);
  assert.equal(confirm(pulse,0,hits,a).length,1);assert.deepEqual(confirm(pulse,1,[],a),[]);
  assert.equal(confirm(pulse,2,hits,a).length,1);
  const fresh=castState(13,'ConfirmChain',r);
  confirm(fresh,0,hits,a);
  assert.deepEqual(confirm(fresh,1,[],[{...actor,generation:2}]),[]);
  assert.deepEqual(confirm(fresh,2,[],[{...actor,hp:0}]),[]);
  const other={...actor,id:2},swing=castState(14,'Once',RULES.tho);
  const withOther=[...hits,{...h,id:2}];
  assert.deepEqual(confirm(swing,0,withOther,[actor,other]),confirm(castState(14,'Once',RULES.tho),0,withOther.reverse(),[other,actor]));
  assert.deepEqual(confirm(castState(15,'Once',RULES.tho),0,[{...h,blocked:true}],a),[]);
  const immune=castState(16,'Once',RULES.tho);
  assert.deepEqual(confirm(immune,0,hits,[{...actor,immune:true}]),[]);
  assert.deepEqual(confirm(immune,0,hits,a),[]);
  console.log('Three.js',observed,'| ConfirmChain',result.map(x=>x.amount),'=',r.damage);
  console.log('PASS duplicate bodies, re-entry, miss, immunity, wall, order, death and respawn');
}
if(process.argv[1] && (await import('node:url')).pathToFileURL(process.argv[1]).href===import.meta.url)test();
