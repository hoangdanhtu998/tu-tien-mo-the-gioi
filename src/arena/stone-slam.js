import * as T from 'three';
import { STONE_SLAM as S } from '../timing.js';
import { U } from '../world/air.js';
import { rng } from '../world/noise.js';
import { tonemap } from './kit.js';

// A directional fracture in the ground, ballistic chips, and a low dust plume.
// Everything is evaluated from the strike time. There is no independent clock.
function fractureGeometry(){
  const random=rng(73261),pos=[],color=[],progress=[],idx=[];
  const dark=new T.Color('#29231e'),lip=new T.Color('#75644f'),edge=new T.Color('#514638');
  function strip(points,width,start,end){
    const base=pos.length/3;
    for(let j=0;j<points.length;j++){
      const p=points[j],a=points[Math.max(0,j-1)],b=points[Math.min(points.length-1,j+1)];
      const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1;
      const nx=dz/len,nz=-dx/len,u=j/(points.length-1);
      const w=width*(.22+.78*(1-u))*(.78+.4*random());
      // The trench is dark, with a broken lip on one side.
      for(const [side,y,c] of [[-1.65,.003,edge],[-.59,.004,dark],[.42,.004,dark],[1.12,.010,lip],[1.8,.003,edge]]){
        pos.push(p[0]+nx*w*side,y,p[1]+nz*w*side);
        color.push(c.r,c.g,c.b);progress.push(start+(end-start)*u);
      }
      if(j)for(let k=0;k<4;k++){
        const q=base+j*5+k;idx.push(q-5,q-4,q+1,q-5,q+1,q);
      }
    }
  }
  for(const [angle,reach] of [[-1.17,1.58],[-.48,2.54],[.26,2.90],[1.02,1.34]]){
    const points=[[Math.sin(angle)*.08,Math.cos(angle)*.08]];
    let drift=0;
    for(let j=1;j<=9;j++){
      const u=j/9;drift+=(random()-.5)*.27;
      const a=angle+drift+(random()-.5)*.18,r=reach*u;
      points.push([Math.sin(a)*r,Math.cos(a)*r]);
    }
    strip(points,.012+random()*.014,0,1);
    for(const j of [3,6]){
      const p=points[j],a=angle+(random()>.5?1:-1)*(.42+random()*.37),r=.25+random()*.56;
      strip([p,[p[0]+Math.sin(a)*r*.48,p[1]+Math.cos(a)*r*.48],
        [p[0]+Math.sin(a+.13)*r,p[1]+Math.cos(a+.13)*r]],.011,j/9,Math.min(1,j/9+.27));
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('paint',new T.Float32BufferAttribute(color,3));
  g.setAttribute('progress',new T.Float32BufferAttribute(progress,1));g.setIndex(idx);
  return g;
}
function chipGeometry(){
  // Asymmetric, thin split shale.
  const p=[-.9,-.4,-.66,.72,-.49,-.48,.83,-.35,.58,-.65,-.32,.88,
    -.55,.47,-.47,.59,.69,-.28,.45,.32,.62,-.48,.24,.65];
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setIndex([0,2,1,0,3,2,0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7,4,5,6,4,6,7]);
  const flat=g.toNonIndexed();flat.computeVertexNormals();return flat;
}
export function stoneSlam(low){
  const group=new T.Group(),random=rng(94821),fracture=fractureGeometry();
  const crackMat=new T.ShaderMaterial({uniforms:{...U,amount:{value:0},alpha:{value:0}},
    side:T.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec3 paint;attribute float progress;varying vec3 c,w;varying float u;
      void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;c=paint;u=progress;
        gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`
      uniform sampler2D tNoise;uniform float amount,alpha;varying vec3 c,w;varying float u;
      void main(){
        float reveal=1.-smoothstep(amount-.06,amount+.015,u);
        float grit=texture2D(tNoise,w.xz*2.4).g;
        gl_FragColor=vec4(c*(.78+.42*grit),alpha*reveal);
        ${tonemap}
      }`});
  const cracks=new T.Mesh(fracture,crackMat);cracks.renderOrder=2;group.add(cracks);
  const n=low?16:34,shards=new T.InstancedMesh(chipGeometry(),
    new T.MeshStandardMaterial({roughness:.94,metalness:0,flatShading:true}),n);
  shards.frustumCulled=false;shards.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(shards);
  const seeds=Array.from({length:n},(_,i)=>{
    const a=-1.37+random()*2.74,up=1.75+random()*3.45;
    return {dx:Math.sin(a),dz:Math.cos(a),v:1.0+random()*3.8,up,
      size:.021+random()**1.8*.085,spin:random()*13,seed:random(),delay:random()*.045};
  });
  const tint=new T.Color(),o=new T.Object3D();
  seeds.forEach((s,i)=>shards.setColorAt(i,tint.set(['#605448','#817361','#48443e','#736252'][i%4])));
  const count=low?22:48,g=new T.InstancedBufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  g.setIndex([0,1,2,0,2,3]);g.instanceCount=count;
  const particle=new Float32Array(count*4);
  for(let i=0;i<count;i++)particle.set([-1.45+random()*2.9,random(),random(),random()],i*4);
  g.setAttribute('seed',new T.InstancedBufferAttribute(particle,4));
  const dustMat=new T.ShaderMaterial({uniforms:{...U,origin:{value:new T.Vector4()},age:{value:0}},
    transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec4 seed;uniform vec4 origin;uniform float age;varying vec2 uvp;varying float fade,noiseSeed;
      void main(){
        float t=age-seed.w*.14;
        float q=clamp(t/${S.dust},0.,1.);
        float a=seed.x+origin.w;
        vec2 dir=vec2(sin(a),cos(a));
        float distance=(.28+seed.y*1.8)*(1.-exp(-3.1*max(0.,t)));
        vec2 xz=origin.xy+dir*distance;
        float y=.08+seed.z*.29*sin(q*3.14159);
        vec4 p=viewMatrix*vec4(xz.x,y,xz.y,1.);
        float size=(.14+q*(.42+seed.y*.49))*(1.+seed.z*.32);
        p.xy+=position.xy*size*vec2(1.,.53);
        gl_Position=projectionMatrix*p;uvp=position.xy;noiseSeed=seed.z;
        fade=step(0.,t)*sin(min(1.,q)*3.14159)*(.19+.10*seed.y);
      }`,
    fragmentShader:`
      uniform sampler2D tNoise;varying vec2 uvp;varying float fade,noiseSeed;
      void main(){float r=dot(uvp,uvp);if(r>=1.)discard;
        float cloud=texture2D(tNoise,uvp*.19+noiseSeed).r;
        float fine=texture2D(tNoise,uvp*.61+noiseSeed).g;
        float a=pow(1.-r,2.)*smoothstep(.22,.72,cloud*.7+fine*.3)*fade;
        gl_FragColor=vec4(vec3(.29,.235,.17)*(.75+.4*cloud),a);
        ${tonemap}
      }`});
  const dust=new T.Mesh(g,dustMat);dust.frustumCulled=false;dust.renderOrder=5;group.add(dust);
  let hit=null;
  function strike(m,aim,t){
    hit={x:aim.x,z:aim.z,t,angle:Math.atan2(aim.x-m.x,aim.z-m.z)};
  }
  function draw(t,state){
    const m=state.mobs[0],wind=m?.wind;
    const gathering=wind?Math.max(0,Math.min(1,(t-wind.t)/(wind.hit-wind.t))):0;
    const age=hit?t-hit.t:Infinity;
    const preview=!!wind&&gathering>1-S.gather;
    const active=age>=0&&age<S.marks;
    cracks.visible=active||preview;
    shards.visible=age>=0&&age<S.flight;dust.visible=age>=0&&age<S.dust+.14;
    if(cracks.visible){
      const x=active?hit.x:wind.x,z=active?hit.z:wind.z,a=active?hit.angle:Math.atan2(wind.x-m.x,wind.z-m.z);
      cracks.position.set(x,0,z);cracks.rotation.y=a;
      crackMat.uniforms.amount.value=active?Math.min(1,age/S.cracks):.11*(gathering-(1-S.gather))/S.gather;
      crackMat.uniforms.alpha.value=active?Math.max(0,Math.min(1,(S.marks-age)/(.4*S.marks))):.45;
    }
    if(shards.visible){
      const ca=Math.cos(hit.angle),sa=Math.sin(hit.angle);
      seeds.forEach((s,i)=>{
        const dt=Math.max(0,age-s.delay),land=2*s.up/S.gravity;
        const bounce=Math.max(0,dt-land),y=dt<land?s.up*dt-.5*S.gravity*dt*dt:
          Math.max(0,s.up*.23*bounce-.5*S.gravity*bounce*bounce);
        const travel=Math.min(dt,land)+Math.min(bounce,.32)*.32;
        const x=s.dx*s.v*travel,z=s.dz*s.v*travel;
        const fade=Math.max(.001,Math.min(1,(S.flight-age)/(.28*S.flight)));
        o.position.set(hit.x+x*ca+z*sa,.043+y,hit.z+z*ca-x*sa);
        o.rotation.set(s.spin+dt*s.spin,s.seed*6+dt*4,dt*s.spin*.65);
        o.scale.set(s.size*fade,s.size*.56*fade,s.size*1.4*fade);o.updateMatrix();shards.setMatrixAt(i,o.matrix);
      });
      shards.instanceMatrix.needsUpdate=true;
    }
    if(dust.visible){dustMat.uniforms.origin.value.set(hit.x,hit.z,0,hit.angle);dustMat.uniforms.age.value=age;}
  }
  function reset(){hit=null;cracks.visible=shards.visible=dust.visible=false;}
  reset();
  return {group,strike,draw,reset,dispose(){
    fracture.dispose();crackMat.dispose();shards.geometry.dispose();shards.material.dispose();g.dispose();dustMat.dispose();
  }};
}
