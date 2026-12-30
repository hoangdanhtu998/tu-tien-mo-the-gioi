import {openHarness} from './harness.mjs';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const h=await openHarness({port:5272}),errors=[];
try{
  const path='proof/round-4/index.html';
  for(const offline of [true,false]){
    const p=await h.browser.newPage({viewport:offline?{width:1380,height:890}:{width:390,height:844}});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await p.goto(offline?new URL('../'+path,import.meta.url).href:h.base+path);
    await p.waitForFunction(()=>document.querySelector('video').duration===24);
    assert.equal(await p.locator('button').count(),8);
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if(offline)for(const file of await p.locator('a[href^="."],a[href="bao-cao.md"],a[href$=".mp4"],a[href$=".jpg"]').evaluateAll(a=>a.map(x=>x.href))){
      assert(existsSync(fileURLToPath(file)),file);
    }
    for(let i=0;i<6;i++){
      await p.locator('#scene').selectOption({index:i});
      const ok=await p.evaluate(async()=>{
        await Promise.all([...document.images].map(im=>im.decode()));
        const [a,b]=['old','now'].map(id=>document.getElementById(id));
        return a.naturalWidth===b.naturalWidth&&a.naturalHeight===b.naturalHeight;
      });
      assert(ok,'Different aspect or dimensions at '+i);
    }
    await p.locator('#scene').selectOption({index:0});
    await p.locator('#split').fill('62');
    assert.equal(await p.locator('#compare').evaluate(el=>el.style.getPropertyValue('--value')),'62%');
    await p.locator('button').nth(2).click();
    await p.waitForFunction(()=>document.querySelector('video').currentTime>6.02);
    await p.evaluate(()=>document.querySelector('video').pause());
    await p.evaluate(()=>scrollTo(0,0));
    await p.screenshot({type:'jpeg',quality:93,path:'proof/round-4/gallery-'+(offline?'desktop':'mobile')+'.jpg'});
    await p.close();
    console.log('PASS',offline?'file':'Vite', 'media, navigation, aspect, slider, width');
  }
  assert.deepEqual(errors,[]);
}finally{await h.close();}
