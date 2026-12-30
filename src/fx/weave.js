import {brush} from './thunder.js';
import {smooth,unit,tau} from './cast.js';
import {hash} from './engine.js';
import {ART,CAST,ARENA,scoreTime} from '../timing.js';
import {drawMantle} from './mantles.js';
const {sin,cos,PI,abs,max,min}=Math;

const filament=`
varying vec3 stroke;
void main(){
  float dz=gap();
  float d=abs(stroke.x);
  float aa=min(.32,.5*fwidth(d));
  if(dz<=0.)discard;
  float family=stroke.z;
  float thin=step(.5,family);
  float plume=step(3.5,family);
  float width=mix(.032,.146,thin);
  float lineGlow=1.-smoothstep(.23*width,width+aa,d);
  float mist=pow(max(0.,1.-d),2.9);
  vec3 tint=mix(mid,hot,.12+.52*step(1.5,family));
  vec3 light=(mid*.68+shade*.32)*mist*.47+tint*exp(-d*7.)*.87;
  light+=mix(hot,vec3(1.),.18)*lineGlow*1.52;
  if(family>2.5&&family<3.5)light*=vec3(1.,.69,.33);
  light=mix(light,(mid+shade)*mist*.42,plume);
  float fade=smoothstep(.0,.093,dz)*(1.-.82*inFrontOfEnemy(dz));
  gl_FragColor=vec4(light,fade*stroke.y*stackGain);
}`;

// Each form has a sculpted mesh and one batch of guided strips. All four
// phases of a strip are sampled analytically, including ballistic fragments.
export function weave(rig,origin,start){
  const {action,reduced}=origin;
  const {score:s,rule:r,timing:tm,spots,hand:side}=action;
  const {path,span:x,rise:y,bow:z,school}=s;
  const low=!!rig.root.parent.userData.small,earth=r.move.vfx==='tho';
  const hand=rig.uniforms.hand.value,reach=earth?0:rig.root.userData.center.z;
  const {point,begin,finish}=brush(rig,filament,low?1024:r.hits>2?2304:1780);
  const data=rig.root.userData,seed=[...r.move.vfx].reduce((a,c)=>Math.imul(a,31)+c.charCodeAt(0)|0,13);
  const {dates,lock,launch,travel,last}=tm;
  const power=r.power,scale=.74+.083*power;
  const sparks=(low?8:14)+power*(low?2:5);
  const wind=school==='hoa-dao-o'||school==='ma-diem-mon'||school==='quy-linh-mon';
  const fork=school==='cu-kiem-mon',returning=school==='huyet-sat-tong'&&r.tags.includes('l');
  const grain=Float32Array.from({length:512},(_,j)=>hash(seed,j,42));
  const motif={s,point,begin,low,power,grain,reach,side};
  function gather(u,level){
    if(level<=0)return;
    const count=low?3:3+power;
    for(let i=0;i<count;i++){
      const a=side*(i*tau/count+.66*u)+z;
      begin();
      for(let j=0;j<=12;j++){
        const v=j/12,curve=sin(PI*v),rad=(1-v)*(.32+(1-u)*.93);
        const phi=a+(fork?.12*sin(17*v+i):.95*v)+.15*x*curve;
        point(hand.x+rad*cos(phi),max(.045,hand.y+rad*sin(phi)*.76),hand.z+rad*(.28+.12*y)+.1*curve,
          .012+.05*curve,curve*level,i%2+1);
      }
    }
  }
  // Each stroke travels out from the active joint. A blade cuts across the
  // endpoint, a blast goes up, a healing tether turns back to the caster.
  function flight(i,h){
    const dur=i?ART.swing:travel;
    if(h < -dur||h>ART.trace)return;
    const q=unit((h+dur)/dur),head=1-(1-q)**2,fade=1-smooth(0,ART.trace,h);
    const dir=(i%2?-1:1),lateral=x*dir*.54;
    const tipY=action.foot?.49:r.area==='S'?1.37:r.tags.includes('d')?.22:1.14;
    const high=/plummet|tempest|anvil|cataract|rain|comet|execution|furnace|crown|dive/.test(path);
    const altitude=high?y*.87:(y-1.18)*.57;
    const strands=low?3:4+Math.min(2,power-1);
    for(let l=0;l<strands;l++){
      const a=(l-1)*tau/(strands-1),n=low?16:28;
      begin();
      for(let j=0;j<=n;j++){
        const f=j/n,tail=(1-f)*(1-.76*unit(h/ART.trace));
        const u=head*(1-tail),arc=sin(PI*u),taper=sin(PI*f);
        const spin=a+u*side*(1.85+abs(z)*3.2);
        const width=l===0?0:(.095+abs(z)*.26)*arc;
        const scatter=fork&&l?(grain[24*l+j]-.5)*.28*taper:0;
        const from=u;
        const px=hand.x*(1-from)+arc*lateral*(1+.3*cos(PI*u))+width*cos(spin)+scatter;
        const py=hand.y*(1-from)+tipY*from+altitude*arc+width*sin(spin)-scatter;
        const pz=hand.z*(1-from)+(reach-.12)*from+z*arc*.58;
        point(px,max(.049,py),pz,(l===0?.173+.064*power:.024+.028*abs(z))*(.09+.91*taper),
          (l===0?.82:.46)*fade*unit(q*4)*unit(taper*3.7),l===0?0:l%2+1);
      }
    }
  }
  function impact(p,h,index){
    if(h<0||h>ART.spark)return;
    const glow=1-smooth(0,ART.snap,h),a=side*z+p.step*1.9;
    if(glow>0){
      for(let j=0;j<3;j++){
        const angle=a+PI*j/3,radius=(j?.43:.98)*scale;
        begin();
        for(let n=-1;n<=1;n++)point(p.x+n*radius*cos(angle),p.y+n*radius*sin(angle),p.z-.08,
          n?.005:.15,glow*(reduced?.46:1.23),0);
      }
    }
    for(let j=0;j<(index?Math.ceil(sparks*.46):sparks);j++){
      const k=(index*31+j*5)%488;
      const life=ART.spark*(.56+.44*grain[k]),u=h/life;
      if(u>=1)continue;
      const vy=(grain[k+1]-.32)*6+Number(wind)*1.3;
      const theta=a+tau*grain[k+2],speed=1.44+4*grain[k+3];
      const fall=wind?ARENA.gravity*.32:ARENA.gravity;
      if(!returning&&p.y+vy*h-.5*fall*h*h<=0)continue;
      begin();
      for(let b=0;b<3;b++){
        const d=max(0,h-(2-b)*ART.snap*(.27+.32*grain[k+4])),r0=d*speed;
        if(returning){
          // A siphon only exists for confirmed contacts. Its two endpoints
          // are the recorded hit location and the live palm socket.
          const v=smooth(0,life,d),arc=sin(PI*v);
          point(p.x+(hand.x-p.x)*v+arc*cos(theta)*.72,
            p.y+(hand.y-p.y)*v+arc*(.36+.55*sin(theta)),p.z+(hand.z-p.z)*v,
            b===1?.062:.012,.74*(1-u*u),2);
          continue;
        }
        const forward=sin(theta)*r0;
        point(p.x+cos(theta)*r0,p.y+vy*d-.5*fall*d*d,p.z+forward,
          b===1?.026+grain[k+3]*.036:.005,(b?.87:.23)*(1-u)**1.25,wind&&j%2?3:2);
      }
    }
  }
  function draw(t){
    const age=t-start,pose=scoreTime(age,action);
    const loading=smooth(0,lock,age);
    const release=smooth(launch,dates[0],pose),h=pose-dates[0];
    const cool=smooth(max(last+ART.trace,r.timing.cool*.7),r.timing.life,age);
    const preview=smooth(lock*.38,lock,age);
    const castProgress=unit((min(pose,lock)+max(0,pose-launch))/r.timing.life);
    let accent=0,shock=0,glow=0;
    gather(loading,loading*(1-release));
    for(let i=0;i<dates.length;i++){
      const elapsed=pose-dates[i];
      flight(i,elapsed);
      accent=max(accent,elapsed<0?smooth(i?-ART.swing:-travel,0,elapsed):1-smooth(0,ART.ring,elapsed));
      if(elapsed>=-(i?ART.swing:travel)&&elapsed<=ART.plume){
        motif.step=i;motif.strength=unit(1-max(0,elapsed)/ART.plume)**1.7;
        motif.unfold=smooth(i?-ART.swing:-travel,0,elapsed);
        motif.after=unit(elapsed/ART.plume);
        drawMantle(motif);
      }
    }
    for(let i=0;i<spots.length;i++){
      const p=spots[i],d=age-p.age;
      if(d<0)continue;
      impact(p,d,i);
      glow=max(glow,1-smooth(0,ART.snap,d));shock=unit(d/CAST.shock);
    }
    finish();
    if(!earth){
      rig.phase.set(loading,preview,.78*release+.22*smooth(0,ART.plume,h),cool);
      rig.beat.set(castProgress,glow,unit(h/(r.timing.cool-r.timing.hit)),shock);
      rig.uniforms.accent.value=accent*.68;
    }
    data.shock=shock;
    if(data.radiance)data.radiance.drift=castProgress;
    if(data.radiance)data.radiance.strength=(.17*loading+.22*preview+.12*release+.25*glow)*(1-cool);
    return release;
  }
  return draw;
}
