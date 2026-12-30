import {openHarness} from './harness.mjs';
import {mkdirSync,writeFileSync} from 'node:fs';
const out=process.argv[2];if(!out)throw Error('Cần thư mục ảnh');
mkdirSync(out,{recursive:true});
const h=await openHarness({port:5296,width:1280,height:720}),errors=[],shots={};
try{
  const p=await h.browser.newPage({viewport:{width:1280,height:720}});
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.goto(h.base+'?arena=1&duel&hold&probe&p=thuy-vu&q=medium&bloom=0');
  await p.waitForFunction(()=>window.__arena?.world);
  await p.evaluate(()=>window.__arena.reset(true));
  for(let i=1;i<=150;i++){
    const found=await p.evaluate(t=>{
      const a=window.__arena;a.frame(t);
      const ms=a.battle.state.mobs;
      return [1,2].map(j=>{
        const m=ms[j];
        return m.wind&&m.wind.hit-a.battle.state.t<.14?'wind':
          a.battle.state.t-m.swing>=0&&a.battle.state.t-m.swing<.10?'hit':null;
      });
    },i*.04);
    for(let j=0;j<2;j++)if(found[j]){
      const key=['wolf','crane'][j]+'-'+found[j];
      if(!shots[key]){
        await p.screenshot({path:out+'/'+key+'.jpg',type:'jpeg',quality:95});shots[key]=i*.04;
        if(found[j]==='hit'){
          await p.evaluate(j=>{
            const a=window.__arena,w=a.world,m=a.battle.state.mobs[j+1],p=a.battle.state.player;
            w.camera.position.set(m.x+3.7,2.5,m.z-2.3);
            w.camera.lookAt((m.x+p.x)*.5,.9,(m.z+p.z)*.5);
            w.camera.updateMatrixWorld();w.U.uEye.value.copy(w.camera.position);
            w.renderer.render(w.scene,w.camera);
          },j);
          await p.screenshot({path:out+'/'+key+'-side.jpg',type:'jpeg',quality:95});
        }
      }
    }
    if(Object.keys(shots).length===4)break;
  }
  writeFileSync(out+'/results.json',JSON.stringify({shots,errors},null,2));
  if(Object.keys(shots).length<4||errors.length)throw Error(JSON.stringify({shots,errors}));
}finally{await h.close();}
