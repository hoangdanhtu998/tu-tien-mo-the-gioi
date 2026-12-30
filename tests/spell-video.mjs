// node tests/spell-video.mjs [desktop|touch] [sectId]    — one eight-frame strip per move
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { openHarness } from './harness.mjs';
import { MOVES } from '../src/combat/moves.js';
import { SPELLS } from '../src/fx/spells.js';
import { castTiming, THO_WIRE as W } from '../src/timing.js';
import { SECTS } from '../src/data/sects.js';
import { STYLES } from '../src/combat/styles.js';

const mode=process.argv[2]??'desktop',touch=mode==='touch',filter=process.argv[3];
const out='proof/spells/'+mode, budget=touch?20:45;
const list=readFileSync('proof/chieu-chua-co-hieu-ung.md','utf8');
const wanted=[...list.matchAll(/^- (.+?) \[([A-Z]+)\] dmg (\d+)/gm)];
const moves=Object.values(MOVES).flat();
assert.equal(new Set(moves.map(m=>m.vfx)).size,moves.length);
assert.equal(new Set(Object.values(SPELLS).flatMap(s=>Object.values(s.forms))).size,moves.length);
for(const [,name,seq,dmg] of wanted)assert(moves.some(m=>m.name===name && m.seq===seq && m.dmg===+dmg),name);
assert.equal(wanted.length,moves.length-1);
mkdirSync(out,{recursive:true});
const h=await openHarness({port:touch?5208:5207});
const errors=[];
try{
  const c=await h.browser.newContext({viewport:touch?{width:844,height:390}:{width:1024,height:576},
    isMobile:touch,hasTouch:touch,deviceScaleFactor:1});
  const p=await c.newPage();
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error'||m.text().includes('GL_INVALID'))errors.push(m.text().slice(0,900));});
  await p.goto(h.base+'?hold&probe&q=low&weather=clear&p=tan-tu');
  await p.waitForFunction(()=>window.__play,null,{timeout:90000});
  for(const {id} of SECTS) {
    if(filter&&id!==filter)continue;
    const rows=[];
    for(const move of MOVES[id]){
      const t=move.vfx==='tho'?W:castTiming(move.dmg);
      const ages=move.vfx==='tho'?[.20,.28,.36,t.peak,.61,.8,1.6,2.10]:
        [t.build*.74,t.build+(t.lock-t.build)*.79,(t.lock+t.hit)*.5,t.peak,t.open,
        t.open+(t.cool-t.open)*.43,t.cool,t.cool+(t.life-t.cool)*.53];
      const r=await p.evaluate(({move,id,ages,t})=>{
        const P=window.__play, src=document.querySelector('#view'), canvas=document.createElement('canvas');
        const w=344,h=240;canvas.width=w*4;canvas.height=h*2;
        const ctx=canvas.getContext('2d',{alpha:false});ctx.fillStyle='#0d191e';ctx.fillRect(0,0,canvas.width,canvas.height);
        P.frame(10);const idle=window.__info.calls;
        P.spawn(id,move);
        const calls=[],total=[],arm=[],stage=P.pass.scene.children[0];
        if(!stage)throw Error(move.name+' is not in the VFX scene');
        for(let i=0;i<8;i++){
          P.frame(10+ages[i]);
          const dx=w*(i%4),dy=i<4?0:h;
          const sh=src.height*.85,sw=sh*w/(h-21);
          ctx.drawImage(src,(src.width-sw)*.5,src.height-sh,sw,sh,dx,dy,w-2,h-21);
          ctx.font='13px Segoe UI';ctx.fillStyle='#e8d6a0';
          ctx.fillText(move.name+'  ·  '+ages[i].toFixed(3)+' s',dx+9,dy+h-6);
          total.push(window.__info.calls);
          calls.push(P.pass.status.calls);
          arm.push(P.me.body.world[7].elements[13]);
        }
        const status={...P.pass.status};
        P.frame(10+t.life+.001);
        return {png:canvas.toDataURL('image/png').split(',')[1],calls,total,arm,idle,status,
          clean:P.effects.length===0&&P.pass.scene.children.length===0&&P.pass.status.calls===0};
      },{move,id,ages,t});
      assert.equal(errors.length,0,errors.join('\n'));
      assert(r.clean && r.status.depth && r.status.bloom && r.status.mobile===touch,JSON.stringify(r.status));
      assert(Math.max(...r.calls)<=budget && Math.max(...r.total)-r.idle<=budget);
      assert(r.arm.every(Number.isFinite));
      writeFileSync(out+'/'+move.vfx+'.png',Buffer.from(r.png,'base64'));
      delete r.png;
      const clip=STYLES[move.vfx];
      rows.push({id,...move,form:SPELLS[id].forms[move.vfx],palette:clip?[clip.shade,clip.body,clip.core]:SPELLS[id].palette,ages,t,...r});
    }
    writeFileSync(out+'/'+id+'.json',JSON.stringify(rows,null,2));
    console.log('PASS',mode,id,rows.length,'peak +'+Math.max(...rows.flatMap(r=>r.calls)));
  }
  const stress=await p.evaluate(()=>{
    const P=window.__play;
    P.frame(10);const idle=window.__info.calls;
    for(let i=0;i<12;i++)P.spawn('hoang-phong-coc',{vfx:'tho'});
    P.frame(10.84);
    const result={idle,live:window.__info.calls,concurrent:P.effects.length,...P.pass.status};
    P.frame(13);
    return {...result,after:window.__info.calls,remaining:P.effects.length};
  });
  assert.equal(errors.length,0,errors.join('\n'));
  assert(stress.calls<=budget && stress.live-stress.idle<=budget && !stress.remaining && stress.after===stress.idle,JSON.stringify(stress));
  writeFileSync(out+'/stress.json',JSON.stringify({...stress,errors}));
  console.log('PASS stress',stress);
  await c.close();
} finally {await h.close();}

