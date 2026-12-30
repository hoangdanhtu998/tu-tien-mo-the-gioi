import * as T from 'three';
import { B, BONES } from '../player/bones.js';
import { makeCastPose } from '../player/cast-pose.js';
import { newPose, stride } from '../player/gait.js';
import { CAST_POSE as P, ARENA as A } from '../timing.js';
import { smooth } from './cast.js';

const clips=new Map(), steps=14;
const zero=()=>0;
const vertex=`
attribute vec3 tangent3;
attribute vec4 band;
varying vec3 eye;
varying vec3 f;
void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  if(band.z<1.5){
    vec2 d=(mat3(modelViewMatrix)*tangent3).xy;
    vec2 side=vec2(-d.y,d.x)/max(.0001,length(d));
    p.xy+=side*band.y*band.w;
  }
  f=band.xyz;eye=p.xyz;gl_Position=projectionMatrix*p;
}`;
const fragment=`
uniform vec3 stroke;
varying vec3 eye;
varying vec3 f;
void main(){
  float dz=gap();
  if(dz<=0.)discard;
  float u=f.x, x=abs(f.y), strength=max(beat.y,accent);
  vec3 col;
  float a=stroke.x;
  if(f.z<1.5){
    float split=line(x-.56,.082),edge=line(x,.21);
    float bristle=.5+.5*sin(21.*f.y+u*13.+stroke.z);
    float grain=noise2(vec2(u*stroke.y+beat.x*5.,f.y*3.7+stroke.z));
    float fleck=smoothstep(.15,.49,grain+u*.48);
    float taper=smoothstep(.0,.77,u);
    col=mix(shade,mid,.33+.64*grain)+hot*(edge*1.52+split*.53+strength*.29);
    a*=taper*(1.-smoothstep(.24,.99,x))*fleck*(.47+.24*bristle+.32*edge);
    if(f.z>.5)a*=.70;
  }else{
    vec3 N=normalize(cross(dFdx(eye),dFdy(eye))+vec3(1e-5));
    float lit=.5+.5*dot(vec3(-.51,.75,.41),N);
    float bevel=line(x-.85,.15);
    float fuller=line(x,.10);
    float etch=.5+.5*sin(55.*u+f.y*4.);
    col=mix(shade*.55,mid,lit*lit*.87+.09);
    col+=hot*(.21*lit+.46*bevel+.86*fuller+.54*smoothstep(.86,1.,u));
    if(f.z>2.5)col=mix(shade,hot,.22+.43*lit+.18*etch);
    col+=hot*strength*.46;
  }
  a*=smoothstep(.0,.082,dz)*(1.-.69*inFrontOfEnemy(dz));
  gl_FragColor=vec4(clamp(col,vec3(.0),vec3(4.)),sat(a));
}`;

// Pose samples stay local to the hips. Bake once per move, not per rendered
// frame. Sampling by absolute age also works when a replay jumps or rewinds.
function bake(move,form,joint,foot,dir,end){
  const existing=clips.get(move.vfx);
  if(existing)return existing;
  const count=Math.ceil(end/A.step)+2, track=new Float32Array(6*count);
  const grip=new T.Vector3(),axis=new T.Vector3(),pose=newPose(),cast=makeCastPose();
  const state={phase:0,v:0,t:0};
  cast.trigger(move,form,0);
  for(let j=0;j<count;j++){
    state.t=j*A.step;
    stride(pose,state,zero,cast.prepare(state.t,0,false));cast.apply(pose,0);
    grip.set(0,foot?0:-.235,foot?.115:.035);axis.copy(dir);
    for(let k=joint;k>B.hips;k=BONES[k][1]){
      const p=BONES[k][2],base=BONES[BONES[k][1]][2];
      grip.applyQuaternion(pose.turn[k]);axis.applyQuaternion(pose.turn[k]);
      grip.x+=p[0]-base[0];grip.y+=p[1]-base[1];grip.z+=p[2]-base[2];
    }
    grip.toArray(track,6*j);axis.toArray(track,6*j+3);
  }
  clips.set(move.vfx,track);
  return track;
}

// One combined draw for the *current* body action. Older attacks keep their
// fields and hit logic but can no longer attach a weapon to the player's hand.
export function socketStroke(rig,origin,form){
  const {root,uniforms,style}=rig,{socket,timing:C}=root.userData;
  if(!style||socket==null||!origin.bones?.[B.hips])return null;
  const foot=socket===B.footL||socket===B.footR;
  const {hand,reach,arc,lift,kind,beats}=style;
  const move={...origin.move,dmg:origin.move.dmg??2};
  const staff=!foot&&/staff|lance/.test(form);
  const blade=!foot&&!staff&&/cut|sword|skyblade|axe/.test(form);
  const weapon=staff||blade;
  const dir=new T.Vector3(.08*arc,foot?-.05:blade?-.72:-.94,foot?1:blade?.74:.30).normalize();
  const end=Math.min(C.cool,C.hit+(beats-1)*A.nextHit+P.follow);
  const track=bake(move,form,socket,foot,dir,end);
  const reachM=(staff?1.03:blade?.94:foot?.14:.11)*(1+.11*reach);
  const nodes=[],indices=[];
  // Two filaments, plus a finer displaced tip in higher-power strikes.
  const strands=1+(origin.move.dmg>=4?2:1);
  for(let k=0;k<strands;k++){
    for(let j=0;j<=steps;j++){
      const v=nodes.length/4,t=j/steps;
      const width=(k?.019:weapon?.106:foot?.095:.078)*(.08+.92*Math.sqrt(t))*(1.+.26*lift);
      for(let side=-1;side<=1;side+=2)nodes.push(t,side,+!!k,width);
      if(j)indices.push(v-2,v-1,v,v,v-1,v+1);
    }
  }
  // Cross sections of a bevelled edge, raised central ridge and cross-guard.
  const vertexBase=nodes.length/4,profile=[];
  function section(u,width,depth,tag=2,first=false){
    const n=nodes.length/4;
    for(let i=0;i<4;i++){
      const s=[0,1,0,-1][i];
      profile.push(u,width*s,depth*[1,0,-1,0][i]);
      nodes.push(u,s,tag,0);
      if(!first){
        const a=n+i,b=n+(i+1)%4;
        indices.push(a-4,a,b-4,b-4,a,b);
      }
    }
  }
  if(weapon){
    section(staff?-.41:-.14,.01,.01,3,true);
    section(-.04,.023,.022,3);
    section(.03,.027,.024,3);
    section(.04,staff?.035:.165,.038,3);
    section(.095,staff?.03:.095,.021,3);
    section(.10,.04,.019,2,true);
    section(.20,blade?.063:.03,.023);
    section(.70,blade?.052:.025,.021);
    section(.78,staff?.073:.055,.021);
    section(.91,blade?.037:.033,.017);
    section(1,.001,.001);
  }
  const g=new T.BufferGeometry(),n=nodes.length/4;
  const pos=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage);
  const slopes=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage);
  g.setAttribute('position',pos);g.setAttribute('tangent3',slopes);
  g.setAttribute('band',new T.Float32BufferAttribute(nodes,4));g.setIndex(indices);
  const strength=new T.Vector3(0,13+style.trail%8,style.trail*2.4);
  uniforms.stroke={value:strength};
  const mesh=rig.mesh(g,vertex,fragment,6);
  mesh.name='socket-stroke';
  const grip=uniforms.hand.value,rootInv=root.quaternion.clone().invert();
  const limb=origin.bones[socket],hips=origin.bones[B.hips];
  const axis=new T.Vector3(),side=new T.Vector3(),up=new T.Vector3(),p=new T.Vector3();
  const base=new T.Vector3(),tip=new T.Vector3(),d=new T.Vector3(),offset=new T.Vector3();
  const rot=new T.Quaternion(),delta=new T.Quaternion();
  const span=A.nextHit*(.74+.16*arc+.06*reach);
  function sample(t){
    const x=Math.max(0,t/A.step),i=Math.floor(x),f=x-i;
    offset.fromArray(track,i*6).lerp(p.fromArray(track,i*6+6),f).applyQuaternion(rot);
    d.fromArray(track,i*6+3).lerp(p.fromArray(track,i*6+9),f).applyQuaternion(rot).normalize();
  }
  function update(){
    const time=root.userData.age;
    const list=root.parent?.children;
    mesh.visible=time>0&&time<end&&list?.[list.length-1]===root;
    if(!mesh.visible)return;
    const a=time>C.lock&&time<C.hit?C.lock:time;
    strength.x=smooth(0,C.build,a)*(1-smooth(end-P.release,end,a));
    rot.setFromRotationMatrix(hips).premultiply(rootInv);
    axis.copy(dir).transformDirection(limb).applyQuaternion(rootInv);
    side.set(1,0,0).transformDirection(limb).applyQuaternion(rootInv);
    up.crossVectors(axis,side).normalize();
    side.crossVectors(up,axis).normalize();
    sample(a);
    base.copy(grip).sub(offset);
    delta.setFromUnitVectors(d,axis);
    const length=reachM*(.34+.66*rig.phase.x);
    for(let j=0;j<=steps;j++){
      const s=1-j/steps;
      sample(a-s*span);
      d.applyQuaternion(delta);
      for(let k=0;k<strands;k++){
        const idx=2*(k*(steps+1)+j);
        const ripple=Math.sin(s*(kind==='whip'?15:6)+style.trail)*s;
        tip.copy(base).add(offset).addScaledVector(d,length*(1-.16*k));
        tip.addScaledVector(side,hand*s*(.075*arc+.033*k+.04*ripple));
        tip.y+=s*(.075*lift+k*.048*ripple);
        tip.toArray(pos.array,idx*3);tip.toArray(pos.array,idx*3+3);
      }
    }
    for(let k=0;k<strands;k++)for(let j=0;j<=steps;j++){
      const idx=2*(k*(steps+1)+j);
      d.fromBufferAttribute(pos,j<steps?idx+2:idx).sub(p.fromBufferAttribute(pos,j>0?idx-2:idx));
      d.toArray(slopes.array,3*idx);d.toArray(slopes.array,3*idx+3);
    }
    for(let j=0;j<profile.length;j+=3){
      const u=profile[j];
      p.copy(grip).addScaledVector(axis,u*length);
      p.addScaledVector(side,profile[j+1]+(blade?.067*arc*u*u:0)).addScaledVector(up,profile[j+2]);
      p.toArray(pos.array,vertexBase*3+j);
    }
    pos.needsUpdate=true;slopes.needsUpdate=true;
  }
  return {update};
}
