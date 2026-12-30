import {strict as assert} from 'node:assert';
import {RULES} from '../src/arena/rules.js';
import {makeBattle,spawnPoint} from '../src/arena/battle.js';
import {cues} from '../src/arena/foley.js';
import {newPose,stride} from '../src/player/gait.js';
import {makeCastPose} from '../src/player/cast-pose.js';
import {performanceFor,registerContact} from '../src/combat/performance.js';
import {scoreTime,ARENA as A,THUNDER} from '../src/timing.js';
import {SPELLS} from '../src/fx/spells.js';
import * as T from 'three';
const tracks=new Set(),names=new Set(),paths=new Set(),keys=new Set();
const cast=makeCastPose(),pose=newPose(),scene=new T.Scene();
const check=(vfx,t)=>{
  const dip=cast.prepare(t,0,false);
  stride(pose,{v:0,t:0,phase:0},()=>0,dip);cast.apply(pose,0);
  const q=pose.turn.flatMap(b=>b.toArray()).concat(pose.lift,cast.wind);
  assert(q.every(Number.isFinite),vfx+' bad pose at '+t);
  return q.map(x=>Math.round(x*1e6));
};
let missed=0,steps=0,contacts=0,worst=0;
for(const [key,r] of Object.entries(RULES)){
 const a=performanceFor(r);
 if(!a){assert.equal(key,THUNDER.id);continue;}
 const {score:s,timing:m}=a;
 assert.equal(s.school,r.id);assert.equal(s.keys.length,r.hits+1,key);
 assert(m.launch-m.lock>=.05&&m.launch-m.lock<=.11);
 cast.reset();cast.trigger(r.move,'',0,a);
 const hold=check(key,m.lock+.00001);
 assert.deepEqual(check(key,m.launch-.00001),hold,key+' hold');
 const hit=m.dates.map(d=>check(key,d));
 const id=JSON.stringify([hold,...hit]);
 assert(!tracks.has(id),key);tracks.add(id);paths.add(s.path);keys.add(s.keys.join(' '));
 names.add(r.id);
 assert.notDeepEqual(hold,hit[0],key);
 const replay=check(key,m.last);
 for(const t of m.dates)for(let i=-3;i<6;i++)check(key,t+i*A.step);
 assert.deepEqual(replay,check(key,m.last));
 cast.trigger(RULES[THUNDER.id].move,'',m.last,[]);
 check(THUNDER.id,m.last+.32);
 // Actual simulation for out-of-range or immune targets, including both gravity wells.
 for(const immune of [true,false]){
   let count=0;
   const sim=makeBattle(spawnPoint(),(type,ev)=>{if(type==='hurt')count++});
   for(const mob of sim.state.mobs){
     if(immune)mob.immune=9;
     else {mob.x=mob.index-1;mob.z=9.6;}
     mob.still=7;
   }
   sim.attack(key,Math.PI,0);
   for(let i=1;i<=Math.ceil(m.last/A.step)+1;i++)sim.tick(i*A.step);
   assert.equal(count,0,key+(immune?' immune':' range'));
   missed++;
 }
 const snd=[];
 const play=(...e)=>snd.push(e);
 cues('cast',{rule:r,t:0},play);assert.equal(snd.length,1+r.hits,key+' cast audio');
 assert(snd.every(([k,t,g,p])=>k&&t>=0&&g>0&&p>0),key);
 snd.length=0;cues('impact',{rule:r,t:m.dates[0]},play);
 if(r.area!=='S')assert.equal(snd.length,0,key+' missed');
 const aim={x:0,z:3,dx:0,dz:1,ox:0,oz:0,face:0,reach:3};
 for(const [i,date] of m.dates.entries()){
   steps++;
   assert.equal(scoreTime(date+.012,a),date+.012,key);
   if(r.area==='S')continue;
   for(let j=0;j<3;j++){
     const fresh=registerContact(a,{t:0,aim},i,{x:j-1,y:0,z:3,height:2,r:.47},date);
     assert.equal(fresh,j===0,key);contacts+=Number(fresh);
   }
   assert(Math.abs(scoreTime(date+.012,a)-date)<1e-8,key);
 }
 for(const low of [false,true]){
   scene.userData.small=low;
   const fx=SPELLS[r.id].make({x:0,y:0,z:key==='tho'?3:0,move:r.move,aim,action:a},scene,0);
   for(let i=0;i<=Math.ceil(r.timing.life/A.step);i++){
    const t=i*A.step;
    assert.equal(fx.update(t),t<r.timing.life,key);
    scene.traverse(o=>{
      const attr=o.geometry?.attributes.brush;
      if(!attr)return;
      const a=o.geometry.attributes.position,n=a.updateRanges[0]?.count||0;
      worst=Math.max(worst,n/a.array.length);
      for(let j=0;j<n;j++)assert(Number.isFinite(a.array[j]),key+' strip');
    });
   }
   fx.dispose();assert.equal(scene.children.length,0,key);
 }
}
assert.equal(tracks.size,178);assert.equal(keys.size,178);assert(worst<1);
console.log({tracks:tracks.size,paths:paths.size,keys:keys.size,schools:names.size,missed,steps,contacts,worst});
