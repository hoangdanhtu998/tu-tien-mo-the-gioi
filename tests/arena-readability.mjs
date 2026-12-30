// Inspection only. Orbit around a moving target, then use the normal camera for a six-cast sequence.
import {openHarness} from './harness.mjs';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync} from 'node:fs';

const root=process.argv.includes('--vfx')?'proof/round-4/':'proof/round-3/', errors=[],record={};
mkdirSync(root+'motion',{recursive:true});
const h=await openHarness({port:5267});
try{
  const p=await h.browser.newPage({viewport:{width:1152,height:648}});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500));});
  const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','pipe:0','-an','-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',root+'chuyen-dong.mp4'],{stdio:['pipe','inherit','inherit'],windowsHide:true});
  const done=once(ff,'close');
  try{
    for(const [i,id] of ['guard','wolf','six'].entries()){
      await p.goto(h.base+'?arena&hold&probe&p=tho&q=medium'+(i===2?'&weather=rain':'&bloom=0&duel'));
      await p.waitForFunction(()=>window.__arena?.world);
      await p.evaluate(()=>document.fonts.ready);
      const rows=record[id]=[];
      for(let f=0;f<(i===2?150:96);f++){
        const row=await p.evaluate(({i,f})=>{
          const a=window.__arena,w=a.world,s=a.battle.state;
          const t=.1+f/30;
          if(i<2){
            if(f===0){
              document.querySelector('.arena').hidden=true;
              for(const other of s.mobs)if(other.index!==i){other.x=7;other.z=other.index*2;other.still=20;other.stun=20;}
              const m=s.mobs[i];m.x=0;m.z=1.1;m.ready=20;
            }
            if(f===24)a.battle.attack('tho',0,i);
            a.frame(t);
            const m=s.mobs[i];
            a.me.body.mesh.visible=false;
            const c=w.camera,d=m.face+.32+1.62*f/95,r=i?5.3:5.9;
            c.position.set(m.x+Math.sin(d)*r,1.68+m.y*.55,m.z+Math.cos(d)*r);
            c.lookAt(m.x,(i?.85:1.22)+m.y*.76,m.z);c.fov=i?28:34;
            w.U.uEye.value.copy(c.position);c.updateProjectionMatrix();
            // Render the world only, to inspect deformation without foreground particles.
            w.renderer.render(w.scene,c);
            return {t,f,hp:m.hp,y:m.y,walk:m.walk,z:m.z};
          }
          const ids=['tho','thanh-hu-mon-lk','cu-kiem-mon-jjj','quy-linh-mon-uk','hoa-dao-o-ulo','quy-linh-mon-jj'];
          const next=f%21===3?ids[Math.floor(f/21)]:null;
          if(next)a.cast(next);
          a.frame(t);
          return {t,f,next,damage:s.total,active:a.effects.length,draws:window.__info.calls,fx:a.pass.status.calls,queued:s.casts.length};
        },{i,f});
        rows.push(row);
        const jpg=await p.screenshot({type:'jpeg',quality:94});
        if((i<2?[0,13,24,41,49,60,74,95]:[8,20,41,62,83,104,125,148]).includes(f))
          writeFileSync(root+'motion/'+id+'-'+f+'.jpg',jpg);
        if(!ff.stdin.write(jpg))await once(ff.stdin,'drain');
      }
    }
  }finally{ff.stdin.end();}
  assert.equal((await done)[0],0);
  writeFileSync(root+'motion/stats.json',JSON.stringify(record,null,2));
  for(const id of ['guard','wolf']){
    const rows=record[id],peak=Math.max(...rows.map(x=>x.y));
    console.log(id,peak,rows.at(-1));
    assert(rows.at(-1).walk>0&&peak>.2&&rows.at(-1).y<.1);
  }
  console.log('six',record.six.filter(s=>s.next),Math.max(...record.six.map(x=>x.fx)),record.six.at(-1));
  assert.deepEqual(errors,[]);
}finally{await h.close();}
