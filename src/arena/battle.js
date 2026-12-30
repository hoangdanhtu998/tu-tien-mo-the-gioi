import { ARENA as A,SURFACE as S } from '../timing.js';
import { confirm } from './contact.js';
import { acquire, alive, dist, RING, roster, RULES, targetOf, verbs } from './rules.js';
import { makeParry } from '../combat/parry.js';

const dt=A.step;
const air=Math.exp(-A.airDrag*dt),rooted=Math.exp(-A.rootDrag*dt),frozen=Math.exp(-A.iceDrag*dt);
const start={x:0,z:-4.45,face:0};
export const spawnPoint=()=>({...start});
function monster(index,t){
  const data=roster[index], [x,z]=data.spawn;
  return {...data,index,x,z,y:0,max:data.hp,kick:0,tilt:0,tiltRate:0,lean:0,leanRate:0,vx:0,vz:0,vy:0,face:Math.atan2(-x,start.z-z),
    stun:0,ice:0,root:0,blind:0,slow:0,shock:0,mark:'',dot:null,pull:null,
    birth:t,drop:0,dead:undefined,landed:undefined,soak:0,polish:0,immune:0,ready:t+A.ready[index],last:-10,swing:-10,walk:0,still:0,speed:0,wind:null};
}
function confine(p,r){
  const d=Math.hypot(p.x,p.z),bound=RING-r;
  if(d<=bound)return 0;
  const nx=p.x/d,nz=p.z/d;
  p.x=nx*bound;p.z=nz*bound;
  const speed=Math.max(0,(p.vx||0)*nx+(p.vz||0)*nz);
  if(speed){p.vx-=1.38*speed*nx;p.vz-=1.38*speed*nz;}
  return speed;
}
export const condition=(m,t)=>m.hp<=0?'Tan rã':m.ice>t?'Đóng băng':m.pull?'Bị hút':m.y>.09?'Trên không':m.shock>t?'Tê liệt':m.root>t?'Trói':m.stun>t?'Choáng':m.blind>t?'Mê hoặc':m.slow>t?'Chậm':m.dot?.label||'';

// Pure fixed-step simulation. Retiring a graphical effect never cancels a pending blow.
export function makeBattle(player, emit=()=>{}){
  const mobs=[],casts=[],parrySys=makeParry();
  const state={player,mobs,casts,parry:parrySys.state};
  function restart(duel=false,t=0){
    parrySys.reset();
    Object.assign(player,start,{v:0,turnUntil:0,turnRate:0,phase:0,hp:160,max:160,shield:0,ward:0,regen:0,immune:0,dash:0,dodge:0,hit:-10});
    Object.assign(player,{soak:0,polish:0});
    Object.assign(state,{duel,result:'',kills:0,total:0,combo:0,last:-10,ready:t,t});
    mobs.length=casts.length=0;
    roster.forEach((_,i)=>mobs.push(monster(i,t)));
    emit('reset',{t});
  }
  function damage(m,value,label,t,tint='hit',cast=null){
    if(!alive(m))return 0;
    const amount=Math.min(m.hp,Math.max(1,Math.round(value)));
    m.hp-=amount;state.total+=amount;
    state.combo=t-state.last>A.home?1:state.combo+1;state.last=t;
    m.last=t;m.mark=label;
    emit('hurt',{t,m,amount,label,tint,cast,step:cast?.step});
    if(!alive(m)){
      m.wind=m.pull=m.dot=null;m.dead=t;state.kills++;
      emit('break',{t,m});
      if(state.duel&&mobs.every(e=>!alive(e)))state.result='Thắng trận';
    }
    return amount;
  }
  function addHealth(v,t){
    const heal=Math.min(v,player.max-player.hp);
    player.hp+=heal;
    if(heal)emit('heal',{t,amount:heal});
  }
  function attack(vfx,yaw,picked=-1){
    const rule=RULES[vfx], t=state.t;
    if(!rule||state.result||t+1e-6<state.ready||player.dash>t)return null;
    const lock=acquire(player,yaw,mobs,picked);
    const aim=targetOf(rule,player,yaw,lock);
    const hit=t+rule.timing.hit;
    const c={t,rule,aim,hit,step:0,targets:[],contacts:0,connected:new Set(),active:true};
    casts.push(c);
    state.ready=hit+A.cool*.38;
    player.aim=aim.face;player.turnUntil=hit;
    emit('cast',c);
    return c;
  }
  function impact(c,t){
    const {aim,rule:r}=c,{tags:s,power:k}=r;
    const first=c.step===0,last=c.step===r.hits-1;
    if(first){
      if(s.includes('w')){player.shield=25+9*k;player.ward=t+A.ward;emit('ward',{t,amount:player.shield});}
      if(s.includes('g')||s.includes('G'))addHealth(19,t);
      if(s.includes('G')){player.regen=4;player.healAt=t+A.regen;}
      if(s.includes('x'))player.hp=Math.max(1,player.hp-9);
      emit('impact',{t,aim,rule:r});
    }
    for(const hit of c.targets){
      const {m,nx,nz}=hit;
      if(!alive(m)||m.birth!==hit.birth||hit.paid===c.step)continue;
      hit.paid=c.step;
      if(m.immune>t)continue;
      const amt=Math.round((c.step+1)*r.damage/r.hits)-Math.round(c.step*r.damage/r.hits);
      const mod=(s.includes('x')?1.45:1)*(m.index===0&&!s.includes('a')?.87:1);
      m.impulseX=nx;m.impulseZ=nz;
      const dealt=damage(m,amt*mod,last?r.label:'Liên kích',t,s.includes('i')?'ice':s.includes('b')?'burn':'hit',c);
      c.connected.add(m.index);c.contacts++;
      if(s.includes('l'))addHealth(Math.ceil(dealt*.48),t);
      if(!alive(m))continue;
      m.still=t+A.home;
      if(!last)continue;
      if(s.includes('s'))m.slow=t+A.slow;
      if(s.includes('m'))m.blind=t+A.blind;
      if(s.includes('t'))m.stun=t+A.stun*(1+k*.45);
      if(s.includes('e'))m.shock=t+A.shock;
      if(s.includes('r'))m.root=t+A.root;
      if(s.includes('i')){m.ice=t+A.ice;m.vx=m.vz=0;m.freezeAt=t;}
      if(s.includes('b')||s.includes('c')){
        const burn=s.includes('b');
        m.dot={next:t+A.dot,until:t+A.burn,label:verbs[burn?'b':'c'],damage:burn?3+k:2+k,tint:burn?'burn':'cut'};
      }
      if(s.includes('v')||s.includes('q')){
        const drag=s.includes('q'), duration=r.voidWell?r.timing.cool-r.timing.hit:A.pull;
        m.pull={x:drag?player.x+nx:aim.x,z:drag?player.z+nz:aim.z,well:r.voidWell,until:t+duration,start:t};
      }
      if(s.includes('d')){
        if(m.y>.22)m.vy=-10;
        else {m.vy=5.25;m.drop=t+A.drop;}
        m.stun=t+A.drop+A.stun;
      }else if(s.includes('u'))m.vy=Math.max(m.vy,(8.15+k*.62)/Math.sqrt(m.mass));
      const force=(s.includes('p')?8.8+k*1.32:s.includes('u')?2.1:s.includes('r')||s.includes('v')?0:1.52)/m.mass;
      m.vx+=nx*force;m.vz+=nz*force;
      if(!m.pull){
        m.tiltRate+=Math.min(3.6,.48*force)*(nx*Math.cos(m.face)-nz*Math.sin(m.face));
        m.leanRate+=Math.min(4.3,.63*force)*(nx*Math.sin(m.face)+nz*Math.cos(m.face));
      }
      if(m.ice>t||m.shock>t||m.stun>t||m.pull||m.vy>0||m.blind>t){
        m.wind=null;m.ready=t+A.stagger;
      }
    }
    c.step++;
    if(last){c.active=false;if(!c.contacts&&r.area!=='S')emit('miss',{t});}
  }
  function dodge(angle){
    if(state.result||player.dodge>state.t)return false;
    player.dash=state.t+A.dodge;player.dodge=state.t+A.recover;
    player.immune=state.t+A.evade;
    player.slideX=Math.sin(angle);player.slideZ=Math.cos(angle);
    return true;
  }
  function parry(){
    if(state.result)return false;
    const ok=parrySys.trigger(state.t);
    if(ok)emit('parry-stance',{t:state.t});
    return ok;
  }
  function strike(m,t){
    const w=m.wind;
    m.wind=null;m.swing=t;m.ready=t+A.rest[m.index]*(1-state.kills*.12);
    emit('strike',{t,aim:w,m});
    if(dist(w,player)>m.danger+.16||player.immune>t)return;
    const deflect=parrySys.tryDeflect(t,m.attack);
    if(deflect){
      m.stun=Math.max(m.stun,t+deflect.staggerSec);
      damage(m,deflect.counterDamage,'Phản Đòn!',t,'hit');
      player.shield=Math.max(player.shield,24);
      player.ward=t+2.5;
      emit('parry',{t,m,...deflect});
      return;
    }
    const absorb=Math.min(player.shield,m.attack);
    player.shield-=absorb;player.hp=Math.max(0,player.hp-m.attack+absorb);
    player.hit=t;player.immune=t+A.safe;
    emit('wound',{t,amount:m.attack-absorb});
    if(!player.hp)state.result='Bại trận';
  }
  function move(m,t,damping){
    if(!alive(m)){
      if(!state.duel&&t-m.dead>=A.respawn)Object.assign(m,monster(m.index,t),{name:m.name,r:m.r,height:m.height,mass:m.mass,hp:m.max,max:m.max});
      return;
    }
    if(m.dot&&t>=m.dot.next){
      damage(m,m.dot.damage,m.dot.label,t,m.dot.tint);
      if(!alive(m))return;
      m.dot.next+=A.dot;
      if(m.dot.next>m.dot.until)m.dot=null;
    }
    const d=Math.max(.01,dist(player,m)),locked=m.ice>t||m.stun>t||m.shock>t||m.pull||m.y>.06;
    const face=Math.atan2(player.x-m.x,player.z-m.z);
    m.speed=0;
    if(!locked&&!m.wind){
      m.face+=Math.atan2(Math.sin(face-m.face),Math.cos(face-m.face))*dt*9;
      if(state.duel&&d<m.range&&t>=m.ready&&m.blind<=t){
        m.wind={x:player.x,z:player.z,t,hit:t+A.warn[m.index]};
      }else if(m.root<=t){
        let tx=player.x,tz=player.z;
        if(!state.duel||m.blind>t)[tx,tz]=m.spawn;
        const gap=Math.hypot(tx-m.x,tz-m.z);
        if(gap>(state.duel&&m.blind<=t?m.range*.71:.06)&&(state.duel||t>m.still)){
          m.speed=[1.34,2.14,1.48][m.index]*(m.slow>t?.36:1);
          m.x+=(tx-m.x)/gap*dt*m.speed;m.z+=(tz-m.z)/gap*dt*m.speed;
          m.walk+=dt*m.speed;
        }
      }
    }else if(m.wind&&t>=m.wind.hit)strike(m,t);
    if(m.pull){
      const f=m.pull;
      if(t>=f.until){m.pull=null;m.vy=-3.7;m.vx*=.2;m.vz*=.2;}
      else{
        const a=(t-f.start)/(f.until-f.start),x=f.x-m.x,z=f.z-m.z;
        const twist=f.well?21*(1-a):0;
        m.vx+=(x*60-z*twist-m.vx*8)*dt;m.vz+=(z*60+x*twist-m.vz*8)*dt;
        if(f.well){m.y=1.34*Math.sin(Math.min(1,a*2)*Math.PI*.5);m.vy=0;}
      }
    }
    if(m.drop&&t>=m.drop){m.drop=0;m.vy=-11;}
    if(!m.pull?.well){
      m.vy-=A.gravity*dt;m.y+=m.vy*dt;
      if(m.y<=0){
        const impact=-m.vy;
        m.y=0;m.vy=0;
        if(impact>A.restSpeed){
          m.kick=Math.min(1,.087*impact*Math.sqrt(m.mass));
          emit('land',{t,m});m.landed=t;m.stun=Math.max(m.stun,t+A.stun);
          m.vy=impact*A.rebound/m.mass;
          m.vx*=.57;m.vz*=.57;
        }
      }
    }
    m.x+=m.vx*dt;m.z+=m.vz*dt;
    if(!m.pull){
      const drag=m.y>.02?air:m.root>t?rooted:m.ice>t?frozen:damping;
      m.vx*=drag;m.vz*=drag;
    }
    // Damped return to balance. Both tilt axes use the fixed combat tick.
    const k=143/m.mass,c=1.58*Math.sqrt(k);
    m.tiltRate-=dt*(k*m.tilt+c*m.tiltRate);
    m.leanRate-=dt*(k*m.lean+c*m.leanRate);
    m.tilt+=dt*m.tiltRate;m.lean+=dt*m.leanRate;
    if(confine(m,m.r)>4){damage(m,7,'Va tường',t);m.stun=t+A.stun;}
  }
  function separate(a,b,r){
    if(!alive(b)||b.y>1.55||Math.abs((a.y||0)-b.y)>1.55)return;
    const d=dist(a,b);
    if(d>=r)return;
    const overlap=r-d, nx=d?(b.x-a.x)/d:1,nz=d?(b.z-a.z)/d:0;
    const part=a===player?0:b.mass/(a.mass+b.mass);
    if(a!==player&&!a.pull&&!b.pull){
      const closing=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz;
      if(closing>0){
        const impulse=closing*(1+A.rebound);
        a.vx-=nx*impulse*part;a.vz-=nz*impulse*part;
        b.vx+=nx*impulse*(1-part);b.vz+=nz*impulse*(1-part);
      }
    }
    b.x+=nx*overlap*(1-part);b.z+=nz*overlap*(1-part);
    a.x-=nx*overlap*part;a.z-=nz*overlap*part;
    confine(b,b.r);if(part)confine(a,a.r);
  }
  function weather(m,rain){
    const drying=(1-rain)*dt/S.dry;
    m.soak=Math.min(1,Math.max(0,m.soak+rain*dt/S.soak-drying));
    m.polish=Math.min(1,Math.max(0,m.polish+rain*dt/S.metal-drying*2));
  }
  function tick(t,rain=0){
    state.t=t;
    weather(player,rain);
    for(const m of mobs)weather(m,rain);
    if(state.result)return;
    if(player.turnUntil>t){
      const dif=player.aim-player.face;
      player.face+=Math.atan2(Math.sin(dif),Math.cos(dif))*Math.min(1,dt*4/A.aim);
    }
    if(player.dash>t){
      const speed=dt*15*(.45+(player.dash-t)/A.dodge);
      player.x+=player.slideX*speed;player.z+=player.slideZ*speed;
    }
    confine(player,.32);
    if(player.ward<=t)player.shield=0;
    if(player.regen&&t>=player.healAt){addHealth(11,t);player.healAt+=A.regen;player.regen--;}
    for(const c of casts)if(c.active&&t+1e-7>=c.hit+c.step*A.nextHit)confirm(c,mobs,t);
    for(let i=casts.length-1;i>=0;i--){
      const c=casts[i];
      if(c.active&&t+1e-7>=c.hit+c.step*A.nextHit)impact(c,t);
      if(!c.active)casts.splice(i,1);
    }
    const damping=Math.exp(-dt*(A.groundDrag+(A.wetDrag-A.groundDrag)*rain));
    for(const m of mobs){move(m,t,damping);if(state.result)break;}
    for(let i=0;i<mobs.length;i++){
      const m=mobs[i];if(!alive(m))continue;
      if(player.dash<=t)separate(player,m,.34+m.r);
      for(let j=i+1;j<mobs.length;j++)separate(m,mobs[j],m.r+mobs[j].r);
    }
  }
  restart();
  return {state,tick,attack,dodge,parry,restart};
}

