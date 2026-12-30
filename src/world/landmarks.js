// Details share an indexed mesh per place. Origins are the same pads used by
// buildPlaces. The geometry is visual only and never participates in pathfinding.
import * as T from 'three';
import {HOUSES} from './layout.js';
import {heightAt,getSites} from './terrain-height.js';
import {U,AIR} from './air.js';
import {SILK} from '../timing.js';
import {rng} from './noise.js';
const {PI,sin,cos,abs}=Math,tau=2*PI;
const V=(...a)=>new T.Vector3(...a);
const wood='#502619',red='#943a1c',tile='#303b3c',copper='#b5753d',brass='#dfa65e';
const stone='#414b4d',sea='#316357',jade='#76ded4',ivory='#e7d8ac',lamp='#ff9c38';
const angle=(a,r,y=0)=>V(r*cos(a),y,r*sin(a));
function craft(low,site){
  const ground=(x,z)=>heightAt(x+site.x,z+site.z)-site.y;
  const pos=[],tint=[],ix=[],attr=[];
  const surf=(nx,ny,col,kind,f)=>{
    const dye=new T.Color(col);
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/ny,k=pos.length/3,q=f(u,v);
      pos.push(q.x,q.y,q.z);tint.push(dye.r,dye.g,dye.b);attr.push(u,v,kind);
      if(i&&j)ix.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1);
    }
  };
  // Parallel transport along a carved rail. Keeps long diagonal strokes continuous.
  function pipe(fn,r,col,kind=0,n=12,sides=low?4:6){
    let centre,x,y;
    surf(sides,n,col,kind,(u,t)=>{
      if(!u){
        const d=fn(Math.min(1,t+.001)).sub(fn(Math.max(0,t-.001))).normalize();
        centre=fn(t);
        if(!y||abs(y.dot(d))>.998)y=abs(d.y)>.98?V(1,0,0):V(0,1,0);
        x=d.clone().cross(y).normalize();y=x.clone().cross(d);
      }
      const w=typeof r==='number'?r:r(t);
      return centre.clone().addScaledVector(x,w*cos(tau*u)).addScaledVector(y,w*sin(tau*u));
    });
  }
  const beam=(a,b,r,col=wood,kind=0,n)=>pipe(t=>a.clone().lerp(b,t),r,col,kind,1,n);
  function turn(p,h,profile,c,k=0,n=low?9:14){
    surf(n,profile.length-1,c,k,(u,v)=>p.clone().add(angle(u*tau,profile[Math.round(v*(profile.length-1))],v*h)));
  }
  function shade(p,r){
    const top=p.clone().add(V(0,-r*.83,0));
    turn(top,-r*1.87,[.57*r,.89*r,r,r*.89,.57*r],lamp,2,12);
    for(const dy of [-.88,-2.59])turn(p.clone().add(V(0,dy*r,0)),.19*r,[.62*r,.78*r,.64*r],copper,1,10);
    beam(p,top,r*.054,copper);
    beam(p.clone().add(V(0,-r*2.62,0)),p.clone().add(V(0,-r*3.3,0)),t=>r*(.036+.071*t),red,0,5);
  }
  function pot(p,r,col){
    turn(p,1.48*r,[r*.55,.81*r,r,.96*r,.7*r,.43*r,.53*r],col,1);
    turn(p.clone().add(V(0,r*1.48,0)),.1*r,[r*.55,r*.47,.01],brass,1);
  }
  function curl(p,s,r){
    pipe(t=>{
      const a=t*7.36-.82;
      return p.clone().add(V(s*(cos(a)*t*r),sin(a)*t*r,0));
    },t=>r*(.016+.084*t),copper,1,15,4);
  }
  function roofTrim(cx,y,z,w,reach,h,tiles){
    for(const s of [-1,1]){
      const edge=t=>V(cx+(t*2-1)*w,y+.55*abs(t*2-1)**5,z+s*reach*(1+.08*abs(t*2-1)**4));
      pipe(edge,.09,tile,15,26);
      pipe(t=>edge(t).add(V(0,-.095,0)),.025,brass,1,21);
      for(let i=0;i<=tiles;i++){
        const u=i/tiles,p=edge(u),g=abs(2*u-1);
        const f=t=>V(p.x,y+.55*g**5*(1-t)+h*(.6*t+.4*t*t)+.06*g**6,p.z+(z-p.z)*t);
        pipe(f,.052,tile,15,low?3:6,5);
        const tail=p.clone().add(V(0,-.02,.127*s));
        beam(p,tail,.064,tile,15,6);beam(tail,tail.clone().add(V(0,0,.018*s)),.032,copper,1,6);
      }
      // Swept gable tips are enclosed, with a relief ridge and a tapered finial.
      for(const d of [-1,1]){
        surf(8,5,tile,0,(u,t)=>V(cx+d*w*(.67+.33*u),
          y+.55*(.34+.66*u)**5*(1-t)+h*(.6*t+.4*t*t),z+s*reach*(1-t)));
        pipe(t=>V(cx+d*w*(1+.13*t),y+.52+.76*t*t,z+reach*s*(1+.12*t)),t=>.119*(1-t*t),copper,1,12);
        shade(V(cx+d*w*.83,y+.06,z+s*reach*.82),.158);
      }
    }
  }
  function gate(){
    roofTrim(0,7.10,0,2.97,1.36,.94,low?22:33);
    for(const s of [-1,1]){
      roofTrim(s*4.1,5.27,0,1.86,1.17,.88,low?12:21);
      for(const x of [2.3*s,5.4*s]){
        const h=abs(x)>4?5.27:7.1;
        for(const y of [1.22,1.36,h-.63,h-.46,h-.27]){
          turn(V(x,y,0),.14,[.43,.49,.435],y>3?red:copper,1,8);
        }
        for(const z of [-.338,.338]){
          for(const side of [-1,1]){
            pipe(v=>V(x+side*(.19+.064*cos(tau*v*3)),1.36+(h-1.87)*v,z),.021,copper,1,28,4);
            for(let k=0;k<3;k++)curl(V(x+.061*side,h-1-k*.87,z),side,.137);
            for(let j=0;j<3;j++)beam(V(x,h-.83+j*.19,z),V(x+side*(.56+j*.19),h-.42+.14*j,z),.094,red,0,6);
          }
        }
      }
      // A pair of ridgeline fish, carved from oxidised bronze.
      const fish=t=>V(s*(1.55+1.58*t),8.08+.29*sin(t*5.3)+1.12*t**3,.04*sin(t*7));
      pipe(fish,t=>.029+.126*sin(PI*t),sea,1,18,8);
      for(let j=1;j<12;j++){
        const f=j/13,p=fish(f);
        beam(p,p.clone().add(V(.22*s,.24+.11*sin(j),.03)),t=>.085*(1-t),brass,1,5);
      }
      for(const d of [-1,1])pipe(t=>fish(1).add(V(.4*s*t,.46*t+.16*sin(t*4),d*.22*t)),t=>.061*(1-t),copper,1,8,5);
      for(const z of [-.14,.14]){
        for(const y of [5.33,6.36])beam(V(-1.51,y,z),V(1.51,y,z),.046,brass,1);
        beam(V(s*1.46,5.33,z),V(s*1.46,6.36,z),.043,copper,1);
        curl(V(s*1.14,5.84,z),s,.244);
      }
    }
  }
  function tea(){
    roofTrim(0,2.59,0,4.19,3.91,1.77,low?19:35);
    for(const x of [-3.7,3.7])for(const z of [-2.95,2.95]){
      for(const y of [.18,2.38,2.61])turn(V(x,y,z),.18,[.19,.214,.177],copper,1,8);
      beam(V(x,1.91,z),V(x*.76,2.81,z),.075,red);
    }
    for(let i=0;i<6;i++){
      const x=(i-2.5)*1.21;
      surf(3,4,i%2?sea:'#22514e',3,(u,v)=>V(x+(u-.5)*1.16,2.77-.63*v,2.944+.036*cos(u*8)));
      shade(V(x,2.76,3.31),.16);
    }
    for(const y of [.93,1.68,2.33]){
      beam(V(-3.34,y,-2.72),V(3.34,y,-2.72),.088,wood);
      for(let j=0;j<13;j++)pot(V((j-6)*.5,y+.081,-2.72),.12+.063*sin(2.3*j+y),j%3===0?ivory:sea);
    }
    for(const x of [-2.4,2.4]){
      pot(V(x,.76,5.72),.155,sea);
      for(const s of [-1,1])turn(V(x+.39*s,.76,5.86),.104,[.061,.084,.091],ivory,1);
    }
    // Amber interior lattice behind the counter.
    for(const s of [-1,1])surf(1,1,'#e48946',7,(u,v)=>V(s*(.23+3.1*u),.78+1.7*v,-2.95));
  }
  function boats(){
    for(const [x,z,a,s] of [[-13.2,2.55,.06,1],[-7.5,-2.5,3.2,.92]]){
      const at=(u,y,v)=>V(x+u*s*cos(a)+v*sin(a),y+.02,z-u*s*sin(a)+v*cos(a));
      const hut=(u,v,r=.74)=>at(-1.63+2.18*u,.335+1.108*sin(PI*v),r*cos(PI*v));
      surf(12,18,'#543724',8,hut);
      for(let j=0;j<=8;j++)pipe(v=>hut(j/8,v,.77).add(V(0,.023,0)),.024,wood,0,16,5);
      for(const d of [-1,1]){
        pipe(u=>{const f=2*u-1;return at(f*3.1,.358+.42*f*f,d*(.78*Math.max(0,1-abs(f)**2.6)**.6+.06))},.043,copper,0,24);
        beam(at(1.12,.55,.53*d),at(2.18,.09,1.37*d),.037,wood);
      }
      beam(at(2.31,.39,0),at(2.31,1.48,0),.044);
      beam(at(2.31,1.48,0),at(2.76,1.53,0),.032);
      shade(at(2.63,1.51,0),.159);
      for(let j=0;j<4;j++)pot(at(.78+j*.24,.25,.26),.121,wood);
    }
  }
  function herbs(){
    const R=rng(47719);
    // The two varieties climb trellises opposite one another. Each floret has
    // a biased whorl and a pale lip, with larger guard petals at the base.
    for(const d of [-1,1])for(const x of [-4.2,.2]){
      const z=d*3,stem='#457143',reed='#ac8645';
      for(const e of [-1,1]){
        for(let j=0;j<6;j++)beam(V(x-1.71+j*.61,.35,z+.42*d),V(x-1.4+j*.61+e*.29,1.37,z+.42*d),.019,reed);
        beam(V(x+1.66*e,.32,z+.42*d),V(x+1.66*e,1.58,z+.42*d),.034,wood);
      }
      for(const y of [.79,1.33])beam(V(x-1.79,y,z+.42*d),V(x+1.79,y,z+.42*d),.03,reed);
      for(let j=0;j<(low?9:18);j++){
        const p=V(x-1.5+3*(j%9)/8,.366,z+d*(.29-.58*Math.floor(j/9))+.16*(R()-.5));
        const a=R()*tau,h=.42+.39*R()+(j<9?.38:0),f=v=>p.clone().add(angle(a,.142*v*v,h*v));
        pipe(f,.012,stem,0,3,3);
        for(let l=0;l<(low?3:6);l++){
          const b=a+2.4*l,y=.23+.109*l;
          surf(2,3,l%2?'#75984b':'#36764d',5,(u,v)=>f(y).add(angle(b,.23*v,.19*v-.083*v*v))
            .add(angle(b+PI/2,(u-.5)*.113*sin(PI*v),-.026*abs(u-.5))));
        }
        const centre=f(1),r=.07+.064*R();
        for(let l=0;l<(low?5:9);l++){
          const b=a+2.4*l,inner=l>4;
          surf(2,3,d<0?(inner?'#b4d4fc':'#8a70c9'):(inner?'#ffe7cd':'#e56664'),5,
            (u,v)=>centre.clone().add(angle(b,(inner?.53:1)*r*v,r*v*((inner?1.07:.66)-.56*v+.31*abs(u-.5))))
            .add(angle(b+PI/2,(u-.5)*r*.77*sin(v*2.81))));
        }
        turn(centre,.056,[.026,.034,.024,.001],'#ffd486',6,5);
      }
    }
    for(let j=0;j<7;j++)for(const y of [.89,1.54])pot(V(6.02,y,-4.22+.45*j),.155,j%3?sea:copper);
  }
  function array(){
    const post=i=>angle((i+.5)*PI/4,6.1,3.3+.35*(i%2));
    for(let i=0;i<8;i++){
      const p=post(i);
      turn(p.clone().add(V(0,-.3,0)),.37,[.316,.392,.358,.31,.38,.21],sea,1,8);
      turn(p.clone().add(V(0,.07,0)),.58,[.18,.163,.218,.083,.002],jade,4,6);
      const cord=t=>p.clone().lerp(post(i+1),t).add(V(0,.033-.71*t*(1-t),0));
      pipe(cord,.025,copper,1,11,4);
      for(let k=1;k<=5;k++){
        const centre=cord(k/6),dir=angle((i+1)*PI/4+PI/2,.19),size=.29+.24*sin(k*1.3)**2;
        surf(2,5,k%2===0?ivory:'#2e635b',3,(u,v)=>centre.clone().addScaledVector(dir,u-.5).add(V(0,-size*v,0)));
      }
    }
    // Fixed bronze armillary with a seven-star inlay. Light travels from
    // the handle to the bowl along the seven individual points.
    const centre=V(0,5,0);
    for(let j=0;j<3;j++){
      const n=V(j===0?.15:1,j===2?.04:1,1-j).normalize(),x=V(0,0,1).cross(n).normalize(),y=n.clone().cross(x);
      const f=t=>centre.clone().addScaledVector(x,(2.12-j*.21)*cos(tau*t)).addScaledVector(y,(2.12-j*.21)*sin(tau*t));
      pipe(f,j?.041:.081,j?copper:sea,1,low?32:56);
      for(let i=0;i<24;i++)beam(f(i/24),f(i/24).lerp(centre,i%3?.057:.118),.023,brass,1,4);
    }
    const stars=[[-1.41,.77],[-.96,.37],[-.53,.31],[-.12,-.05],[.82,-.16],[1.06,-.68],[.09,-.67]].map(([x,y])=>centre.clone().add(V(x,y,x*.18)));
    for(let i=0;i<7;i++){
      const p=stars[i],r=i===3?.207:.114;
      beam(p,stars[i===6?3:i+1],.013,jade,6,4);
      turn(p.clone().add(V(0,-1.5*r,0)),3*r,[0,r,0],ivory,6,8);
    }
  }
  function cave(){
    const R=rng(75178);
    for(const s of [-1,1]){
      for(let j=0;j<14;j++){
        const p=V(-6.21+R()*.71,-.14,s*(2.19+2.28*R()));
        const a=R()*tau,r=.09+R()*.27,h=.76+R()*2.13;
        const axis=angle(a,.45,h);
        surf(5,3,j%3?sea:jade,4,(u,v)=>p.clone().addScaledVector(axis,[0,.2,.81,1][Math.round(3*v)])
          .add(angle(a+tau*u,[.85,1,.7,0][Math.round(v*3)]*r,.16*sin(u*tau)*(v<1?1:0))));
      }
      for(let j=0;j<3;j++)pipe(t=>V(-6.452,1.59+(1+j*.061)*sin(PI*t+PI/2),s*(.72+.05*j)*sin(t*PI)),
        .036,j===1?jade:copper,j===1?6:1,21);
      for(let k=0;k<6;k++){
        const p=V(-6.49,.58+k*.42,.99*s);
        beam(p,p.clone().add(V(.132,.01,0)),t=>.071*(1-t*t),brass,1,8);
      }
      for(let i=0;i<2;i++){
        const x=-6.471,y=.45+i*2.24;
        pipe(t=>V(x,y+.11*sin(t*PI*4),s*(.17+.76*t)),.023,copper,1,18);
      }
      shade(V(-5.83,3.48,1.51*s),.226);
    }
    turn(V(-6.452,.94,0),1.21,[.004,.251,.334,.205,.004],jade,4,7);
    turn(V(.60,.202,0),.06,[.46,.49,.47],sea,1);
  }
  function pavilion(){
    for(let i=0;i<6;i++){
      const a=PI/6+tau*i/6;
      for(const y of [.51,2.8,3.13])turn(angle(a,3.55,y),.21,[.152,.234,.183,.2],copper,1,8);
      const ridge=t=>angle(a,.14+4.96*t,6.39-4.71*t+1.60*t*t+.59*t**7);
      pipe(ridge,.119,tile,0,15);
      pipe(t=>ridge(t).add(V(0,.101,0)),.041,copper,1,14);
      pipe(t=>ridge(1).add(angle(a,t*.62,.67*t*t)),t=>.127*(1-t*t),sea,1,10);
      const p=angle(a,4.89,3.53);
      for(let j=-1;j<=1;j++){
        const y=.27+.11*(j+1),c=p.clone().add(angle(a+PI/2,j*.124,-y));
        beam(p,c,.01,brass,1,4);
        turn(c,-.24,[.03,.056,.06,.084],brass,1);
        if(!j)surf(2,8,red,3,(u,v)=>c.clone().add(angle(a+PI/2,.084*(u-.5),-.24-v*.56)));
      }
      const b=a+PI/3;
      pipe(t=>angle(a,5.1).lerp(angle(b,5.1),t).add(V(0,3.3+.462*abs(2*t-1),0)),.075,wood,0,8);
      shade(angle(a+PI/6,3.56,3.18),.157);
    }
    turn(V(0,6.38,0),.91,[.11,.31,.28,.17,.24,.19,.06,0],copper,1);
    pot(V(0,1.26,0),.156,sea);
    pipe(t=>V(.08+.19*t,1.38+.091*t*t,0),t=>.044-.024*t,sea,1,6);
    pipe(t=>V(-.076-.16*sin(t*PI),1.38+.085*cos(PI*t),0),.018,sea,1,12);
    for(let i=0;i<4;i++)turn(angle(i*PI/2+.58,.39,1.26),.084,[.047,.065,.085],ivory,1);
  }
  // Tie the existing boats to the pier, then lay individual lotus leaves into
  // the shallows. Use the terrain at each leaf, not the site centre.
  function bank(){
    const R=rng(2354);
    for(const [x,z] of [[-13.2,2.55],[-7.5,-2.5]]){
      const side=Math.sign(z),cleat=x<-10?-13.2:-6.8;
      pipe(t=>V(x+1.46*(1-t)+(cleat-x)*t,.445-.73*t*(1-t)+.496*t,z-side*(.61+(abs(z)-1.71)*t)),.024,'#c39a67',0,10,4);
    }
    for(let i=0;i<(low?28:59);i++){
      const x=-5.8-R()*11.3,z=(R()<.67?1:-1)*(3.94+R()*4.3);
      if(ground(x,z)>-.045)continue;
      const r=.19+.23*R(),a=R()*tau,skin=R()<.54?'#50763f':'#206049';
      surf(11,2,skin,10,(u,v)=>{
        const b=a+u*(tau-.25);
        return V(x,.048+(.047+.017*sin(4*b))*v*v,z).add(angle(b,r*v));
      });
      if(i%5===1){
        beam(V(x,0,z),V(x,.34,z),.013,sea,0,4);
        for(let j=0;j<11;j++){
          const b=j*2.4;
          surf(2,4,j<7?'#c75568':'#ffe2c0',5,(u,v)=>V(x,.319,z).add(angle(b,v*(j<7?.17:.077),v*(j<7?.115:.18)))
            .add(angle(b+PI/2,(u-.5)*.143*sin(v*PI),.035*v**4)));
        }
      }
    }
    // Darkened plinths, ventilated shutters and tiled lane walls facing the river.
    HOUSES.forEach((h,i)=>{
      if(Math.hypot(site.x-h.x,site.z-h.z)>43)return;
      const p=(x,y,z)=>V(h.x-site.x+x*cos(h.turn)+z*sin(h.turn),h.y+.35+y,h.z-site.z+z*cos(h.turn)-x*sin(h.turn));
      const X=-h.d/2,D=h.w/2,H=h.floors===2?5.7:3.2;
      for(const d of [-1,1]){
        const wall=D*d;
        for(const z of [wall,wall*.52])beam(p(X,0,z),p(X,H-.22,z),.116,wood,0,6);
        beam(p(-X,0,wall),p(-X,H-.22,wall),.115,wood,0,6);
        for(const y of [.14,H-.59])beam(p(X,y,wall),p(-X,y,wall),.117,wood,0,6);
        if(h.floors===2){
          const z=wall+.076*d;
          surf(1,1,'#703a1c',7,(u,v)=>p((u-.5)*2.3,3.32+v*1.14,z));
          for(const y of [3.29,4.56])beam(p(-1.51,y,z),p(1.51,y,z),.112,wood);
          for(const e of [-1,1])beam(p(1.22*e,3.33,z),p(1.22*e,4.52,z),.095,wood);
        }
        if(i%2===0){
          const x=X-3.4;
          beam(p(X,1.63,wall),p(x,1.63,wall),.24,tile,0,8);
          beam(p(x,-1.05,wall),p(x,1.86,wall),.264,stone,0,6);
          const door=(i%3-1)*h.w*.12;
          const post=door+.97*d;
          beam(p(x,-1.05,post),p(x,2.37,post),.184,wood,0,8);
          beam(p(x-.32,1.71,wall),p(x-.33,1.71,post),.061,wood);
          shade(p(x-.26,2.36,post),.22);
          for(let j=0;j<6;j++)beam(p(x-.16,.33+j*.18,post+d*.27),p(x-.16,.33+j*.18,wall*.94),.047,stone);
        }
      }
      if(i%2===0){
        const x=X-3.4,door=(i%3-1)*h.w*.12;
        surf(9,10,tile,0,(u,v)=>p(x+.72*(u*2-1),2.66-.36*abs(2*u-1)+.21*(2*v-1)**4,door+(v-.5)*3.3));
        beam(p(x,2.33,door-1.41),p(x,2.33,door+1.41),.112,wood);
      }
    });
  }
  function stoneLamp(x,y,z){
    const p=V(x,y+1.12,z);
    turn(p,.34,[.158,.203,.206,.159],lamp,2,8);
    for(let i=0;i<4;i++){
      const b=i*PI/2;
      beam(p.clone().add(angle(b,.184)),p.clone().add(angle(b,.184,.35)),.024,tile);
    }
    turn(p.clone().add(V(0,.33,0)),.351,[.431,.288,.177,.131,.016],tile,1,8);
  }
  function verges(id){
    const R=rng(553+id.charCodeAt(0));
    const clump=(x,z,size)=>{
      // Split needle-shaped leaves. Rendered in the opaque pass so a dense
      // bed doesn't create a pile of transparent overdraw on mobile.
      for(let j=0;j<(low?7:14);j++){
        const a=R()*tau,r=.23+R()*.58,p=angle(a,r*size).add(V(x,0,z));
        p.y=ground(p.x,p.z)-.051;
        const h=size*(.24+R()*.46);
        for(let k=0;k<(low?4:7);k++){
          const b=a+2.4*k;
          const c=R()>.13?(k%2?'#456a46':'#83914d'):'#b47139';
          const len=h*(.42+.69*R());
          surf(1,3,c,11,(u,v)=>p.clone().add(angle(b,v*v*len*.78,len*v*(1.36-.63*v)))
            .add(angle(b+PI/2,(u-.5)*len*.18*(1-v*v))));
        }
      }
    };
    if(id==='gate'){
      for(const s of [-1,1]){
        for(const z of [6.2,10.4]){stoneLamp(3.6*s,0,z);clump(4.2*s,z,1.54);}
        for(let j=0;j<6;j++)clump(s*(6.94+R()*1.63),j*1.49-3.64,1.45);
      }
    }else if(id==='tea'){
      stoneLamp(-5,0,4);
      for(const s of [-1,1])for(let j=0;j<5;j++)clump(s*4.87,j*1.46-2.65,.97);
    }else if(id==='array'){
      for(let i=0;i<8;i++){
        const a=(i+.5)*PI/4;
        clump(7.47*cos(a),7.47*sin(a),1.03);
        for(const s of [-1,1]){
          const foot=angle(a,6.1,.59);
          if(s>0)turn(foot,.324,[.36,.317,.38,.31],sea,1,8);
          const mount=v=>foot.clone().add(angle(a+.31*s+.39*s*cos(6*v),.285,1.83*v+.29));
          pipe(mount,.033,copper,1,14,4);
        }
      }
    }else if(id==='cave'){
      for(const s of [-1,1]){
        stoneLamp(-4.6,0,s*2.9);
        for(let j=0;j<9;j++)clump(-5.1+j*1.24,s*(2.8+R()*1.95),1.34);
      }
    }else if(id==='herbs'){
      for(const s of [-1,1])for(let j=0;j<8;j++)clump(j*1.52-6.17,5.62*s,.98);
    }else if(id==='pavilion'){
      for(let j=0;j<14;j++)clump(5.57*cos(j*.387-2.48),5.57*sin(j*.387-2.48),1.041);
    }
  }
  // Bankside maple, flowering plum and trained wisteria are rooted at solid
  // edges already in the level. Keep the centre lane and sight lines open.
  function boughs(id){
    const R=rng(1472+id.charCodeAt(1));
    function tree(p,h,lean,colors,droop=0){
      const bark='#392724',b=R()*tau;
      const trunk=t=>p.clone().add(V(h*(lean*t*t+.079*sin(t*7)*t),
        h*(t-.23*t*t*t),h*(.17*sin(4*t+b)*t)));
      pipe(trunk,t=>h*(.012+.028*(1-t)**1.55),bark,0,15,7);
      for(let i=0;i<10;i++){
        const a=b+2.4*i,start=.31+.065*i,side=(i%2?.64:.87),off=trunk(start);
        const reach=h*(.31+.32*R())*(1.13-start*.47),slope=.05+R()*.18;
        const limb=t=>off.clone().add(angle(a,t*reach,h*t*(slope+.079*sin(6*t))))
          .add(angle(a+1.57,.17*reach*sin(t*4)));
        pipe(limb,t=>h*(.003+.023*(1-t)**1.46),bark,0,8,5);
        for(let k=0;k<3;k++){
          const d=(k%2?1:-1),e=a+d*(.48+R()*.94),r=reach*(.23+.41*R()),fork=limb(.43+.27*k);
          const sprig=t=>fork.clone().add(angle(e,r*t,r*(side*t-.48*t*t)));
          pipe(sprig,t=>h*(.001+.009*(1-t)),bark,0,4,4);
          const base=sprig(.96),col=colors[Math.floor(R()*colors.length)];
          for(let j=0;j<(low?3:6);j++){
            const f=e+j*2.4,q=base.clone().add(angle(f,h*.082*R(),h*(R()-.5)*.097));
            const w=h*(low?.39:.31)*(.83+R()*.4),lift=.24+R()*.67;
            const tint=new T.Color(j%3===0?colors[Math.floor(R()*colors.length)]:col)
              .multiplyScalar(.65+.32*R()+.13*(i/10));
            const twist=(R()-.5)*.44;
            // Fold each spray along its midrib; stagger its tilt and depth within the crown.
            surf(2,2,tint,12,(u,v)=>q.clone().add(angle(f,w*(u-.5),
              w*((v-.5)*lift+.22*sin(PI*u)-.16*abs(2*v-1)+twist*(u-.5)*(v-.5))))
              .add(angle(f+PI/2,(v-.5)*w*.86)));
            if(!low&&j%2===0)for(let m=0;m<4;m++){
              const a=f+(m%2?1:-1)*(.45+.39*R()),len=w*(.13+.09*R());
              const root=q.clone().add(angle(f,w*(.25+.23*R()),w*(R()-.5)*lift*.42))
                .add(angle(f+PI/2,(R()-.5)*w*.55));
              surf(2,2,tint,14,(u,v)=>root.clone().add(angle(a,len*v,len*(.21*sin(PI*v)-.28*v)))
                .add(angle(a+PI/2,(u-.5)*len*.53*sin(PI*v),-abs(2*u-1)*len*.075*sin(PI*v))));
            }
          }
          if(droop&&k>0){
            for(let l=0;l<(low?2:4);l++){
              const at=sprig(.65+.35*R()),len=h*droop*(.44+.62*R()),a0=R()*tau;
              surf(2,6,col,13,(u,v)=>at.clone().add(angle(a0,(u-.5)*.51*(1.-.69*v),-len*v))
                .add(angle(e,v*.15+.07*sin(4*v),0)));
            }
          }
        }
      }
    }
    const maple=['#83502c','#a36632','#67402c','#a9783c','#87502b'],plum=['#a75e57','#d3a38c','#995953','#bc8175'];
    const willow=['#456345','#607640','#43583e','#7e914f'];
    if(id==='gate'){
      tree(V(-5.58,.78,-.84),7.1,-.69,maple);
      tree(V(5.51,.71,-.85),5.8,.62,maple);
    }else if(id==='landing'){
      tree(V(11.75,ground(11.75,6.68)-.36,6.68),6.16,-.55,willow,.41);
      tree(V(5.04,ground(5.04,-5.44)-.25,-5.44),5.54,-.49,plum);
    }else if(id==='tea'){
      tree(V(-3.77,.12,-2.99),5.93,-.48,plum,.21);
      tree(V(3.83,.12,-2.99),4.7,.53,['#665775','#806483','#ad8c9d'],.31);
    }else if(id==='pavilion'){
      tree(V(3.08,.44,-1.775),5.42,.72,maple);
    }else if(id==='cave'){
      tree(V(-6.84,2.91,-5.26),6.32,.32,willow,.36);
      tree(V(-6.7,2.54,4.82),4.54,.27,willow,.29);
    }else if(id==='herbs'){
      tree(V(6.63,.04,-4.56),4.92,.21,plum,.28);
    }
  }
  function adorn(id){
    boughs(id);
    if(id==='landing'){bank();return;}
    verges(id);
    if(id==='gate'){
      // Lacquered shutters and hanging side standards. The owner names the
      // gate, so the central panel is deliberately left free of lettering.
      for(const s of [-1,1]){
        for(let j=0;j<10;j++){
          const x=s*(2.82+j*.265);
          beam(V(x,3.92,-.104),V(x,4.84,-.104),.048,red);
          beam(V(x,3.92,.104),V(x,4.84,.104),.048,red);
        }
        for(const z of [-.18,.18])for(const y of [3.93,4.79])beam(V(s*2.66,y,z),V(s*5.11,y,z),.067,wood);
        for(const x of [2.3*s,5.4*s]){
          turn(V(x,.42,0),.36,[.78,.79,.69,.64],stone,0,8);
          turn(V(x,1.06,0),.18,[.71,.68,.63,.5],tile,1,8);
        }
        const x=5.4*s;
        beam(V(x,4.72,0),V(s*6.83,4.72,0),.052,wood,1);
        surf(8,11,'#712126',3,(u,v)=>V(s*(5.88+u*.74),4.68-v*(2.8-.46*sin(u*PI)),.057*sin(u*8.2+.61*v)));
        beam(V(-.004+x,4.09,0),V(s*6.33,4.72,0),.058,wood);
      }
    }
    if(id==='array'||id==='cave'){
      const R=rng(20),n=low?68:162;
      for(let k=0;k<n;k++){
        const a=R()*tau,b=R(),h=.72+R()*4.06;
        const p=id==='array'?angle(a,(2.16+3.37*b)*(.50+.50*cos(.225*h)),h+.3):
          V(-4.53+1.89*b,h*.83,sin(a)*3.22);
        const r=(.009+.045*R()**4);
        turn(p,r*2.75,[.001,r,.001],k%5===1?ivory:jade,9,4);
      }
    }
    if(id==='tea'){
      // Rope lashings, scalloped ridge screens and a copper kettle.
      for(const x of [-3.7,3.7]){
        for(const z of [-2.95,2.95])for(let k=0;k<4;k++)turn(V(x,2.27+k*.031,z),.025,[.15,.152],copper,0,8);
        for(const y of [2.23,2.52])beam(V(x,y,-2.95),V(x,y,2.95),.069,wood);
        for(let j=0;j<11;j++)beam(V(x,2.23,-2.57+j*.51),V(x,2.54,-2.57+j*.51),.033,wood);
      }
      for(const x of [-2.4,2.4]){
        pipe(t=>V(x-.049-.144*sin(t*PI),.905+.073*cos(t*PI),5.72),.014,sea,1,9);
        pipe(t=>V(x+.1+.141*t,.87+.088*t*t,5.72),t=>.039-.02*t,sea,1,7);
      }
    }
  }
  return id=>{
    adorn(id);
    ({tea,gate,landing:boats,herbs,array,cave,pavilion})[id]();
    const g=new T.BufferGeometry();
    for(const [name,arr] of [['position',pos],['dye',tint],['mark',attr]])g.setAttribute(name,new T.Float32BufferAttribute(arr,3));
    g.setIndex(ix);g.computeBoundingSphere();
    return g;
  };
}
// Approximate soft occlusion and reflected lantern light into low relief patches.
// There are no real-time point lights and no full screen render target.
function lightFootprints(id,material){
  const xyz=[],data=[],ix=[];
  function spot(x,y,z,w,d,level){
    const base=xyz.length/3;
    for(const [u,v] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
      xyz.push(x+w*u,y+.008,z+d*v);data.push(u,v,level);
    }
    ix.push(base,base+1,base+2,base,base+2,base+3);
  }
  function lit(x,z,y=0){
    spot(x,y,z,1.83,1.66,.43);
    spot(x,y+.002,z,.73,.66,-.81);
  }
  if(id==='tea'){
    spot(0,.16,0,5.02,3.48,-.75);
    spot(0,.16,1.21,4.62,2.17,.39);
    for(const x of [-2.4,2.4]){
      spot(x,0,5.72,1.66,1.04,-.82);
      spot(x,0,6.69,1.25,.59,-.71);
      spot(x,.76,5.72,.44,.342,-.66);
    }
    for(const x of [-3.7,3.7])for(const z of [-2.95,2.95])spot(x,.16,z,.75,.77,-.72);
    lit(-5,4);
  }else if(id==='gate'){
    for(const x of [-5.4,-2.3,2.3,5.4]){
      spot(x,.42,0,1.43,2.02,-.92);
      spot(x,.42,1.49,1.21,1.04,.21);
    }
    for(const x of [-3.6,3.6])for(const z of [6.2,10.4])lit(x,z);
  }else if(id==='pavilion'){
    spot(0,.48,0,3.59,3.59,-.75);
    for(let i=0;i<6;i++){
      const b=PI/6+i*PI/3;
      spot(3.48*cos(b),.48,3.48*sin(b),.86,.86,-.72);
      spot(2.54*cos(b+.5236),.48,2.54*sin(b+.5236),1.38,1.38,.33);
    }
  }else if(id==='array'){
    for(let i=0;i<8;i++){
      const b=(i+.5)*PI/4;
      spot(6.1*cos(b),.32,6.1*sin(b),1.,1.,-.83);
    }
    spot(0,.64,0,2.06,2.06,-.86);
  }else if(id==='cave'){
    for(const z of [-2.9,2.9])lit(-4.6,z);
  }else if(id==='herbs'){
    for(const z of [-3,3])for(const x of [-4.2,.2])spot(x,0,z,3.55,1.88,-.81);
  }else return null;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('footprint',new T.Float32BufferAttribute(data,3));g.setIndex(ix);
  const mesh=new T.Mesh(g,material);
  mesh.name='Eaves · '+id;
  return mesh;
}
function poolMaterial(){
  return new T.ShaderMaterial({
    uniforms:U,depthWrite:false,transparent:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    vertexShader:`
      attribute vec3 footprint;varying vec3 shade;varying float fade;uniform vec3 uEye;
      void main(){
        shade=footprint;
        vec4 p=modelMatrix*vec4(position,1.);
        fade=1.-smoothstep(21.,58.,distance(uEye,p.xyz));
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 shade;varying float fade;uniform float uNight,uRain;
      void main(){
        float h=max(0.,1.-dot(shade.xy,shade.xy));
        bool lantern=shade.z>0.;
        float opacity=lantern?.27+.36*uNight+.24*uRain:.84;
        vec3 c=lantern?vec3(.91,.351,.058):vec3(.004,.011,.017);
        gl_FragColor=vec4(c,opacity*abs(shade.z)*h*h*fade);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
}
export function makeLandmarks(low){
  const pools=poolMaterial();
  const m=new T.ShaderMaterial({
    uniforms:U,side:T.DoubleSide,
    vertexShader:`
      attribute vec3 dye,mark;
      uniform float uTime,uRain;
      varying vec3 c,st,w;
      void main(){
        vec3 p=position;
        if(mark.z==3.||mark.z==5.||mark.z==11.){
          float t=uTime*${tau/SILK.wave};
          float ripple=sin(t-1.3*p.x+.73*p.z-1.76*mark.y)+.39*sin(2.4*t+4.52*p.x);
          float drag=(mark.z==3.?.063:.018)*(1.+uRain*.65);
          p.xz+=vec2(.39,.86)*ripple*drag*mark.y*mark.y;
        }
        if(mark.z==9.){
          float tick=uTime*${tau/SILK.fireflies};
          float a=tick+position.y*2.+position.x;
          p.xz+=.23*vec2(sin(a),cos(a));p.y+=.44*sin(tick*2.+position.z*1.7);
        }
        if(mark.z==10.)p.y+=.011*sin(uTime*${tau/SILK.prayer}+p.z*1.8+p.x);
        if(mark.z>=12.){
          float t=uTime*${tau/SILK.prayer};
          float gust=sin(t+p.x*.82+p.z*.31)+.32*sin(t*2.1-p.x*1.91);
          p.xz+=vec2(.089,.04)*(mark.z==13.?1.82:1.)*gust*(.18+mark.y);
        }
        c=dye;st=mark;
        w=(modelMatrix*vec4(p,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
      }`,
    fragmentShader:`
      ${AIR}
      uniform sampler2D tLeaf;
      varying vec3 c,st,w;
      float stripe(float p,float halfWidth){
        float aa=min(.5,max(.001,fwidth(p)));
        return 1.-smoothstep(halfWidth-aa,halfWidth+aa,abs(fract(p+.5)-.5));
      }
      void main(){
        vec3 eye=normalize(uEye-w);
        vec3 n=normalize(cross(dFdx(w),dFdy(w))+vec3(1e-10));
        vec2 uv=w.xz+vec2(.55,1.73)*w.y;
        vec2 grain=texture2D(tNoise,uv*.22).rg-.5;
        vec2 fineGrain=texture2D(tNoise,uv*3.4).rg-.5;
        vec2 microBump=(texture2D(tBump,uv*1.45).rg-.5)*0.55+(texture2D(tBump,uv*4.6).rg-.5)*0.45;
        float patina=texture2D(tNoise,uv*.032).g;
        float kind=floor(st.z+.5);
        // Perturb surface normal with tactile carved-stone / wood-grain / hammered-bronze / silk-weave relief!
        if(kind<12.){
          vec3 tX=abs(n.y)>0.85?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),n));
          vec3 tY=normalize(cross(n,tX));
          float bumpAmp=(kind==1.?0.52:(kind==3.?0.28:0.46));
          if(kind==3.){
            // Woven raw-silk warp/weft micro-normal on hanging banners
            float weave=sin(st.x*165.)*cos(st.y*165.);
            microBump+=vec2(weave*0.35,-weave*0.35);
          }
          n=normalize(n+tX*microBump.x*bumpAmp+tY*microBump.y*bumpAmp);
        }
        vec3 h=normalize(uSun+eye+vec3(1e-7));
        float rim=1.-clamp(abs(dot(eye,n)),0.,1.);
        float sky=.57+.43*n.y;
        float wet=uRain*(.65+.35*n.y);
        float key=clamp(dot(n,uSun)*.75+.25,0.,1.);
        vec3 light=mix(vec3(.23,.28,.34),vec3(.058,.092,.16),uNight)*(.64+sky)
          +uSunCol*key*.67*(1.-.61*uRain);
        float spec=max(.0001,dot(n,h));
        vec3 base=c*(.82+.48*grain.r+.24*grain.g+.22*patina+.26*fineGrain.r);
        vec3 color=base*light*(1.-wet*.24);
        if(kind==1.){
          float damage=smoothstep(.45,.76,patina+grain.g*.43);
          color=mix(color,vec3(.047,.153,.135)*light,.43*damage);
          color+=mix(vec3(.88,.47,.19),uHorizon,.34)
            *(pow(spec,24.)*(.38+.57*wet)*(.85-.6*damage)+.18*rim*rim);
        }else if(kind==2.){
          float ribs=stripe(st.x*12.,.035);
          color=c*(1.-.61*ribs)*(.61+.74*sin(st.y*3.14)+.65*uNight);
          color+=vec3(.38,.23,.038)*pow(max(.001,1.-rim),3.);
        }else if(kind==3.){
          float hem=min(min(st.x,1.-st.x),1.-st.y);
          float edge=1.-smoothstep(.031,.046,hem);
          float print=stripe(abs(st.x-.5)+abs(st.y-.47)-.19,.032)*step(.23,hem);
          color=mix(color,vec3(.58,.32,.09)*light,clamp(.86*edge+print,.0,1.));
          color+=base*(.067+.17*rim);
        }else if(kind==4.||kind==6.){
          float pulse=.5+.5*sin(uTime*${tau/SILK.prayer}-w.x*2.+w.y);
          float vein=smoothstep(.52,.76,patina+grain.r*.38);
          if(kind==4.)color+=base*(.15+.41*rim+.164*pulse)+vec3(.18,.58,.52)*(vein*.29+pow(spec,51.));
          else color=base*(.81+.44*pulse);
        }else if(kind==5.){
          color+=base*(.084+.22*rim+.17*st.y);
        }else if(kind==7.){
          float slats=max(stripe(st.x*11.,.077),stripe(st.y*5.,.091));
          color=mix(c*(.32+.54*uNight),vec3(.046,.021,.008)*light,slats);
        }else if(kind==8.){
          color*=.85+.23*stripe(st.y*37.,.27)+.19*stripe(st.x*8.,.071);
        }else if(kind==9.){
          float beat=uTime*${tau/SILK.prayer};
          color=c*(.61+.95*(.5+.5*sin(beat+w.x*2.43+w.z*1.1)));
        }else if(kind==15.){
          // Fired clay has a broad, damp reflection and small mineral variations.
          float clay=texture2D(tNoise,w.xz*.19+w.y*vec2(.033,.071)).r;
          float lap=1.-smoothstep(.035,.13,fract(st.y*12.));
          color=base*light*(.76+.38*clay)*(1.-.14*lap)*(1.-.23*wet);
          color+=mix(vec3(.17,.19,.19),uHorizon,.13)*pow(spec,12.)*(.06+.19*wet);
        }else if(kind==14.){
          float vein=1.-smoothstep(.012,.065,abs(st.x-.5));
          float fine=stripe(st.y*6.+abs(st.x-.5)*2.1,.035);
          color=base*light*(.76+.24*sin(st.y*3.14159))*(1.-.16*vein-.07*fine);
          color+=base*rim*.10*(1.-uNight);
        }else if(kind>=12.){
          vec2 leafUv=st.xy*.482+.009;
          if(kind==13.)leafUv=vec2(leafUv.x,.51+.478*fract(st.y*2.));
          vec4 leaf=texture2D(tLeaf,leafUv);
          float cover=leaf.a*(1.-smoothstep(.185,.31,dot(st.xy-.5,st.xy-.5)));
          if(cover<.245)discard;
          float crown=texture2D(tNoise,w.xz*.047+w.y*vec2(.031,.057)).r;
          float shelter=mix(.53,1.10,smoothstep(.22,.78,crown));
          float faceLight=.42+.58*abs(dot(n,uSun));
          float glow=(.69+.17*st.y+.13*grain.g)*shelter;
          color=c*(.4+leaf.r*1.28)*glow*(mix(vec3(.47,.56,.65),vec3(.18,.24,.36),uNight)
            +.23*uSunCol*faceLight*(1.-uRain*.85));
          color+=c*rim*.08*faceLight*(1.-uNight);
        }else if(kind>=10.){
          color=base*(light+.073)*(.47+.7*st.y)+.072*rim*base;
          if(kind==10.)color+=vec3(.63,.85,.78)*(.29*rim*rim+.51*pow(spec,31.));
        }else color+=pow(spec,19.)*(.045+.21*wet)*uSunCol;
        gl_FragColor=vec4(throughAir(color,w),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  return getSites().pads.filter(p=>p.id!=='square').map(({id,x,y,z})=>{
    const detail=new T.Mesh(craft(low,{x,y,z})(id),m);
    const pool=lightFootprints(id,pools);
    if(pool)detail.add(pool);
    detail.name='Craft · '+id;
    detail.position.set(x,id==='landing'?0:y,z);
    return detail;
  });
}
