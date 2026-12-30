import {openHarness} from './harness.mjs';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const out='proof/round-4/'+(process.argv[2]||'demo')+'/';
mkdirSync(out,{recursive:true});
const h=await openHarness({port:5269}),errors=[],result={};
try{
  const p=await h.browser.newPage({viewport:{width:1280,height:720}});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error'||/INVALID_/.test(m.text()))errors.push(m.text().slice(0,2000));});
  await p.goto(h.base+'?arena&hold&probe&p=tho&q=medium');
  await p.waitForFunction(()=>window.__arena?.world);
  const ids=['thanh-hu-mon-uo','thien-khuyet-bao-l','yem-nguyet-tong-jklo','hoa-dao-o-ulo','cu-kiem-mon-jjj',
    'thanh-hu-mon-lk','quy-linh-mon-uk','tho','tan-tu-j','ma-diem-mon-jklo','that-huyen-mon-j','hoang-phong-coc-j'];
  for(const [idx,id] of ids.entries()){
    const base=2+idx*4;
    const C=await p.evaluate(({base,id})=>{
      const a=window.__arena;
      a.reset(false);a.frame(base);a.cast(id);
      return a.pass.scene.children.at(-1).userData.timing;
    },{base,id});
    const samples=[C.build*.8,C.lock,(C.lock+C.hit)/2,C.peak,C.open,C.open+(C.cool-C.open)*.27,C.cool,C.cool+.41*(C.life-C.cool)];
    result[id]=[];
    for(const [i,t] of samples.entries()){
      const row=await p.evaluate(t=>{const a=window.__arena;a.frame(t);return {fx:a.pass.status.calls,hp:a.battle.state.mobs[0].hp,...window.__info};},base+t);
      result[id].push({t,...row});assert.equal(errors.length,0,errors.join('\n'));
      assert(row.fx<=45);
      if(idx<4||[4,5].includes(i))await p.screenshot({path:out+id+'-'+i+'.jpg',type:'jpeg',quality:94});
    }
    console.log(id,Math.max(...result[id].map(s=>s.fx)));
  }
  writeFileSync(out+'stats.json',JSON.stringify(result,null,2));
}finally{await h.close();}
