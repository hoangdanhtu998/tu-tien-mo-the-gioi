import * as T from 'three';
import {guardian} from '../arena/guardians.js';
import {roster,targetOf} from '../arena/rules.js';
import {confirm} from '../arena/contact.js';
import {SPIRIT as S, ARENA} from '../timing.js';

// Idle sentries protect a site. Only a confirmed hit starts a challenge.
export function makeWardens({scene,pads,walk,low,st,win,notify}){
  const sites=[['gate',0,-5],['herbs',-4.2,5.8],['array',5.6,1.6]];
  const mobs=sites.map(([site,dx,dz],index)=>{
    const x=pads[site].x+dx,z=pads[site].z+dz;
    const data=roster[index];
    return {...data,index,x,z,ground:walk.groundAt(x,z),max:data.hp,
      face:Math.atan2(-dx,-dz),y:0,tilt:0,lean:0,kick:0,speed:0,walk:0,
      ice:0,soak:0,polish:0,birth:0,last:-10,swing:-10,ready:0,wind:null};
  });
  let casts=[],recover=0;
  const label=document.createElement('div');
  label.id='warden';
  label.style.cssText='position:fixed;top:25%;left:50%;transform:translateX(-50%);z-index:18;border-radius:6px;padding:6px 12px;font:600 13px system-ui;background:#101923df;color:#ffe7ab;pointer-events:none;white-space:nowrap';
  label.hidden=true;
  document.body.append(label);
  function cast(rule,p,face,t){
    if(!rule||rule.area==='S'||t<recover)return;
    const m=mobs.find(o=>o.hp&&Math.abs(p.y-o.ground)<2&&Math.hypot(p.x-o.x,p.z-o.z)<14);
    if(!m)return;
    casts.push({rule,aim:targetOf(rule,p,face,null),m,birth:m.birth,step:0,hit:t+rule.timing.hit,targets:[]});
  }
  function reset(){
    casts=[];
    for(const m of mobs){
      m.wind=null;m.active=false;m.last=-10;m.swing=-10;
      if(m.hp)m.hp=m.max;
    }
    label.hidden=true;
  }
  function update(t,x,y,z){
    label.hidden=true;
    for(const m of mobs){
      const d=Math.hypot(m.x-x,m.z-z);
      if(!m.hp&&t>=m.dead+S.respawn)Object.assign(m,{hp:m.max,birth:t,dead:undefined});
      if(d>32){
        if(m.art)m.art.mesh.visible=false;
        if(m.active){m.active=false;m.wind=null;m.hp=m.max;}
        continue;
      }
      if(!m.art){
        m.art=guardian(15+m.index,low,!low);
        const mesh=m.art.mesh;
        mesh.name='warden-'+m.index;
        Object.assign(mesh.material.uniforms,{flare:{value:new T.Vector4()},flareColor:{value:new T.Color()}});
        scene.add(mesh);
      }
      const near=d<12&&Math.abs(y-m.ground)<2;
      if(!near){m.active=false;m.wind=null;if(m.hp)m.hp=m.max;}
      if(near&&m.hp){
        m.face=Math.atan2((m.wind?.x??x)-m.x,(m.wind?.z??z)-m.z);
        for(const c of casts){
          if(c.m!==m||c.birth!==m.birth)continue;
          while(c.step<c.rule.hits&&t>=c.hit+c.step*ARENA.nextHit&&m.hp){
            confirm(c,[m],t);
            const step=c.step++,r=c.rule;
            if(!c.targets.length)continue;
            m.hp=Math.max(0,m.hp-(Math.round((step+1)*r.damage/r.hits)-Math.round(step*r.damage/r.hits)));
            m.last=t;
            if(!m.active){m.active=true;m.ready=t+S.prepare;}
            if(!m.hp){m.dead=t;m.active=false;m.wind=null;win(m);break;}
          }
        }
        if(m.active){
          if(!m.wind&&t>=m.ready)m.wind={x,z,t,hit:t+S.warn};
          if(m.wind&&t>=m.wind.hit){
            if(Math.hypot(x-m.wind.x,z-m.wind.z)<m.danger){
              st.hp=Math.max(0,st.hp-m.attack);
              notify('−'+m.attack+' Sinh Lực');
              if(!st.hp){
                reset();recover=t+S.recovery;st.hp=Math.ceil(st.maxHp*.3);
                notify('Bại trận · Nghỉ 6 giây trước khi khiêu chiến lại');
              }
            }
            m.wind=null;m.swing=t;m.ready=t+S.rest;
          }
        }
        if(m.hp){
          label.hidden=false;
          label.style.color=m.wind?'#ff9070':'#ffdf98';
          label.textContent=m.name+'  '+m.hp+'/'+m.max+(m.wind?'  ·  Né ngay!':m.active?'':t<recover?'  ·  Hồi sức':'  ·  Ra chiêu để đấu');
        }
      }
      m.art.update(m,t);
      m.art.mesh.position.y+=m.ground;
    }
    casts=casts.filter(c=>Math.hypot(x-c.m.x,z-c.m.z)<12&&Math.abs(y-c.m.ground)<2&&c.m.hp&&c.step<c.rule.hits&&t<c.hit+ARENA.nextHit*c.rule.hits&&c.m.birth===c.birth);
  }
  return {mobs,cast,update,reset};
}
