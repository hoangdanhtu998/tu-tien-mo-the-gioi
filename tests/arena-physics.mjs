// Controlled steps use the same clock and collision kernel as live play.
import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync} from 'node:fs';
import {makeBattle,spawnPoint} from '../src/arena/battle.js';
import {ARENA as A} from '../src/timing.js';
import {RING} from '../src/arena/rules.js';

function run(hz,scenario,wet=0,mass=1){
  const hero=spawnPoint(),events=[];
  const sim=makeBattle(hero,(type,e)=>events.push([type,e.t]));
  const [m,b,c]=sim.state.mobs;
  m.mass=mass;m.still=b.still=c.still=12;
  if(scenario==='transfer'){
    m.z=0;b.z=0;m.x=0;b.x=m.r+b.r+.03;
    m.vx=5;b.mass=2;
  }else if(scenario==='slide'){
    m.vx=7;m.vz=0;
  }else if(scenario==='edge'){
    m.x=RING-m.r-.02;m.vx=9;
  }else sim.attack('tho',0);
  const start=m.z,history=[];
  let count=0,apex=0,bounced=false,landed=false;
  for(let frame=1;frame<=hz*3;frame++){
    const t=frame/hz;
    while((count+1)*A.step<=t+1e-9){
      sim.tick(++count*A.step,wet);
      for(const v of sim.state.mobs){
        assert(Number.isFinite(v.x+v.y+v.z+v.lean+v.tilt));
        assert(v.y>=0&&Math.hypot(v.x,v.z)<=RING-v.r+1e-6);
      }
      if(scenario==='edge'&&count===1)assert(m.vx<0&&sim.state.total===7);
      if(scenario==='transfer'&&count===1){
        assert(b.vx>0&&m.vx<b.vx);
        const momentum=m.vx+2*b.vx;
        assert(Math.abs(momentum-5*Math.exp(-A.groundDrag*A.step))<1e-6);
        assert(m.vx**2+2*b.vx**2<25);
      }
      if(m.landed)landed=true;
      if(landed&&m.vy>0)bounced=true;
      apex=Math.max(apex,m.y);
      history.push([m.x,m.y,m.z,m.face,m.vy,m.tilt,m.lean,m.hp,sim.state.total]);
    }
  }
  assert.equal(count,180);
  if(scenario==='lift'){
    assert(bounced&&events.filter(([k])=>k==='land').length===1&&m.y===0);
    assert(Math.abs(m.tilt)+Math.abs(m.lean)<.001);
  }
  return {history,summary:{apex,x:m.x,z:m.z-start,damage:sim.state.total,bounced}};
}
const summary={};
for(const scenario of ['lift','slide','transfer','edge']){
  const base=run(60,scenario);
  for(const hz of [24,30,45,90,120,144])assert.deepEqual(run(hz,scenario).history,base.history);
  summary[scenario]=base.summary;
}
summary.wet=run(60,'slide',1).summary;
summary.light=run(60,'lift',0,.88).summary;
summary.heavy=run(60,'lift',0,1.22).summary;
assert(summary.wet.x>summary.slide.x);
assert(summary.light.apex>summary.heavy.apex);
mkdirSync('proof/round-2',{recursive:true});
writeFileSync('proof/round-2/physics.json',JSON.stringify(summary,null,2));
console.log('PASS fixed steps 24/30/45/60/90/120/144 Hz, impact, mass, momentum, edge and wet ground',summary);
