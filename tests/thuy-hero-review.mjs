import {openHarness} from './harness.mjs';
import {mkdirSync,writeFileSync} from 'node:fs';
import {ARENA as A} from '../src/timing.js';
import assert from 'node:assert/strict';
const out=process.argv[2],person=process.argv[3]||'thuy-nam';
if(!out)throw Error('Output directory required');
mkdirSync(out,{recursive:true});
const h=await openHarness({port:5280}),errors=[],rows=[];
try{
  const p=await h.browser.newPage({viewport:{width:1152,height:648}});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.goto(h.base+`?arena&hold&probe&p=${person}&q=medium&bloom=0`);
  await p.waitForFunction(()=>window.__arena?.world);
  let base=1;
  for(const [label,yaw] of [['rear',0],['side',1.05]]){
    await p.evaluate(({base,yaw})=>{const a=window.__arena;a.reset(false);a.me.follow.state.yaw=yaw;a.frame(base);},{base,yaw});
    await p.screenshot({path:`${out}/${label}-idle.jpg`,type:'jpeg',quality:94});
    await p.evaluate(()=>window.__arena.cast('thanh-hu-mon-ik'));
    let prior=0;
    for(const tick of [8,17,19,20,21,22,23,24,26,30,40]){
      const row=await p.evaluate(({base,prior,tick,dt})=>{
        const a=window.__arena;for(let i=prior+1;i<=tick;i++)a.frame(base+i*dt);
        const s=a.battle.state;return {t:s.t,x:s.player.x,z:s.player.z,hp:s.mobs.map(m=>m.hp),calls:window.__info?.calls};
      },{base,prior,tick,dt:A.step});
      rows.push({label,tick,...row});prior=tick;
      await p.screenshot({path:`${out}/${label}-${tick}.jpg`,type:'jpeg',quality:94});
    }
    base+=3;
  }
  assert.equal(errors.length,0,errors.join('\n'));writeFileSync(`${out}/frames.json`,JSON.stringify(rows,null,2));
}finally{await h.close();}
