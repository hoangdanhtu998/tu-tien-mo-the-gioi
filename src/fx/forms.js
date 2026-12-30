// Build a single triangle batch per spell. Coordinates are in metres in the
// cast frame, with +Z forward. UVs follow the length and width of each stroke.
import * as T from 'three';
import {relic} from './relics.js';
import { legend } from './legends.js';
import { compose } from './signatures.js';
import { attribute, tau } from './cast.js';
import { hash } from './engine.js';

const V=(x,y,z)=>new T.Vector3(x,y,z);
const {sin,cos,PI}=Math;
const ROCK=0, SILK=1, METAL=2, VOID=3, DISK=4, ICE=5, FIRE=6,
  LIGHT=7, JADE=8, ARC=9, CORE=10, MIST=11, LEAF=12, GLASS=13, STONE=14;

// Retain only immutable CPU vertex data for recent recipes. Each cast owns
// its BufferAttributes and GPU bindings, released by rig.dispose().
const recent=new Map();
const budget=8*1024*1024;
let bytes=0;
export function buildForm(recipe) {
  const hit=recent.get(recipe);
  if(hit){
    recent.delete(recipe);recent.set(recipe,hit);
    const geo=new T.BufferGeometry();
    for(const [key,array,size] of hit.fields)geo.setAttribute(key,new T.BufferAttribute(array,size));
    geo.setIndex(new T.BufferAttribute(hit.index,1));
    geo.userData.path=hit.path;
    return geo;
  }
  const xyz=[],uv=[],mats=[],indices=[];
  // Geometry helpers allocate only during construction.
  function surface(cols,rows,style,point) {
    const base=xyz.length/3;
    for(let j=0;j<=rows;j++) for(let i=0;i<=cols;i++) {
      const u=i/cols,v=j/rows,p=point(u,v);
      xyz.push(p.x,p.y,p.z);uv.push(u,v);mats.push(style);
      if(i && j) { const b=base+j*(cols+1)+i; indices.push(b-cols-2,b-cols-1,b, b-cols-2,b,b-1); }
    }
  }
  function oval(c,w,h,d,style,tilt=0,detail=12) {
    surface(detail,Math.max(5,detail>>1),style,(u,v)=>{
      const a=tau*u,b=PI*(v-.5),x=w*cos(a)*cos(b),y=h*sin(b);
      return V(c.x+x*cos(tilt)-y*sin(tilt),c.y+y*cos(tilt)+x*sin(tilt),c.z+d*sin(a)*cos(b));
    });
  }
  function tube(fn,width,style,n=18,sides=6) {
    surface(n,sides,style,(u,v)=>{
      const tangent=fn(Math.min(1,u+.001)).sub(fn(Math.max(0,u-.001))).normalize();
      const b=V(0,0,1);
      if(Math.abs(tangent.z)>.97)b.set(0,1,0);
      const right=b.cross(tangent).normalize(), up=tangent.cross(right);
      const r=typeof width==='function'?width(u):width;
      return fn(u).addScaledVector(right,r*cos(tau*v)).addScaledVector(up,r*sin(tau*v));
    });
  }
  function line(p,q,r,style){tube(u=>p.clone().lerp(q,u),r,style,1);}
  function ribbon(fn,width,style,axis=V(0,1,0),steps=40){
    surface(steps,4,style,(u,v)=>{
      const span=(v-.5)*width*(.008+sin(PI*u));
      return fn(u).addScaledVector(axis,span);
    });
  }
  function gem(p,q,r,style=ICE,sides=5){
    const dir=q.clone().sub(p).normalize(), h=V(0,0,1).cross(dir);
    if(h.length()<.03)h.set(1,0,0);
    h.normalize();
    const up=dir.clone().cross(h);
    surface(sides,3,style,(u,v)=>{
      const k=Math.round(v*3);
      const t=[0,.12,.69+.08*cos(u*tau),1][k],s=[.16,1,.71,.001][k];
      return p.clone().lerp(q,t).addScaledVector(h,r*s*cos(u*tau)).addScaledVector(up,r*s*sin(u*tau));
    });
  }
  function loop(c,rx,ry,width,style,tilt=0,zLean=0){
    tube(u=>V(c.x+rx*cos(tau*u),c.y+ry*sin(tau*u)+tilt*rx*cos(tau*u),c.z+zLean*sin(tau*u)),width,style,36,5);
  }
  function chain(p,q,sag,n=12) {
    const delta=q.clone().sub(p), size=delta.length()/n;
    for(let i=0;i<n;i++){
      const t=(i+.5)/n, c=p.clone().lerp(q,t);
      c.y-=sag*4*t*(1-t);
      const axis=delta.clone();axis.y-=4*sag*(1-2*t);axis.normalize();
      const right=V(0,0,1).cross(axis).normalize().applyAxisAngle(axis,i%2?.98:-.31);
      tube(u=>c.clone().addScaledVector(axis,.72*size*cos(tau*u)).addScaledVector(right,.36*size*sin(tau*u)),.019,METAL,10,4);
    }
  }
  function grasp(sign){
    // Thenar pad, four three-joint fingers curling inward, opposable thumb and cuff.
    const palmX=sign*1.11;
    oval(V(palmX,1.03,0),.44,.58,.28,JADE,sign*.18);
    oval(V(palmX-sign*.21,.91,-.13),.24,.33,.18,JADE,-sign*.44);
    for(let i=0;i<4;i++){
      let p=V(palmX+sign*(i-1.5)*.195,1.30,-.06);
      const size=[.94,1,.91,.74][i];
      for(let k=0;k<3;k++){
        const q=p.clone().add(V(sign*((i-1.5)*.054-[.01,.08,.19][k]),size*[.45,.34,.19][k],-[.02,.11,.18][k]));
        const w=.117-k*.017;
        line(p,q,w,JADE);oval(q,w,w,w,JADE,0,8);
        if(k===2)gem(q,q.clone().add(V(-sign*.11,.047,-.09)),.066,LIGHT);
        p=q;
      }
    }
    const thumb=V(sign*.59,1.18,-.29);
    line(V(sign*.89,.83,-.12),thumb,.14,JADE);
    oval(thumb,.147,.15,.14,JADE);
    line(thumb,V(sign*.49,1.49,-.38),.106,JADE);
    for(let i=0;i<3;i++)loop(V(sign*1.17,.49+i*.09,0),.39,.073,.044,i===1?LIGHT:METAL,0,.29);
    gem(V(sign*1.21,-.28,.13),V(sign*1.15,1.13,.04),.34,JADE);
    loop(V(palmX,1.06,-.29),.201,.201,.019,LIGHT);
    gem(V(palmX,.89,-.32),V(palmX,1.22,-.32),.073,CORE);
  }
  function feature(kind,i,n) {
    const k=n===1?.5:i/(n-1), f=k*2-1, a=i*tau/n;
    const rnd=hash(i,n,44), x=f*1.31, side=i%2?-1:1, y=1.10+.44*sin(a), z=.4*cos(a), reach=1.12+.74*rnd;
    const tip=V(x,1.05+.33*cos(2*a),z);
    switch(kind) {
      case 'void': {
        const c=V(0,1.42,0);
        oval(c,.776,.776,.776,VOID,0,44);
        loop(c,.80,.80,.027,CORE);
        loop(c,.867,.867,.009,LIGHT);
        for(let j=0;j<3;j++)surface(100,10,DISK,(u,v)=>{
          const r=.74+v*.98, b=tau*u+.7*v, dx=cos(b)*r;
          return V(dx,1.42+.32*dx+.20*sin(b)*r+.046*j,sin(b)*r);
        });
        for(let j=0;j<17;j++){
          const b=j*2.4,r=1.12+hash(j,15)*.69,dx=r*cos(b);
          const p=V(dx,1.42+dx*.32+.5*sin(b),r*sin(b));
          gem(p,p.clone().add(V(.16*sin(b),.04,-.17*cos(b))),.05,ROCK);
        }
        break;
      }
      case 'wall': {
        surface(56,24,FIRE,(u,v)=>{
          const s=u*2-1;
          return V(1.96*s,v*(2.05+.34*cos(14*s)),.27-.80*s*s+.19*sin(s*9+v*4));
        });
        for(let j=0;j<19;j++){
          const q=j/9-1, h=1.12+1.37*hash(j,33);
          surface(6,14,FIRE,(u,v)=>V(q*1.96+(u-.5)*(.87-.74*v)+v*.24*sin(7*v+j),v*h,-.14-.82*q*q+.23*sin(j+u)));
        }
        break;
      }
      case 'cage': {
        const posts=[];
        for(let j=0;j<6;j++) {
          const b=tau*(j+.5)/6,p=V(1.32*cos(b),0,1.04*sin(b));
          const q=p.clone().setY(2.28);
          posts.push(q);gem(p,q.clone().setY(2.67),.103,METAL);
          oval(q,.137,.137,.137,CORE,0,8);
        }
        for(let j=0;j<6;j++){
          const p=posts[j],q=posts[(j+1)%6];
          chain(p,q,.24,8);chain(p,q.clone().setY(.19),.24);
          if(j%2===0) chain(q,p.clone().setY(.14),.18);
        }
        break;
      }
      case 'hands': grasp(-1);grasp(1);break;
      case 'ice': case 'thorn': case 'spike':{
        const h=kind==='ice'?(.98+1.21*Math.abs(f))*(.73+.47*rnd):(1.1+1.37*(1-Math.abs(f)))*(.72+.43*rnd);
        const p=V(x*.66,0,z), q=V(x*1.29,h,z+.28*side);
        gem(p,q,.25+.10*rnd,kind==='ice'?ICE:kind==='spike'?ROCK:LEAF);
        if(kind==='ice') {
          for(let j=0;j<5;j++){
            const l=hash(i,31,j),r=hash(i,39,j);
            const base=V(x*.93+.39*(l-.5),.015,z+.94*(r-.5));
            gem(base,base.clone().add(V(.69*f+.28*(r-.5),h*(.21+.45*l),r*.47)),.047+.077*l,ICE,4);
          }
          gem(V(x*.79,0,z-.26),V(x*1.18+.17*side,h*.51,z-.52),.147,ICE);
          line(p,q,.014,LIGHT);
        }
        break;
      }
      case 'cut': case 'sweep': case 'moon': case 'fan':{
        const tilt=kind==='moon'?1.34+f*.40:kind==='sweep'?.11:kind==='fan'?.25+.55*f:side*(.54+.49*k);
        for(let j=0;j<3;j++) {
          const r=(kind==='moon'?.97:kind==='fan'&&n>1?1.06:1.47)+.089*j;
          const fn=u=>{
            const b=(u-.5)*(kind==='moon'?4.78:3.15);
            const s=r*sin(b),t=r*cos(b);
            return V(s*cos(tilt)-.52*t*sin(tilt)+x*.61,
              (kind==='sweep'?.44:1.01)+s*sin(tilt)+.36*t*cos(tilt)+.30*f, t*.69-.48+j*.02+.32*f);
          };
          ribbon(fn,j===0?.54:.067,j===0?SILK:LIGHT,V(-sin(tilt),cos(tilt),.57));
          if(kind==='fan'&&j===0)for(let m=0;m<9;m++)line(V(x*.66,.8+f*.26,-.51),fn(m/8),.020,METAL);
        }
        break;
      }
      case 'sword': case 'skyblade': case 'lance': case 'staff': case 'axe': case 'hammer':{
        const falling=kind==='skyblade'||kind==='hammer', staff=kind==='staff';
        const p=V(x,falling?2.45+.41*rnd:.27, z-.35);
        const q=V(x*.64+(n===1?.68:0),falling?.12:2.26,z+.35);
        if(kind==='lance'){p.set(x*.66,.51,-1.45);q.set(x,1.49,1.45);}
        const guard=p.clone().lerp(q,.23);
        line(p,guard,.053,METAL);oval(p,.078,.078,.078,LIGHT);
        if(staff || kind==='hammer' || kind==='axe'){
          line(guard,q,.072,METAL);
          if(!staff)oval(q,kind==='axe'?.61:.44,.365,kind==='axe'?.101:.32,METAL,-.36,8);
          loop(q,staff?.15:.38,.26,.026,LIGHT);
        }else{
          line(guard.clone().add(V(-.3,.06,0)),guard.clone().add(V(.3,-.06,0)),.05,METAL);
          gem(guard,q,.142,ICE,4);line(guard.clone().add(V(0,0,-.099)),q,.025,LIGHT);
        }
        break;
      }
      case 'bolt':{
        let p=V(x,3.27,z);
        for(let j=1;j<=12;j++){
          const q=V(x*(1-j/22)+(hash(i,j,40)-.5)*.60,3.27*(1-j/12),z+.39*hash(i,j,26));
          line(p,q,.042,ARC);
          if(j%3===2) {const fork=p.clone().add(V(side*.37,-.18,0));line(p,fork,.023,ARC);line(fork,fork.clone().add(V(side*.18,-.44,.08)),.013,LIGHT);}
          p=q;
        }
        break;
      }
      case 'dome': case 'shield': case 'wave': case 'veil':{
        const dome=kind==='dome', wave=kind==='wave';
        surface(40,18,kind==='veil'?MIST:wave?SILK:GLASS,(u,v)=>{
          const b=(u-.5)*(dome?tau:2.62), r=dome?1.63*cos(v*1.56):1.14;
          return V(x*.64+r*sin(b),dome?2.27*sin(v*1.56):v*(1.85+.20*sin(8*u+f)+(wave?.26*sin(18*u+2*f)+.16*sin(29*u):0)),
            r*cos(b)-.55+(wave?.70*sin(v*PI*1.39+f):.41*f));
        });
        if(wave)for(let j=0;j<7;j++){
          const s=j/3-1;
          tube(u=>V(x*.62+s*(1.+.26*u),1.49+.67*sin(2.45*u+j*.21),-.19-.82*u+.24*f),
            u=>.065*(1.-.97*u),SILK,12);
        }
        break;
      }
      case 'chain':chain(V(-1.38,2.02-.27*i,z),V(1.38,.41+.53*i,-z),.66);break;
      case 'hook':tube(u=>V(.74*cos(u*5),1.03+.89*sin(u*5),u-.4),u=>.018+.116*u,METAL,31);break;
      case 'needle':case 'rail':case 'fall':{
        const drop=kind==='fall';
        const p=drop?V(x*1.26,1.84+1.12*rnd,z):V(x*.31,.76,-1.25),q=drop?V(x*.78,.47*hash(i,41),z-.24):V(x+.51*side,reach,1.19);
        gem(p,q,kind==='needle'?.081:drop?.067:.134,drop?ICE:LIGHT,4);
        if(kind!=='needle')for(const s of [-1,1])line(p.clone().add(V(.11*s,0,0)),q,.018,SILK);
        break;
      }
      case 'gate':case 'pillar':case 'slab':{
        if(kind==='slab'){
          const base=V(x*.72,0,z),top=V(x*.90,reach*.58,z+.22);
          gem(base,top,.42,ROCK,6);
          gem(V(x*.81,0,z-.12),V(x*.65+.30,reach*.34,z-.47),.22,ROCK);
          break;
        }
        const w=kind==='gate'?.72:kind==='slab'?.27:.19, h=kind==='slab'?reach*.59:2.21+.13*f;
        const x0=x*.75;
        for(const sign of (kind==='gate'?[-1,1]:[0])) {
          const b=x0+w*sign;
          line(V(b,0,z),V(b,h,z),kind==='gate'?.14:w,ROCK);
          line(V(b,.06,z-.15),V(b,h,z-.15),.021,LIGHT);
          if(kind!=='slab')gem(V(b,h-.25,z),V(b,h+.41,z),.20,METAL);
        }
        if(kind==='gate'){
          line(V(x0-1,h,z),V(x0+1,h,z),.14,METAL);
          tube(u=>V(x0+2.46*(u-.5),h+.17+.95*(u-.5)**2,z),.075,LIGHT);
        }
        break;
      }
      case 'rock': case 'coal': case 'orb':case 'mist':{
        if(kind==='rock'){
          const c=V(x*.87,.52+.27*rnd+.41*sin(a),z);
          surface(9,6,STONE,(u,v)=>{
            const b=(v-.5)*PI,l=tau*u;
            const w=(.31+.19*rnd)*(.86+.29*hash(Math.round(u*9)%9,Math.round(6*v),i));
            return V(c.x+w*cos(b)*cos(l),c.y+w*.87*sin(b),c.z+w*cos(b)*sin(l));
          });
          for(let j=0;j<3;j++){
            const b=a+2.09*j;
            const p=c.clone().add(V(.51*cos(b),.46*sin(b),-.24));
            gem(p,p.clone().add(V(.08,.17,0)),.057,ROCK);
          }
          break;
        }
        if(kind==='mist'){
          for(let j=0;j<5;j++)ribbon(u=>V((u-.5)*2.7,.68+.22*j+.22*sin(6*u+j),.56*cos(5*u+j)),.62,MIST);
          break;
        }
        const w=kind==='rock'?.41:kind==='coal'?.13:kind==='orb'?.36:.63;
        oval(tip,w,w*.97,w,kind==='orb'?CORE:kind==='mist'?MIST:ROCK,a,kind==='mist'?12:8);
        if(kind==='orb')loop(tip,w*1.43,w*.62,.022,LIGHT,side*.58,.46);
        break;
      }
      case 'flame':case 'crest':{
        for(let j=0;j<5;j++)surface(6,16,kind==='flame'?FIRE:SILK,(u,v)=>{
          const b=j*tau/5+v*3,r=.18+.52*v;
          return V(x*.76+r*cos(b)+(u-.5)*.55*(1.-v*.86),v*(1.65+.66*rnd),z+r*sin(b));
        });
        break;
      }
      case 'mirror': case 'leaf': case 'wing':case 'lotus':{
        const wings=kind==='wing', lotus=kind==='lotus';
        const total=lotus?11:wings?8:1;
        for(let j=0;j<total;j++){
          const b=lotus?j*tau/total:wings?(j%2?1:-1)*(.61+.22*Math.floor(j/2)):a+.61;
          const p=lotus?V(0,.05,0):wings?V(x*.83,y,z):V(x*.88,y-.48,z);
          const q=p.clone().add(V(sin(b)*(wings?1.17:.87),lotus?.75+.42*(j%2):wings?.89*cos(b):.82+.3*rnd,lotus?cos(b)*.92:.17));
          if(kind==='leaf'||lotus){
            surface(14,4,LEAF,(u,v)=>{
              const r=(v-.5)*sin(PI*u)*(lotus?.63:.46);
              return p.clone().lerp(q,u).add(V(r,.12*sin(PI*u)-.38*r,.23*sin(PI*u)*sin(PI*v)));
            });
            for(let k=1;k<=3;k++){
              const base=p.clone().lerp(q,k/5);
              line(base,base.clone().add(V(.16*side,.10,.08)),.009,LIGHT);
            }
          }else gem(p,q,wings?.128:.26,kind==='mirror'?ICE:LEAF,4);
          line(p,q,.014,LIGHT);
        }
        break;
      }
      case 'thread': case 'stream':case 'root':case 'vine':case 'helix': {
        const root=kind==='root'||kind==='vine', spiral=kind==='helix';
        const branches=spiral?3:1;
        for(let j=0;j<branches;j++){
          const fn=u=>{
            const b=u*(spiral?7.7:4.85)+a+tau*j/branches, r=spiral?.64+.74*u:root?.34:.52;
            return V(x*(root?.4+.45*u:.7)+cos(b)*r, (root?reach:2.27)*u,sin(b)*r+z);
          };
          if(kind==='stream'||spiral)ribbon(fn,.38,SILK,V(.12,1,.09));
          tube(fn,u=>(root?.129:.032)*(1.-.88*u),root?LEAF:LIGHT,26);
          if(root)for(const t of [.34,.62,.79])gem(fn(t),fn(t).add(V(side*.26,.23,0)),.069,LEAF);
        }
        break;
      }
      case 'heart':case 'lamp':{
        const heart=kind==='heart';
        oval(tip,heart?.53:.24,heart?.56:.33,.24,heart?JADE:CORE,0,8);
        for(const s of [-1,1]){
          const p=tip.clone().add(V(0,s*.29,0));
          loop(p,.24,.05,.035,METAL,0,.20);
          gem(p,p.clone().add(V(.08,s*.36,0)),.067,LIGHT);
        }
        if(heart)for(let j=0;j<4;j++)tube(u=>V(.51*cos(4*u+j),1.19+u,.33*sin(6*u+j)),.046,LIGHT);
        break;
      }
      case 'harp':case 'knot':case 'star':case 'flare':case 'crown': {
        const size=n===1?1.04:.47;
        const num=kind==='star'?4:kind==='knot'?5:kind==='crown'?11:kind==='harp'?7:13;
        for(let j=0;j<num;j++){
          const b=tau*j/num+.26*a, dx=size*cos(b), dy=size*sin(b);
          if(kind==='harp'){
            const pos=x+(j-3)*size*.26;
            const top=V(pos,1.95+.41*dy+.22*dx,z);
            line(V(pos,.29,z),top,.012,LIGHT);
            gem(top,top.clone().add(V(.073,.20,.04)),.063,METAL);
            if(!j)line(V(x-.91*size,.29,z),V(x+.91*size,.29,z),.06,METAL);
          }
          else if(kind==='crown')gem(V(dx,.11,dy),V(dx*1.26,.66+.51*(j%2),dy*1.26),.128,METAL);
          else if(kind==='knot'){
            tube(u=>{
              const r=.54+.34*cos(6.283*u);
              return V(r*cos(b+1.2566*u),1.16+r*sin(b+1.2566*u),.39*sin(u*6.283));
            },.039,LIGHT);
            gem(V(.22*cos(b),1.16+.22*sin(b),0),V(.75*cos(b),1.16+.75*sin(b),0),.073,METAL);
          }
          else gem(tip,tip.clone().add(V(dx,dy,.24)),.126,LIGHT,4);
        }
        break;
      }
      default: throw new Error('Unknown cast form '+kind);
    }
  }
  const tools={V,surface,oval,tube,line,ribbon,gem,loop,chain};
  // An oblique almond aperture and two split fans of mirror splinters.
  // The other well keeps its spherical core and equatorial accretion disk.
  function lunarEye(){
    oval(V(0,1.42,0),1.18,.47,.36,VOID,-.32,32);
    for(const side of [-1,1]){
      const lid=u=>V(3.36*(u-.5),1.42+side*.64*sin(PI*u)-.94*(u-.5),.23*cos(tau*u));
      tube(lid,u=>.018+.054*sin(PI*u),CORE,32);
      for(let i=0;i<8;i++){
        const u=(i+.55)/8,base=lid(u),x=(u-.5)*2;
        const tip=base.clone().add(V(x*.69+side*.24,side*(.24+.57*sin(u*PI)),-.43-.16*sin(11*u)));
        gem(base,tip,.105+.059*sin(PI*u),ICE,4);
        tube(t=>tip.clone().lerp(base,t).add(V(.13*sin(PI*t),0,.09)),.009,LIGHT,10,3);
      }
    }
    oval(V(0,1.42,-.36),.062,.39,.054,CORE,-.32,12);
    return 4;
  }
  const path=recipe==='void,thread4'?lunarEye():relic(recipe,tools)||legend(recipe,tools)||compose(recipe,tools);
  if(!path)for(const token of recipe.split(',')){
    const [,name,num]=/^([a-z]+)(\d*)$/.exec(token);
    const count=Number(num||1);
    for(let i=0;i<count;i++)feature(name,i,count);
  }
  const g=new T.BufferGeometry();
  attribute(g,'position',xyz,3);attribute(g,'uv',uv,2);attribute(g,'style',mats,1);g.setIndex(indices);
  g.userData.path=path;
  const fields=Object.entries(g.attributes).map(([name,v])=>[name,v.array,v.itemSize]);
  const index=g.index.array;
  const size=fields.reduce((sum,f)=>sum+f[1].byteLength,index.byteLength);
  recent.set(recipe,{fields,index,path,size});bytes+=size;
  while(bytes>budget||recent.size>16){
    const key=recent.keys().next().value;
    bytes-=recent.get(key).size;recent.delete(key);
  }
  return g;
}
