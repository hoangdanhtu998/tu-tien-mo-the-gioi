import * as T from 'three';
import { ARENA as A } from '../timing.js';
import { SECTS } from '../data/sects.js';
import { MOVES } from '../combat/moves.js';
import { RULES,shapes } from './rules.js';
import { condition } from './battle.js';
import './hud.css';

const paths=[
'M6 35 3 16 14 23 20 6 26 23 37 14 33 35 20 39Z M20 6 20 39 14 23 6 35 M26 23 20 39 33 35 M4 7 10 14 M36 6 31 13',
'M20 2V38 M4 11 36 29 M4 29 36 11 M14 7 20 12 26 7 M14 33 20 28 26 33 M5 18 12 16 10 9 M30 31 28 24 35 22 M5 22 12 24 10 31 M30 9 28 16 35 18',
'M8 36 14 22 4 23 24 3 21 15 35 10 13 37 20 21 13 22 M29 24 25 36 36 20 M6 14 15 3',
'M19 2C31 12 22 15 28 20Q34 18 33 12C46 35 21 42 11 35Q0 27 8 11Q9 19 16 19Q23 12 19 2Z M19 36Q14 30 20 22Q29 30 19 36Z',
'M8 19A12 12 0 0 1 31 15M32 21A12 12 0 0 1 9 25M8 15C-20 12 40 36 38 26Q38 23 33 21M4 17C-2 10 44 23 36 29 M26 4 31 4 M4 27 9 33',
'M20 2 24 15 36 20 24 25 20 38 16 25 4 20 16 15Z M4 6 11 11 M36 6 29 11 M4 34 11 29 M36 34 29 29',
];
export const hotkeys=['tho','thanh-hu-mon-lk','cu-kiem-mon-jjj','hoa-dao-o-ulo','ma-diem-mon-jklo'];
const names=['Thổ Bật','Băng','Lôi','Hỏa','Hố đen','Đã chọn'];
const colors=['#ffc471','#8eeeff','#b5bfff','#ff8d52','#de9aff','#8ae5c1'];
export function arenaHud(api,school,weather){
  const root=document.createElement('div');root.className='arena';document.body.append(root);
  root.innerHTML=`<header><section class="life"><b>Đài Vọng Nguyệt</b><div><i></i></div><small></small></section>
    <section class="score"></section>
    <nav><select data-a="beasts" aria-label="Chọn Trùm" style="min-height:44px;max-width:190px"></select><select data-a="tier" aria-label="Cảnh giới Tu Tiên" style="min-height:44px;max-width:162px"></select><select data-a="realm" aria-label="Truyền Tống Tiên Cảnh" style="min-height:44px;max-width:176px"></select><button data-a="mode"></button><button data-a="reset">Đặt lại</button><button data-a="exit">Về làng</button></nav></header>
    <div class="admin-banner" hidden style="position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:20;padding:8px 20px;border-radius:999px;background:linear-gradient(135deg,rgba(42,24,14,.92),rgba(22,16,28,.92));border:1px solid rgba(242,196,102,.7);color:#ffe9b5;font:600 14px/1.3 system-ui,sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.45);pointer-events:none"></div>
    <div class="labels"></div><div class="cast-title"></div><div class="aim-note"></div>
    <div class="combo-strip" style="position:fixed;left:50%;bottom:88px;transform:translateX(-50%);display:flex;gap:6px;z-index:12;pointer-events:auto"></div>
    <div class="bar"></div><div class="options"><button data-a="evade">Né</button><button data-a="book">Võ điển</button></div>
    <aside hidden><div class="row"><b>Võ điển</b><button data-a="close" aria-label="Đóng">×</button></div>
    <label>Môn phái<select name="school"></select></label>
    <label>Chiêu thức<select name="move"></select></label><p></p>
    <label>Thời tiết<select name="weather"><option value="clear">Trời quang</option><option value="rain">Mưa</option><option value="auto">Theo thời gian</option></select></label>
    <button data-a="audio" aria-pressed="true">Âm thanh · Bật</button>
    <button class="execute" data-a="use">Thi triển · Gán phím 6</button></aside>
    <div class="outcome" hidden><b></b><p></p><button data-a="retry">Đấu lại</button> <button data-a="practice">Tập chiêu</button></div>`;
  const get=s=>root.querySelector(s),button=k=>get('[data-a='+k+']'),book=get('aside'),bar=get('.bar');
  const life=get('.life i'),hp=get('.life small'),score=get('.score'),title=get('.cast-title'),note=get('.aim-note');
  const select=get('[name=school]'),moves=get('[name=move]'),sky=get('[name=weather]'),info=get('aside p');
  sky.value=weather;
  for(const s of SECTS)select.add(new Option(s.name,s.id));select.value=school;
  function describe(){
    const r=RULES[moves.value];
    info.textContent=shapes[r.area]+' · '+r.label+' · '+r.range+' m. '+r.move.desc;
  }
  function refresh(){
    moves.replaceChildren(...MOVES[select.value].map(m=>new Option(m.seq+' · '+m.name,m.vfx)));describe();
  }
  refresh();select.onchange=refresh;moves.onchange=describe;sky.onchange=()=>api.weather(sky.value);
  function toggle(show){book.hidden=!show;bar.hidden=show;get('.options').hidden=show;api.pause(show);}
  button('audio').onclick=()=>{
    const muted=api.audio();
    button('audio').textContent=muted?'Âm thanh · Tắt':'Âm thanh · Bật';
    button('audio').setAttribute('aria-pressed',String(!muted));
  };
  const tierSel=button('tier');
  for(const [val,label] of api.tierOptions)tierSel.add(new Option(label,val));
  tierSel.onchange=()=>api.tier(Number(tierSel.value));
  const realmSel=button('realm');
  for(const [val,label] of api.realmOptions)realmSel.add(new Option(label,val));
  realmSel.onchange=()=>{const cfg=api.realm(Number(realmSel.value));get('.life b').textContent=cfg.name;};
  const banner=get('.admin-banner');
  let bannerTimer=null;
  function announce(text){
    if(!text){banner.hidden=true;return;}
    banner.textContent='✦ Thiên Đạo: '+text;
    banner.hidden=false;
    clearTimeout(bannerTimer);
    bannerTimer=setTimeout(()=>{banner.hidden=true;},8000);
  }
  const bossSel=button('beasts');
  for(const [val,label] of api.bossOptions)bossSel.add(new Option(label,val));
  bossSel.onchange=()=>api.beasts(bossSel.value);
  bossSel.hidden=true; // Old monsters removed until new bosses are built
  button('mode').onclick=()=>api.mode();button('exit').onclick=api.exit;
  button('reset').onclick=()=>api.reset();button('evade').onclick=api.dodge;
  button('book').onclick=()=>toggle(true);button('close').onclick=()=>toggle(false);
  button('use').onclick=()=>{toggle(false);api.use(moves.value,select.value);bar.lastElementChild.title=RULES[moves.value].move.name;
    bar.lastElementChild.querySelector('span').textContent=moves.selectedOptions[0].text.split(' · ')[0];};
  button('retry').onclick=()=>api.reset(true);button('practice').onclick=()=>api.reset(false);
  const keys=names.map((name,i)=>{
    const el=document.createElement('button');el.style.setProperty('--hue',colors[i]);
    el.innerHTML=`<svg width="36" height="36" viewBox="0 0 40 40"><path d="${paths[i]}"/></svg><span>${name}</span><kbd>${i+1}</kbd>`;
    el.title=RULES[hotkeys[i]]?.move.name??'Thi triển chiêu đã chọn';el.onclick=()=>api.key(i);bar.append(el);return el;
  });
  const comboStrip=get('.combo-strip');
  const COMBO_DEFS=[['J','Đánh'],['K','Trọng'],['L','Kỹ'],['U','Hất'],['I','Lướt'],['O','Kết']];
  for(const [ch,lbl] of COMBO_DEFS){
    const b=document.createElement('button');
    b.style.cssText='padding:5px 11px;border-radius:6px;background:rgba(16,20,24,.82);border:1px solid rgba(226,201,143,.45);color:#f3ebd8;font:600 12px/1.2 system-ui,sans-serif;cursor:pointer;backdrop-filter:blur(6px)';
    b.innerHTML=`<b style="color:#f4cf7a">${ch}</b> <span style="opacity:.82">${lbl}</span>`;
    b.title=`Nhấn phím ${ch} để nối chuỗi combo ${ch}`;
    b.onclick=()=>api.combo?.(ch);
    comboStrip.append(b);
  }
  keys[5].title=RULES[moves.value].move.name;keys[5].querySelector('span').textContent=RULES[moves.value].move.seq;
  const labels=Array.from({length:3},(_,i)=>{
    const el=document.createElement('button');el.className='enemy';el.innerHTML='<span></span><div><i></i></div><small></small>';
    el.hidden=true;
    el.onclick=()=>api.pick(i);get('.labels').append(el);return el;
  });
  const nums=Array.from({length:18},()=>{
    const el=document.createElement('div');el.className='number';el.hidden=true;root.append(el);
    return {el,t:-10};
  });
  let slot=0,latest=-9,lastText='',miss=-9;
  const v=new T.Vector3();
  const occupied=[];
  function project(el,camera,x,y,z,dx=0,dy=0){
    v.set(x,y,z).project(camera);
    el.hidden=v.z>1||v.z< -1||Math.abs(v.x)>1.03||Math.abs(v.y)>1.1;
    if(el.hidden)return;
    let px=(v.x+1)*.5*innerWidth+dx,py=(1-v.y)*.5*innerHeight+dy;
    // Allocate nameplates first, then try the closest free damage lane.
    const tag=el.classList.contains('enemy'),compact=innerWidth<=960||innerHeight<=550;
    const w=tag?(compact?92:122):(compact?52:70),h=tag?48:(compact?26:34);
    const left=w/2+2,right=innerWidth-left,top=(compact?66:100)+h;
    const bottom=innerHeight-(innerWidth<=640?208:compact?66:90);
    let best=Infinity,bx,by;
    for(let row=0;row<=occupied.length+1;row++){
      for(const sign of row?[1,-1]:[1]){
        const y=Math.round(Math.max(top,Math.min(bottom,py+sign*row*h)));
        for(const offset of [0,-1,1,-2,2]){
          const x=Math.round(Math.min(right,Math.max(left,px+offset*w)));
          const cost=(px-x)**2+(py-y)**2*(tag?3:1);
          if(cost>=best)continue;
          if(occupied.some(r=>Math.abs(x-r.x)<(w+r.w)*.5&&y>r.y-r.h&&y-h<r.y))continue;
          best=cost;bx=x;by=y;
        }
      }
      if(best<(row*h)**2)break;
    }
    if(bx===undefined){el.hidden=true;return;}
    px=bx;py=by;occupied.push({x:px,y:py,w,h});
    el.style.transform='translate('+Math.round(px)+'px,'+Math.round(py)+'px) translate(-50%,-100%)';
  }
  function event(kind,e){
    if(kind==='reset'){
      slot=0;latest=miss=-9;for(const n of nums)n.t=-10;
      return;
    }
    if(kind==='cast'){
      latest=e.t;lastText=e.rule.move.name;keys.forEach((b,i)=>b.classList.toggle('active',hotkeys[i]===e.rule.move.vfx));
    }
    if(kind==='miss')miss=e.t;
    if(!['hurt','wound','heal','ward'].includes(kind))return;
    const prior=nums.find(n=>n.p===e.m&&n.kind===kind&&e.t>=n.t&&e.t-n.t<A.merge);
    const n=prior||nums[slot++%nums.length];
    n.amount=(prior?n.amount:0)+e.amount;n.kind=kind;
    n.t=e.t;n.p=e.m;n.side=e.m?.pull?(e.m.index-1)*75:(slot%3-1)*22;
    n.el.style.color=({hurt:e.tint==='ice'?'#b2faff':e.tint==='burn'?'#ffab62':'#ffe097',wound:'#ff7063',heal:'#95efbd',ward:'#ffdc8a'})[kind];
    n.el.textContent=(kind==='hurt'||kind==='wound'?'−':'+')+n.amount;
  }
  const outcome=get('.outcome'),action=button('mode'),evade=button('evade');
  const set=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
  function frame(state,camera,lock,buffer){
    const {player:p,t}=state;
    life.style.width=100*p.hp/p.max+'%';
    set(hp,(state.duel?'Giao đấu':'Tập chiêu')+'   ·   '+p.hp+' / '+p.max+(p.shield?'  ◇ '+p.shield:''));
    set(action,state.duel?'Tập chiêu':'Giao đấu');
    set(score,'Sát thương  '+state.total+'   /   Hạ  '+state.kills);
    set(title,buffer|| (t-latest<A.home?lastText:''));
    set(note,t-miss<A.label?'Đánh hụt':state.combo>1&&t-state.last<A.home?state.combo+' đòn liên tiếp':'');
    evade.disabled=t<p.dodge;
    occupied.length=0;
    for(const m of state.mobs){
      const e=labels[m.index];
      if(!m.hp){e.hidden=true;continue;}
      e.classList.toggle('focus',m===lock);
      project(e,camera,m.x,m.y+m.height+.16,m.z);
      set(e.firstChild,(m===lock?'◆ ':'')+m.name+'  '+m.hp);
      e.children[1].firstChild.style.width=m.hp/m.max*100+'%';
      set(e.lastChild,m.wind?'Sắp đánh':condition(m,t));
    }
    for(const n of nums){
      const age=(t-n.t)/A.label;
      if(age>=1){n.el.hidden=true;continue;}
      const m=n.p||p;
      project(n.el,camera,m.x,(m.y||0)+(m.height||1.83)*.62,m.z,n.side,-age*78);
      n.el.style.opacity=Math.min(1,(1-age)*3);
    }
    outcome.hidden=!state.result;
    if(state.result){set(outcome.firstChild,state.result);set(outcome.children[1],'Đã hạ '+state.kills+'/3 · '+state.total+' sát thương');}
  }
  return {event,frame,toggle,announce,setTierUi(v){tierSel.value=String(v);},setRealmUi(v,name){realmSel.value=String(v);if(name)get('.life b').textContent=name;},setBossUi(v){bossSel.value=String(v);},get open(){return !book.hidden;}};
}

