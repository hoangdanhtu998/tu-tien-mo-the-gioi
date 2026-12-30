import {openHarness} from './harness.mjs';
import {mkdirSync,writeFileSync} from 'node:fs';
import {ARENA,scoreTiming} from '../src/timing.js';
import assert from 'node:assert/strict';

const out=process.argv[2],root=process.argv[3];
if(!out)throw new Error('Pass an output directory');
mkdirSync(out,{recursive:true});
const h=await openHarness({port:5279,...(root?{root}:{})}),errors=[],rows=[];
try{
  const p=await h.browser.newPage({viewport:{width:1152,height:648}});
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.goto(h.base+'?arena&hold&probe&p=tho&q=medium&bloom=0');
  await p.waitForFunction(()=>window.__arena?.world);
  let base=1;
  for(const id of ['cu-kiem-mon-ijk','thanh-hu-mon-ik']){
    const rule=await p.evaluate(({base,id})=>{
      const a=window.__arena;a.reset(false);a.frame(base);a.cast(id);
      const c=a.battle.state.casts.at(-1);if(!c)throw Error('Cast rejected');
      return {timing:c.rule.timing,hits:c.rule.hits,power:c.rule.power};
    },{base,id});
    const timing=scoreTiming(rule),ticks=[0,Math.round(timing.lock/ARENA.step),Math.round(timing.launch/ARENA.step),Math.round(timing.dates[0]/ARENA.step),Math.round((timing.dates[0]+.15)/ARENA.step)];
    let prior=0;
    for(const [index,tick] of ticks.entries()){
      const row=await p.evaluate(({base,prior,tick,dt})=>{
        const a=window.__arena;for(let k=prior+1;k<=tick;k++)a.frame(base+k*dt);
        const s=a.battle.state;return {x:s.player.x,z:s.player.z,t:s.t,hp:s.mobs.map(m=>m.hp),calls:window.__info?.calls};
      },{base,prior,tick,dt:ARENA.step});
      rows.push({id,index,tick,...row});prior=tick;
      await p.screenshot({path:`${out}/${id}-${index}.jpg`,type:'jpeg',quality:94});
    }
    base+=3;
  }
  assert.equal(errors.length,0,errors.join('\n'));writeFileSync(`${out}/frames.json`,JSON.stringify(rows,null,2));
}finally{await h.close();}
