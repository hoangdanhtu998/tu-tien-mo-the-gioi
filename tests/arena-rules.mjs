import { strict as assert } from 'node:assert';
import { mkdirSync,writeFileSync } from 'node:fs';
import { RULES,dist,acquire,RING } from '../src/arena/rules.js';
import { makeBattle,spawnPoint } from '../src/arena/battle.js';
import { ARENA as A } from '../src/timing.js';

const p=spawnPoint(),events=[];
const b=makeBattle(p,(kind,e)=>events.push([kind,e.t,e.amount??0]));
const s=b.state;
let tick=0;
function reset(duel=false){b.restart(duel);events.length=tick=0;}
function advance(t){while(tick<Math.floor(t/A.step+1e-6))b.tick(++tick*A.step);}
function run(vfx,yaw=0){
  const c=b.attack(vfx,yaw);
  assert(c,vfx);return c;
}
const rows=[];
for(const [id,r] of Object.entries(RULES)){
  reset();p.hp=99;
  const c=run(id);
  assert(!b.attack(id,0));
  advance(c.hit-.0001);assert.equal(s.total,0,id);
  advance(2.2);
  if(r.area==='S'){assert.equal(s.total,0);assert(p.shield>0||p.hp>99);}
  else assert(s.total>0&&c.contacts>0,id);
  for(const m of s.mobs)assert([m.x,m.y,m.z,m.hp].every(Number.isFinite)&&m.y>=0&&Math.hypot(m.x,m.z)<=RING-m.r+1e-4);
  rows.push({id:r.id,move:r.move.name,vfx:id,form:r.area,reaction:r.label,range:r.range,radius:r.radius,hits:c.contacts,damage:s.total,shield:p.shield,health:p.hp});
  reset();p.z=-9.7;run(id,Math.PI);advance(3);
  assert.equal(s.total,0,'Miss caused damage '+id);
}
import { MOVES } from '../src/combat/moves.js';
assert.equal(rows.length,Object.values(MOVES).flat().length);
reset();run('tho');advance(.8);assert(s.mobs[0].y>1.65);advance(2);assert.equal(s.mobs[0].y,0);
assert(events.some(([k])=>k==='land'));
reset();run('thanh-hu-mon-lk');advance(.88);assert(s.mobs[0].ice>2);advance(3);assert(s.mobs[0].ice<s.t);
reset();const well=run('ma-diem-mon-jklo');const old=dist(s.mobs[2],well.aim);
advance(1.46);assert(s.mobs.every(m=>m.pull&&m.y>1));assert(dist(s.mobs[2],well.aim)<old*.55);advance(3);assert(s.mobs.every(m=>!m.pull&&!m.y));
reset();run('cu-kiem-mon-jjj');advance(1);assert.equal(events.filter(([k])=>k==='hurt').length,3);
reset();s.mobs[0].hp=5;run('tho');advance(1);assert.equal(s.kills,1);advance(4);assert.equal(s.mobs[0].hp,s.mobs[0].max);
reset();const dodgeX=p.x;assert(b.dodge(1.57));assert(!b.dodge(1.57));advance(.28);assert(p.x>dodgeX+1.8);
reset(true);advance(45);assert.equal(s.result,'Bại trận');assert.equal(p.hp,0);
reset(true);for(let i=0;i<24&&!s.result;i++){
  const target=s.mobs.find(m=>m.hp>0);run('ma-diem-mon-jklo',Math.atan2(target.x-p.x,target.z-p.z));advance(i+1);
}
assert.equal(s.result,'Thắng trận');
reset(true);assert.equal(p.hp,p.max);assert(!s.total&&!s.result&&!s.kills);
assert.equal(acquire(p,0,s.mobs,1).index,1);
mkdirSync('proof/arena',{recursive:true});
writeFileSync('proof/arena/rules.json',JSON.stringify(rows,null,2));
console.log('PASS '+rows.length+' casts and misses, delayed impact, status, respawn, evade, victory, defeat and reset');

