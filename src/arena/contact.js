// Gameplay queries have their own fixed-clock pose. Local +z points forward.
// Each row describes a bone capsule [ax,ay,az,bx,by,bz,r,joint].
import {ARENA as A} from '../timing.js';
import {intersects} from './rules.js';
import {STYLES} from '../combat/styles.js';

const rigs=[[],[],[]];
const capsule=(id,a,b,r,j=0)=>rigs[id].push([...a,...b,r,j]);
// Lục Thủ: six arm capsules follow the three visible shoulder pivots.
capsule(0,[0,.54,0],[0,1.72,0],.48);
capsule(0,[0,1.78,.12],[0,2.34,.24],.245);
for(const s of [-1,1]){
  const leg=s<0?1:2;
  capsule(0,[s*.19,.76,-.03],[s*.247,.12,.18],.16,leg);
  const pairs=[
    [[.184,1.033,0],[.343,.549,.113],[.488,.145,.473],.19],
    [[.45,1.575,-.13],[.94,1.461,-.24],[1.413,1.698,.029],.15],
    [[.351,1.747,-.246],[.878,1.946,-.389],[1.069,2.39,-.022],.13]
  ];
  for(let row=0;row<3;row++){
    const [root,elbow,hand,r]=pairs[row],joint=6+row*2+(s>0?1:0);
    capsule(0,[root[0]*s,root[1],root[2]],[elbow[0]*s,elbow[1],elbow[2]],r,joint);
    capsule(0,[elbow[0]*s,elbow[1],elbow[2]],[hand[0]*s,hand[1],hand[2]],r*.84,joint);
  }
}
// Xích Hạt: low abdomen, six articulated legs, offset pincers and a segmented tail.
capsule(1,[0,.48,-.69],[0,.60,.61],.34);
capsule(1,[0,.53,.47],[0,.62,.91],.16);
for(const s of [-1,1])for(let row=0;row<3;row++){
  const z=[.43,-.03,-.48][row],front=row===0,back=row===2,joint=12+row*2+(s>0?1:0);
  const knee=[s*(front?.38:.40),.38,z+(front?.08:-.04)];
  const toe=[s*(front?.57:.50),.105,z+(front?.37:-.34)];
  capsule(1,[s*.25,.53,z],knee,.073,joint);capsule(1,knee,toe,.061,joint);
}
for(const s of [-1,1]){
  const joint=s<0?3:4,reach=s<0?.91:1.12;
  capsule(1,[s*.28,.61,.38],[s*.50,.56,reach-.07],s<0?.13:.085,joint);
  capsule(1,[s*.50,.56,reach-.07],[s*(.55+(s<0?.10:-.10)),.67,reach+.25],.06,joint);
  capsule(1,[s*.50,.56,reach-.07],[s*(.55+(s<0?-.09:.09)),.40,reach+.20],.05,joint);
}
const tail=[[0,.57,-.50],[0,.73,-.77],[0,1.02,-1.00],[0,1.31,-1.20],[0,1.48,-1.21],[0,1.72,-.72]];
for(let i=0;i<tail.length-1;i++)capsule(1,tail[i],tail[i+1],.105-i*.012,5);
// U Đăng: a compact spirit core, separated canopy ribs, and loose hanging silk.
capsule(2,[0,.42,.02],[0,1.56,0],.205);
for(let i=0;i<9;i++){
  const a=i*2*Math.PI/9,j=Math.cos(a)>=0?3:4;
  capsule(2,[.11*Math.cos(a),1.57,.11*Math.sin(a)],[.77*Math.cos(a),1.55,.77*Math.sin(a)],.085,j);
}
for(let i=0;i<6;i++){
  const a=i*2*Math.PI/6+.21,r=.25+.12*(i%3),x=r*Math.cos(a),z=r*Math.sin(a),side=i%2?1:-1;
  capsule(2,[x,1.38,z],[x+side*.11,.18,z+.14],.042,5);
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
  if(j===1||j===2){
    const dir=j===1?1:-1,weight=1-smooth(.32,.96,y),travel=Math.asin(sat((sin(walk)+1)*.5)*2-1)*(1.7*A.stride/tau);
    const lift=Math.max(0,cos(walk)*dir);
    z+=travel*dir*weight*Math.min(1,speed*4);y+=lift*lift*Math.min(1,speed*2)*.131*weight;
  }
  if(m.index===0&&j>=6&&j<=11){
    const arm=j-6,row=Math.floor(arm/2),side=arm%2<.5?-1:1;
    const pivot=row===0?[side*.184,1.03,0]:row===1?[side*.45,1.575,-.13]:[side*.351,1.747,-.246];
    let dx=x-pivot[0],dy=y-pivot[1],dz=z-pivot[2];
    const angle=row===0?.055*step+attack*.40:row===1?.085*step-attack*.34:.075*step+attack*.54,cs=cos(angle),sn=sin(angle);
    const rx=cs*dx-sn*dy,ry=sn*dx+cs*dy;dx=rx;dy=ry;
    dz+=row===0?-.07*attack:row===1?.11*attack:-.17*attack;
    dx+=side*sin(f*tau/A.sway+row*1.71+side*walk)*.028*(.25+m.speed*.49);
    x=pivot[0]+dx;y=pivot[1]+dy;z=pivot[2]+dz;
  }
  if(m.index===1&&j>=12&&j<=17){
    const leg=j-12,row=Math.floor(leg/2),side=leg%2<.5?-1:1,z0=[.43,-.03,-.48][row],phase=walk+row*2.07+(side>0?Math.PI:0);
    const pivot=[side*.25,.53,z0],dx=x-pivot[0],dy=y-pivot[1],dz=z-pivot[2],angle=sin(phase)*.21*speed,cs=cos(angle),sn=sin(angle);
    x=pivot[0]+dx;y=pivot[1]+cs*dy-sn*dz;z=pivot[2]+sn*dy+cs*dz;
    const foot=1-smooth(.08,.44,y);z+=sin(phase)*.12*speed*foot;y+=Math.max(0,cos(phase))*Math.min(1,speed*2)*.078*foot;
  }
  if(j===3||j===4){
    if(m.index===1){
      const side=j===3?-1:1,reach=smooth(.23,.89,Math.abs(z));
      const pinch=sin(f*tau/A.sway+side*.8)*.085-.11*attack;
      x+=side*pinch*reach;z+=attack*.24*reach;y+=attack*.06*reach;
    }else if(m.index===2){
      const side=j===3?1:-1,pulse=sin(f*tau/A.wing+side*z*2),rim=smooth(.18,.75,Math.abs(x));
      y+=rim*(.032*pulse-.035*attack);z+=side*.025*pulse*rim;
    }
  }
  if(j===5){
    if(m.index===1){
      const tail=smooth(.55,1.85,-z);y+=tail*(.06*sin(f*tau/A.sway+z*2)+.48*attack);
      z+=tail*.52*attack;x+=tail*.045*sin(f*tau/A.sway*1.7+z*3);
    }else if(m.index===2){
      const drape=1-smooth(.12,1.42,y);
      x+=drape*(.075*sin(f*tau/A.sway+y*3.6+z*2)+.025*step);
      z+=drape*.055*cos(f*tau/A.sway*.83+y*4.1);y+=drape*.018*sin(f*tau/A.breath+z*3);
    }
  }
  const flash=sat(1-(t-m.last)/A.flash),core=smooth(.28,1.35,v[o+1]);
  y*=1+.015*sin(f*tau/A.breath)-.046*Math.abs(step);
  y*=1-.078*flash;
  z+=core*(.12*attack-.093*flash*y-.048*Math.min(m.y,2.35)*y);
  x+=core*(.045*step+.033*attack);
  if(m.index===1){y+=core*(.041*step*v[o+2]-.063*Math.abs(attack)*Math.max(0,v[o+2]));z+=core*.074*attack*smooth(.19,.92,v[o+2]);}
  if(m.index===2)y+=.124*sin(f*tau/A.wing-.79)+.081;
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
