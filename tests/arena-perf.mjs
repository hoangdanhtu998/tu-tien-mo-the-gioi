// Exercise the production bundle, without screenshots during measurement.
import { preview } from 'vite';
import { openHarness } from './harness.mjs';
import { mkdirSync,writeFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const h=await openHarness({port:5225}), errors=[];
const build=await preview({build:{outDir:'output/playwright/build'},
  preview:{host:'127.0.0.1',port:5262,strictPort:true},logLevel:'error'});
const results=[];
const slow=process.argv.includes('--cpu4');
try {
  for(const [mode,q,width,height,dpr] of slow?[['cpu4','low',1280,720,1]]:[
    ['desktop','medium',1600,900,1],['low','low',1280,720,1],['touch','low',844,390,2]
  ]){
    const mobile=mode==='touch';
    const p=await h.browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:mobile,hasTouch:mobile});
    if(slow){
      const devtools=await p.context().newCDPSession(p);
      await devtools.send('Emulation.setCPUThrottlingRate',{rate:4});
    }
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
    await p.goto(build.resolvedUrls.local[0]+'?arena&probe&weather=rain&p=tho&q='+q);
    await p.waitForFunction(()=>window.__arena?.battle.state.t>1);
    assert.equal(await p.evaluate(()=>window.__arena.pass.status.mobile),mobile);
    const advance=async sec=>{
      const now=await p.evaluate(()=>window.__arena.battle.state.t);
      await p.waitForFunction(end=>window.__arena.battle.state.t>=end,now+sec);
    };
    await p.keyboard.press('Digit1');await advance(2.45);
    await p.evaluate(()=>{window.__arena.reset(false);window.__arena.intervals.length=0;});
    const samples=[];
    for(const i of [1,2,3,4,5,3,1,4,2,5]){
      if(mobile)await p.locator('.bar button').nth(i-1).tap();
      else await p.keyboard.press('Digit'+i);
      await advance(.78);
      samples.push(await p.evaluate(()=>({...window.__info,fx:window.__arena.pass.status.calls})));
    }
    const data=await p.evaluate(()=>{
      const {renderer}=window.__arena.world,gl=renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info');
      const ms=window.__arena.intervals.map(t=>t*1000).sort((a,b)=>a-b);
      const sum=ms.reduce((a,b)=>a+b,0);
      const pct=q=>Math.round(ms[Math.floor((ms.length-1)*q)]*100)/100;
      return {frames:ms.length,seconds:sum/1000,fps:Math.round(10000*ms.length/sum)/10,
        median:pct(.5),p95:pct(.95),p99:pct(.99),max:pct(1),over33:ms.filter(x=>x>33.4).length,
        gpu:dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):'unknown',
        buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],damage:window.__arena.battle.state.total};
    });
    const peak=Math.max(...samples.map(x=>x.fx));
    assert(peak>0&&peak<=(mobile?20:45)&&data.damage>0&&data.frames>0);
    assert.deepEqual(errors,[]);
    results.push({mode,q,width,height,dpr,...data,peak,samples});
    console.log(mode,data,peak);await p.close();
  }
  mkdirSync('proof/arena',{recursive:true});
  writeFileSync(slow?'proof/arena/perf-cpu4.json':'proof/arena/perf.json',JSON.stringify(results,null,2));
} finally {
  await h.close(); await build.httpServer.close();
}
