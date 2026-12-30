// node tests/score-preview.mjs final 'cu-kiem-mon|that-huyen-mon' both
// Eight deterministic gameplay renders, same clock per build, HUD sampled separately.
import { ARENA } from '../src/timing.js';
import { openHarness } from './harness.mjs';
import { RULES } from '../src/arena/rules.js';
import { writeFileSync, mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';
const [folder='final',pick='.',profile='both',live]=process.argv.slice(2);
assert(/^[a-zA-Z0-9_-]+$/.test(folder));
assert(['pc','touch','both'].includes(profile));
const out='proof/score/'+folder;
const list=Object.keys(RULES).filter(k=>new RegExp(pick).test(k));
assert(list.length,'No matching spell');
const harness=await openHarness({port:5291}),errors=[];
const schools=[...new Set(list.map(k=>RULES[k].id))].sort((a,b)=>(b==='cu-kiem-mon')-(a==='cu-kiem-mon'));
try{
 for(const mobile of profile==='pc'?[false]:profile==='touch'?[true]:[false,true]){
  const mode=mobile?'touch':'pc',path=out+'/'+mode;
  mkdirSync(path,{recursive:true});
  const p=await harness.browser.newPage({viewport:mobile?{width:390,height:844}:{width:1600,height:900},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile});
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|INVALID_OPERATION/.test(m.text()))errors.push(m.text().slice(0,460))});
  await p.goto((live||harness.base)+'?arena&probe&hold&p=loi&q='+(mobile?'low&bloom=0':'medium')+'&weather=clear');
  await p.waitForFunction(()=>window.__arena);await p.evaluate(()=>document.fonts.ready);
  const records=[];
  for(const school of schools){
   for(const key of list.filter(k=>RULES[k].id===school)){
    const r=RULES[key],result=await p.evaluate(({key,mobile,nextHit,step})=>{
     const a=window.__arena,s=a.battle.state;
     a.reset(false);
     const baseTime=s.t+1.25;
     a.frame(baseTime+.000001);
     const base=window.__info.calls;
     a.cast(key);
     const c=s.casts[0],r=c.rule,t=r.timing,start=c.t;
     const hit=i=>Math.ceil((t.hit+nextHit*i-1e-7)/step)*step;
     const last=hit(r.hits-1);
     const ages=[t.build*.66,t.hit*.63,hit(0)-.034,hit(0)+.00001,
       r.hits>1?hit(1):hit(0)+.083,r.hits>2?hit(2):last+.15,
       r.hits>3?last:last+.333,Math.min(t.life-.16,last+.683)];
     const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
     const width=mobile?184:416,height=mobile?398:234;
     sheet.width=4*width;sheet.height=height*2;
     const row=[],cv=a.world.renderer.domElement;
     for(let j=0;j<8;j++){
       a.frame(start+ages[j]+.000002);
       ctx.drawImage(cv,j%4*width,Math.floor(j/4)*height,width,height);
       const labels=[...document.querySelectorAll('.enemy:not([hidden]),.number:not([hidden])')].map(el=>el.getBoundingClientRect());
       const clash=labels.some((l,i)=>labels.slice(i+1).some(b=>l.right>b.left&&l.left<b.right&&l.bottom>b.top&&l.top<b.bottom));
       row.push({age:+(s.t-start).toFixed(4),damage:s.total,calls:window.__info.calls,fx:a.pass.status.calls,clash,bloom:a.pass.status.bloom});
     }
     const audio=a.sound.trace.map(k=>[k.key,+(k.frame-start).toFixed(3)]);
     a.frame(start+t.life+.3);
     return {key,name:r.move.name,base,row,extra:Math.max(...row.map(f=>f.calls))-base,fx:Math.max(...row.map(f=>f.fx)),audio,
       disposed:!a.effects.length&&!a.pass.scene.children.length, sheet:sheet.toDataURL('image/jpeg',.91).split(',')[1]};
    },{key,mobile,nextHit:ARENA.nextHit,step:ARENA.step});
    writeFileSync(path+'/'+key+'.jpg',Buffer.from(result.sheet,'base64'));delete result.sheet;
    records.push(result);
    assert(result.disposed,key);assert(result.extra<=(mobile?20:45),key);if(errors.length)throw Error(errors[0]);
    if(['cu-kiem-mon-jklo','that-huyen-mon-ijklo','hoa-dao-o-ulo','thanh-hu-mon-uo','yem-nguyet-tong-ljj','ma-diem-mon-jklo'].includes(key)){
      await p.evaluate(({key,h})=>{const a=window.__arena;a.reset(false);a.frame(a.battle.state.t+1.25);a.cast(key);a.frame(a.battle.state.t+h+.165);},{key,h:r.timing.hit});
      await p.screenshot({path:path+'/'+key+'-hud.jpg',quality:92});
    }
   }
   writeFileSync(out+'/'+mode+'.json',JSON.stringify({records,errors},null,1));
   console.log(mode,school,records.length,Math.max(...records.map(r=>r.extra)));
  }
  await p.close();
 }
 assert.deepEqual(errors,[]);
}finally{await harness.close()}
