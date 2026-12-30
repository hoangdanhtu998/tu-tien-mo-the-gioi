// Thổ Bật. Each fault has one high, broken face and a low outcrop. Both the
// wire and the mineral front use those same triangles, with the bottom at y=0.
import * as T from 'three';
import { hash } from './engine.js';
import { attribute, cast, depthGLSL, sparks, smooth, tau, unit } from './cast.js';
import { THO_WIRE as W } from '../timing.js';
import {weave} from './weave.js';
import { socketStroke } from './stroke.js';

const HEIGHTS = [.23,.42,.86,1.49,.79,.53,.69,1.22,.91,.61,.34];
const COUNT = HEIGHTS.length, SEGMENTS = 4, SHARDS = 18, MOTES = 60;
const direction = i => tau*(i+.15*(hash(i,10,7)-.5))/COUNT;
const polar = (a,r,y,x=0) => [Math.sin(a)*r+Math.cos(a)*x,y,-Math.cos(a)*r+Math.sin(a)*x];

function outcrops() {
  const points=[], bary=[], profile=[];
  function tri(a,b,c,hidden) {
    for (const [k,v] of [a,b,c].entries()) {
      points.push(...v.p);
      bary.push(+(k===0),+(k===1),+(k===2));
      profile.push(v.height,v.seed,hidden);
    }
  }
  for(let i=0;i<COUNT*2;i++) {
    const j=i%COUNT, small=i>=COUNT, seed=hash(i,22,3);
    const angle=direction(j)+(small ? .19 : 0), H=HEIGHTS[j]*(small ? .26+.29*seed : 1);
    const radius=small ? .95 : .66, lean=small ? .17 : .13+.26*H;
    const width=(small ? .148 : .253)*(.86+.26*seed), depth=small ? .175 : .315;
    const sides=6, rows=[];
    for(let row=0;row<4;row++){
      const vertices=[];
      for (let k=0;k<sides;k++) {
        const a=tau*(k+.20*hash(i,k,31))/sides;
        const cut=.10*Math.cos(a)+.055*Math.sin(a+seed*6);
        const height=[0,.34+.18*hash(i,k,32),.72+cut*.72+.08*hash(i,k,33),.90+cut][row];
        const size=[1,.98,.80,.52][row]*(.80+.32*hash(i,k,row+17));
        const r=radius+lean*height+depth*size*Math.cos(a);
        const x=width*(Math.sin(a)*size+(seed-.5)*height);
        vertices.push({p:polar(angle,r,H*height,x),height,seed});
      }
      if(row) for(let k=0;k<sides;k++) {
        const n=(k+1)%sides, a=rows[row-1][k], b=rows[row-1][n], c=vertices[k], d=vertices[n];
        tri(a,c,d,1); tri(a,d,b,2);
      }
      rows.push(vertices);
    }
    const tip={ p:polar(angle,radius+lean,H*.98,width*(seed-.5)), height:.98,seed };
    for(let k=0;k<sides;k++) tri(tip,rows[3][(k+1)%sides],rows[3][k],0);
  }
  const g=new T.BufferGeometry();
  attribute(g,'position',points,3); attribute(g,'bary',bary,3); attribute(g,'profile',profile,3);
  g.computeVertexNormals();
  return g;
}

const stoneV = `
attribute vec3 bary,profile;
varying vec3 edge,info,local,n;
void main(){
  local=position;edge=bary;info=profile;n=normalMatrix*normal;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
const stoneF = `
uniform float filled;
varying vec3 edge,info,local,n;
void main(){
  float dz=gap(); if(dz<=0.)discard;
  vec3 px=max(fwidth(edge),vec3(.0001));
  vec3 d=edge/px;
  float fine=phase.y;
  float diagonal=info.z<.5 ? d.x : (info.z<1.5 ? d.y : d.z);
  float rim=info.z<.5 ? min(d.y,d.z) : min(d.x,info.z<1.5 ? d.z : d.y);
  float grid=line(rim,.85)+fine*.78*line(diagonal,.63);
  vec3 extra=abs(edge-.5)/px;
  grid+=fine*.44*line(min(extra.x,min(extra.y,extra.z)),.55);
  vec3 N=normalize(n+vec3(.00001));
  vec2 p=vec2(local.x+local.z*.71,local.y+.16*local.z-.09*local.x);
  float g=noise2(p*12.),grain=noise2(p*73.);
  float cut=info.x+.095*(g-.5)+.085*(info.y-.5);
  float front=filled*1.27-.115-cut;
  float solid=smoothstep(-.050,.048,front);
  float fuse=line(front,.032)+.17*line(front,.11);
  float light=sat(.39+.54*dot(N,vec3(-.58,.74,.33))+.24*info.y);
  float strata=p.y*5.7+g*.52+grain*.10+info.y;
  float vein=abs(fract(strata)-.5);
  float layer=fract(strata*.5+.2);
  vec3 rock=mix(vec3(.018,.010,.017),vec3(.32,.185,.086),light*light);
  rock+=vec3(.042,.050,.063)*(.2+light);
  rock*=(.54+.53*layer+.25*grain+.22*g)*(.59+.41*smoothstep(0.,.47,info.x));
  float gold=line(vein,.046)*smoothstep(.28,.68,g+.15*info.y);
  rock+=mid*(.34*line(rim,.68)*light+gold*(1.04+beat.y)+.20*line(vein,.15));
  rock*=.43+.65*noise2(p*42.+g*.51);
  float fault=line(vein,.026)*smoothstep(.33,.82,g+grain*.18);
  float crust=1.-smoothstep(.55,.93,beat.z);
  rock+=hot*(gold*.41+fault*(.73+1.18*crust))+mid*.63*exp(-13.*max(local.y,0.));
  rock+=mid*line(front,.14)*(.68+grain);
  rock*=.73+.35*light;
  vec3 wire=vec3(.009,.048,.053)+vec3(.07,.79,.70)*(.19*line(rim,3.)+grid*1.6);
  wire+=vec3(.86,1.,.71)*grid*grid*.46;
  vec3 col=mix(wire,rock,solid)+(mid*3.+hot*1.25)*fuse;
  col+=mid*beat.y*.55*(.2+grid);
  float a=mix(.18+sat(grid*1.4)*.80,1.,solid)+fuse;
  gl_FragColor=vec4(min(col,vec3(5.)),sat(a)*phase.x*(1.-phase.w)*smoothstep(0.,.027,dz));
}`;

// One seal on the floor. The three engraved lines at each of the eight stations
// are binary trigrams. The outer pressure wave crosses them only on impact.
const planeV=`
varying vec2 xz;
void main(){xz=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const sealF=`
varying vec2 xz;
void main(){
  if(gap()<0.) discard;
  float r=length(xz), a=atan(xz.y,xz.x+.00001)*1.27323954;
  float sector=floor(a+.5)+4.;
  float s=abs(fract(a+.5)-.5);
  float stepR=(r-1.36)/.068;
  float row=clamp(floor(stepR+.5),0.,2.);
  float bit=mod(floor(sector/exp2(row)),2.);
  float bars=(1.-smoothstep(.014,.025,abs(stepR-row)*.068))*(1.-smoothstep(.135,.145,s));
  bars*=max(bit,smoothstep(.012,.023,s));
  float width=max(.009,fwidth(r)*.48);
  float track=line(r-1.278,width)+line(r-1.585,width)+.47*line(r-1.63,width*.7);
  track*=smoothstep(.14,.21,s);
  float bud=abs(s-.49)*1.1+abs(r-1.432);
  float flower=line(bud-.093,width)+line(bud-.045,width);
  float ticks=line(fract(a*12.+.5)-.5,.10)*line(r-1.54,.032);
  float crest=track+bars+flower+ticks*.60;
  float wave=line(r-(.43+1.54*beat.w),.037+.05*beat.w)*(1.-beat.w)*phase.z;
  float shadow=.82*line(r-.74,.46);
  float edge=line(r-1.40,.24);
  float mask=phase.x*(1.-phase.w)*(1.-smoothstep(.12,1.,beat.z)*.70);
  vec3 ink=mix(vec3(.08,.96,.81),mid*1.95,phase.z);
  vec3 c=ink*(crest*(.89+beat.y)+.13*edge)+hot*(wave*2.8+.13*beat.y);
  c+=vec3(.65,.19,.032)*line(r-.76,.30)*phase.z;
  float alpha=sat(crest+wave+shadow+.26*edge)*mask;
  gl_FragColor=vec4(c,alpha);
}`;

function faults() {
  const points=[],uv=[],ix=[];
  for(let i=0;i<COUNT;i++) {
    const a=direction(i)+tau/(2*COUNT), reach=1.51+.43*hash(i,4,2);
    for(let k=0;k<=SEGMENTS;k++) {
      const f=k/SEGMENTS, r=.31+(reach-.31)*f;
      const shift=(hash(i,k,81)-.5)*.24;
      const n=points.length/3;
      for(const side of [-1,1]) {
        points.push(...polar(a,r,.019,shift+side*(.10-.087*f)));
        uv.push(side,f);
      }
      if (k) ix.push(n-2,n-1,n, n,n-1,n+1);
    }
  }
  const geo=new T.BufferGeometry();
  attribute(geo,'position',points,3);attribute(geo,'uv',uv,2);geo.setIndex(ix);
  return geo;
}
const faultV=`
varying vec2 q;
void main(){ q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const faultF=`
uniform float reach;
varying vec2 q;
void main(){
  if(gap()<0.||q.y>reach) discard;
  float x=q.x+.09*sin(q.y*67.), core=line(x,.22);
  float fade=1.-smoothstep(.85,1.,q.y);
  float fire=core*(.95+beat.y+1.3*line(q.y-reach,.15))+.14*line(x,.75);
  vec3 c=vec3(.012,.004,.006)+(mid*1.8+hot*.51)*fire*(1.-beat.z*.60);
  gl_FragColor=vec4(c,fade*(1.-phase.w)*(1.-smoothstep(.55,1.,abs(x))));
}`;

// Tumble irregular, broad chips, with no frame-to-frame integration.
function debris(rig) {
  const geo=new T.DodecahedronGeometry(1);
  const material=new T.ShaderMaterial({
    uniforms:rig.uniforms,
    vertexShader:`
      varying vec3 N;
      void main(){
        N=normalMatrix*mat3(instanceMatrix)*normal;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 N;
      uniform vec4 beat;
      uniform vec3 mid;
      ${depthGLSL}
      void main(){
        if(gap()<=0.)discard;
        vec3 n=normalize(N+vec3(.00001));
        float f=clamp(.35+dot(n,vec3(-.42,.74,.18)),0.,1.);
        vec3 c=mix(vec3(.038,.019,.021),vec3(.47,.271,.10),f*f);
        c+=mid*(.28+beat.y)*(1.-smoothstep(.0,.24,n.z));
        gl_FragColor=vec4(c,1.);
      }`,
  });
  const chips=new T.InstancedMesh(geo,material,SHARDS), tmp=new T.Object3D();
  chips.instanceMatrix.setUsage(T.DynamicDrawUsage);
  chips.frustumCulled=false; rig.root.add(chips);
  const path=Array.from({length:SHARDS},(_,i)=>({
    a:direction(i%COUNT)+.20*(hash(i,30,1)-.5),
    delay:W.launchSpread*hash(i,30,2), speed:.43+hash(i,30,3)*.70,
    size:.037+.063*hash(i,30,4), spin:tau*(.55+hash(i,30,5)*1.63),
  }));
  function update(h) {
    let n=0;
    for(const l of path){
      const dt=h-l.delay;
      if(dt<=0 || dt>=W.flight)continue;
      const p=dt/W.flight, r=.83+dt*l.speed;
      const y=.5*W.gravity*dt*(W.flight-dt);
      tmp.position.set(Math.sin(l.a)*r,y,-Math.cos(l.a)*r);
      tmp.rotation.set(l.spin*p,l.a+p*3,l.spin*p*.72);
      const size=l.size*smooth(0,.08,p)*(1-smooth(.89,1,p));
      tmp.scale.set(size,.76*size,size*1.47);
      tmp.updateMatrix(); chips.setMatrixAt(n++,tmp.matrix);
    }
    chips.count=n; chips.visible=n>0;
    if(n)chips.instanceMatrix.needsUpdate=true;
  }
  return {update,dispose(){ chips.dispose(); geo.dispose(); material.dispose(); }};
}

/** origin is copied once. Moving or turning afterwards leaves the stone rooted. */
export function makeWireRock(origin, scene, start) {
  const rig=cast(origin,scene,start,W,['#ff9029','#fff2b5'],new T.Vector3(0,.37,0),'Thổ Bật');
  const {uniforms,phase}=rig;
  const art=origin.action?weave(rig,origin,start):null;
  const stroke=art?null:socketStroke(rig,origin,'earth');
  // Scale the fracture, without scaling gravity or the trajectory of ejected stones.
  uniforms.filled={value:0}; uniforms.reach={value:0};
  const ridge=rig.mesh(outcrops(),stoneV,stoneF,3,{depthWrite:true,side:T.FrontSide});
  const seal=rig.mesh(new T.PlaneGeometry(4.2,4.2).rotateX(-Math.PI/2),planeV,sealF,1);
  seal.position.y=.012; seal.scale.setScalar(1.39);
  const cracks=rig.mesh(faults(),faultV,faultF,2);
  cracks.scale.setScalar(1.6);
  ridge.scale.set(1.4,1,1.4);
  const stones=debris(rig), motes=sparks(rig,MOTES,79,true);
  return {
    update(t) {
      const alive=rig.update(t);
      if(!rig.root.visible) return alive;
      stroke?.update();art?.(t);
      const a=t-start, h=a-W.ramp;
      const tm=origin.action?.timing;
      const rise=unit(a/(tm?tm.lock:W.coarse));
      if(tm){
        phase.y=smooth(tm.lock*.5,tm.lock,a);
        rig.beat.x=(Math.min(a,tm.lock)+Math.max(0,a-tm.launch))/W.life;
      }
      ridge.scale.y=1.47*Math.max(.001,(1-(1-rise)**3)*(1+.055*(1-phase.y))*(1-smooth(W.fall,W.life,a)));
      uniforms.filled.value=unit(h/(W.solid-W.ramp));
      uniforms.reach.value=1-(1-unit(h/W.cracks))**3;
      cracks.visible=h>0;
      stones.update(h); motes.visible=h>0 && h<W.moteSpread+W.flight;
      return true;
    },
    dispose() { stones.dispose(); rig.dispose(); },
  };
}
