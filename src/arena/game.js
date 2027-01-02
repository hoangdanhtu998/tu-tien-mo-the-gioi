import * as THREE from 'three';
import { play,renderAt,setDraw } from '../render/clock.js';
import { makePlayer } from '../player/player.js';
import { makeInput } from '../player/input.js';
import { makeFight,makeFightView,sectOfPerson } from '../combat/fight.js';
import { SPELLS } from '../fx/spells.js';
import { makeSpellPass } from '../fx/pass.js';
import { ARENA as A, THUNDER as V } from '../timing.js';
import { makeBattle,spawnPoint } from './battle.js';
import { STYLES } from '../combat/styles.js';
import { RULES,acquire } from './rules.js';
import { arenaHud,hotkeys } from './hud.js';
import { arenaSound } from './foley.js';
import {performanceFor,registerContact} from '../combat/performance.js';
import { makeThunder } from '../fx/thunder.js';
import { makeRiverCrest } from '../fx/river-crest.js';
import { makeSpectacle } from '../fx/spectacle.js';
import { makeTrungKyTier } from '../player/trung-ky.js';
import { makeWeaponHolder, DEFAULT_WEAPON_BY_PERSON } from '../player/weapons.js';
import { CULTIVATION_REALMS, getSectTheme } from '../data/cultivation.js';
import { ARENA_REALMS } from './realms.js';
import { attachAdminClient, readAdminConfig } from '../data/admin-store.js';
import { roster } from './rules.js';
import { stage } from './stage.js';

export function enterArena({canvas,body,face,person,tier,params}){
  const mobile=!!(navigator.userAgentData?.mobile||/Android|iPhone|iPad|iPod/.test(navigator.userAgent)||
    (navigator.maxTouchPoints>0&&Math.min(innerWidth,innerHeight)<=540));
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches,hold=params.has('hold');
  const weather=params.get('weather')||'clear';
  const stoneWardenPreview=params.get('beast')==='thach-cot-co-te';
  const w=stage(canvas,tier,weather,mobile,reduced,hold,stoneWardenPreview);
  const me=makePlayer(w,spawnPoint(),body),hero=me.mover.state,cam=me.follow.state;
  let sect=Object.hasOwn(SPELLS,params.get('mon'))?params.get('mon'):sectOfPerson(person),fight=makeFight(sect);
  const fightView=makeFightView();
  const trungKy=makeTrungKyTier(me.body.world,sect,person);
  w.scene.add(trungKy.root);
  const weaponFx=makeWeaponHolder(me.body.world);
  try{
    weaponFx.setWeapon(localStorage.getItem('weaponId')||DEFAULT_WEAPON_BY_PERSON[person]||'mac-van-but');
    weaponFx.setStance(person.startsWith('hy3d-')?'float':(localStorage.getItem('weaponStance')||'hand'));
    me.body.setOutfitDye(localStorage.getItem('outfitDye')||'original');
  }catch{weaponFx.setWeapon(DEFAULT_WEAPON_BY_PERSON[person]||'mac-van-but');}
  w.scene.add(weaponFx.root);
  let realmLevel=0,realmMode=0,adminCfg=readAdminConfig(),lastAnnounceId=0;
  const curRealm=()=>CULTIVATION_REALMS[realmLevel];
  // TsubuNova 24-bit cinematic WAV SFX clips for ultimate skills
  const sfxBank={
    fire:new Audio('./sfx/tsubunova-fire.wav'),
    void:new Audio('./sfx/tsubunova-void.wav'),
    thunder:new Audio('./sfx/tsubunova-thunder.wav'),
  };
  for(const a of Object.values(sfxBank))a.volume=0.38;
  function playTsubuSfx(key){
    const a=sfxBank[key];if(!a)return;
    try{a.currentTime=0;a.play().catch(()=>{});}catch{}
  }
  if(face)me.body.wear(face);
  const pass=makeSpellPass(w.renderer,{mobile,reduced,low:tier==='low',bloom:params.get('bloom')!=='0'});
  const spectacle=makeSpectacle(mobile||tier==='low');
  pass.scene.add(spectacle.group);
  // 3D Glowing Golden Bagua Parry Hex-Shield Dome (flares cleanly when pressing `G`!)
  const parryShield=new THREE.Group();
  const parryHex=new THREE.Mesh(
    new THREE.CircleGeometry(1.15,6),
    new THREE.MeshBasicMaterial({color:'#ffe28a',transparent:true,opacity:0.42,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})
  );
  const parryRim=new THREE.Mesh(
    new THREE.RingGeometry(1.02,1.18,6),
    new THREE.MeshBasicMaterial({color:'#fff4c8',transparent:true,opacity:0.92,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})
  );
  parryShield.add(parryHex,parryRim);
  parryShield.visible=false;
  w.scene.add(parryShield);
  let parryShowUntil=-10;
  let hitstop=0;
  const contacts=new WeakMap(),effects=[],sound=arenaSound(hold&&params.has('probe'));
  addEventListener('pagehide',e=>e.persisted?sound.clear():sound.dispose());
  if(!hold){
    pass.prepare(w.scene,w.camera,scene=>{
      const examples=[hotkeys[0],'cu-kiem-mon-j'].map(key=>{
      const {id,move}=RULES[key];
      return SPELLS[id].make({x:0,y:0,z:0,face:0,move,bones:me.body.world,action:performanceFor(RULES[key]),reduced},scene,0);
      });
      if(person==='thuy-vu'){
        const r=RULES['thanh-hu-mon-ik'];
        examples.push(makeRiverCrest({x:0,y:0,z:0,face:0,move:r.move,action:performanceFor(r),
          aim:{reach:r.range},bones:me.body.world},scene,0,{low:mobile||tier==='low'}));
      }
      return examples;
    });
    addEventListener('pagehide',e=>{
      if(e.persisted)return;
      for(const fx of effects)fx.dispose();
      spectacle.dispose();
      pass.dispose();
      w.dispose();
    });
  }
  let hud,paused=false,prev=0,now=0,picked=-1,queued=null,step=0;
  let saved=fight.moves[0].vfx;
  const battle=makeBattle(hero,onEvent),s=battle.state;
  function onEvent(kind,e){
    hud?.event(kind,e);
    sound.event(kind,e);
    switch(kind){
      case 'reset': me.resetEvade();w.reset();w.floor.reset();w.debris.clear();spectacle.reset();hitstop=0;break;
      case 'evade': me.evade(e.t,e.angle);w.floor.beginSkid(s.player,e.t,e.angle);spectacle.onEvade({x:s.player.x,z:s.player.z,angle:e.angle,t:e.t});break;
      case 'parry-stance': parryShowUntil=e.t+0.42;spectacle.onCast({ox:s.player.x,oz:s.player.z,tx:s.player.x,tz:s.player.z,face:s.player.face,power:2,vfxScale:0.85,color:'#ffe48c',t:e.t});break;
      case 'parry': parryShowUntil=e.t+0.55;hitstop=0.085;hud?.announce(`✦ PHẢN ĐÒN HOÀN HẢO ×${e.count} (+${e.counterDamage} ST)!`);spectacle.onImpact({x:e.m.x,z:e.m.z,face:s.player.face,power:5,vfxScale:1.4,color:'#ffdf78',t:e.t});break;
      case 'cast': {
        const {aim:a,rule:r,t}=e,school=SPELLS[r.id];
        const form=school.forms[r.move.vfx];
        const action=performanceFor(r);
        if(action)action.lunge=e.lunge;
        me.lunge(e.lunge);
        const hits=r.move.vfx===V.id?[]:action;
        if(hits)contacts.set(e,hits);
        me.cast(r.move,form,t,hits);
        if(r.move.vfx===V.id)playTsubuSfx('thunder');
        else if(r.move.vfx==='hoa-dao-o-ulo')playTsubuSfx('fire');
        else if(r.move.vfx==='ma-diem-mon-jklo')playTsubuSfx('void');
        const spellColor=STYLES[r.move.vfx]?.body??school.palette[0];
        w.floor.ink.set(spellColor);
        const rm=curRealm();
        spectacle.onCast({ox:a.ox,oz:a.oz,tx:a.x,tz:a.z,face:a.face,power:r.power+rm.powerBonus,vfxScale:rm.vfxScale*(adminCfg.vfxScaleMult||1),color:spellColor,t});
        const earth=r.move.vfx==='tho';
        const origin={action,reduced,x:earth?a.x:a.ox,z:earth?a.z:a.oz,y:0,face:a.face,move:r.move,bones:me.body.world,aim:a};
        if(effects.length>=pass.maxCasts)effects.shift().dispose();
        const low=mobile||tier==='low';
        effects.push(person==='thuy-vu'&&r.move.vfx==='thanh-hu-mon-ik'
          ?makeRiverCrest(origin,pass.scene,t,{low})
          :r.move.vfx===V.id?makeThunder({...origin,hits,low,reduced},pass.scene,t):school.make(origin,pass.scene,t));
        break;
      }
      case 'impact':{
        const power=.31+e.rule.power*.143;
        const spellColor=STYLES[e.rule.move.vfx]?.body??SPELLS[e.rule.id].palette[0];
        const rm=curRealm();
        // Preserve the decoration query independently of the hit camera.
        w.damage.strike(e.aim,e.t,power);
        spectacle.onImpact({x:e.aim.x,z:e.aim.z,face:e.aim.face??0,power:e.rule.power+rm.powerBonus,vfxScale:rm.vfxScale*(adminCfg.vfxScaleMult||1),color:spellColor,t:e.t});
        w.floor.tint.set(spellColor);
        w.pulse(e.aim,e.t,power*.92,false,false,e.rule.area==='S');
        if(!hold&&!reduced&&e.rule.power>=2)hitstop=Math.max(hitstop,0.042+e.rule.power*0.008);
        if(e.rule.area!=='S')break;
        w.floor.pulse(e.aim,e.t,1.35);
        break;
      }
      case 'hurt':{
        const hits=contacts.get(e.cast);
        if(!hits){w.debris.burst(e.m,e.t,e.tint);break;}
        const {m,t,step:i}=e,wet=w.rain(t)>.5;
        if(hits.score){
          const r=hits.rule;
          if(registerContact(hits,e.cast,i,m,t)){
            const power=(.13+.082*r.power)*(i===r.hits-1?1:.59);
            w.floor.tint.set(STYLES[r.move.vfx]?.body??SPELLS[r.id].palette[0]);
            w.pulse(m,t,power,false,false);
            sound.event('contact',{rule:r,t,step:i,wet});
          }
          if(m.y<.52){
            w.impact.emit(m,t,.28+.095*r.power);
            if(i===r.hits-1&&(!wet||e.tint!=='hit'))w.debris.burst(m,t,e.tint);
          }
          break;
        }
        if(hits[i]===undefined){
          hits[i]=t-e.cast.t;
          const power=[.22,.29,.51][i];
          w.floor.tint.set(STYLES[V.id].body);
          w.pulse(m,t,power,false,false);
          sound.event('thunder',{t,step:i,wet});
        }
        if(m.y<.48){
          w.impact.emit(m,t,i===2?.89:.44);
          if(!wet&&i===2)w.debris.burst(m,t);
        }
        break;
      }
      case 'land':w.debris.burst(e.m,e.t);w.floor.pulse(e.m,e.t,1.6);w.impact.emit(e.m,e.t,e.m.kick);break;
      case 'break':w.debris.burst(e.m,e.t,'break');break;
      case 'strike':
        if(e.m.index===0){
          w.floor.tint.set('#b79a73');w.pulse(e.aim,e.t,.67,true,false,false);
          w.slam.strike(e.m,e.aim,e.t);
        }else{
          w.floor.tint.set(e.m.index===1?'#df7939':'#91bbc2');
          w.pulse(e.aim,e.t,e.m.index===1?.39:.31,true,false,false);
          w.hunters.strike(e.m,e.aim,e.t);
        }
        break;
    }
  }
  const aim=()=>acquire(hero,cam.yaw,s.mobs,picked);
  function cast(vfx){
    if(paused||s.result||!RULES[vfx])return;
    if(!battle.attack(vfx,cam.yaw,picked))queued=vfx;
    else queued=null;
  }
  const BOSS_PACKS={'thien-luan':{label:'Thiên Luân Vệ · Xích Đao · Tử Dực',ids:[15,16,17]}};
  const META_BY_ID={15:roster[0],16:roster[1],17:roster[2]};
  let curPack='thien-luan';
  function applyBeastNames(){
    const ids=BOSS_PACKS[curPack].ids;
    const hpMult=adminCfg.bossHpMult||1;
    w.setBeastIds(ids);
    for(let i=0;i<3;i++){
      const m=s.mobs[i],meta=META_BY_ID[ids[i]];
      if(m&&meta){
        const maxHp=Math.max(20,Math.round(meta.hp*hpMult));
        Object.assign(m,{name:meta.name,height:meta.height,r:meta.r,mass:meta.mass,max:maxHp,hp:maxHp});
      }
    }
  }
  function reset(duel=s.duel){
    for(const fx of effects)fx.dispose();
    effects.length=0;queued=null;picked=-1;fight=makeFight(sect);me.body.soft.reset();me.resetCast();
    Object.assign(cam,{yaw:0,pitch:.34,reach:6.05});
    battle.restart(duel,s.t);
    applyBeastNames();
  }
  function dodge(){if(!paused){const i=read();battle.dodge(i.x||i.y?cam.yaw-Math.atan2(i.x,i.y):cam.yaw+Math.PI*.5);}}
  const key=i=>cast(hotkeys[i]??saved);
  function exit(){
    const url=new URL(location.href);
    for(const k of ['arena','hold','probe','duel'])url.searchParams.delete(k);
    location.href=url.href;
  }
  function setTier(lvl){
    realmLevel=Math.max(0,Math.min(CULTIVATION_REALMS.length-1,lvl|0));
    const rm=trungKy.setRealmLevel(realmLevel);
    const theme=getSectTheme(sect);
    me.body.setRealm(realmLevel,theme.primary);
    if(realmLevel>0){
      w.floor.tint.set(theme.primary);
      w.pulse(hero,now,0.45+realmLevel*0.10,false,false,true);
      spectacle.onImpact({x:hero.x,z:hero.z,face:hero.face,power:Math.min(5,1+realmLevel),vfxScale:rm.vfxScale*(adminCfg.vfxScaleMult||1),color:theme.primary,t:now});
      playTsubuSfx(realmLevel>=4?'thunder':'fire');
    }
    return rm;
  }
  function teleportRealm(id){
    realmMode=Math.max(0,Math.min(ARENA_REALMS.length-1,id|0));
    const cfg=w.setRealm(realmMode);
    // Instant Teleport golden Bagua flash!
    w.floor.tint.set(cfg.sunCol);
    w.pulse(hero,now,0.58,false,false,true);
    spectacle.onImpact({x:hero.x,z:hero.z,face:hero.face,power:3,vfxScale:1.25,color:cfg.sunCol,t:now});
    return cfg;
  }
  hud=arenaHud({pick(i){picked=picked===i?-1:i;},use(vfx,id){saved=vfx;sect=id;fight=makeFight(id);trungKy.setSectTheme(id);cast(vfx);},
    bossOptions:Object.entries(BOSS_PACKS).map(([k,v])=>[k,v.label]),
    tierOptions:CULTIVATION_REALMS.map(r=>[String(r.level),`${r.level+1}. ${r.name}`]),
    realmOptions:ARENA_REALMS.map(r=>[String(r.id),`✦ Tele: ${r.name}`]),
    tier:setTier,
    realm:teleportRealm,
    beasts(packKey){curPack=packKey;reset(s.duel);},
    reset,mode:()=>reset(!s.duel),exit,dodge,key,combo:k=>{if(!paused)for(const m of fight.press(k,s.t))cast(m.vfx);},audio:sound.toggle,pause(v){paused=v;if(v)sound.clear();},weather:w.setWeather},sect,weather);
  reset(params.has('duel'));
  const adminClient=attachAdminClient({
    getTelemetry:()=>({
      name:person,sect,mode:'Arena',
      location:ARENA_REALMS[realmMode]?.name??'Đài Vọng Nguyệt',
      realm:CULTIVATION_REALMS[realmLevel]?.name??'Trúc Cơ Sơ Kỳ',
      hp:s.player.hp,maxHp:s.player.max,damage:s.total,kills:s.kills,
    }),
    onConfig(cfg){
      adminCfg=cfg;
      if(cfg.maxHp&&cfg.maxHp!==s.player.max){s.player.max=cfg.maxHp;s.player.hp=Math.min(s.player.hp,cfg.maxHp);}
      if(cfg.godMode)s.player.hp=s.player.max;
      if(cfg.weather)w.setWeather(cfg.weather);
      if(cfg.realmLevel!==null&&cfg.realmLevel!==undefined&&cfg.realmLevel!==realmLevel){setTier(cfg.realmLevel);hud.setTierUi(cfg.realmLevel);}
      if(cfg.arenaRealm!==null&&cfg.arenaRealm!==undefined&&cfg.arenaRealm!==realmMode){const r=teleportRealm(cfg.arenaRealm);hud.setRealmUi(cfg.arenaRealm,r.name);}
      if(cfg.announcement&&cfg.announcementId!==lastAnnounceId){lastAnnounceId=cfg.announcementId;hud.announce(cfg.announcement);}
    },
    onCommand(cmd){
      if(cmd.type==='heal'){s.player.hp=s.player.max;hud.announce('Đã hồi phục toàn bộ chân nguyên!');}
      else if(cmd.type==='tele-arena'&&cmd.realmId!==undefined){const r=teleportRealm(cmd.realmId);hud.setRealmUi(cmd.realmId,r.name);hud.announce(`Truyền tống tới ${r.name}`);}
      else if(cmd.type==='boss-pack'&&BOSS_PACKS[cmd.pack]){curPack=cmd.pack;hud.setBossUi(cmd.pack);reset(s.duel);}
      else if(cmd.type==='announce'&&cmd.text){hud.announce(cmd.text);}
      else if(cmd.type==='kick'){hud.announce('Phiên của bạn đã bị Quản Trị Viên ngắt kết nối!');setTimeout(()=>exit(),1600);}
      else if(cmd.type==='reset'){reset(s.duel);}
    },
  });
  addEventListener('pagehide',e=>{if(!e.persisted)adminClient.dispose();});
  const read=makeInput(canvas,{drag:(x,y)=>{if(!paused)me.follow.drag(x,y);},zoom:me.follow.zoom,act:dodge,menu:()=>hud.toggle(!hud.open),fps:()=>{},
    combo:k=>{if(!paused)for(const m of fight.press(k,s.t))cast(m.vfx);}});
  addEventListener('keydown',e=>{
    if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.code==='Escape'&&hud.open){hud.toggle(false);return;}
    if(paused)return;
    if(/^Digit[1-6]$/.test(e.code))key(Number(e.code.at(-1))-1);
    if(e.code==='Space'){e.preventDefault();dodge();}
    if(e.code==='KeyG'){if(battle.parry())hud.announce('🛡️ Thế Đỡ Đòn (Parry · G)');}
    if(e.code==='KeyR')reset();
  });
  // Clickable Parry (G) button for mouse/mobile players in Arena
  const parryBtn=document.createElement('button');
  parryBtn.type='button';
  parryBtn.textContent='🛡️ Đỡ Đòn (G)';
  parryBtn.style.cssText='position:fixed;right:18px;bottom:86px;z-index:22;background:rgba(16,22,32,.84);color:#ffe49c;border:1px solid rgba(244,214,140,.55);border-radius:8px;padding:9px 14px;font:600 13px system-ui,sans-serif;cursor:pointer;backdrop-filter:blur(6px)';
  parryBtn.onclick=()=>{if(!paused&&battle.parry())hud.announce('🛡️ Thế Đỡ Đòn (Parry · G)');};
  document.body.append(parryBtn);
  addEventListener('pagehide',e=>{if(!e.persisted)parryBtn.remove();});
  const want=()=>{
    if(s.result||s.t<hero.dash||(battle.lunge&&s.t<battle.lunge.hit))return null;
    const i=read(),a=cam.yaw;
    if(!i.x&&!i.y)return null;
    return {x:Math.sin(a)*i.y-Math.cos(a)*i.x,z:Math.cos(a)*i.y+Math.sin(a)*i.x};
  };
  // Same one-tick render delay as the player's mover. Physics and hit
  // queries always use the authoritative values on the fixed clock.
  const display=Object.create(s),previous=s.mobs.map(()=>({}));
  display.mobs=s.mobs.map(m=>Object.create(m));
  const axes=['x','y','z','walk','tilt','lean','speed'];
  function interpolate(t){
    const f=Math.min(1,Math.max(0,(t-s.t)/A.step));
    for(let i=0;i<s.mobs.length;i++){
      const m=s.mobs[i],old=previous[i];
      if(Object.getPrototypeOf(display.mobs[i])!==m)display.mobs[i]=Object.create(m);
      const visual=display.mobs[i];
      const blend=old.mob===m&&old.birth===m.birth;
      for(const k of axes)visual[k]=blend?old[k]+(m[k]-old[k])*f:m[k];
      const a=m.face-old.face;
      visual.face=blend?old.face+Math.atan2(Math.sin(a),Math.cos(a))*f:m.face;
    }
    return display;
  }
  w.tick=t=>{
    for(let i=0;i<s.mobs.length;i++){
      const m=s.mobs[i],old=previous[i];
      old.mob=m;old.face=m.face;old.birth=m.birth;
      for(const k of axes)old[k]=m[k];
    }
    const prior=battle.lunge?.done??0;
    battle.tick(t,w.rain(t));
    const l=battle.lunge;
    if(l?.path==='skate'&&l.done>prior){
      if(!prior)w.floor.beginSkid(hero,t,Math.atan2(l.dx,l.dz));
      else w.floor.skid(hero,t);
    }
    if(hero.dash>t)w.floor.skid(hero,t);
    if(queued&&t>=s.ready&&t>=hero.dash)cast(queued);
  };
  let lastDraw=-1;
  const intervals=params.has('probe')&&!hold?[]:null;
  setDraw(t=>{
    const dt=Math.max(0,t-prev);prev=t;
    if(paused)return;
    if(intervals&&dt>0&&intervals.length<2400)intervals.push(dt);
    const rawElapsed=hold?dt:Math.min(A.step*15,dt);
    let elapsed=rawElapsed;
    if(!hold&&hitstop>0){
      const take=Math.min(hitstop,rawElapsed);
      hitstop-=take;
      elapsed=take*0.22+(rawElapsed-take);
    }
    now+=elapsed;
    let at;
    // Bound each locomotion update even on a large, deterministic frame seek.
    do{step=Math.min(step+A.step*12,now);at=me.update(step,want);}while(step<now);
    for(const m of fight.update(s.t))cast(m.vfx);
    for(let i=effects.length-1;i>=0;i--)if(!effects[i].update(hold?s.t:now)){effects[i].dispose();effects.splice(i,1);}
    sound.frame(s.t);
    const curT=hold?s.t:now;
    if(adminCfg.godMode)s.player.hp=s.player.max;
    spectacle.update(curT,me.body.world,effects.length>0||hero.dash>curT);
    parryShield.visible=curT<parryShowUntil;
    if(parryShield.visible){
      parryShield.position.set(hero.x+Math.sin(hero.face)*0.95,1.05,hero.z+Math.cos(hero.face)*0.95);
      parryShield.rotation.set(0,hero.face,curT*2.2);
      const pulse=1.0+Math.sin(curT*28)*0.08;
      parryShield.scale.setScalar(pulse);
    }
    trungKy.update(curT,effects.length>0);
    weaponFx.update(curT);
    w.draw(curT,at,me,hold?s:interpolate(now),pass);
    if(lastDraw!==s.t||hold){const fv=fight.view(s.t);fightView.draw(fv);hud.frame(s,w.camera,aim(),fv.buffer);lastDraw=s.t;}
  });
  renderAt(0);
  if(params.has('probe'))window.__arena={battle,me,frame:renderAt,cast,reset,pass,world:w,effects,intervals,sound};
  if(!hold)play();
}

