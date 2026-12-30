// Unpaused input, mobile preview, and deterministic 30 fps renders for visual review.
import { mkdirSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import { openHarness } from './harness.mjs';
import { MOVES } from '../src/combat/moves.js';
const base='proof/spells', errors=[];
mkdirSync(base+'/live',{recursive:true});
mkdirSync('proof/video',{recursive:true});
const h=await openHarness({port:5209});
async function page(query,mobile=false){
  const p=await h.browser.newPage({viewport:mobile?{width:844,height:390}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error'||/GL_INVALID/.test(m.text()))errors.push(m.text().slice(0,1200));});
  await p.goto(h.base+'?probe&'+query);
  await p.waitForFunction(()=>window.__play,null,{timeout:90000});
  return p;
}
async function live(touch){
  const p=await page('p=tho&q=medium&weather=rain',touch);
  const mode=touch?'touch':'desktop';
  await p.waitForFunction(()=>window.__world.U.uTime.value>0);
  const shoot=async path=>p.screenshot({path:base+'/'+path+'.jpg',type:'jpeg',quality:92});
  await shoot('rain-'+mode);
  const toggle=p.getByRole('button',{name:'Thử chiêu'});
  const click=locator=>touch?locator.tap():locator.click();
  await click(toggle);
  await p.locator('select[name=school]').selectOption('hoang-phong-coc');
  await p.locator('select[name=move]').selectOption('tho');
  await p.locator('select[name=weather]').selectOption('clear');
  await shoot('menu-'+mode);
  await click(p.getByRole('button',{name:'Thi triển'}));
  await p.waitForFunction(()=>window.__play.pass.scene.children.length===1);
  await p.waitForFunction(()=>window.__play.effects.length===0);
  if(touch){
    await click(toggle);
    await p.locator('select[name=school]').selectOption('quy-linh-mon');
    await p.locator('select[name=move]').selectOption('quy-linh-mon-jj');
    await click(p.getByRole('button',{name:'Thi triển'}));
  }else{
    await p.keyboard.press('KeyU');
  }
  await p.waitForFunction(()=>window.__play.pass.scene.children.length===1);
  const samples=[];
  for(let i=0;i<260;i++){
    const s=await p.evaluate(()=>{
      const P=window.__play,root=P.pass.scene.children[0];
      if(!root)return null;
      return {age:root.userData.age,name:root.name,calls:P.pass.status.calls,
        elbow:P.me.body.world[7].elements.slice(12,15),leftFoot:P.me.body.world[10].elements.slice(12,15)};
    });
    if(!s)break;
    s.path='live/'+mode+'-'+String(i).padStart(3,'0');
    samples.push(s);await shoot(s.path);
  }
  assert(samples.length>=5 && samples.some(s=>s.age<.4) && samples.some(s=>s.age>1.4));
  assert.equal(samples[0].name,touch?'Ma Thủ Song Điệp':'Thổ Bật');
  const elbows=samples.map(s=>s.elbow[1]);
  assert(Math.max(...elbows)-Math.min(...elbows)>.12);
  writeFileSync(base+'/live/'+mode+'.json',JSON.stringify(samples,null,2));
  if(!touch){
    await p.keyboard.down('KeyW');await p.keyboard.press('KeyU');
    await p.waitForFunction(()=>window.__play.pass.scene.children[0]?.userData.age>.51);
    await shoot('running');
    assert(await p.evaluate(()=>window.__play.me.mover.state.v>0));
    await p.keyboard.up('KeyW');
  }
  await p.close(); console.log('PASS live',mode,samples.length);
}
async function film(){
  const p=await page('p=tho&q=medium&weather=rain&hold');
  await p.evaluate(()=>window.__play.frame(10));
  const moves=[['hoang-phong-coc','U'],['thanh-hu-mon','LK'],['cu-kiem-mon','JJJ'],['quy-linh-mon','UK'],
    ['quy-linh-mon','JJ'],['hoa-dao-o','ULO'],['ma-diem-mon','JKLO']];
  const proc=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','pipe:0',
    '-an','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','proof/video/chiêu-thức.mp4'],
    {stdio:['pipe','inherit','inherit'],windowsHide:true});
  const finished=once(proc,'close');
  try {
    for(let i=0;i<moves.length;i++){
      const [id,key]=moves[i],move=MOVES[id].find(m=>m.seq===key);
      const t=10+2.8*i;
      await p.evaluate(({t,id,move})=>{window.__play.frame(t);window.__play.spawn(id,move);},{t,id,move});
      for(let f=0;f<84;f++){
        const jpg=await p.evaluate(t=>{window.__play.frame(t);return document.querySelector('#view').toDataURL('image/jpeg',.96).split(',')[1];},t+f/30);
        const data=Buffer.from(jpg,'base64');
        if([6,24,30,48].includes(f))writeFileSync(base+'/'+move.vfx+'-'+f+'.jpg',data);
        if(!proc.stdin.write(data))await once(proc.stdin,'drain');
      }
      console.log('captured',move.name);
    }
  } finally {proc.stdin.end();}
  assert.equal((await finished)[0],0);
  for(const bloom of [true,false]){
    const jpg=await p.evaluate(bloom=>{
      const P=window.__play;P.pass.bloom=bloom;P.frame(40);P.spawn('ma-diem-mon',{vfx:'ma-diem-mon-jklo'});P.frame(41);
      return document.querySelector('#view').toDataURL('image/png').split(',')[1];
    },bloom);
    writeFileSync(base+'/bloom-'+bloom+'.png',Buffer.from(jpg,'base64'));
    await p.evaluate(()=>window.__play.frame(44));
  }
  await p.close();
}
try {
  if(process.argv[2]!=='film'){await live(false);await live(true);}
  if(process.argv[2]!=='live')await film();
  assert.deepEqual(errors,[]);
} finally {await h.close();}
console.log('PASS no page or GL errors');

