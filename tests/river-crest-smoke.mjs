import {openHarness} from './harness.mjs';
import {ARENA as A} from '../src/timing.js';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const out=process.argv[2];
if(!out)throw Error('Output directory required');
mkdirSync(out,{recursive:true});
const h=await openHarness({port:5281}),report=[];
try{
  for(const mobile of [false,true]){
    const label=mobile?'touch-low':'desktop-medium';
    const context=await h.browser.newContext(mobile
      ?{viewport:{width:844,height:390},hasTouch:true,isMobile:true}
      :{viewport:{width:1280,height:720}});
    const p=await context.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await p.goto(h.base+`?arena&hold&probe&p=thuy-vu&q=${mobile?'low':'medium'}&bloom=0`);
    await p.waitForFunction(()=>window.__arena?.world);
    const data=await p.evaluate(({dt})=>{
      const a=window.__arena;
      a.reset(false);a.frame(1);a.cast('thanh-hu-mon-ik');
      for(let i=1;i<=24;i++)a.frame(1+i*dt);
      const r=a.pass.scene.children.at(-1);
      if(!r)throw Error('Missing effect');
      const renderer=a.world.renderer,draw=()=>{
        renderer.info.reset();a.pass.render(a.world.scene,a.world.camera);
        return renderer.info.render.calls;
      };
      const withFx=draw(),visible=r.visible;
      r.visible=false;const withoutFx=draw();r.visible=visible;draw();
      return {withFx,withoutFx,extra:withFx-withoutFx,meshes:r.children.length,
        person:a.me.body.id,hp:a.battle.state.mobs.map(m=>m.hp)};
    },{dt:A.step});
    await p.screenshot({path:`${out}/${label}.jpg`,type:'jpeg',quality:94});
    assert.equal(data.person,'thuy-vu');assert.equal(data.meshes,4);
    assert.equal(data.extra,4);assert.ok(data.hp.some(h=>h<320));assert.deepEqual(errors,[]);
    if(mobile){
      await p.goto(h.base+'?arena&probe&p=thuy-vu&q=low');
      await p.waitForFunction(()=>window.__arena?.world);
      await p.evaluate(()=>window.__arena.cast('thanh-hu-mon-ik'));
      await p.waitForFunction(()=>window.__arena.pass.scene.children.length>0);
      assert.deepEqual(errors,[]);
    }
    report.push({label,...data,errors});await context.close();
  }
  const p=await h.browser.newPage();
  await p.goto(h.base+'mon-phai.html?p=thuy-vu');
  await p.getByRole('button',{name:'Vũ Thủy'}).waitFor();
  assert.equal(await p.getByRole('button',{name:'Vũ Thủy'}).getAttribute('class'),'on');
  await p.close();writeFileSync(`${out}/metrics.json`,JSON.stringify(report,null,2));
}finally{await h.close();}
