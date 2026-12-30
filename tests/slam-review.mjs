import {openHarness} from './harness.mjs';
import {mkdirSync,writeFileSync} from 'node:fs';
const out=process.argv[2];if(!out)throw Error('Cần thư mục ảnh');
mkdirSync(out,{recursive:true});
const h=await openHarness({port:5295,width:1280,height:720}),errors=[];
try{
  const p=await h.browser.newPage({viewport:{width:1280,height:720}});
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.goto(h.base+'?arena=1&duel&hold&probe&p=thuy-vu&q=medium&bloom=0');
  await p.waitForFunction(()=>window.__arena?.world);
  const at=await p.evaluate(()=>{
    const a=window.__arena;a.reset(true);let wind=null,hit=null,t=0;
    for(let i=1;i<=100;i++){
      t=i*.08;a.frame(t);
      const m=a.battle.state.mobs[0];
      if(m.wind&&m.wind.hit-a.battle.state.t<.28&&wind===null)wind=t;
      if(m.swing>=0){hit=t;break;}
    }
    return {wind,hit};
  });
  if(at.hit===null)throw Error('Nham vệ chưa đánh');
  // Reset the fixed clock by reloading to sample the same encounter exactly.
  const {wind,hit}=at;
  for(const [name,offset] of [['wind',null],['hit',.12],['dust',.45],['marks',1.5]]){
    await p.goto(h.base+'?arena=1&duel&hold&probe&p=thuy-vu&q=medium&bloom=0');
    await p.waitForFunction(()=>window.__arena?.world);
    const info=await p.evaluate(({wind,hit,offset})=>{
      const a=window.__arena;a.reset(true);const end=offset===null?wind:hit+offset;
      for(let t=.08;t<end;t+=.08)a.frame(t);a.frame(end);
      const m=a.battle.state.mobs[0];return {t:end,swing:m.swing,wind:!!m.wind,draw:window.__info};
    },{wind,hit,offset});
    await p.screenshot({path:out+'/'+name+'.jpg',type:'jpeg',quality:95});
    at[name]=info;
  }
  writeFileSync(out+'/results.json',JSON.stringify({at,errors},null,2));
  if(errors.length)throw Error(errors.join('\n'));
}finally{await h.close();}
