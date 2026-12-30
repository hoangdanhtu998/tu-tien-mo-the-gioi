import { openHarness } from './harness.mjs';
import { pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const h=await openHarness({port:5269}),errors=[];
try{
  const p=await h.browser.newPage({viewport:{width:1180,height:850}});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',e=>{if(e.type()==='error')errors.push(`${e.location().url} ${e.text()}`);});
  for(const url of [pathToFileURL('proof/round-2/index.html').href,h.base+'proof/round-2/index.html']){
    await p.goto(url);
    await p.locator('#duo input').press('ArrowRight');
    assert.equal(await p.locator('#duo').evaluate(el=>el.style.getPropertyValue('--v')),'44%');
    await p.screenshot({path:'proof/round-2/compare.jpg',quality:94,type:'jpeg'});
    const rows=await p.locator('#sect option').allTextContents();
    assert.equal(rows.length,13);
    for(const name of rows){
      await p.locator('#sect').selectOption({label:name});
      await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
      assert(await p.locator('#names li').count()>0);
    }
    await p.setViewportSize({width:392,height:840});
    assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
    await p.setViewportSize({width:1180,height:850});
  }
  const checks=await p.evaluate(async()=>{
    const rows={};
    function loadImage(url){
      return new Promise((resolve,reject)=>{
        const img=new Image();
        img.onload=()=>{const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
          const ctx=c.getContext('2d');ctx.drawImage(img,0,0);resolve(ctx.getImageData(0,0,c.width,c.height));};
        img.onerror=reject;img.src=url;
      });
    }
    for(const key of ['ma-diem-mon-jklo','yem-nguyet-tong-ljj']){
      const [a,b]=await Promise.all(['before/','../spells/desktop/'].map(dir=>loadImage(dir+key+'.png')));
      let changed=0,purpleChanged=0,purple=0;
      const heights=new Array(12).fill(0);
      for(let j=0;j<a.data.length;j+=4){
        const color=data=>data[j+2]>data[j+1]+27&&data[j]>data[j+1]+19;
        const magic=color(a.data)||color(b.data);
        if(magic)purple++;
        if(a.data[j]!==b.data[j]||a.data[j+1]!==b.data[j+1]||a.data[j+2]!==b.data[j+2]){
          if(magic)purpleChanged++;
          changed++;heights[Math.floor((Math.floor(j/4/a.width)%240)/20)]++;
        }
      }
      rows[key]={changed,pixels:a.width*a.height,purpleChanged,purple,heights};
    }
    return rows;
  });
  console.log(checks);writeFileSync('proof/round-2/wells.json',JSON.stringify(checks,null,2));
  assert.deepEqual(errors,[]);
  console.log('PASS local and Vite gallery, slider, 13 schools, image links, portrait');
}finally{await h.close();}
