import {openHarness} from './harness.mjs';
import {mkdirSync,writeFileSync} from 'node:fs';
import {ARENA as A} from '../src/timing.js';
import assert from 'node:assert/strict';

const out=process.argv[2];
if(!out)throw new Error('Pass an output directory');
mkdirSync(out,{recursive:true});
const h=await openHarness({port:5278}),errors=[],rows=[];
try{
  const p=await h.browser.newPage({viewport:{width:1152,height:648}});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.goto(h.base+'?arena&hold&probe&p=tho&q=medium&bloom=0');
  await p.waitForFunction(()=>window.__arena?.world);
  let base=1;
  for(const [name,angle] of [['side',Math.PI/2],['back',Math.PI]]){
    await p.evaluate(base=>{const a=window.__arena;a.reset(false);a.frame(base);},base);
    const accepted=await p.evaluate(angle=>window.__arena.battle.dodge(angle),angle);
    assert(accepted);
    const ticks=[2,7,12,20];
    let prior=0;
    for(const tick of ticks){
      const row=await p.evaluate(({base,prior,tick,dt})=>{
        const a=window.__arena;
        for(let k=prior+1;k<=tick;k++)a.frame(base+k*dt);
        const s=a.battle.state.player;
        return {x:s.x,z:s.z,t:a.battle.state.t,calls:window.__info?.calls};
      },{base,prior,tick,dt:A.step});
      rows.push({name,tick,...row});prior=tick;
      await p.screenshot({path:`${out}/${name}-${tick}.jpg`,type:'jpeg',quality:94});
    }
    base+=2;
  }
  assert.equal(errors.length,0,errors.join('\n'));
  writeFileSync(`${out}/frames.json`,JSON.stringify(rows,null,2));
}finally{await h.close();}
