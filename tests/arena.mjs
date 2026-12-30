// node tests/arena.mjs [base-url]  •  input, fixed poses, motion, touch, match and retry
import { openHarness } from './harness.mjs';
import { strict as assert } from 'node:assert';
import { mkdirSync,writeFileSync } from 'node:fs';
import { MOVES } from '../src/combat/moves.js';
const dir='proof/arena/',errors=[],report={};
mkdirSync(dir,{recursive:true});
const h=await openHarness({port:5223});
const base=process.argv[2]||h.base;
async function page(mode,hold){
  const mobile=mode!=='desktop';
  const [width,height]=mode==='desktop'?[1280,720]:mode==='portrait'?[390,844]:[844,390];
  const p=await h.browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1});
  p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|INVALID_OPERATION/.test(m.text()))errors.push(m.text().slice(0,1400));});
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
  await p.goto(base+'?arena&probe&p=tho&q='+(mobile?'low':'medium')+(hold?'&hold':''));
  await p.waitForFunction(()=>window.__arena,null,{timeout:45000});
  return p;
}
const shot=(p,name)=>p.screenshot({path:dir+name+'.jpg',quality:93,type:'jpeg'});
const state=p=>p.evaluate(()=>{
  const {battle,pass,world}=window.__arena,s=battle.state;
  return {t:s.t,total:s.total,player:[s.player.x,s.player.z,s.player.hp],result:s.result,
    mobs:s.mobs.map(m=>[m.hp,m.x,m.y,m.z,m.ice,!!m.pull]),...window.__info,fx:pass.status.calls,
    hud:document.querySelector('.arena .cast-title').textContent};
});
async function test(mode){
  const p=await page(mode,true);
  const button=name=>p.getByRole('button',{name,exact:true});
  const click=async l=>mode==='desktop'?l.click():l.tap();
  let t=0;
  const advance=dt=>p.evaluate(t=>window.__arena.frame(t),t+=dt);
  const reset=async()=>{await click(button('Đặt lại'));await advance(.21);};
  const key=async i=>mode==='desktop'?p.keyboard.press('Digit'+i):click(p.locator('.bar button').nth(i-1));
  const r=report[mode]={};
  const blank=await p.evaluate(()=>{
    const {renderer}=window.__arena.world;
    window.__arena.frame(0);
    const canvas=renderer.domElement,off=document.createElement('canvas');off.width=64;off.height=36;
    const ctx=off.getContext('2d');ctx.drawImage(canvas,0,0,64,36);
    const data=ctx.getImageData(0,0,64,36).data;
    const samples=[];
    for(let i=0;i<data.length;i+=4)samples.push((data[i]+data[i+1]+data[i+2])/3);
    const mean=samples.reduce((a,b)=>a+b)/samples.length;
    const sd=Math.sqrt(samples.reduce((a,b)=>a+(b-mean)**2,0)/samples.length);
    const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info');
    return {mean,sd,gpu:info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'unknown'};
  });
  assert(blank.sd>8);r.canvas=blank;
  r.idle=await state(p);
  await shot(p,mode+'-ready');
  const outside=await p.evaluate(()=>[...document.querySelectorAll('.arena button')].filter(el=>el.offsetParent!==null).filter(el=>{
    const b=el.getBoundingClientRect();return b.x<-.5||b.right>innerWidth+.5||b.y<-.5||b.bottom>innerHeight+.5||b.height<43.9;
  }).map(el=>el.innerText));
  assert.deepEqual(outside,[]);
  await key(1);await advance(.31);
  assert.equal((await state(p)).total,0);await advance(.46);
  r.launch=await state(p);assert(r.launch.mobs[0][2]>1.25);await shot(p,mode+'-earth');
  await reset();await key(2);await advance(.87);r.ice=await state(p);
  assert(r.ice.mobs[0][4]>r.ice.t);
  await shot(p,mode+'-ice');await advance(2);const thaw=await state(p);assert(thaw.mobs[0][4]<thaw.t);
  await reset();await key(5);await advance(1.26);
  r.well=await state(p);assert(r.well.mobs.every(m=>m[5]));
  await shot(p,mode+'-void');
  await reset();await click(button('Võ điển'));
  await p.locator('[name=school]').selectOption('quy-linh-mon');
  await p.locator('[name=move]').selectOption('quy-linh-mon-jj');
  await p.locator('[name=weather]').selectOption('rain');
  await shot(p,mode+'-book');
  await click(p.locator('[data-a=use]'));await advance(.84);
  assert.equal((await state(p)).hud,'Ma Thủ Song Điệp');
  await shot(p,mode+'-hands');
  await advance(2);await key(6);await advance(.82);assert.equal((await state(p)).hud,'Ma Thủ Song Điệp');
  await reset();await click(button('Né'));await advance(.28);
  assert(Math.abs((await state(p)).player[0])>2);
  await click(button('Giao đấu'));await advance(2.34);await shot(p,mode+'-fight');
  await advance(8);assert((await state(p)).player[2]<160);
  await advance(32);assert.equal((await state(p)).result,'Bại trận');
  await shot(p,mode+'-defeat');
  await click(button('Đấu lại'));await advance(.1);assert.equal((await state(p)).player[2],160);
  for(let i=0;i<19&&!(await state(p)).result;i++){await key(5);await advance(1);}
  r.win=await state(p);
  assert.equal(r.win.result,'Thắng trận');await shot(p,mode+'-victory');
  await click(p.locator('[data-a=practice]'));await advance(.2);
  assert.equal((await state(p)).total,0);
  if(mode==='desktop'){
    r.every=await p.evaluate(({moves,t})=>{
      const a=window.__arena;let calls=0,extra=0,triangles=0,covered=0;
      for(const m of moves){
        a.reset(false);a.frame(t+=.1);a.cast(m.vfx);
        a.frame(t+=.96);
        const s=a.battle.state;
        if(s.total||s.player.shield||m.vfx==='hoang-phong-coc-klo')covered++;
        calls=Math.max(calls,window.__info.calls);extra=Math.max(extra,a.pass.status.calls);triangles=Math.max(triangles,window.__info.triangles);
        a.frame(t+=2.1);
        if(a.effects.length||a.pass.scene.children.length)throw Error('Leaked '+m.name);
      }
      return {covered,calls,extra,triangles};
    },{moves:Object.values(MOVES).flat(),t});
    assert.equal(r.every.covered,172);
  }
  assert.deepEqual(errors,[]);
  await p.close();
  console.log('PASS',mode,r.canvas,r.idle.calls,r.launch.calls,r.every??'');
  writeFileSync(dir+'play.json',JSON.stringify(report,null,2));
}
async function live(){
  const p=await page('desktop',false);
  await p.waitForFunction(()=>window.__arena.battle.state.t>.35);
  await p.keyboard.press('KeyU');
  await p.waitForFunction(()=>window.__arena.effects.length);
  const samples=[];
  for(let i=0;i<140;i++){
    const data=await state(p);
    if(!data.fx&&i>2)break;
    samples.push(data);await shot(p,'motion-'+String(i).padStart(3,'0'));
  }
  assert(samples.some(s=>s.mobs[0][2]>1)&&samples.some(s=>s.total===0));
  await p.keyboard.down('KeyW');await p.waitForFunction(()=>window.__arena.battle.state.player.z>-3);await p.keyboard.up('KeyW');
  await p.keyboard.press('KeyR');await p.getByRole('button',{name:'Về làng'}).click();
  await p.waitForFunction(()=>window.__play,null,{timeout:90000});await shot(p,'village');
  await p.getByRole('button',{name:'Đấu trường'}).click();await p.getByRole('button',{name:'Võ điển'}).waitFor({state:'visible'});
  assert.deepEqual(errors,[]);
  writeFileSync(dir+'motion.json',JSON.stringify(samples,null,2));
  console.log('PASS keyboard, movement, continuous motion, village round trip',samples.length);
  await p.close();
}
try{
  for(const mode of process.argv.slice(3).length?process.argv.slice(3):['desktop','touch','portrait','live']){
    if(mode==='live')await live();else await test(mode);
  }
}finally{if(errors.length)console.log(errors.slice(0,2));await h.close();}

