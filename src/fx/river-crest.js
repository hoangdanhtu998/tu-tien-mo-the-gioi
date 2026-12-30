// A breaking, asymmetrical sheet of water. Local +Z is the locked attack axis.
// The sheet, wake and droplets all sample the same advancing wave front.
import * as T from 'three';
import {cast} from './cast.js';
import {hash} from './engine.js';
import {RIVER as R} from '../timing.js';

const wave = `
uniform vec4 river, riverShape;
float satR(float x){return clamp(x,0.,1.);}
float frontAt(float a){
  float p=smoothstep(river.z,river.w,a);
  float run=smoothstep(river.w,river.w+${R.runout},a);
  return river.y*p+${R.lip}*run;
}
float riseAt(float a){
  return smoothstep(river.z-.035,river.w,a)*
    (1.-smoothstep(river.w+.045,river.w+${R.settle},a));
}
vec3 sheet(float u,float v,float a){
  float rise=riseAt(a);
  float side=pow(max(0.,1.-u*u),.57);
  float width=riverShape.x*(.34+.66*smoothstep(0.,river.w,a));
  float ripple=sin(u*13.7+v*4.1)+.43*sin(u*29.1-v*7.3);
  float twist=.26*u-.48*u*u+.085*sin(u*5.3+.7);
  float curl=smoothstep(.62,1.,v);
  float z=frontAt(a)-${R.tail}*(1.-v)+${R.lip}*sin(v*3.14159)
    -${R.lip}*1.75*curl*curl+twist*side;
  float y=.018+${R.height}*rise*side*(.76+.24*smoothstep(-.7,.7,u))*
    pow(max(0.,sin(v*2.42)),1.42)*(1.+.022*ripple);
  return vec3(u*width+.10*rise*sin(v*2.5+u*2.1)*side,y,z);
}
`;

const surfaceVert = wave+`
varying vec3 waterView;
varying vec3 waterNormal;
varying vec2 waterUV;
void main(){
  float u=uv.x*2.-1.,v=uv.y;
  vec3 p=sheet(u,v,river.x);
  vec3 du=sheet(min(.999,u+.002),v,river.x)-sheet(max(-.999,u-.002),v,river.x);
  vec3 dv=sheet(u,min(1.,v+.002),river.x)-sheet(u,max(0.,v-.002),river.x);
  waterNormal=normalMatrix*normalize(cross(du,dv));
  vec4 mv=modelViewMatrix*vec4(p,1.);
  waterView=mv.xyz;waterUV=vec2(u,v);
  gl_Position=projectionMatrix*mv;
}`;
const surfaceFrag = `
varying vec3 waterView;
varying vec3 waterNormal;
varying vec2 waterUV;
uniform vec4 river, riverShape;
void main(){
  float dz=gap();if(dz<0.)discard;
  vec2 p=waterUV;
  float a=river.x;
  float rise=smoothstep(river.z-.035,river.w,a)*
    (1.-smoothstep(river.w+.045,river.w+${R.settle},a));
  float side=1.-smoothstep(.79,1.,abs(p.x));
  float n=noise2(vec2(p.x*15.+p.y*2.,p.y*8.-a*3.));
  float fine=noise2(vec2(p.x*69.-p.y*9.,p.y*24.+a*6.));
  float streak=noise2(vec2(p.x*35.+sin(p.y*9.)*.8,p.y*5.-a*2.));
  vec3 N=normalize(waterNormal);
  vec3 eye=normalize(-waterView);
  if(dot(N,eye)<0.)N=-N;
  // Anisotropic capillary ripples break up the reflection without faceting
  // the underlying surface. Their scale follows the flowing sheet.
  float r1=sin(p.x*116.+p.y*26.+n*5.-a*5.);
  float r2=sin(p.x*53.-p.y*43.+streak*4.+a*3.);
  N=normalize(N+vec3(.038*r1+.025*r2,.026*r2,.012*r1));
  float fres=pow(1.-max(0.,dot(N,eye)),3.);
  vec3 L=normalize(vec3(-.46,.72,.52));
  float spec=pow(max(0.,dot(N,normalize(L+eye))),38.);
  float edge=smoothstep(.48,.71,p.y)*(1.-smoothstep(.78,1.,p.y));
  float grain=noise2(vec2(p.x*173.+n*2.,p.y*61.-a*7.));
  float foam=smoothstep(.52,.78,n*.40+fine*.22+streak*.22+grain*.16+edge*.15)*edge;
  float filament=pow(max(0.,1.-abs(streak-.52)*5.6),3.)*edge;
  vec3 deep=mix(vec3(.012,.078,.091),vec3(.041,.242,.252),n*.70+streak*.30);
  vec3 refl=reflect(-eye,N);
  vec3 sky=mix(vec3(.085,.16,.17),vec3(.26,.39,.40),smoothstep(-.15,.75,refl.y));
  vec3 col=mix(deep,sky,.42*fres)+vec3(.33,.48,.44)*spec;
  col=mix(col,vec3(.52,.70,.64),foam*.84);
  // Only fine crest glints exceed the bloom threshold.
  col+=vec3(.76,.95,.88)*filament*spec*.65;
  float rim=smoothstep(0.,.17,p.y)*(1.-smoothstep(.91,1.,p.y));
  float opacity=rise*side*rim*(.48+.22*fres+.26*foam);
  opacity*=smoothstep(0.,.11,dz)*(1.-.68*inFrontOfEnemy(dz));
  gl_FragColor=vec4(col,opacity);
}`;

// Short, tapered filaments ride the curved lip and run down the sheet.
// Separate lengths break up the edge into natural white-water ridges.
function foamRidges(low){
  const p=[],uv=[],ix=[],n=low?7:13;
  for(let k=0;k<n;k++){
    const cross=k<Math.ceil(n*.47),r=hash(k,241),s=hash(k,317);
    const start=cross?-.98+1.63*r:-.90+1.8*r;
    const end=cross?Math.min(.98,start+.30+.38*s):Math.min(.92,.40+.45*s);
    const v0=cross?.59+.17*s:.06+.15*s;
    const base=p.length/3,steps=low?9:17;
    for(let j=0;j<=steps;j++)for(let i=0;i<=2;i++){
      const t=j/steps,wide=Math.sin(Math.PI*t);
      const u=cross?start+(end-start)*t:start+.095*Math.sin(t*3.4+k);
      const v=cross?v0+.028*Math.sin(t*5+k):v0+(end-v0)*t;
      p.push(u,v,wide*(cross?.006:.009));uv.push(i-1,t);
      if(i&&j){const b=base+j*3+i;ix.push(b-4,b-3,b,b-4,b,b-1);}
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
  return g;
}
const foamVert=wave+`
varying vec2 foamUV;
void main(){
  vec3 p=sheet(clamp(position.x+(uv.x*position.z),-.999,.999),
    clamp(position.y+uv.x*position.z,0.,1.),river.x);
  p.y+=.012;
  foamUV=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const foamFrag=`
varying vec2 foamUV;
uniform vec4 river;
void main(){
  float dz=gap();if(dz<0.)discard;
  float a=river.x;
  float rise=smoothstep(river.z-.035,river.w,a)*
    (1.-smoothstep(river.w+.045,river.w+${R.settle},a));
  float edge=1.-smoothstep(.25,1.,abs(foamUV.x));
  float broken=smoothstep(.20,.50,noise2(vec2(foamUV.y*17.,a*2.)));
  float alpha=rise*edge*broken*sin(3.14159*foamUV.y);
  alpha*=smoothstep(0.,.075,dz)*(1.-.70*inFrontOfEnemy(dz));
  gl_FragColor=vec4(vec3(.61,.83,.75),alpha*.72);
}`;

function grid(nx,ny,rails=false){
  const p=[],uv=[],ix=[];
  for(let k=0;k<(rails?2:1);k++){
    const base=p.length/3;
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      p.push(i/nx,j/ny,k?1:-1);uv.push(i/nx,j/ny);
      if(i&&j){const b=base+j*(nx+1)+i;ix.push(b-nx-2,b-nx-1,b,b-nx-2,b,b-1);}
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
  return g;
}

const wakeVert=wave+`
varying vec2 wakeUV;
void main(){
  float u=uv.x,side=position.z;
  float w=min(2.55,river.y*u*1.18+.35)*side;
  float kink=.025*sin(u*33.+side*2.)+.017*sin(u*71.);
  float taper=sin(3.14159*u);
  vec3 p=vec3(w+side*kink+(uv.y-.5)*.047*taper,.014,
    u*river.y-.12);
  wakeUV=vec2(u,uv.y);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const wakeFrag=`
varying vec2 wakeUV;
uniform vec4 river;
void main(){
  float dz=gap();if(dz<0.)discard;
  float a=river.x,u=wakeUV.x;
  float show=smoothstep(.015,river.z-.015,a)*(1.-smoothstep(river.w,river.w+.36,a));
  float dash=.47+.53*noise2(vec2(u*51.-a*4.,u*11.));
  float alpha=show*sin(3.14159*u)*sin(3.14159*wakeUV.y)*dash;
  gl_FragColor=vec4(vec3(.16,.42,.42),alpha*.54*smoothstep(0.,.05,dz)*(1.-.70*inFrontOfEnemy(dz)));
}`;

function droplets(count){
  const p=[],uv=[],seed=[],ix=[];
  for(let i=0;i<count;i++){
    const b=i*4;
    const a=hash(i,47),c=hash(i,83),d=hash(i,109),e=hash(i,151);
    for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      p.push(0,0,0);uv.push(x,y);seed.push(a,c,d,e);
    }
    ix.push(b,b+1,b+2,b,b+2,b+3);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('seed',new T.Float32BufferAttribute(seed,4));g.setIndex(ix);
  return g;
}
const sprayVert=wave+`
attribute vec4 seed;
varying vec2 dropUV;
varying float dropAlpha;
void main(){
  float born=mix(river.z,river.w+.065,seed.y);
  float dt=river.x-born;
  float life=${R.sprayLife}*(.64+.36*seed.w);
  float u=(seed.x*2.-1.)*.94;
  vec3 p=sheet(u,.57+.23*seed.z,born);
  p.x+=dt*u*(.85+1.2*seed.w);
  p.z+=dt*(.42+1.75*seed.z);
  p.y+=dt*(${R.sprayRise}*(.44+.56*seed.z))-.5*${R.gravity}*dt*dt;
  float alive=step(0.,dt)*step(dt,life)*step(.018,p.y);
  float f=satR(dt/life);
  dropAlpha=alive*(1.-smoothstep(.36,1.,f));
  vec4 mv=modelViewMatrix*vec4(p,1.);
  float size=(.006+.020*seed.w)*dropAlpha;
  mv.xy+=uv*vec2(size*.77,size*(1.+abs(1.-2.*f)*.75));
  dropUV=uv;
  gl_Position=projectionMatrix*mv;
}`;
const sprayFrag=`
varying vec2 dropUV;
varying float dropAlpha;
void main(){
  float dz=gap();if(dz<0.)discard;
  float a=(1.-smoothstep(.45,1.,dot(dropUV,dropUV)))*dropAlpha;
  a*=smoothstep(0.,.07,dz)*(1.-.70*inFrontOfEnemy(dz));
  gl_FragColor=vec4(vec3(.29,.57,.55),a*.78);
}`;

export function makeRiverCrest(origin,scene,start,{low=false}={}){
  const timing=origin.action.rule.timing,score=origin.action.timing;
  const rig=cast(origin,scene,start,timing,['#23686c','#a0c6c0'],new T.Vector3(0,0,origin.aim.reach),'Lướt Sóng Quét');
  const river=new T.Vector4(0,origin.aim.reach,score.launch,score.dates[0]);
  rig.uniforms.river={value:river};
  rig.uniforms.riverShape={value:new T.Vector4(Math.min(R.width,.24+origin.aim.reach*.44),0,0,0)};
  rig.mesh(grid(low?22:42,low?7:13),surfaceVert,surfaceFrag,5);
  rig.mesh(grid(low?24:48,2,true),wakeVert,wakeFrag,4);
  rig.mesh(foamRidges(low),foamVert,foamFrag,6);
  rig.mesh(droplets(low?R.sprayLow:R.sprayCount),sprayVert,sprayFrag,7);
  function update(t){
    const alive=rig.update(t);
    // Water reflects its surroundings and does not illuminate the whole scene.
    rig.root.userData.radiance.strength=0;
    rig.root.userData.radiance.heat=0;
    river.x=t-start;
    return alive;
  }
  return {update,dispose:rig.dispose};
}
