// Geometry-only orthogonal views. Remove background, FX layers, colour,
// fragment masks, random offsets, power scaling, avatar and lighting.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { openHarness } from './harness.mjs';
import { MOVES } from '../src/combat/moves.js';

const h=await openHarness({port:5212,width:240,height:240});
const errors=[];
try{
  const p=await h.browser.newPage({viewport:{width:240,height:240}});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.goto(h.base+'?hold&probe&p=tho&q=low&weather=clear');
  await p.waitForFunction(()=>window.__play,null,{timeout:90000});
  const result=await p.evaluate(moves=>{
    const P=window.__play,W=window.__world,r=W.renderer,scene=P.pass.scene;
    P.frame(10);
    const cam=W.camera.clone();
    cam.aspect=1;cam.fov=40;cam.updateProjectionMatrix();
    r.setSize(240,240,false);r.setPixelRatio(1);r.setClearColor(0,1);
    const gl=r.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
    const samples=new Uint8Array(w*h*4);
    const grid=document.createElement('canvas');
    grid.width=4*w;grid.height=h;
    const ctx=grid.getContext('2d');
    const masks=new Map(),matched=[],empty=[],pair={}, outlines=[];
    for(const [id,list] of Object.entries(moves))for(const move of list){
      P.spawn(id,move);
      const obj=scene.children[0],fx=P.effects.pop();
      fx.update(10+obj.userData.timing.open);
      obj.position.set(0,0,0); obj.rotation.set(0,0,0);
      for(const child of obj.children)child.visible=child.renderOrder===3;
      const main=obj.children.find(o=>o.visible);
      const mat=main.material,u=mat.uniforms;
      u.target.value.set(0,.92,0);
      if(u.scaleFx)u.scaleFx.value=1;
      if(u.variation)u.variation.value=0;
      u.beat.value.set(.4,0,.15,.5);
      mat.fragmentShader='void main(){gl_FragColor=vec4(1.);}';
      mat.needsUpdate=true;
      const i=['thanh-hu-mon-u','ma-diem-mon-j'].indexOf(move.vfx);
      let shape='';
      for(let view=0;view<2;view++){
        cam.position.set(view?9:0,2.5,view?0:9);cam.lookAt(0,1.23,0);
        r.render(scene,cam);
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,samples);
        if(i>=0)ctx.drawImage(r.domElement,(i*2+view)*w,0,w,h);
        const binary=new Uint8Array(w*h);
        for(let j=0;j<binary.length;j++)binary[j]=Number(samples[4*j]>127);
        if(!binary.some(Boolean))empty.push(move.vfx);
        for(let j=0;j<binary.length;j+=4096)shape+=String.fromCharCode(...binary.subarray(j,j+4096));
      }
      if(masks.has(shape))matched.push([masks.get(shape),move.vfx]);
      masks.set(shape,move.vfx);
      if(i>=0)pair[i]=shape;
      const bits=new Uint32Array(shape.length/32);
      let area=0;
      for(let j=0;j<shape.length;j++)if(shape.charCodeAt(j)){bits[j>>5]|=1<<(j&31);area++;}
      outlines.push({id:move.vfx,bits,area});
      fx.dispose();
    }
    let diff=0,union=0;
    for(let j=0;j<pair[0].length;j++){
      if(pair[0][j]!==pair[1][j])diff++;
      if(pair[0].charCodeAt(j)||pair[1].charCodeAt(j))union++;
    }
    // Intersection over union of the two combined camera masks.
    const similar=[];
    for(const [i,a] of outlines.entries())for(let j=0;j<i;j++){
      const b=outlines[j];
      let same=0;
      for(let k=0;k<a.bits.length;k++){
        let x=a.bits[k]&b.bits[k];
        while(x){x&=x-1;same++;}
      }
      const overlap=same/(a.area+b.area-same);
      if(overlap>.28)similar.push([a.id,b.id,Number(overlap.toFixed(4))]);
    }
    similar.sort((a,b)=>b[2]-a[2]);
    return {count:masks.size,matched,empty,diff,union,similar,png:grid.toDataURL().split(',')[1]};
  },MOVES);
  writeFileSync('proof/spells/water-fire.png',Buffer.from(result.png,'base64'));
  delete result.png;
  console.log({...result,similar:result.similar.slice(0,25)});
  writeFileSync('proof/spells/silhouettes.json',JSON.stringify(result,null,2));
  assert.deepEqual(errors,[]);
  assert.deepEqual(result.empty,[]);
  assert.deepEqual(result.matched,[]);
  assert.equal(result.count,Object.values(MOVES).flat().length);
}finally{await h.close();}

