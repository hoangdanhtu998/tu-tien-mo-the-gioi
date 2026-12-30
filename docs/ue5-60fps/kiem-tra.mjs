import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {openHarness} from '../../tests/harness.mjs';
import {existsSync} from 'node:fs';
import {RULES} from '../../src/arena/rules.js';
for(const name of Object.keys(RULES))assert(existsSync('proof/spells/desktop/'+name+'.png'),name);
const h=await openHarness({port:5268});
try{
  const errors=[];
  for(const file of [true,false]){
    const p=await h.browser.newPage({viewport:{width:1240,height:950}});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text()+m.location().url);});
    await p.goto(file?pathToFileURL('docs/ue5-60fps/index.html').href:h.base+'docs/ue5-60fps/index.html');
    const count=n=>p.locator('#move option').count().then(a=>assert.equal(a,n));
    await count(179);
    await p.locator('#sheet').evaluate(i=>i.decode());
    assert.match(await p.locator('#result').textContent(),/15,00/);
    await p.screenshot({path:'output/playwright/design-'+(file?'local':'vite')+'.jpg',quality:93});
    await p.locator('#stress').click();assert.match(await p.locator('#result').textContent(),/Vượt/);
    await p.locator('#reset').click();assert.match(await p.locator('#result').textContent(),/1,67/);
    await p.locator('#rule').selectOption('ConfirmChain');await count(35);
    await p.locator('#rule').selectOption('Keep');await count(2);
    await p.locator('#next').click();await p.locator('#sheet').evaluate(i=>i.decode());
    assert.equal(await p.locator('.swatch').count(),0);
    await p.locator('#rule').selectOption('');
    await p.locator('#find').fill('tho bat');await count(1);
    await p.locator('#find').fill('not found');await count(0);
    await p.locator('#find').fill('');await count(179);
    await p.setViewportSize({width:375,height:812});
    const names=await p.locator('#school option').allTextContents();
    for(const name of names.slice(1)){
      await p.locator('#school').selectOption({label:name});
      await p.locator('#sheet').evaluate(i=>i.decode());
      assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),name);
    }
    await p.locator('nav a').first().click();
    assert.equal(await p.locator('article h2').count(),9);
    assert.equal(await p.locator('pre').count(),5);
    assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
    await p.locator('nav a[href="#s3"]').click();
    assert(p.url().endsWith('#s3'));
    await p.close();
  }
  assert.deepEqual(errors,[]);
  console.log('PASS file and Vite, budgets, 179 links, 13 schools, search, mobile, preserved wells');
}finally{await h.close();}
