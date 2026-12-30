import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {openHarness} from './harness.mjs';
import {MOVES} from '../src/combat/moves.js';
import {SECTS} from '../src/data/sects.js';

const root=process.argv.includes('--vfx')?'proof/round-4/':'proof/round-3/',h=await openHarness({port:5266}),errors=[];
mkdirSync(root+'sheets',{recursive:true});
const out={};
try{
  const p=await h.browser.newPage({viewport:{width:1280,height:720}});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,800));});
  await p.goto(h.base+'?arena=1&probe&hold&q=high&p=tho');
  await p.waitForFunction(()=>window.__arena?.world);
  const snap=name=>p.screenshot({type:'jpeg',quality:95,path:root+name+'.jpg'});
  for(const [name,t] of [['dry',1],['soaking',2.4],['wet',5.2],['shock',5.81],['fall',6.24],['fallen',7.33],['reset',8]]){
    out[name]=await p.evaluate(({name,t})=>{
      const a=window.__arena,s=a.battle.state,w=a.world;
      if(name==='soaking')w.setWeather('rain');
      if(name==='shock'){
        // Deliberate shot at the rim, to expose the rail and tree deformation.
        s.player.x=1.7;s.player.z=3.8;
        const m=s.mobs[0];m.x=4.01;m.z=9.28;m.still=18;
        a.me.follow.state.yaw=.39;a.cast('hoa-dao-o-ulo');
      }
      if(name==='reset'){w.setWeather('clear');a.reset();}
      a.frame(t);
      const broken=[...w.damage.times].filter(x=>x<s.t).length;
      const details=[];
      w.scene.traverse(o=>{
        if(o.name==='coat-shell')details.push(o.geometry.instanceCount);
        if(o.geometry?.drawRange.count>0&&o.geometry.drawRange.count!==Infinity&&o.material?.uniforms?.brokenAt)
          details.push([o.geometry.drawRange.count,o.geometry.index.count]);
      });
      return {broken,soak:s.player.soak,metal:s.player.polish,details,...window.__info};
    },{name,t});
    await snap(name);
  }
  assert(out.soaking.metal>out.soaking.soak&&out.wet.soak===1);
  assert(out.fallen.broken>=2);
  assert.equal(out.reset.broken+out.reset.soak,0);
  out.stress=await p.evaluate(()=>{
    const a=window.__arena,s=a.battle.state;
    const result=[];
    for(const id of ['tho','cu-kiem-mon-jjj','tan-tu-j']){
      a.reset();a.frame(s.t+.16);
      for(let j=0;j<10;j++){s.ready=0;a.cast(id);}
      const start=s.t;
      for(const k of [.25,.35,.43,.5,.58,.68,.81]){
        a.frame(start+k);
        result.push({id,k,calls:a.pass.status.calls});
      }
      a.frame(start+3.2);
    }
    return result;
  });
  assert(Math.max(...out.stress.map(s=>s.calls))<=45);
  for(const {id} of SECTS){
    const page=await p.evaluate(async({id,items})=>{
      const c=document.createElement('canvas'),col=236,row=154;
      c.width=col*8+94;c.height=row*items.length;
      const g=c.getContext('2d');g.fillStyle='#0f191f';g.fillRect(0,0,c.width,c.height);
      g.fillStyle='#fce6bc';g.font='bold 17px Segoe UI';
      const sums=[];
      for(const [i,m] of items.entries()){
        const img=new Image();img.src='proof/spells/desktop/'+m.vfx+'.png';await img.decode();
        g.fillText(m.seq,8,row*i+row/2);
        for(let k=0;k<8;k++)g.drawImage(img,k%4*344,Math.floor(k/4)*240,342,218,94+k*col,i*row,col-2,row-3);
        if(m.vfx==='yem-nguyet-tong-ljj'||m.vfx==='ma-diem-mon-jklo'){
          const ref=new Image();ref.src='proof/round-3/before/'+m.vfx+'.png';await ref.decode();
          const d=document.createElement('canvas');d.width=img.width;d.height=img.height;
          const ctx=d.getContext('2d',{willReadFrequently:true});
          const pixels=im=>{ctx.drawImage(im,0,0);return ctx.getImageData(0,0,d.width,d.height).data;};
          const x=pixels(img),y=pixels(ref);
          let changed=0,above2=0,max=0;
          for(let n=0;n<x.length;n+=4){
            const diff=Math.max(...[0,1,2].map(j=>Math.abs(x[n+j]-y[n+j])));
            if(diff>0)changed++;
            if(diff>2)above2++;
            max=Math.max(max,diff);
          }
          sums.push({id:m.vfx,pixels:x.length/4,changed,above2,max});
        }
      }
      const thumb=document.createElement('canvas');
      thumb.width=581;thumb.height=Math.round(c.height*581/c.width);
      thumb.getContext('2d').drawImage(c,0,0,thumb.width,thumb.height);
      const jpg=c=>c.toDataURL('image/jpeg',.94).split(',')[1];
      return {full:jpg(c),small:jpg(thumb),sums};
    },{id,items:MOVES[id]});
    if(page.sums.length)out[id]=page.sums;
    writeFileSync('proof/spells/desktop/'+id+'-review.jpg',Buffer.from(page.full,'base64'));
    writeFileSync(root+'sheets/'+id+'.jpg',Buffer.from(page.small,'base64'));
  }
  writeFileSync(root+'review.json',JSON.stringify(out,null,2));console.log({...out,stress:Math.max(...out.stress.map(s=>s.calls))});
  assert.deepEqual(errors,[]);
}finally{await h.close();}
