// Contoured arms, channels and carved fittings. Baked into the body draw.
// Metal is separate from the emissive groove and from the moving silk.
import {hash} from './engine.js';
const {sin,cos,PI,abs,min,max}=Math,tau=PI*2;
export function relic(form,{V,tube,oval,gem,line,surface,ribbon}){
  const metal=2,light=7,core=10,stone=14,glass=13,plasma=9,silk=1,flame=6;
  const sides=[-1,1];
  function blade(a,b,w,curve=0){
    const axis=b.clone().sub(a).normalize(),normal=V(-axis.y,axis.x,0).normalize();
    if(normal.lengthSq()<.01)normal.set(1,0,0);
    const deep=axis.clone().cross(normal);
    const p=(t,x=0,z=0)=>a.clone().lerp(b,t).addScaledVector(normal,w*x+curve*t*t).addScaledVector(deep,w*z);
    const edge=t=>t<.14?.58+t*3:t<.8?1.1-.77*t:(1-t)*2.42;
    surface(8,31,metal,(u,t)=>{
      const k=Math.round(8*u),facets=[1,.74,.12,-.74,-1,-.74,.12,.74,1];
      return p(.23+.77*t,facets[k]*edge(t),[0,.12,.23,.12,0,-.12,-.23,-.12,0][k]*edge(t));
    });
    for(const s of sides){
      tube(t=>p(.23+.77*t,s*edge(t),0),t=>.014*(1-t*t),light,19,3);
      tube(t=>p(.27+.61*t,0,s*.26*edge(t)),t=>.016*sin(t*PI),core,18,3);
      tube(t=>p(.19+.055*sin(t*4.7),s*t*2.15,0),t=>w*(.44-.32*t),metal,12,6);
      gem(p(.14,s*1.27),p(.272,s*2.4),w*.29,light,4);
    }
    line(p(0),p(.2),w*.35,stone);
    for(let i=0;i<6;i++){
      const u=.028*i;
      line(p(u),p(u+.009),w*.42,i===0?light:metal);
    }
    oval(p(.2,0,-.21),w*.41,w*.52,w*.39,core,0,7);
    ribbon(t=>p(-.13*t,1.18*sin(t*5.2),1.3*t),w*.45,silk,normal,13);
  }
  function lightning(a,b,width,id){
    const knots=[a];
    for(let j=1;j<=22;j++){
      const f=j/22,p=a.clone().lerp(b,f);
      const spread=.24*sin(PI*f);
      p.x+=spread*(sin(f*8+id*2)+hash(j,id,1)-.5);
      p.z+=spread*1.18*(hash(j,id,5)-.5);
      line(knots.at(-1),p,width*(1-.77*f),plasma);
      if(j%6===2){
        const d=id%2?-1:1,q=p.clone();let prev=q;
        for(let k=1;k<=5;k++){
          const fork=q.clone().add(V(d*(.134*k+.13*hash(k,j,id)),-.078*k-.18*hash(j,k,id),.38*hash(k,id,j)));
          line(prev,fork,width*.51*(1-k*.14),light);prev=fork;
        }
      }
      knots.push(p);
    }
  }
  switch(form){
    case 'sword':
      blade(V(-1.37,.45,-.87),V(1.34,1.83,.13),.14);
      for(const s of sides)tube(t=>V(2.94*t-1.47,.46+1.22*t+.28*s*sin(PI*t),.09-.66*cos(t*PI)),t=>.021*sin(PI*t),light,23,4);
      return 10;
    case 'cut2,bolt':
      for(const s of sides){
        blade(V(1.7*s,2.02,.48*s),V(-.61*s,.19,-.38*s),.103,.16*s);
        lightning(V(1.42*s,2.3,.03),V(.34*s,.24,.19),.025,s+3);
      }return 11;
    case 'bolt5':
      for(let i=0;i<5;i++){
        const a=tau*i/5,x=1.51*cos(a),z=1.04*sin(a);
        const base=V(.43*x,.13,.48*z),tip=V(x,1.61+.9*hash(i,11),z);
        lightning(base,tip,.028,i);blade(base,tip,.084);
      }return 12;
    case 'sword3':case 'sword4,helix':{
      const wrap=form!=='sword3';
      for(let i=0;i<(wrap?4:3);i++){
        const a=tau*i/4,x=wrap?cos(a):i-1,z=wrap?sin(a):.36*cos(i*3.4);
        blade(V(x*.46,.026,z*.43),V(x*1.41,wrap?2.7+.44*z:3-.95*abs(x),z*1.17),.138);
        if(wrap)tube(t=>V(1.17*cos(6*t+a),.19+t*2.53,.94*sin(6*t+a)),t=>.018*sin(t*PI),plasma,34,4);
      }return wrap?13:12;
    }
    case 'skyblade5,bolt7,crown':
      for(let i=-2;i<=2;i++){
        const x=i*.88,top=V(x,2.54-.32*abs(x),.63*cos(i*2.8));
        const end=V(.54*x,.046,.67*sin(i*2.4));
        blade(top,end,i?.091:.174);
        lightning(top.clone().add(V(.27*x,1.25,.05)),end,.029,4+i);
        for(const s of sides)gem(end,end.clone().add(V(s*(.4+.11*sin(i)),.34+.16*hash(i,s),.23*s)),.045,metal);
      }
      return 8;
    case 'rail,bolt,spike4':
      for(const s of sides){
        blade(V(s*1.28,.18,-1.52),V(s*.39,.32,1.74),.087,.16);
        lightning(V(s*1.48,.14,-.9),V(s*.17,2.31,.79),.026,s+7);
        for(let i=0;i<3;i++)gem(V(.68*s,.02,i-.84),V(1.3*s,.82+.42*hash(i,s),i-.52),.136,stone);
      }return 10;
    case 'rail3,bolt2':
      blade(V(-.64,3.42,.94),V(.44,.05,-.76),.17);
      for(const s of sides){
        lightning(V(s*1.47,3.61,.48),V(.21*s,.036,-.57),.03,s+2);
        for(let i=0;i<4;i++)tube(t=>V(s*(.09+(1-t)*(.94+.12*i)),3.4*(1-t),.46*sin(8*t+i)-.38),t=>.015*sin(t*PI),light,22,4);
      }return 8;
    case 'cut,skyblade':
      blade(V(.51,.04,-.28),V(-1.07,2.83,.33),.14);
      for(const s of sides)ribbon(t=>V(s*1.68*sin(t*PI),.3+2.06*t,-.67+.94*t),.33,silk,V(.45,.74,.21));
      return 14;
    case 'skyblade9,wall,cut2':
      for(let i=-4;i<=4;i++){
        const k=i/4;
        blade(V(1.98*k,2.56-k*k,.36*cos(i)),V(k*.82,.05,-.33),.103,.28*k);
        surface(5,12,flame,(u,v)=>V(.84*k+.91*k*v+(u-.5)*.57,.018+v*(1+.21*sin(i*3)),.42*sin(i+.3+3*v)));
      }return 8;
    case 'harp7,stream7,star7':{
      const bridge=(u,h)=>V(3.81*(u-.5),h+.25*cos(tau*u)+.17*sin(PI*u),.45*sin(PI*u));
      for(const h of [.21,2.31]){
        tube(t=>bridge(t,h),t=>.049+.051*abs(t*2-1),metal,26,7);
        tube(t=>bridge(t,h+.09),.011,light,26,4);
      }
      for(let i=0;i<7;i++){
        const k=.112+i*.129,p=bridge(k,.21),q=bridge(k,2.31);
        tube(t=>p.clone().lerp(q,t).add(V(.046*sin(16*t+i)*sin(PI*t),0,0)),.013,light,27,4);
        for(const pin of [p,q])oval(pin,.056,.094,.055,core,.14,8);
        const pluck=p.clone().lerp(q,.5+.31*sin(i*2.34));
        gem(pluck.clone().add(V(0,-.14,0)),pluck.clone().add(V(0,.14,0)),.075,core,4);
        ribbon(t=>V((t-.5)*3.47,1.18+.33*sin(10*t+i*.58),.47*cos(4*t+i)),.087,silk,V(0,.8,.4),24);
      }
      for(const s of sides)for(let j=0;j<4;j++){
        const f=t=>V(s*(1.56+.44*sin(t*PI)+.094*j),.24+2.24*t+.21*sin(3*t),.28*sin(t*5+j));
        tube(f,t=>.032+.057*sin(t*PI),j?glass:metal);
        tube(t=>f(t).add(V(.044*s,0,0)),.009,light);
      }
      return 7;
    }
    case 'lamp9,thread6,crown':case 'lamp3,knot':{
      const count=form==='lamp3,knot'?3:11;
      for(let i=0;i<count;i++){
        const u=i/(count-1),x=(u-.5)*(count===3?2.53:3.95);
        const y=.82+1.54*sin(PI*u)+.27*sin(i*3.81),z=.61*sin(3.87*i),r=count===3?.245:.12+.067*hash(i,11);
        const p=V(x,y,z);
        oval(p,r,r*1.29,r,glass,0,11);
        oval(p,r*.45,r*.81,r*.45,core,0,8);
        for(const s of sides){
          const rim=V(x,y+s*1.06*r,z);
          oval(rim,r*.85,.23*r,r*.85,metal,0,8);
          tube(t=>V(x+s*r*sin(PI*t),y+r*2.15*(t-.5),z-.14*r),.012,light,10,4);
        }
        for(let j=0;j<3;j++)tube(t=>V(x+.19*sin(4*t+i+j*.4)*t,y-r-.48*t,z-.21*cos(4*t+j)),.011,light,9,3);
        ribbon(t=>p.clone().lerp(V(x*.1,.92,-1.13),t).add(V(.18*sin(7*t+i),.54*sin(PI*t),0)),.084,silk,V(.4,.94,.3),18);
      }
      return count===3?11:10;
    }
    case 'hammer3':case 'hammer,chain3':case 'hammer':{
      const count=form==='hammer3'?3:1;
      for(let i=0;i<count;i++){
        const x=count===1?.65:i-1,anchor=V(.68*x,2.72,.65),elbow=V(x*1.54,2.19,.41),fist=V(x, .69+.35*sin(i*2),-.07);
        for(const p of [anchor,elbow,fist])oval(p,.18,.17,.17,metal,.21,9);
        for(const [a,b] of [[anchor,elbow],[elbow,fist]]){
          line(a,b,.11,stone);
          for(const s of sides)tube(t=>a.clone().lerp(b,t).add(V(s*.13*sin(PI*t),0,-.09)),.021,light,8,4);
        }
        for(let k=0;k<4;k++){
          const p=fist.clone().add(V((k-1.5)*.165,-.09,-.11)),q=p.clone().add(V(.037,-.29,.11));
          line(p,q,.097,metal);oval(p,.098,.12,.115,stone,0,7);oval(q,.09,.067,.075,light,0,7);
        }
        for(let j=0;j<(form.includes('chain')?4:2);j++)tube(t=>elbow.clone().lerp(V(.47*(j-1),3.1,-.17),t).add(V(.11*sin(4*t+j),0,.12*j)),.014,light);
      }return 8;
    }
    // Flakes of glowing coal peel off a broken caldera, in ballistic fans.
    case 'coal9,flare':{
      for(let j=0;j<11;j++){
        const a=j*2.39996,h=.76+1.37*hash(j,19),r=.81+.91*hash(j,27);
        const f=t=>V(cos(a)*r*t,.045+h*(1.84*t-.96*t*t),sin(a)*r*t);
        const p=f(1);
        gem(p,p.clone().add(V(cos(a)*.24,.21,sin(a)*.24)),.114,stone,5);
        tube(f,u=>.012+.018*sin(PI*u),light,15,4);
        surface(10,9,flame,(u,v)=>f(v).add(V(.53*(u-.5)*sin(a),.48*v*(1-v),-.53*(u-.5)*cos(a))));
        for(let k=0;k<4;k++){
          const q=f(.79+.059*k).add(V(.39*(hash(k,j,5)-.5),.17*k,.18*cos(j+k)));
          gem(q,q.clone().add(V(.054*cos(a),.083,.054*sin(a))),.025,core);
        }
      }
      for(const s of sides)for(let j=0;j<3;j++){
        const x=.42+.29*j;
        gem(V(s*x,0,.31*sin(j)),V(s*(x+.23),.37+.35*hash(j,4),.14*sin(j)),.18,stone);
      }
      return 16;
    }
    case 'rail,cut':{
      blade(V(-1.31,.13,-1.54),V(1.12,1.54,1.18),.148,.17);
      for(let i=0;i<4;i++){
        const f=t=>V(3.22*t-1.72,.12+1.28*t*t+.069*i,-1.54+2.74*t+.43*i);
        ribbon(f,.13,silk,V(.22,.63,.28));
        lightning(f(.05),f(.96),.025,i);
      }
      return 10;
    }
    case 'sword2,bolt2':
      for(const s of sides){
        blade(V(.18*s,.17,-.51*s),V(1.6*s,2.31,.74*s),.152,.21*s);
        lightning(V(1.62*s,2.4,.47*s),V(.34*s,.43,-.66*s),.03,s+4);
        for(let j=0;j<3;j++){
          const f=u=>V(s*(1.72-u*1.56+.087*j),2.2-1.48*u-.39*sin(PI*u)+.11*j,.55*s-u+sin(5*u)*.39);
          tube(f,t=>.023*sin(PI*t),light,22,4);
        }
      }
      return 9;
    case 'flame3':case 'flame5,crown':{
      const night=form!=='flame3',n=night?9:5;
      for(let i=0;i<n;i++){
        const angle=.33+(PI-.66)*i/(n-1),twist=night?.46:-.81;
        const f=u=>V((1.27+.28*sin(4*u))*cos(angle+twist*u*u),.04+u*(1.07+1.18*sin(angle)),.83*sin(angle+twist*u));
        surface(9,16,flame,(u,v)=>f(v).add(V(.91*(u-.5)*(1-v*.63),0,.28*sin(PI*u))));
        tube(f,u=>.022*sin(PI*u),light,18,4);
        if(night){
          const spike=f(.62);
          gem(spike,f(1).add(V(0,.12,0)),.13,metal,5);
          tube(u=>f(.62+.38*u).add(V(.043,0,-.055)),.016,core,11,3);
        }else ribbon(u=>f(u).add(V(.23*sin(8*u+i),0,-.14)),.24,silk,V(.54,.19,.31),21);
      }
      return night?13:12;
    }
    case 'star6,rail2':{
      // Six pierced nodes suspended on a folded knife path.
      const points=[[-1.84,1.71,.22],[-1.15,.74,-.8],[-.63,2.36,.03],[.74,.26,-.61],[1.18,1.87,.18],[1.98,1.01,-.91]];
      for(let i=0;i<6;i++){
        const p=V(...points[i]),q=V(...points[(i+1)%6]);
        blade(p.clone().add(V(-.16,.15,.72)),p.clone().add(V(.28,-.29,-.73)),.081);
        tube(t=>p.clone().lerp(q,t).add(V(0,.09*sin(t*PI),.43*sin(PI*t))),.011,light,18,3);
        for(const s of sides)gem(p,p.clone().add(V(.17*s,.27*s,.06)),.031,core);
      }
      return 14;
    }
    case 'star5,fall3':{
      for(let i=-2;i<=2;i++){
        const x=i*.79,h=.16+.67*hash(i,7),z=.72*cos(i*3);
        const p=V(x,h,z),tail=p.clone().add(V(-.56,1.26+.88*hash(i,11),.71));
        gem(p,tail,.18,metal,5);
        for(let j=0;j<6;j++){
          const f=t=>p.clone().lerp(tail,t).add(V(sin(j*2.4+5*t)*t*.47,0,cos(j*2.4+5*t)*t*.42));
          tube(f,u=>.024*(1-u*u),j%3?light:core,20,3);
          gem(p,p.clone().add(V(.43*sin(2.4*j),.31*cos(2.4*j),.16)),.029,light);
        }
      }
      return 8;
    }
    default:return 0;
  }
}
