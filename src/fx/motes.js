import * as T from 'three';
import {hash} from './engine.js';
import {attribute} from './cast.js';

// Lateral curl, updraft, ballistic drop, extent. The surface coordinate is
// carried through the body's complete vertex program before the particle peels off.
const wind={
  'mac-van-cac':[.42,.16,.84,1.38],
  'tan-tu':[.48,.13,.72,1.46], 'hoang-phong-coc':[.24,.23,2.41,1.05],
  'thanh-hu-mon':[.34,.35,2.16,1.07], 'cu-kiem-mon':[.03,.06,1.58,2.12],
  'hoa-dao-o':[.58,1.68,.62,1.32], 'ngu-linh-tong':[.071,.29,2.34,1.57],
  'yem-nguyet-tong':[1.15,.86,.37,1.39], 'thien-khuyet-bao':[.42,.74,1.21,.75],
  'that-huyen-mon':[.59,.46,.63,1.31], 'ma-diem-mon':[-.78,1.65,.97,1.52],
  'thien-sat-tong':[.057,-.31,1.26,1.87], 'huyet-sat-tong':[-.34,.41,2.64,1.03],
  'quy-linh-mon':[-.71,1.18,.31,-.73],
};
export const moteHead=`
attribute vec4 seed;
attribute vec3 velocity, tintRGB;
attribute float size, lifeSpan, opacity, rotation, emitter;
attribute vec3 source;
attribute vec2 fieldUV;
uniform vec4 wind;
varying vec2 xy;
varying vec3 glow, dustColor;
varying vec2 progress;
`;
export const moteTail=`
  vec3 drift=vec3(cos(seed.y*6.283),0.,sin(seed.y*6.283));
  float age=beat.z+phase.w*.58-.51*seed.x;
  float life=sat(age/lifeSpan);
  float smoke=step(5.5,emitter);
  progress=vec2(life,smoke);
  dustColor=mix(tintRGB,mid,smoothstep(.06,.54,life));
  dustColor=mix(dustColor,shade*.41+mid*.23,smoothstep(.54,1.,life));
  float twinkle=.51+.49*sin(t*(47.+seed.z*61.)+seed.y*166.);
  float large=step(.939,seed.z);
  float star=large*pow(twinkle,4.);
  float loose=.093+.18*seed.x;
  float time=life*(.35+.65*seed.w);
  float born=smoothstep(0.,.16,age);
  vec3 socket=vec3(target.x,.61,target.z);
  // Point flash, spherical spray, directional jet, wall, surface, and the
  // moving trail between the casting socket and the locked point.
  if(emitter<.5)p=socket;
  else if(emitter<1.5)p=socket+velocity*.33;
  else if(emitter<2.5)p=mix(socket,p,.34);
  else if(emitter<3.5)p=vec3(target.x+(seed.y-.5)*4.67,.08+.24*seed.z,target.z+seed.w-.5);
  else if(emitter>4.5&&emitter<5.5)p=mix(hand,target,sat(seed.w*1.14+time*.91));
  if(emitter<3.5)time*=1.54;
  vec3 trail=normalize(vec3(p.x-target.x,.29,p.z-target.z)+drift*.52+vec3(0.,.0001,0.));
  vec3 across=vec3(trail.z,0.,-trail.x);
  vec3 v=trail*wind.w*(.33+1.33*seed.y)+vec3(.41*pathControl.x,wind.y+.86*seed.w,.49*pathControl.y);
  if(emitter<1.5)v=velocity*1.79;
  else if(emitter<2.5)v=vec3(.62*velocity.x,.38+velocity.y,2.41+.56*velocity.z);
  else if(emitter<3.5)v=vec3(.52*velocity.x,1.68+seed.w,.34*velocity.z);
  else if(smoke>.5)v=vec3(.15*velocity.x,1.07,.24*velocity.z);
  else v+=velocity*.27;
  vec3 push=v*time+across*wind.x*sin(time*4.)*time;
  push.y-=time*time*wind.z*(1.-.87*smoke);
  vec3 dust=drift*(loose+.12*sin(seed.w*30.+t*11.));
  dust.y=(seed.x-.5)*.52;
  p+=dust+push;
  float fade=(.28+.72*phase.z)*(1.-smoothstep(.48,1.,life))*(1.-phase.w);
  if(emitter<3.5||smoke>.5)fade*=born;
  else fade*=.62+.38*born;
  if(phase.y<1.){
    float radius=(1.-phase.x)*(.41+seed.w*.5)+.063;
    vec3 gather=hand+(drift+vec3(0.,seed.z*2.-1.,0.))*radius;
    p=mix(gather,p,phase.y);
    fade+=phase.x*(1.-phase.y)*.45;
  }
  fade*=smoothstep(.0,.15,phase.x)*smoothstep(-.02,.10,p.y);
  v.y-=2.*time*wind.z*(1.-.87*smoke);
  vec4 mv=modelViewMatrix*vec4(p,1.);
  vec2 tangent=(mat3(modelViewMatrix)*v).xy;
  float speed=length(tangent);
  tangent/=max(speed,.0001);
  float turn=rotation+time*3.5;
  if(smoke>.5||large>.5)tangent=vec2(cos(turn),sin(turn));
  vec2 normal=vec2(tangent.y,-tangent.x);
  float streak=1.+speed*(.13+.72*life)+2.64*beat.y;
  float width=(size+.083*star)*(.73+.64*twinkle+.51*beat.y)*(1.-.64*life);
  width=mix(width,.081+.32*life,smoke);
  xy=position.xy;
  glow=vec3(fade*opacity,twinkle,star);
  mv.xy+=width*(normal*xy.x+tangent*xy.y*mix(streak,1.,max(smoke,star)));
  gl_Position=projectionMatrix*mv;
`;
const fragment=`
varying vec2 xy;
varying vec3 glow,dustColor;
varying vec2 progress;
void main(){
  float dz=gap();
  float d=dot(xy,xy);
  if(d>1.||dz<=0.||glow.x<.005)discard;
  float iris=exp(-12.*d),mist=exp(-3.71*d);
  float rays=glow.z*(line(xy.x,.055)*line(xy.y,.56)+line(xy.y,.052)*line(xy.x,.77));
  float mask=glow.x*smoothstep(0.,.14,dz)*(.39+.61*stackGain)*(1.-.68*inFrontOfEnemy(dz));
  vec3 gold=dustColor*(.71+glow.y)+hot*(iris*2.73+2.62*rays)*(1.-progress.x);
  if(progress.y>.5){
    vec2 drift=xy*2.1-vec2(.47,1.8)*progress.x;
    float body=noise2(drift)+.48*noise2(drift*2.07)+.24*noise2(drift*4.19);
    float a=mask*mist*.29*smoothstep(.39,.99,body-.51*progress.x);
    gl_FragColor=vec4((.083*shade+.36*dustColor)*a,a);
  }else gl_FragColor=vec4(gold*sat((mist*.39+iris+rays)*mask),0.);
}`;

export function motes(rig,body,vertex,move,seed){
  const small=rig.root.parent.userData.small;
  const count=Math.round((small?.49:1)*(170+56*move.dmg));
  const g=new T.InstancedBufferGeometry();
  attribute(g,'position',[-1,-1,0,1,-1,0,1,1,0,-1,1,0],3);
  g.setIndex([0,1,2,0,2,3]);g.instanceCount=count;
  const xyz=new Float32Array(count*3),st=new Float32Array(count*2),types=new Float32Array(count),params=new Float32Array(count*4);
  const velocity=new Float32Array(count*3),colors=new Float32Array(count*3);
  const size=new Float32Array(count),life=new Float32Array(count),alpha=new Float32Array(count);
  const rotation=new Float32Array(count),emitter=new Float32Array(count);
  const {position,uv,style}=body.attributes;
  const {hot,mid,gesture}=rig.uniforms;
  const color=new T.Color();
  // Sample actual indexed triangles, with barycentric jitter. No vertex readback.
  const ix=body.index.array;
  for(let j=0;j<count;j++){
    const k=3*Math.floor(hash(seed,j,21)*(ix.length/3));
    const a=Math.sqrt(hash(seed,j,82)),b=hash(seed,j,19);
    for(let n=0;n<3;n++){
      const i=ix[k+n],w=n===0?1-a:n===1?a*(1-b):a*b;
      for(let h=0;h<3;h++)xyz[3*j+h]+=w*position.array[3*i+h];
      for(let h=0;h<2;h++)st[2*j+h]+=w*uv.array[2*i+h];
    }
    types[j]=style.array[ix[k]];
    const angle=6.2831853*hash(seed,j,77),vertical=2*hash(seed,j,78)-1;
    const radial=Math.sqrt(1-vertical*vertical);
    velocity[3*j]=radial*Math.cos(angle);velocity[3*j+1]=vertical;velocity[3*j+2]=radial*Math.sin(angle);
    color.copy(mid.value).lerp(hot.value,.29+.71*hash(seed,j,66)).toArray(colors,3*j);
    size[j]=.013+.033*hash(seed,j,61);
    alpha[j]=.53+.47*hash(seed,j,63);
    life[j]=.41+.63*hash(seed,j,68);
    rotation[j]=angle;
    const k1=hash(seed,j,67),g=gesture.value;
    emitter[j]=k1<.057?0:k1<.14?1:k1<.28?(g===20?3:g===10||g===3?2:4):k1<.39?5:k1<.46?6:4;
    for(let h=0;h<4;h++)params[4*j+h]=hash(seed,j,32+h);
  }
  const add=(name,data,n)=>g.setAttribute(name,new T.InstancedBufferAttribute(data,n));
  add('velocity',velocity,3);add('tintRGB',colors,3);add('size',size,1);add('lifeSpan',life,1);
  add('opacity',alpha,1);add('rotation',rotation,1);add('emitter',emitter,1);
  add('source',xyz,3);add('fieldUV',st,2);add('style',types,1);add('seed',params,4);
  const id=move.vfx.slice(0,move.vfx.lastIndexOf('-'));
  rig.uniforms.wind={value:new T.Vector4(...(wind[id]??wind['tan-tu']))};
  rig.mesh(g,vertex,fragment,5,{defines:{MOTES:1},premultipliedAlpha:true,side:T.FrontSide});
}
