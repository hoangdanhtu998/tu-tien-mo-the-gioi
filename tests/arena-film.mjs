// Deterministic 30 fps captures with the in-game labels, combo counter and HP.
import { openHarness } from './harness.mjs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync,writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const h=await openHarness({port:5229}),errors=[];
const showcase=process.argv[2]==='showcase';
const clips=showcase?['thanh-hu-mon-uo','thien-khuyet-bao-l','yem-nguyet-tong-jklo','hoa-dao-o-ulo','cu-kiem-mon-jjj','thanh-hu-mon-lk','quy-linh-mon-uk','tho']:['tho','thanh-hu-mon-lk','cu-kiem-mon-jjj','quy-linh-mon-uk','quy-linh-mon-jj','hoa-dao-o-ulo','ma-diem-mon-jklo'];
mkdirSync('proof/video',{recursive:true});mkdirSync('proof/arena',{recursive:true});
try{
  const p=await h.browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.goto(h.base+'?arena&hold&probe&p=tho&q=medium');
  await p.waitForFunction(()=>window.__arena);
  await p.evaluate(()=>document.fonts.ready);
  const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','pipe:0',
    '-an','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',showcase?'proof/video/linh-khi.mp4':'proof/video/dau-truong.mp4'],
    {stdio:['pipe','inherit','inherit'],windowsHide:true});
  const done=once(ff,'close');
  try{
    for(const [i,vfx] of clips.entries()){
      const start=2+i*3;
      await p.evaluate(({start,i,showcase})=>{
        const a=window.__arena;
        a.reset(false);
        a.world.setWeather(i>2&&i<6?'rain':'clear');
        if(showcase){
          const c=a.me.follow.state;
          c.reach=i===1?7.6:6.4;
          c.yaw=[-.19,.28,-.07,.06,0,.08,-.14,0][i];
        }
        a.frame(start);
      },{start,i,showcase});
      for(let f=0;f<90;f++){
        await p.evaluate(({t,f,vfx})=>{
          const a=window.__arena;
          if(f===6)a.cast(vfx);
          a.frame(t);
        },{t:start+f/30,f,vfx});
        const jpg=await p.screenshot({type:'jpeg',quality:94});
        if(showcase&&[23,32,42].includes(f))writeFileSync('proof/round-4/shot-'+i+'-'+f+'.jpg',jpg);
        if(!showcase&&[12,30,36,54].includes(f))writeFileSync('proof/arena/film-'+i+'-'+f+'.jpg',jpg);
        if(!ff.stdin.write(jpg))await once(ff.stdin,'drain');
      }
      const damage=await p.evaluate(()=>window.__arena.battle.state.total);
      if(vfx!=='thien-khuyet-bao-l')assert(damage>0,vfx);
      else assert.equal(damage,0);console.log('Captured',vfx,damage);
    }
  }finally{ff.stdin.end();}
  assert.equal((await done)[0],0);assert.deepEqual(errors,[]);
}finally{await h.close();}
