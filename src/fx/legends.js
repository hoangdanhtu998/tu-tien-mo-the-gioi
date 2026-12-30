// Sculpted in cast space. All surfaces (including fins, horns, feathers,
// breakers and threads) are appended to the same indexed body as the spell.
import {CatmullRomCurve3} from 'three';
import {hash} from './engine.js';
const {sin,cos,PI}=Math,tau=2*PI;
export function legend(recipe,{V,tube,surface,gem,oval}){
  const sides=[-1,1],scale=15,foam=16,gossamer=17,pinion=18;
  const spine=(...xyz)=>{const curve=new CatmullRomCurve3(xyz.map(p=>V(...p)));return t=>curve.getPoint(t);};
  const strand=(f,r,m=7,n=30)=>tube(f,u=>r*(.012+.988*sin(PI*u)**.57),m,n,4);
  if(recipe==='fall8,wave3'){
    // A rill climbs the far bank, crests, then dives back through the mark.
    const path=spine([2.38,.04,.56],[1.54,.26,1.04],[.42,.39,1.29],[-1.62,.11,.58],
      [-2.02,.54,-.03],[-1.88,1.59,-.23],[-1.43,2.38,-.13],[-.75,2.4,.17],[-.12,1.65,.04]);
    const width=u=>.018+.239*Math.min(1,u*3.9)*(.9+.13*cos(13*u));
    tube(path,width,scale,86,18);
    for(let i=0;i<37;i++){
      const u=.12+i*.0237,p=path(u),d=path(u+.01).sub(p).normalize(),n=V(d.y,-d.x,0).normalize();
      const h=width(u);
      const base=p.addScaledVector(n,h*.69);
      gem(base,base.clone().addScaledVector(n,h*(.76+.31*sin(i*3))).addScaledVector(d,-h*1.14),.053,16,4);
    }
    for(const s of sides){
      const point=(x,y,z)=>V(x,y,z*s);
      // Branched antlers, gills, whiskers and the paired trailing wake.
      const horn=u=>point(-.16-.79*u+.09*sin(5*u),1.83+.63*u+.25*u*u,.105+.31*u);
      tube(horn,u=>.082*(1-u**1.65),5,18);
      for(const t of [.42,.69])gem(horn(t),horn(t).add(point(.038,.29,.09)),.048,7);
      for(let j=0;j<5;j++){
        const f=u=>point(-.044-.69*u,1.5+.086*j+(.16+j*.027)*sin(u*PI)+.33*u,.142+.48*u-.06*j);
        surface(18,4,pinion,(u,v)=>f(u).add(V(.01,(v-.5)*.193*sin(PI*u),.08*s*sin(PI*v))));
        strand(f,.014);
      }
      oval(point(.061,1.631,.224),.094,.046,.052,10,-.61);
      strand(u=>point(.332+.83*u,1.288+.15*u+.263*sin(u*5),.104+.549*u),.021,7,24);
      for(let j=0;j<4;j++)strand(u=>path(u).add(point(.145*sin(12*u+j),.24*cos(u*12+j),.23+.068*j+.05*cos(u*17+j))),j===0?.029:.012,foam,50);
    }
    oval(V(-.074,1.63,0),.352,.286,.266,scale,-.62,22);
    oval(V(.172,1.421,0),.29,.144,.171,scale,-.74,18);
    oval(V(.052,1.266,0),.246,.062,.15,foam,-1,16);
    for(let i=0;i<11;i++){
      const a=tau*i/11;
      strand(u=>V(.29+.47*u+.25*u*sin(6*u+a),1.21*(1.-u)+.045,.30*u*cos(a+7*u)),.009+.017*hash(i,53),16,19);
    }
    for(let i=0;i<17;i++){
      const b=tau*i/17,r=1.07+.99*hash(i,8),h=.22+.61*hash(i,2);
      const jet=u=>V(r*u*cos(b+.3*u),.026+h*sin(PI*u*.81),r*u*sin(b+.3*u));
      strand(jet,.012+.04*hash(i,4),foam,18);
      const p=jet(1);oval(p,.024,.047,.023,5,b,7);
    }
    return 17;
  }
  if(recipe==='cut3,bolt3'){
    // Three step leaders with irregular, tapering side channels.
    for(let i=0;i<3;i++){
      const s=i-1;
      const axis=u=>V(s*(.24+1.09*u)+.24*sin(8*u+4*i),.04+3.83*u,.53*sin(i*2+u*5));
      const points=[];
      for(let j=0;j<=34;j++){
        points.push(axis(j/34).add(V((hash(i,j)-.5)*.31,.124*hash(j,21,i),.29*hash(j,3,i))));
      }
      for(let j=0;j<34;j++){
        const a=points[j],b=points[j+1];
        tube(u=>a.clone().lerp(b,u),(.011+.015*hash(i,j,12))*(1.33-.6*j/34),9,1,4);
        if(j<4||j%4!==0)continue;
        const d=hash(i,j,85)>.5?1:-1,h=.48+.74*hash(i,j,34);
        const f=u=>a.clone().add(V(d*u*h+.087*sin(18*u+j)*u,-u*.47+.091*sin(15*u),.38*d*u));
        strand(f,.013,9,13);
        strand(u=>f(.43).add(V(.25*u*d,.22*u+.052*sin(13*u),.14*u)),.008,9,7);
      }
      gem(V(.13*s,.01,.06),V(s*1.71,1.56+.67*(1-Math.abs(s)),.97*s),.109,5,5);
      for(let j=0;j<5;j++)strand(u=>V(.06*s+u*(2.26*hash(j,i)-1.13),.032+.14*sin(6*u+i)**2,1.58*u*cos(j*3.81+i)),.012,7,12);
    }
    return 21;
  }
  if(recipe==='dome'){
    // A hollow shell. Overlapping water sheets climb from opposite sides,
    // leaving the front of the ward clear enough to see the avatar.
    surface(72,30,gossamer,(u,v)=>{
      const a=tau*u,b=v*PI*.50,r=1.44*cos(b);
      return V(sin(a)*r,.022+1.79*sin(b),cos(a)*r);
    });
    for(let i=0;i<7;i++){
      const a=i*tau/7;
      const flow=(u,v)=>{
        const b=1.38*u+.098*(v-.5)*sin(u*PI),angle=a+u*1.87+.14*sin(u*5+i),r=1.45*cos(b);
        return V(sin(angle)*r,.022+1.801*sin(b),cos(angle)*r);
      };
      surface(33,4,foam,flow);
      strand(u=>flow(u,1),.009,7);
    }
    for(let i=0;i<4;i++)strand(u=>{
      const b=u*4.28+i*PI*.5,r=1.43+.11*sin(4*u);
      return V(r*cos(b),.053+.175*u+.065*sin(5*u+i),r*sin(b));
    },i%2?.013:.031,foam,44);
    return 18;
  }
  if(recipe==='moon5,mirror4,veil'){
    // A flock splits around the target. Each bank has a leader, split
    // tail, seven curved primaries and three long calligraphic slipstreams.
    for(let j=0;j<5;j++){
      const a=tau*j/5+.14,r=1.32-.14*cos(j*4),s=j%2?-1:1;
      const feather=(x,y,z)=>V((r+x)*cos(a)-y*sin(a),1.61+.82*((r+x)*sin(a)+y*cos(a)),s*.48+z+.26*cos(a));
      const body=u=>feather(.06*sin(4*u),.32-.63*u,.095*sin(4*u));
      tube(body,u=>.09*sin(PI*u)**.6,8,18);
      for(const side of sides){
        const f=(u,v)=>feather(side*(.56+.13*cos(j))*u,.17-.41*u*u+(.07-v*.35)*sin(u*PI),.265*sin(PI*u)+side*.22*u);
        surface(24,5,pinion,f);
        strand(u=>f(u,.01),.018,10);
        for(let k=0;k<7;k++){
          const p=f(.25+.095*k,.42);
          gem(p,feather(side*(.34+.063*k),-.39-.18*cos(.61*k),.11+.14*side),.041,pinion,4);
        }
        strand(u=>feather(side*u*.16,-.13-u*.56,.05*cos(4*u)),.032,7);
      }
      for(let k=0;k<3;k++){
        const f=(u,v)=>{
          const b=a-u*(1.43+.11*j),d=r-.56*u+.1*k+.15*sin(6*u)+.34*(v-.5)*sin(PI*u);
          return V(d*cos(b),1.58+.84*d*sin(b),s*.48+.26*cos(b)+u*sin(2*b));
        };
        surface(31,4,k?16:1,f);strand(u=>f(u,.08),k?.008:.019,7);
      }
    }
    return 19;
  }
  if(recipe==='wall'){
    // Two banks race from the epicentre. No solid panel behind the fire.
    for(const s of sides){
      for(let i=0;i<14;i++){
        const x=(i+.5)/14,h=.26+(.53+hash(i,3,s+2))*(.25+1.22*x),a=i*3.7+s;
        const sheet=(u,v)=>{
          const roll=sin(v*4.26+a);
          const lean=.59*sin(v*3.54)-.27*v;
          return V(s*(x*2.02+lean*(.26+.79*x)+.088*roll)+(u-.5)*(.31+.29*x)*(1-.88*v),
            .028+h*v,.44-.62*x*x+.28*cos(a+3*v)+.155*sin(u*PI));
        };
        surface(7,18,6,sheet);
        if(i%2===0)strand(u=>sheet(.27,u),.023,16,16);
      }
      for(let j=0;j<6;j++){
        const curl=u=>V(s*(.013+2.28*u+.23*sin(u*3.7)),.034+.075*j*sin(u*PI)+u**4*(.42+.21*j),.15+.21*cos(5*u+j));
        strand(curl,.015+.014*(j%2),7);
      }
    }
    return 20;
  }
  return 0;
}
