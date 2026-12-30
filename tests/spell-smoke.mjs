// After generating the local gallery, verify offline and served navigation, then the comparison URLs.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { openHarness } from './harness.mjs';

const h=await openHarness({port:5211});
const url=process.argv[2]??h.base;
const errors=[];
try{
  const p=await h.browser.newPage({viewport:{width:1230,height:870}});
  console.log(await p.evaluate(()=>navigator.userAgent));
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.location().url+' '+m.text().slice(0,300));});
  for(const base of [pathToFileURL('proof/spells/index.html').href,url+'proof/spells/index.html']){
    await p.goto(base+'#tho');
    await p.waitForFunction(()=>document.getElementById('image').naturalWidth>0);
    assert.equal(await p.locator('#heading').textContent(),'Thổ Bật');
    await p.screenshot({path:'proof/spells/gallery.jpg',quality:92});
    await p.locator('#search').fill('trang den');
    await p.locator('#touch').click();
    await p.waitForFunction(()=>document.getElementById('image').naturalWidth>0);
    assert.equal(await p.locator('#image').getAttribute('src'),'touch/ma-diem-mon-jklo.png');
    await p.locator('#search').fill('');await p.locator('#school').selectOption('quy-linh-mon');
    await p.locator('#move').selectOption('quy-linh-mon-jj');await p.locator('#next').click();
    await p.locator('#prev').click();
    assert.equal(await p.locator('#move').inputValue(),'quy-linh-mon-jj');
    console.log('PASS gallery',base);
  }
  for(const mode of ['wire','sheet','code','default']){
    await p.goto(url+'?hold&p=tho&q=low&weather=rain'+(mode==='default'?'':'&tho='+mode));
    await p.waitForFunction(()=>window.__play,null,{timeout:90000});
    const data=await p.evaluate(()=>{
      const P=window.__play; P.frame(10);
      const idle=window.__info.calls, n=P.scene.children.length;
      P.spawn('hoang-phong-coc',{vfx:'tho'});P.frame(10.8);
      const calls=window.__info.calls-idle;
      const fx=P.pass.scene.children.length,legacy=P.scene.children.length-n;
      P.frame(13);return {calls,fx,legacy,after:window.__info.calls-idle,remaining:P.effects.length};
    });
    console.log(mode,data);
    assert.equal(data.fx,['default','wire'].includes(mode)?1:0);
    assert.equal(data.fx+data.legacy,1);
    assert.equal(data.remaining,0);
  }
  assert.deepEqual(errors,[]);
  console.log('PASS browser');
}finally{await h.close();}

