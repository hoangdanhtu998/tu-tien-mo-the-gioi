import * as T from 'three';
import { cast, smooth, unit, tau } from './cast.js';
import { CAST, ARENA, THUNDER as V, thunderBeat, thunderTime } from '../timing.js';
import { rng } from '../world/noise.js';

// One dynamic strip batch. The centreline lives in 3D, only its width
// faces the eye. A single fragment computes the filament, penumbra and mist.
const vertex=`
attribute vec3 tangent;
attribute vec4 brush;
varying vec3 stroke;
void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  vec2 dir=(modelViewMatrix*vec4(tangent,0.)).xy;
  vec2 axis=vec2(-dir.y,dir.x)/max(.00001,length(dir));
  p.xy+=axis*brush.x*brush.y;
  stroke=vec3(brush.x,brush.zw);
  gl_Position=projectionMatrix*p;
}`;
const fragment=`
varying vec3 stroke;
void main(){
  float dz=gap();
  if(dz<0.)discard;
  float style=stroke.z;
  float d=abs(stroke.x);
  float fine=step(.5,style);
  float w=mix(.042,.18,fine);
  float aa=min(.42,fwidth(d)*.55);
  float filament=1.-smoothstep(w*.27,w+aa,d);
  float mist=pow(max(0.,1.-d),3.);
  float edge=exp(-d*mix(10.,7.,fine));
  vec3 gas=mix(vec3(.18,.19,.92),vec3(.06,.58,.91),step(1.5,style));
  vec3 ice=mix(vec3(.24,.85,1.),vec3(.71,.48,1.),step(2.5,style));
  vec3 c=gas*(.17*mist)+ice*(edge*.66)+vec3(1.34,1.48,1.66)*filament;
  float visibility=smoothstep(.0,.115,dz)*(1.-.71*inFrontOfEnemy(dz));
  gl_FragColor=vec4(c,stroke.y*visibility*stackGain);
}`;

// Common strip allocator, shared with the other schools' filament shaders.
export function brush(rig,shader=fragment,capacity=2048){
  const g=new T.BufferGeometry(),idx=new Uint16Array(6*capacity);
  function field(key,n){
    const a=new T.BufferAttribute(new Float32Array(2*n*capacity),n);
    g.setAttribute(key,a.setUsage(T.DynamicDrawUsage));
    return a;
  }
  const xyz=field('position',3),dir=field('tangent',3),style=field('brush',4);
  g.setIndex(new T.BufferAttribute(idx,1).setUsage(T.DynamicDrawUsage));
  // The compositor attenuates the world by fx.a. Radiance must add RGB
  // without accumulating coverage from the transparent edges of each strip.
  rig.mesh(g,vertex,shader,7,{
    blending:T.CustomBlending,
    blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,
    blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
  });
  let n=0,count=0,first=0;
  function begin(){first=n;}
  function point(x,y,z,r,gain,type){
    if(n>=capacity*2)return;
    const i=n, j=first===n?i:i-2;
    const dx=x-xyz.getX(j),dy=y-xyz.getY(j),dz=z-xyz.getZ(j);
    xyz.setXYZ(i,x,y,z);xyz.setXYZ(i+1,x,y,z);
    style.setXYZW(i,-1,r,gain,type);style.setXYZW(i+1,1,r,gain,type);
    if(j!==i){
      dir.setXYZ(i,dx,dy,dz);dir.setXYZ(i+1,dx,dy,dz);
      if(j===first){dir.setXYZ(j,dx,dy,dz);dir.setXYZ(j+1,dx,dy,dz);}
      idx[count++]=j;idx[count++]=i;idx[count++]=j+1;
      idx[count++]=i;idx[count++]=i+1;idx[count++]=j+1;
    }
    n+=2;
  }
  function finish(){
    g.setDrawRange(0,count);
    for(const a of [xyz,dir,style,g.index]){
      a.clearUpdateRanges();
      a.addUpdateRange(0,a===g.index?count:n*a.itemSize);
      a.needsUpdate=true;
    }
    n=count=0;
  }
  return {begin,point,finish};
}

const {sin,cos,PI,abs,max,min}=Math;
export function makeThunder(origin,scene,start){
  const C=CAST.full,hits=origin.hits??[],reach=origin.aim?.reach??3.47;
  const center=new T.Vector3(0,1.08,reach);
  const rig=cast(origin,scene,start,C,['#418aec','#fffaff'],center,'Lôi Vũ Tam Trảm');
  const {begin,point,finish}=brush(rig),hand=rig.uniforms.hand.value;
  const data=rig.root.userData,rand=rng(727);
  const seeds=Float32Array.from({length:1024},()=>rand());
  const steps=origin.low?26:44, motes=origin.low?17:33;
  const tip=thunderBeat(0)-V.flight,lock=tip-V.hold;
  const last=thunderBeat(2);
  function gather(age){
    const force=smooth(0,lock,age),u=unit(age/lock),fade=1-smooth(tip,thunderBeat(0),age);
    if(!fade)return;
    for(let i=0;i<5;i++){
      begin();
      for(let j=0;j<=18;j++){
        const f=j/18,a=i*tau/5+u*3.7+f*2.7,r=(1-f)*(.92-.69*force);
        const arc=sin(PI*f);
        point(hand.x+cos(a)*r,hand.y+sin(a)*r,hand.z+.78*(1-f)*force,
          .008+(.018+i*.005)*arc,arc*(.43+.57*force)*fade*unit(u*4),2);
      }
    }
    // A broken V marks the two lips of the sweep on the floor.
    for(const side of [-1,1]){
      begin();
      for(let j=0;j<=18;j++){
        const f=j/18,y=sin(PI*f),v=f*smooth(C.build*.68,lock,age);
        point(side*(.16+v*2.55),.048+.06*y,.39+v*(reach-.89)+y*.51,.045*y,y*force*fade*.72,2);
      }
    }
  }
  function crescent(i,h){
    if(h<-V.flight||h>V.tail)return;
    const sweep=smooth(-V.flight,0,h),decay=unit(h/V.tail),sign=i===0?1:-1;
    const fade=(1-decay)**1.7,open=unit(sweep*1.5);
    // Draw a curling wave with a serrated high ridge and two loose whiskers.
    for(let layer=0;layer<4;layer++){
      begin();
      for(let j=0;j<=steps;j++){
        const u=j/steps,taper=sin(PI*u),q=(u-.5)*2;
        const angle=q*1.38, radius=2.62+.37*i+.58*decay;
        const curl=sin(angle)*radius,back=(1-cos(angle))*1.92;
        const ripple=layer===1?(seeds[i*82+j]-.5)*.24:0;
        const gap=layer===0?0:layer===1?.15:layer===2?-.22:.31;
        const side=gap*(.82+sin(7*u+3*decay)*.44)+ripple;
        const x=sign*curl, y=1.23+(.97+.28*i)*q+.13*sin(5*u+i)+side;
        const z=reach-.29-back+.94*decay+side*.72;
        const f=smooth(-.08,.57,sweep-.34*u);
        const r=layer===0?.31+.14*u:layer===1?.073:.028;
        const heat=layer===0?1.05:layer===1?.7:.5;
        point(hand.x*(1-f)+x*f,hand.y*(1-f)+max(.039,y)*f,hand.z*(1-f)+z*f,
          r*(.06+.94*taper)*(.47+.53*open),heat*fade*open*unit(taper*3.4),layer===0?0:i+2);
      }
    }
  }
  function rift(h){
    if(h<-V.flight||h>V.bolt)return;
    const v=smooth(-V.flight,0,h),fade=(1-unit(h/V.bolt))**1.47;
    // Split sky stroke, moving from the sword to the far paving.
    for(let k=0;k<4;k++){
      begin();
      for(let j=0;j<=steps;j++){
        const u=j/steps*v, lift=1-u,taper=sin(PI*u);
        const x=.97*lift*lift-.28*sin(5*u)-.39+(k===0?0:k===1?.19:-.24)*taper;
        const jag=k===0?0:(seeds[300+j+k*54]-.5)*.37*taper;
        const z=reach-.36-1.24*lift*lift+.51*taper;
        point(x+jag,.06+4.82*lift,z+(k===3?.47:0),(.29+.71*taper)*(k===0?.47:k===1?.14:.068),
          (.38+.62*taper)*fade*(k===0?1.19:.73)*unit(v*3),k===0?0:k);
      }
    }
    // Branches leave the main channel at different heights, never a starburst.
    for(let k=0;k<(origin.low?6:10);k++){
      const root=.16+.075*k;
      if(v<root)continue;
      const span=unit((v-root)*5),lift=1-root;
      const x=.97*lift*lift-.28*sin(5*root)-.39,y=.06+lift*4.82;
      const z=reach-.36-1.24*lift*lift+.51*sin(PI*root);
      const side=k%2?1:-1;
      begin();
      for(let j=0;j<=10;j++){
        const u=j/10*span,noise=seeds[524+11*k+j]-.5;
        const dx=u*(.74+seeds[455+k]*1.55)+noise*.37*sin(PI*u);
        point(x+side*dx,max(.038,y-u*(.42+1.82*seeds[470+k])+noise*.39*sin(PI*u)),z+dx*(seeds[485+k]-.65),
          (.048+.05*seeds[500+k])*(1-u),.82*fade*(1-u),2);
      }
    }
  }
  function contact(i,h){
    if(h<0||h>V.fall)return;
    const heavy=i===2,gain=(heavy?1:.69),light=1-smooth(0,V.glint,h);
    const x=heavy?-.19:i===1?-.54:.53,y=heavy?.43:1.36,z=reach-.62;
    if(light>0){
      for(let j=0;j<3;j++){
        const a=j*PI/3+.22*i,r=(j===0?1.25:.67)*gain;
        begin();
        for(let k=-1;k<=1;k++)point(x+k*r*cos(a),y+k*r*sin(a),z,.19*(1-abs(k)),light*gain*(origin.reduced?.44:1.19),0);
      }
    }
    for(let j=0;j<(heavy?motes*2:motes);j++){
      const id=639+i*88+j,a=seeds[id]*tau,up=(heavy?2.6:1.4)+seeds[id+72]*3.21;
      const speed=1.42+seeds[id-91]*4.45;
      const flight=V.fall*(.48+.52*seeds[id-186]);
      const height=y+h*(up-.5*ARENA.gravity*h);
      if(h>=flight||height<0)continue;
      const fade=(1-h/flight)**1.35,delta=V.glint*(.43+.56*seeds[id-299]);
      begin();
      for(let k=0;k<3;k++){
        const u=k*.5,t=h-delta*(1-u),d=(.06+speed*t)*gain;
        point(x+d*cos(a),max(.03,y+t*(up-.5*ARENA.gravity*t)),z+d*sin(a),
          (.017+.024*seeds[id-390])*(k===1?1:.28),fade*gain*(k===0?.09:1.17),j%3?2:3);
      }
    }
  }
  function update(t){
    if(!rig.update(t))return false;
    const age=t-start,pose=thunderTime(age,hits);
    if(age<0)return true;
    gather(age);
    let flash=0,shock=0;
    for(let i=0;i<3;i++){
      const h=pose-thunderBeat(i);
      if(i===2)rift(h);else crescent(i,h);
      const elapsed=age-hits[i];
      if(elapsed>=0){
        contact(i,elapsed);
        flash=max(flash,1-smooth(0,V.glint,elapsed));
        shock=unit(elapsed/CAST.shock);
      }
    }
    finish();
    data.shock=shock;
    data.radiance.strength=(.35*smooth(0,lock,age)+.16*smooth(tip,C.hit,age)+.31*flash)*(1-smooth(last,last+V.fall,age));
    return age<last+V.fall;
  }
  return {update,dispose:rig.dispose};
}
