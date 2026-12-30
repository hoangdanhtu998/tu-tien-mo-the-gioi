import * as T from 'three';
import {ARENA as A} from '../timing.js';
import {U} from '../world/air.js';
import {rng} from '../world/noise.js';
import {TAU,tonemap} from './kit.js';

// One reusable draw. Each plume samples age analytically. Storms damp fine dust,
// leaving a smaller fan of drops close to the point of contact.
export function makeImpact(low){
  const n=low?36:112,g=new T.InstancedBufferGeometry(),rand=rng(947);
  const count=4,bursts=[],seeds=new Float32Array(n*4*count);
  for(let i=0;i<count;i++){
    bursts.push(new T.Vector4(0,0,-100,0));
    for(let j=0;j<n;j++)seeds.set([TAU*(j+rand())/n,rand(),rand(),i],4*(i*n+j));
  }
  g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  g.setIndex([0,1,2,0,2,3]);g.instanceCount=count*n;
  g.setAttribute('seed',new T.InstancedBufferAttribute(seeds,4));
  const material=new T.ShaderMaterial({uniforms:{...U,bursts:{value:bursts}},transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec4 seed;uniform float uTime,uRain;uniform vec4 bursts[4];
      varying vec2 st; varying vec3 data;
      void main(){
        vec4 hit=bursts[int(seed.w)];
        float t=uTime-hit.z;
        float q=clamp(t/${A.fxTrail}*(1.+seed.z*.6),0.,1.);
        if(t<0.||q>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
        vec2 dir=vec2(cos(seed.x),sin(seed.x));
        float jet=step(.61,seed.y);
        float u=1.-pow(1.-q,3.);
        vec2 xz=hit.xy+dir*(.24+u*(.6+seed.z*2.7)*hit.w);
        float y=.046+q*(.12+seed.y*.51)*(1.-.71*uRain)+jet*max(.0,t*(seed.z*4.6-${(A.gravity*.5).toFixed(1)}*t));
        vec4 p=viewMatrix*vec4(xz.x,y,xz.y,1.);
        float radius=(.091+(.16+.48*seed.z)*u)*(.56+.63*hit.w);
        vec2 size=mix(radius*vec2(1.,.68),vec2(.022,.088),jet);
        p.xy+=position.xy*size;
        gl_Position=projectionMatrix*p;
        st=position.xy;
        data=vec3(q,seed.x,jet);
      }`,
    fragmentShader:`
      varying vec2 st;varying vec3 data;uniform sampler2D tNoise;uniform float uRain;
      void main(){
        float r=dot(st,st);if(r>=1.)discard;
        float d=texture2D(tNoise,st*.27+.04*data.x+data.y).r;
        float a=(1.-r)*(1.-r)*(1.-data.x)*smoothstep(.0,.09,data.x);
        vec3 haze=mix(vec3(.46,.33,.215),vec3(.44,.53,.6),uRain);
        gl_FragColor=vec4(mix(haze,mix(vec3(1.85,1.38,.62),vec3(.92,1.58,2.05),uRain),data.z),a*mix((.44-.27*uRain)*smoothstep(.22,.76,d),1.0,data.z));
        ${tonemap}
      }`});
  const mesh=new T.Mesh(g,material);
  mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=4;
  let cursor=0,last=-100;
  return {mesh,emit(p,t,s){bursts[cursor++%count].set(p.x,p.z,t,s);last=t;},
    draw(t){mesh.visible=t-last<A.fxTrail;},reset(){cursor=0;last=-100;for(const b of bursts)b.z=-100;},
    dispose(){g.dispose();material.dispose();}};
}
