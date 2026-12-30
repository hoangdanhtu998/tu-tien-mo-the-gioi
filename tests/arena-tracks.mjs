import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {RULES} from '../src/arena/rules.js';
import {makeBattle,spawnPoint} from '../src/arena/battle.js';
import {STYLES} from '../src/combat/styles.js';
import {ARENA as A,CAST_POSE as P} from '../src/timing.js';
import {makeCastPose} from '../src/player/cast-pose.js';
import {newPose,stride} from '../src/player/gait.js';
import {contact} from '../src/arena/contact.js';
import {fractures} from '../src/arena/blocks.js';
const unique=new Set(),palettes=new Set(),tracks=[];
for(const [vfx,r] of Object.entries(RULES)){
  const style=STYLES[vfx];
  if(r.voidWell){assert.equal(style,undefined);continue;}
  assert.equal(style.beats,r.hits);
  const cast=makeCastPose(),pose=newPose(),t=r.timing;
  cast.trigger(r.move,'',0);
  const sample=age=>{
    const dip=cast.prepare(age,0,false);
    stride(pose,{v:0,t:0,phase:0},()=>0,dip);
    cast.apply(pose,0);
    const values=pose.turn.flatMap(q=>q.toArray()).concat(pose.lift);
    assert(values.every(Number.isFinite),vfx);
    return values.map(x=>Math.round(x*10000));
  };
  assert.deepEqual(sample(t.lock+.001),sample(t.hit-.001),vfx+' hold');
  const keys=[sample(t.build),sample(t.hit+P.strike),sample(t.hit+P.recoil)];
  assert.deepEqual(sample(t.hit+P.strike),keys[1]);
  assert.notDeepEqual(keys[0],keys[1]);
  const k=JSON.stringify(keys);assert(!unique.has(k),vfx);
  unique.add(k);palettes.add(style.body+style.shade+style.core);
  tracks.push({vfx,kind:style.kind,hand:style.hand,chain:style.chain,beats:style.beats,colors:[style.shade,style.body,style.core]});
}
assert.equal(unique.size,177);assert.equal(palettes.size,177);
const log=[],b=makeBattle(spawnPoint(),(k,e)=>{if(k==='hurt')log.push(e.amount);});
function cast(key,after){
  log.length=0;b.restart();
  const [g,w,f]=b.state.mobs;
  g.x=8;g.z=3;f.x=-8;f.z=3;w.x=0;w.z=-2.45;
  for(const m of [g,w,f])m.still=6;
  const c=b.attack(key,0,1);
  const end=c.hit+(c.rule.hits-1)*A.nextHit;
  for(let i=1;i<=Math.ceil(end/A.step)+1;i++){
    const before=c.step;b.tick(i*A.step);
    if(before===0&&c.step===1)after?.(w);
  }
  return log.slice();
}
const combo='cu-kiem-mon-jjj';
const flee=m=>{m.x=8;m.z=0;};
const hits=cast(combo,flee);
assert.deepEqual(hits,[12,11,12]);
assert.deepEqual(cast(combo,m=>{m.birth+=1;}),[12]);
assert.deepEqual(cast(combo,m=>{m.immune=2;}),[12]);
assert.deepEqual(cast(combo,m=>{m.hp=0;m.dead=.5;}),[12]);
assert.equal(cast('ma-diem-mon-llo',flee).length,1);
assert.equal(cast('ma-diem-mon-llo').length,3);
const chainKeys=tracks.filter(a=>a.chain);
assert.equal(chainKeys.length,35);
for(const row of chainKeys)assert.equal(cast(row.vfx,flee).length,row.beats,row.vfx);
b.restart();
const guard=b.state.mobs[0],swing=b.attack(combo,0);
assert(contact(RULES[combo],swing.aim,guard,0)>=0);
guard.y=4;assert.equal(contact(RULES[combo],swing.aim,guard,0),-1);
const wall=fractures();wall.strike({x:3.72,z:9.01},1,1);
assert(wall.times[32]<2);assert(wall.times.slice(0,32).some(x=>x<2));
wall.reset();assert(wall.times.every(x=>x>1e7));
mkdirSync('proof/round-3',{recursive:true});
writeFileSync('proof/round-3/tracks.json',JSON.stringify({hits,tracks},null,2));
console.log('PASS 177 tracks, 177 palettes, 35 locks, pulse recheck, death/immune/respawn, height & reset',hits);
