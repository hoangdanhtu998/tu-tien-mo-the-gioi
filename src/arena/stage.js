import * as T from 'three';
import '../render/tone.js';
import { TIERS } from '../quality.js';
import { resolution } from '../render/scale.js';
import { makeNoise } from '../world/textures.js';
import { U } from '../world/air.js';
import { makeRain,rainAt } from '../world/rain.js';
import { clamp } from '../world/noise.js';
import { ARENA as A } from '../timing.js';
import { makeFloor } from './floor.js';
import { landscape } from './scape.js';
import { fractures } from './blocks.js';
import { makeShadows } from './shadows.js';
import { makeImpact } from './impact.js';
import { makeFragments } from './debris.js';
import { stoneSlam } from './stone-slam.js';
import { hunterFx } from './hunter-fx.js';
import { guardian } from './guardians.js';
import { makeAtmosphere } from './atmosphere.js';
import { ARENA_REALMS, makeRealmSetpieces } from './realms.js';
import { RING } from './rules.js';

export function stage(canvas,tier,weather,mobile,reduced,hold,stoneWardenPreview=false){
  const low=tier==='low'||tier==='potato'||mobile,q=TIERS[tier]??TIERS.medium;
  const renderer=new T.WebGLRenderer({canvas,antialias:!low,powerPreference:q.noGpu?'low-power':'high-performance'});
  renderer.info.autoReset=false;renderer.toneMapping=T.CustomToneMapping;
  const camera=new T.PerspectiveCamera(48,1,.16,300),scene=new T.Scene();
  const scaling=resolution(renderer,mobile?1.22:q.dpr,!hold);
  const resize=()=>{scaling.size();camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();};
  resize();addEventListener('resize',resize);
  const {tNoise,tBump}=makeNoise(low?128:512);
  U.tNoise.value=tNoise;U.tBump.value=tBump;
  U.uSun.value.set(-.45,.73,.54).normalize();U.uHorizon.value.set('#c7b7a3');U.uZenith.value.set('#7598bf');
  U.uSunCol.value.set('#ffcf9a');U.uNight.value=.23;
  const sun=new T.DirectionalLight(0xffdeba,3.05),fill=new T.HemisphereLight(0xc2e2ff,0x483f35,0.92);
  sun.position.set(-5,8,4);
  const flash=new T.PointLight(0x99eeee,0,6);
  const floor=makeFloor(low),rain=makeRain(low?'low':tier,true),debris=makeFragments(low);
  const slam=stoneSlam(low);scene.add(slam.group);
  const hunters=hunterFx(low);scene.add(hunters.group);
  const wind={value:new T.Vector4(0,0,-99,0)};
  const pool=new Map();
  const getGuardian=id=>{
    if(!pool.has(id)){
      const g=guardian(id,low,tier==='high');
      g.mesh.visible=false;
      g.mesh.material.uniforms.flare=flare;
      g.mesh.material.uniforms.flareColor={value:floor.tint};
      scene.add(g.mesh);
      pool.set(id,g);
    }
    return pool.get(id);
  };
  let activeIds=[];
  const flare={value:new T.Vector4()};
  floor.mesh.material.uniforms.flare=flare;

  const activeEnemies=()=>activeIds.map(getGuardian);
  let shadows;
  const uRealm={value:0};
  const damage=fractures(),impact=makeImpact(low),atmo=makeAtmosphere(low,wind),realmSets=makeRealmSetpieces(low);scene.add(impact.mesh,atmo.group,realmSets.root);
  scene.add(...landscape(low,wind,tier==='high',damage,uRealm),floor.mesh,rain,flash,sun,fill,debris.mesh);
  const walk={groundAt:()=>0,feetAt:()=>0,canStand:(x,z)=>Math.hypot(x,z)<RING-.32};
  let shock=-10,strength=0,foe=false;
  function pulse(p,t,s,enemy=false,fracture=true,ground=true){
    shock=t;strength=s;foe=enemy;
    wind.value.set(p.x,p.z,t,s);
    debris.gust(p,t,s);
    if(!enemy&&fracture)damage.strike(p,t,s);
    flash.position.set(p.x,1.75,p.z);flash.color.copy(floor.tint);
    if(ground)floor.pulse(p,t,1.3+s);
  }
  function draw(t,at,me,state,pass){
    const c=me.follow.state;
    const h=clamp(1-(t-shock)/A.shake);
    const shake=reduced?0:h*h*strength;
    const pitch=clamp(c.pitch,.13,.73),reach=c.reach*clamp(.75+.327/camera.aspect,1,1.49)*(1.-.085*shake);
    const back=reach*Math.cos(pitch),sx=Math.sin(c.yaw),sz=Math.cos(c.yaw);
    let rise=0;for(const m of state.mobs)if(m.hp)rise=Math.max(rise,m.y*.31);
    if(reduced)rise=0;
    const side=camera.aspect<.9?.79:1.85;
    camera.position.set(at.x-sx*back-sz*side+shake*.135*Math.sin(54*h),1.49+reach*Math.sin(pitch)+shake*.122*Math.cos(43*h),at.z-sz*back+sx*side);
    camera.lookAt(at.x+sx*2.18,1.16+rise,at.z+sz*2.18);
    camera.fov=(camera.aspect<.85?62:48)+7.4*shake;
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    pass.scene.userData.impactPulse = reduced ? 0 : Math.min(1, h*h*strength*1.35);
    U.uEye.value.copy(camera.position); U.uTime.value=t;
    U.uRain.value=rainAt(t,weather);rain.visible=U.uRain.value>.001;
    const hero=state.player;
    me.body.uniforms.uDrench.value.set(hero.soak,hero.polish,t);
    flash.intensity=h*h*(foe?7:34)*strength;
    const afterburn=clamp(1-(t-shock)/A.fxTrail);
    flare.value.set(flash.position.x,flash.position.z,(h*h*2.45+afterburn*afterburn*.78)*strength,0);
    const cur=activeEnemies();
    for(const e of pool.values())e.mesh.visible=false;
    for(const m of state.mobs)cur[m.index].update(m,t);
    floor.update(t,state,me.body.world);debris.draw(state,t);impact.draw(t);slam.draw(t,state);hunters.draw(t,state);realmSets.update(t);
    scaling.frame(t);
    pass.scene.userData.enemies=state.mobs;
    renderer.info.reset();
    if(!low){
      if(!shadows){
        shadows=makeShadows(cur,me.body,tier==='high');
        Object.assign(floor.mesh.material.uniforms,{sunDepth:{value:shadows.atlas.depthTexture},
          sunMatrix:{value:shadows.matrix},texel:{value:1/shadows.atlas.width}});
      }
      shadows.draw(renderer);
    }
    pass.render(scene,camera);
    window.__info={...renderer.info.render,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,scale:scaling.scale};
  }
  let realmMode=0;
  function setRealm(next){
    realmMode=Math.max(0,Math.min(ARENA_REALMS.length-1,Number(next)|0));
    const cfg=realmSets.setRealm(realmMode);
    uRealm.value=cfg.uRealm;
    atmo.setRealm(cfg.uRealm);
    U.uHorizon.value.set(cfg.horizon);U.uZenith.value.set(cfg.zenith);U.uSunCol.value.set(cfg.sunCol);U.uNight.value=cfg.night;
    sun.color.setHex(cfg.sunColor);sun.intensity=cfg.sunInt;
    fill.color.setHex(cfg.fillSky);fill.groundColor.setHex(cfg.fillGnd);fill.intensity=cfg.fillInt;
    return cfg;
  }
  return {arena:true,damage,impact,slam,hunters,rain:t=>rainAt(t,weather),
    setBeastIds(ids){if(ids.every((id,i)=>id===activeIds[i]))return;shadows?.dispose();shadows=null;activeIds=ids.slice(0,3);activeIds.forEach(getGuardian);},
    setRealm,
    reset(){shock=-10;strength=0;wind.value.w=0;damage.reset();impact.reset();slam.reset();hunters.reset();},
    dispose(){shadows?.dispose();impact.dispose();slam.dispose();hunters.dispose();atmo.dispose();realmSets.dispose();removeEventListener('resize',resize);},quality:q,U,camera,renderer,scene,walk,floor,pulse,debris,draw,setWeather(next){weather=next;}};
}

