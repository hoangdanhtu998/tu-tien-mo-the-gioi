// Gameplay queries have their own fixed-clock pose. Local +z points forward.
// Each row describes a bone capsule [ax,ay,az,bx,by,bz,r,joint].
import {ARENA as A, SPIRIT} from '../timing.js';
import {intersects} from './rules.js';
import {STYLES} from '../combat/styles.js';

const rigs=[[],[],[]];
const capsule=(id,a,b,r,j=0)=>rigs[id].push([...a,...b,r,j]);
// In metres, local +Z forward. The ornaments and solar disc are non-damaging.
for(let i=0;i<3;i++){
  const scale=i===0?1:.77;
  const bone=(a,b,r,j)=>capsule(i,a.map(v=>v*scale),b.map(v=>v*scale),r*scale,j);
  bone([0,.55,0],[0,1.49,0],.32,0);
  bone([0,1.39,.08],[0,1.82,.07],.18,20);
  for(const side of [-1,1]){
    const j=side<0?21:22;
    bone([side*.27,1.32,0],[side*.69,1.36,0],.16,j);
    bone([side*.62,1.38,0],[side*[1.1,.88,1.4][i],[1.9,1.21,2.01][i],-.16],.1,j);
    if(i!==2)bone([side*.59,1.19,.08],[side*.62,.56,.5],.11,j);
  }
}
const tau=2*Math.PI;
const sat=x=>Math.max(0,Math.min(1,x));
const sin=Math.sin,cos=Math.cos;
const smooth=(a,b,x)=>{const q=sat((x-a)/(b-a));return q*q*(3-2*q);};
function point(p,o,v,j,m,a,t){
  let x=v[o],y=v[o+1],z=v[o+2];
  const f=m.ice>t?m.freezeAt:t,walk=m.walk*tau/(1.7*A.stride);
  const speed=m.speed*.49,step=sin(walk)*speed;
  const prep=m.wind?smooth(m.wind.t,m.wind.hit-A.flinch,f):0;
  const drive=m.wind?smooth(m.wind.hit-A.flinch*.55,m.wind.hit,f):0;
  const swing=m.wind?drive*1.72:1-smooth(m.swing,m.swing+A.strike,f);
  const attack=swing-prep*.72;
  y+=.065*sin(f*SPIRIT.hover);
  if(j===20)y+=.043*sin(f*SPIRIT.hover-.8);
  if(j===21||j===22){
    const reach=smooth(.24,.99,Math.abs(x));
    y+=reach*(.093*sin(f*SPIRIT.hover-Math.abs(x)*2)-.17*attack);
    z+=reach*(.42*attack+.05*sin(f*SPIRIT.hover+y));
  }
  const flash=sat(1-(t-m.last)/A.flash),core=smooth(.28,1.35,v[o+1]);
  y*=1+.015*sin(f*tau/A.breath)-.046*Math.abs(step);
  y*=1-.078*flash;
  z+=core*(.12*attack-.093*flash*y-.048*Math.min(m.y,2.35)*y);
  x+=core*(.045*step+.033*attack);
  const sy=y*cos(m.tilt)-x*sin(m.tilt);
  x=x*cos(m.tilt)+y*sin(m.tilt);
  y=sy*cos(m.lean)-z*sin(m.lean);
  z=z*cos(m.lean)+sy*sin(m.lean);
  const dx=x*cos(m.face)+z*sin(m.face)+m.x-a.ox;
  const dz=z*cos(m.face)-x*sin(m.face)+m.z-a.oz;
  p[o]=dx*a.dz-dz*a.dx;p[o+1]=m.y+y;p[o+2]=dx*a.dx+dz*a.dz;
}
const p=new Float64Array(6);
// The moving blade is the extended magical edge, out to the telegraph's reach.
// Five sockets span 4 intervals. Fill each gap with a segment rather than
// leaving four dead zones. Sweep both endpoints through the authored arc.
function query(r,a,x,y,z,w){
  switch(r.area){
    case 'A': {
      const style=STYLES[r.move.vfx],side=style.hand,foot=/kick|skate|stomp/.test(style.kind);
      const low=foot?.57:1.07,span=.91,half=style.kind==='slash'?.32:.25;
      const height=low+style.lift*.18;
      if(y<height-w-half-.38||y>height+w+half+.38||z<-w)return false;
      const reach=Math.hypot(x,z);
      if(reach>r.range+w||Math.abs(x)>1.18*z+.55+w)return false;
      const slices=Math.max(4,Math.ceil(span*2*reach/.29));
      for(let k=0;k<=slices;k++){
        const phase=2*k/slices-1,b=phase*span*side;
        const across=x*cos(b)-z*sin(b);
        const along=x*sin(b)+z*cos(b);
        const gap=r.range/4,socket=Math.max(0,Math.min(3,Math.floor(along/gap)));
        const d=gap*(socket+sat((along-socket*gap)/gap));
        const dy=y-height-phase*style.arc*.34*d/r.range;
        if(across*across+(along-d)**2+dy*dy<=(w+half)**2)return true;
      }
      return false;
    }
    case 'L': return Math.abs(x)<=w+r.radius&&z>=-w&&z<=r.range+w&&y>=-w&&y<=2.12+w;
    case 'W': return Math.abs(x)<=w+r.radius&&Math.abs(z-a.reach)<=1.35+w&&y<=3.85+w;
    case 'S': return false;
    default: return x*x+(z-a.reach)**2<=(r.radius+w)**2&&y<=(r.area==='C'?2.15:3.65)+w;
  }
}
export function contact(r,a,m,t){
  if(r.area==='S')return -1;
  if(r.voidWell)return intersects(r,a,m)?0:-1;
  const rig=rigs[m.index];
  for(let i=0;i<rig.length;i++){
    const bone=rig[i],w=bone[6];
    point(p,0,bone,bone[7],m,a,t);point(p,3,bone,bone[7],m,a,t);
    const n=Math.max(1,Math.ceil(Math.hypot(p[0]-p[3],p[1]-p[4],p[2]-p[5])/w));
    for(let k=0;k<=n;k++){
      const u=k/n;
      if(query(r,a,p[0]+u*(p[3]-p[0]),p[1]+u*(p[4]-p[1]),p[2]+u*(p[5]-p[2]),w))return i;
    }
  }
  return -1;
}
// Collect every contact before any cast on the step can alter a pose.
// Birth is a generation key because respawns reuse the same object.
export function confirm(c,mobs,t){
  const locked=STYLES[c.rule.move.vfx]?.chain;
  if(locked&&c.step>0)return;
  c.targets.length=0;
  for(const m of mobs){
    if(!m.hp)continue;
    const bone=contact(c.rule,c.aim,m,t);
    if(bone<0)continue;
    const a=c.aim,radial=c.rule.area==='F'&&!c.rule.voidWell;
    const dx=m.x-(radial?a.x:a.ox),dz=m.z-(radial?a.z:a.oz),d=Math.hypot(dx,dz);
    c.targets.push({m,bone,birth:m.birth,nx:d>.12?dx/d:a.dx,nz:d>.12?dz/d:a.dz,paid:-1});
  }
}
