import {openHarness} from './harness.mjs';
import assert from 'node:assert/strict';
import {writeFileSync, mkdirSync} from 'node:fs';
const h=await openHarness({port:5268}),errors=[],data=[];
const root=process.argv[2]??'proof/round-3/motion';
mkdirSync(root,{recursive:true});
try{
  for(const mobile of [false,true]){
    const tag=mobile?'touch':'desktop';
    const p=await h.browser.newPage({viewport:mobile?{width:844,height:390}:{width:1280,height:720},isMobile:mobile,hasTouch:mobile});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500));});
    await p.goto(h.base+'?arena&hold&probe&p=tho&weather=rain&q='+(mobile?'low':'medium'));
    await p.waitForFunction(()=>window.__arena?.world);
    await p.evaluate(()=>{const a=window.__arena;a.frame(2);a.cast('hoa-dao-o-ulo');});
    for(const f of [11,13,16,20,25,36]){
      data.push(await p.evaluate(({tag,f})=>{
        const a=window.__arena;a.frame(2+f/30);
        return {tag,f,hp:a.battle.state.mobs[0].hp,fx:a.pass.status.calls,...window.__info};
      },{tag,f}));
      await p.screenshot({type:'jpeg',quality:96,path:root+'/'+tag+'-fire-'+f+'.jpg'});
    }
    assert(data.at(-1).hp<320);
    await p.close();
  }
  writeFileSync(root+'/fire.json',JSON.stringify(data,null,2));assert.deepEqual(errors,[]);
  console.log('PASS fire in rain',data.map(v=>v.hp));
}finally{await h.close();}
