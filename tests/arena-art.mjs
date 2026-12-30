import {openHarness} from './harness.mjs';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';

const base='proof/round-2/'+(process.argv[2]??'review');
mkdirSync(base,{recursive:true});
const h=await openHarness({port:5241}),errors=[],counts={};
try{
  for(const q of ['medium','low']){
    const p=await h.browser.newPage({viewport:{width:1152,height:648},hasTouch:false,isMobile:false});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await p.goto(h.base+'?arena&probe&p=tho&hold&q='+q);
    await p.waitForFunction(()=>window.__arena,null,{timeout:20000});
    const capture=async name=>p.screenshot({path:base+'/'+q+'-'+name+'.jpg',type:'jpeg',quality:94});
    await p.evaluate(()=>window.__arena.frame(.38));
    await capture('arena');
    counts[q]=await p.evaluate(()=>({...window.__info,mobile:window.__arena.pass.status.mobile}));
    if(q==='medium'){
      for(let i=0;i<4;i++){
        await p.evaluate(i=>{
          const a=window.__arena,{camera:c,renderer:r,scene:world,U}=a.world;
          document.querySelector('.arena').hidden=true;
          a.frame(1+i*.26);a.me.body.mesh.visible=false;
          const m=a.battle.state.mobs[i%3];
          const meshes=world.children.filter(o=>o.material?.uniforms?.cavity||o.material?.uniforms?.motion&&o.geometry?.attributes.occlusion);
          if(meshes.length!==3)throw Error('Missing guardian geometry');
          meshes.forEach((mesh,j)=>mesh.visible=j===i);
          if(i===3){c.position.set(4,2.3,12);c.lookAt(15,4.3,30);c.fov=33;}
          else{
            const d=m.face+(i===0?.39:i===1?.93:.24);
            c.position.set(m.x+Math.sin(d)*4.8,1.68,m.z+Math.cos(d)*4.8);
            c.lookAt(m.x,i===1?.876:1.26,m.z);c.fov=i===1?26:36;
          }
          U.uEye.value.copy(c.position);c.updateProjectionMatrix();r.render(world,c);
        },i);
        await capture(['guard','wolf','crane','hall'][i]);
      }
    }
    assert.equal(counts[q].mobile,false);await p.close();
  }
  console.log(counts);writeFileSync(base+'/counts.json',JSON.stringify(counts,null,2));
  assert.deepEqual(errors,[]);
}finally{await h.close();}
