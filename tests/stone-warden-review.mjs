import {openHarness} from './harness.mjs';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';

const out='proof/stone-warden-20261227';
mkdirSync(out,{recursive:true});
const h=await openHarness({port:5242}),errors=[],results={};
try{
  async function shot(name,query,{width=1280,height=720,mobile=false}={}){
    const context=await h.browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile});
    const page=await context.newPage();
    page.on('pageerror',e=>errors.push(name+': '+e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(name+': '+m.text());});
    await page.goto(h.base+query);
    await page.waitForFunction(()=>window.__arena?.world,{timeout:45000});
    const metrics=await page.evaluate(()=>{
      window.__arena.frame(.38);
      return {render:{...window.__info},fxCalls:window.__arena.pass.status.calls,
        name:window.__arena.battle.state.mobs[0].name,
        enemies:window.__arena.battle.state.mobs.length,
        scale:window.__arena.pass.status.scale};
    });
    await page.screenshot({path:`${out}/${name}.png`});
    if(name==='after-gameplay-medium'){
      for(const [i,suffix] of ['front','side','rear','silhouette'].entries()){
        await page.evaluate(async index=>{
          const a=window.__arena,w=a.world,meshes=w.scene.children.filter(o=>o.material?.uniforms?.motion&&o.geometry?.attributes?.occlusion);
          if(meshes.length!==3)throw Error('Expected three merged enemy meshes');
          document.querySelector('.arena').hidden=true;
          const model=meshes[0],m=a.battle.state.mobs[0],{camera:c,renderer:r,scene:s,U}=w;
          a.frame(.38);a.me.body.mesh.visible=false;meshes.forEach((o,j)=>o.visible=j===0);model.visible=true;
          if(!window.__stoneSilhouette){
            const T=await import('/node_modules/three/build/three.module.js');
            window.__stoneSilhouette=new T.Mesh(model.geometry,new T.MeshBasicMaterial({color:'#11130f',side:T.DoubleSide}));
            s.add(window.__stoneSilhouette);
          }
          const silhouette=window.__stoneSilhouette;
          silhouette.position.copy(model.position);silhouette.rotation.copy(model.rotation);silhouette.scale.copy(model.scale);
          silhouette.visible=index===3;model.visible=index!==3;
          const offsets=[0,Math.PI/2,Math.PI,0],yaw=m.face+offsets[index];
          c.position.set(m.x+Math.sin(yaw)*4.15,1.72,m.z+Math.cos(yaw)*4.15);
          c.lookAt(m.x,1.08,m.z);c.fov=34;c.updateProjectionMatrix();c.updateMatrixWorld();
          U.uEye.value.copy(c.position);r.render(s,c);
        },i);
        await page.screenshot({path:`${out}/after-${suffix}-medium.png`});
      }
    }
    await context.close();
    return metrics;
  }
  const common='?arena&probe&hold&p=tho&q=medium&bloom=0';
  results.before=await shot('before-gameplay-medium',common);
  results.after=await shot('after-gameplay-medium',common+'&beast=thach-cot-co-te');
  results.afterLowTouch=await shot('after-gameplay-low-touch',
    '?arena&probe&hold&p=tho&q=low&bloom=0&beast=thach-cot-co-te',{width:844,height:390,mobile:true});
  assert.equal(results.after.name,'Thạch Cốt Cổ Tê');
  assert.equal(results.after.enemies,3);
  assert.deepEqual(errors,[]);
  writeFileSync(`${out}/runtime-review.json`,JSON.stringify({base:h.base,errors,results},null,2));
  console.log(JSON.stringify({errors,results},null,2));
}finally{await h.close();}
