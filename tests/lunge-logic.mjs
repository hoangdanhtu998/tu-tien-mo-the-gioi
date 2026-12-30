import assert from 'node:assert/strict';
import { RULES } from '../src/arena/rules.js';
import { makeLunge,advanceLunge } from '../src/combat/locomotion.js';
import { sampleLunge } from '../src/player/lunge-pose.js';
import { ARENA } from '../src/timing.js';
import { makeBattle,spawnPoint } from '../src/arena/battle.js';

const aim={dx:0,dz:1};
const rules=Object.values(RULES).filter(r=>makeLunge(r,aim,0));
assert(rules.length>0);
for(const r of rules){
  const l=makeLunge(r,aim,0),p={x:0,z:0};
  assert.equal(sampleLunge(l,-1,0),null);
  for(let i=0;i<=Math.ceil((l.hit+ARENA.step)/ARENA.step);i++)advanceLunge(p,l,i*ARENA.step,[],20);
  assert(Math.abs(p.z-l.distance)<1e-8);assert.equal(p.x,0);
  assert.equal(sampleLunge(l,l.hit+1,0),null);
  const blocked=makeLunge(r,aim,0),b={x:0,z:0};
  for(let i=0;i<=60;i++)advanceLunge(b,blocked,i*ARENA.step,[{x:0,z:.85,r:.3,hp:1,y:0}],20);
  assert(blocked.blocked&&b.z<=.196);const z=b.z;
  advanceLunge(b,blocked,2,[],20);assert.equal(b.z,z);
  const edge=makeLunge(r,aim,0),e={x:0,z:19.8};
  advanceLunge(e,edge,edge.hit,[],20);assert(e.z<=20+1e-8&&edge.blocked);
  const cancel=makeLunge(r,aim,0),c={x:0,z:0};cancel.cancelled=true;
  advanceLunge(c,cancel,cancel.hit,[],20);assert.equal(c.z,0);assert.equal(sampleLunge(cancel,0,0),null);
}
for(const r of rules){
  const p=spawnPoint(),events=[],battle=makeBattle(p,(kind)=>events.push(kind));
  for(const m of battle.state.mobs){m.x=8;m.z=8;m.still=100;}
  const cast=battle.attack(r.move.vfx,0);
  assert(cast?.lunge);
  const origin={x:p.x,z:p.z};
  for(let i=1;i<=Math.ceil(cast.hit/ARENA.step)+1;i++)battle.tick(i*ARENA.step);
  assert(cast.lunge.done>0);
  assert(Math.hypot(p.x-origin.x,p.z-origin.z)>0);
  assert.equal(cast.aim.ox,origin.x);assert.equal(cast.aim.oz,origin.z);
  battle.restart();const next=battle.attack(r.move.vfx,0);assert(next?.lunge);
  assert(battle.dodge(Math.PI));assert(next.lunge.cancelled);assert.equal(battle.lunge,null);
  assert.equal(events.filter(x=>x==='evade').length,1);
}
console.log(`PASS ${rules.length} movement skills, travel, collision, boundary, cancel`);
