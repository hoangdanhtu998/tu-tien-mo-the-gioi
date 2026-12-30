import * as T from 'three';
import { CAST, THO_WIRE, ARENA } from '../timing.js';
import { B } from '../player/bones.js';
import { STYLES } from '../combat/styles.js';
import { hash } from './engine.js';

export const tau = 2*Math.PI;
export const unit = (x) => Math.max(0, Math.min(1, x));
export const smooth = (a,b,x) => { const q = unit((x-a)/(b-a)); return q*q*(3-2*q); };
export const attribute = (g, key, items, size) => g.setAttribute(key, new T.Float32BufferAttribute(items,size));
export const depthGLSL = `
uniform sampler2D tDepth;
uniform float uDepth;
uniform vec2 uInv,uNF;
uniform vec4 uCover[3];
uniform float uViewAspect;
float gap(){
  if(uDepth<.5) return 100.;
  float d=texture2D(tDepth,gl_FragCoord.xy*uInv).r;
  return uNF.x*uNF.y/max(.0001,mix(uNF.y,uNF.x,d))-1./max(.00001,gl_FragCoord.w);
}
// Reduce foreground clutter only where the visible surface is near a living
// combatant. gap() is already linear, and so is the camera distance in uCover.
float inFrontOfEnemy(float dz){
  if(uCover[0].z+uCover[1].z+uCover[2].z<=0.)return 0.;
  vec2 st=gl_FragCoord.xy*uInv;
  float surface=dz+1./max(.00001,gl_FragCoord.w),cover=0.;
  for(int i=0;i<3;i++){
    vec4 c=uCover[i];
    vec2 delta=(st-c.xy)*vec2(uViewAspect*1.33,1.)/max(.0001,c.z);
    float nearby=1.-smoothstep(.72,1.45,abs(c.w-surface));
    cover=max(cover,step(.0001,c.z)*nearby*(1.-smoothstep(.24,1.22,dot(delta,delta))));
  }
  return cover;
}`;
export const cues = `
uniform vec4 phase, beat;
uniform vec3 mid, hot;
uniform vec3 shade;
uniform float stackGain, accent;
uniform vec4 pathControl;
uniform vec3 hand, target;
float sat(float x){return clamp(x,0.,1.);}
float line(float x,float w){float q=x/max(w,.0001);return exp(-q*q);}
float rand2(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
float noise2(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(rand2(i),rand2(i+vec2(1,0)),f.x),mix(rand2(i+vec2(0,1)),rand2(i+1.),f.x),f.y);
}`;

// Local +Z points along the cast. The socket follows the player until the telegraph locks.
// phase = buildup, telegraph, opening, cooldown. beat = continuous time with hold removed,
// impact intensity, sustained payload progress, shockwave progress.
export function cast(origin, scene, start, timing, palette, center, name) {
  const root = new T.Group(), socket = new T.Vector3(), inverse = new T.Quaternion();
  root.name = name; root.visible = false;
  root.position.copy(origin); root.rotation.y = origin.face ?? 0;
  inverse.copy(root.quaternion).invert();
  root.userData = { center, shock: 0, mass: 0, timing, age: 0 };
  scene.add(root);
  const phase = new T.Vector4(), beat = new T.Vector4();
  const style=STYLES[origin.move?.vfx];
  if(style)root.userData.radiance={tint:new T.Color(style.body),strength:0,power:origin.move.dmg};
  const uniforms = {
    ...(scene.userData.depth ?? { uDepth: { value: 0 }, uViewAspect:{ value:1 },
      uCover:{ value:Array.from({length:3},()=>new T.Vector4(0,0,0,0)) } }),
    phase: { value: phase }, beat: { value: beat },
    shade:{value:new T.Color(style?.shade??palette[0])},
    mid: { value: new T.Color(style?.body??palette[0]) }, hot: { value: new T.Color(style?.core??palette[1]) },
    pathControl:{value:style?new T.Vector4(style.arc,style.reach,style.lift,style.hand):new T.Vector4(0,0,0,0)},
    stackGain:{value:1},accent:{value:0},
    target: { value: center }, hand: { value: socket }, sinceHit: { value: 0 },
  };
  const items = [];
  function mesh(geometry, vertex, fragment, order, opts = {}) {
    const material = new T.ShaderMaterial({
      uniforms, vertexShader: cues + vertex, fragmentShader: cues + depthGLSL + fragment,
      transparent: true, depthWrite: false, side: T.DoubleSide, forceSinglePass: true, ...opts,
    });
    const obj = new T.Mesh(geometry,material);
    obj.renderOrder = order; obj.frustumCulled = false; items.push(obj); root.add(obj);
    return obj;
  }
  const C = timing;
  const foot=style?/^(kick|stomp|skate)$/.test(style.kind):origin.move?.seq?.endsWith('K');
  const index=foot?(style?.hand<0?B.footL:B.footR):(style?.hand<0?B.foreL:B.foreR);
  const joint=origin.bones?.[index];
  root.userData.socket=joint?index:null;
  function update(t) {
    const a = t-start, h = a-C.hit;
    root.visible = a >= 0 && t < start+C.life;
    if (!root.visible) return t < start+C.life;
    root.userData.age = a;
    if (joint) socket.set(0,foot ? 0 : -.235,foot&&style ? .115 : .035).applyMatrix4(joint).sub(root.position).applyQuaternion(inverse);
    else socket.set(style?.hand<0?.25:-.25,foot ? .12 : .94,.06);
    if(style){
      const pulse=Math.min(style.beats-1,Math.max(1,Math.floor(h/ARENA.nextHit)));
      const elapsed=h-pulse*ARENA.nextHit;
      uniforms.accent.value=pulse>0?smooth(0,C.peak-C.hit,elapsed)*(1-smooth(C.peak-C.hit,ARENA.nextHit,elapsed)):0;
      uniforms.stackGain.value=1/Math.sqrt(scene.children.length||1);
    }
    phase.set(smooth(0,C.build,a), smooth(C.build,C.lock,a), smooth(C.hit,C.open,a), smooth(C.cool,C.life,a));
    beat.set((Math.min(a,C.lock)+Math.max(h,0))/(C.life-C.hit+C.lock),
      smooth(C.hit,C.peak,a)*(1-smooth(C.peak,C.peak+CAST.flash,a)),
      unit(h/(C.cool-C.hit)), unit(h/CAST.shock));
    if(style){
      const focus=root.userData.radiance;
      focus.strength=(phase.x*.22+phase.y*.32+phase.z*.46)*(1-smooth(.38,1,beat.z)*.66)*(1-phase.w);
      focus.strength+=beat.y*.24+uniforms.accent.value*.16;
      focus.drift=beat.x;
      focus.heat=/^(hoa-dao-o|ma-diem-mon)-/.test(origin.move.vfx)?phase.z*(1.-phase.w):0;
    }
    root.userData.shock = beat.w;
    uniforms.sinceHit.value = h;
    return true;
  }
  function dispose() {
    root.removeFromParent();
    for (const o of items) { o.geometry.dispose(); o.material.dispose(); }
    items.length = 0;
  }
  return { root, phase, beat, uniforms, mesh, update, dispose,style };
}

// A single instanced batch. Each quad stretches along its projected velocity and has
// an analytic star core. The outer glow disappears first when it meets a surface.
export function sparks(rig, count, seed, earth = false) {
  const g = new T.InstancedBufferGeometry();
  attribute(g,'position',[-1,-1,0, 1,-1,0, 1,1,0, -1,1,0],3);
  g.setIndex([0,1,2,0,2,3]); g.instanceCount = count;
  const params = new Float32Array(4*count);
  for (let i=0; i<count; i++) {
    params.set([tau*(i+hash(seed,i,1))/count,hash(seed,i,2),hash(seed,i,3),hash(seed,i,4)],4*i);
  }
  g.setAttribute('launch',new T.InstancedBufferAttribute(params,4));
  const C = rig.root.userData.timing;
  const flight = earth ? THO_WIRE.flight : (C.life-C.hit)*CAST.emberFlight;
  const spread = earth ? THO_WIRE.moteSpread : (C.life-C.hit)*CAST.emberSpread;
  rig.uniforms.flight = { value: flight };
  rig.uniforms.spread = { value: spread };
  const vert = `
    uniform float sinceHit, flight, spread;
    attribute vec4 launch;
    varying vec2 q;
    varying float alpha, tint;
    void main(){
      float a=launch.x, k=launch.y;
      vec3 dir=vec3(cos(a),0.,sin(a));
      float f=flight, dt=sinceHit-spread*k;
      float p=sat(dt/f);
      vec3 pos,vel;
      alpha=smoothstep(0.,.06,p)*(1.-smoothstep(.80,1.,p));
      #ifdef EARTH
        float g=${THO_WIRE.gravity.toFixed(5)};
        float speed=.30+.82*launch.z;
        pos=dir*(.53+.38*launch.w+speed*f*p);
        pos.y=.5*g*f*f*p*(1.-p);
        vel=dir*speed+vec3(0.,g*f*(.5-p),0.);
      #else
        float s=.35+1.58*launch.z;
        pos=target*(1.-p)+dir*(.10+s*p);
        pos.y+=(.26+launch.w*1.4)*4.*p*(1.-p);
        vel=dir*s+vec3(0.,(1.-2.*p)*3.,0.);
        if(sinceHit<0.){
          float r=(1.-phase.x)*(.45+launch.z*.55)+.045;
          pos=hand+dir*r+vec3(0.,(k-.5)*r*2.,0.);
          vel=-dir; alpha=phase.x*(1.-phase.y)*.80;
        }
      #endif
      vec4 eye=modelViewMatrix*vec4(pos,1.);
      vec2 axis=(modelViewMatrix*vec4(vel,0.)).xy;
      float speedPx=length(axis);
      axis/=max(speedPx,.001);
      float sz=.022+.039*launch.w;
      q=position.xy; tint=launch.w;
      eye.xy+=sz*(axis*q.y*(1.+speedPx*.48)+vec2(axis.y,-axis.x)*q.x);
      gl_Position=projectionMatrix*eye;
    }`;
  const frag = `
    varying vec2 q;
    varying float alpha,tint;
    void main(){
      float d=gap(), r2=dot(q,q);
      if(d<=0.||alpha<.001||r2>1.) discard;
      float core=exp(-r2*19.);
      float streak=line(q.x,.10)*line(q.y,.65);
      vec3 c=mix(mid,hot,tint)*(.64+core*3.2)+hot*(core+streak);
      gl_FragColor=vec4(c,alpha*smoothstep(0.,.12,d)*sat(exp(-r2*4.)+core+streak));
    }`;
  return rig.mesh(g,vert,frag,5,{defines: earth ? { EARTH: 1 } : {},side:T.FrontSide});
}
