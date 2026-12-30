import * as T from 'three';
import { HUNTER_FX as H, STONE_SLAM as S } from '../timing.js';
import { U } from '../world/air.js';
import { rng } from '../world/noise.js';
import { tonemap } from './kit.js';

// The wolf's jaw leaves two short, hot cuts. The crane pushes a long,
// shallow pressure front ahead of its wings. Both terminate at the locked aim.
function ribbons(wind,low){
  const p=[],ix=[],r=rng(wind?337:918),n=low?14:26;
  for(let k=0;k<(wind?6:3);k++){
    const base=p.length/3,seed=r();
    for(let i=0;i<=n;i++){
      const u=i/n;
      for(let j=0;j<3;j++)p.push(u,j-1,k+seed*.1);
      if(i)for(let j=0;j<2;j++){
        const a=base+i*3+j;ix.push(a-3,a-2,a+1,a-3,a+1,a);
      }
    }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);return g;
}
export function hunterFx(low){
  const group=new T.Group(),records=[null,null];
  const layers=[false,true].map(wind=>{
    const uniforms={...U,source:{value:new T.Vector3()},target:{value:new T.Vector3()},
      phase:{value:0},travel:{value:0},strength:{value:0}};
    const material=new T.ShaderMaterial({uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,
      vertexShader:`
        uniform vec3 source,target;uniform float phase,travel;
        varying float across,along,id;
        void main(){
          float u=position.x,k=floor(position.z),seed=fract(position.z)*10.;
          vec3 ray=target-source;vec2 dir=normalize(ray.xz+vec2(.0001));
          vec2 side=vec2(dir.y,-dir.x);
          vec3 p=mix(source,target,u);
          float arc=sin(u*3.14159265);
          ${wind?`
          float front=clamp(travel-k*.036,0.,1.);
          float theta=(u-.5)*2.05,span=.42+front*.68-k*.038;
          p=mix(source,target,front);
          p.xz+=side*sin(theta)*span-dir*(1.-cos(theta))*(.61+.08*k);
          p.y+=sin(theta*1.7)*(.13+.028*k)+arc*.12;
          float width=(.026+.009*seed)*pow(max(.0,arc),.66);
          p.xz+=dir*position.y*width;p.y+=position.y*width*.64;
          `:`
          float theta=(u-.5)*2.38,spread=.54+.11*k;
          p=target;
          p.xz+=side*(sin(theta)*spread+(k-1.)*.09);
          p.xz-=dir*((1.-cos(theta))*.51+k*.09);
          p.y=target.y+(u-.5)*1.05+(k-1.)*.15+arc*.11;
          float width=(.042+.014*seed)*pow(max(.0,arc),.75);
          p.y+=position.y*width;p.xz+=dir*position.y*width*.43;
          `}
          across=position.y;along=u;id=k;
          gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        }`,
      fragmentShader:`
        uniform sampler2D tNoise;uniform float phase,travel,strength;
        varying float across,along,id;
        void main(){
          float grain=texture2D(tNoise,vec2(along*2.8-phase*.5,id*.13+across*.08)).g;
          float rim=1.-abs(across);
          float fade=smoothstep(0.,.11,along)*(1.-smoothstep(.84,1.,along));
          ${wind?'':`fade*=1.-smoothstep(travel-.10,travel+.045,along);`}
          ${wind?`
          vec3 color=mix(vec3(.17,.28,.32),vec3(.49,.66,.68),rim);
          float a=fade*rim*strength*(.45+.37*grain);
          `:`
          vec3 color=mix(vec3(.48,.054,.009),vec3(1.55,.48,.065),rim*rim);
          float a=fade*rim*strength*(.66+.32*grain);
          `}
          gl_FragColor=vec4(color,a);
          ${tonemap}
        }`});
    const mesh=new T.Mesh(ribbons(wind,low),material);mesh.frustumCulled=false;mesh.renderOrder=6;group.add(mesh);
    return mesh;
  });
  const count=low?18:38,geo=new T.InstancedBufferGeometry(),rand=rng(7137),seeds=new Float32Array(count*4);
  geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  geo.setIndex([0,1,2,0,2,3]);geo.instanceCount=count;
  for(let i=0;i<count;i++)seeds.set([rand(),rand(),rand(),rand()],i*4);
  geo.setAttribute('seed',new T.InstancedBufferAttribute(seeds,4));
  const embersMat=new T.ShaderMaterial({uniforms:{...U,source:{value:new T.Vector3()},target:{value:new T.Vector3()},age:{value:0}},
    transparent:true,depthWrite:false,vertexShader:`
      attribute vec4 seed;uniform vec3 source,target;uniform float age;varying vec2 uvp;varying float fade;
      void main(){
        float t=max(0.,age-seed.w*.10),q=clamp(t/${H.embers},0.,1.);
        vec3 p=mix(source,target,seed.x);
        p.xz+=vec2(seed.y-.5,seed.z-.5)*t*2.3;
        p.y=max(.045,p.y+(seed.z*2.7-.4)*t-${S.gravity*.5}*t*t);
        vec4 v=viewMatrix*vec4(p,1.);
        float size=(.009+.018*seed.y)*(1.-q);
        v.xy+=position.xy*vec2(size,size*1.7);
        gl_Position=projectionMatrix*v;uvp=position.xy;fade=step(0.,age-seed.w*.10)*(1.-q);
      }`,
    fragmentShader:`varying vec2 uvp;varying float fade;void main(){
      float a=max(0.,1.-dot(uvp,uvp))*fade;
      gl_FragColor=vec4(1.2,.29,.035,a);
      ${tonemap}
    }`});
  const embers=new T.Mesh(geo,embersMat);embers.frustumCulled=false;embers.renderOrder=7;group.add(embers);
  function strike(m,aim,t){
    if(m.index<1||m.index>2)return;
    const i=m.index-1,dx=aim.x-m.x,dz=aim.z-m.z,d=Math.hypot(dx,dz)||1;
    records[i]={t,source:new T.Vector3(m.x+dx/d*.34,m.index===1?.95:1.52,m.z+dz/d*.34),
      target:new T.Vector3(aim.x,m.index===1?.76:.15,aim.z)};
  }
  function draw(t,state){
    embers.visible=false;
    for(let i=0;i<2;i++){
      const mesh=layers[i],m=state.mobs[i+1],w=m?.wind,rec=records[i];
      let source,target,phase,strength,travel;
      if(w&&t>=w.hit-H.launch&&t<w.hit){
        const dx=w.x-m.x,dz=w.z-m.z,d=Math.hypot(dx,dz)||1;
        source=new T.Vector3(m.x+dx/d*.34,i===0?.95:1.52,m.z+dz/d*.34);
        target=new T.Vector3(w.x,i===0?.76:.15,w.z);
        phase=(t-w.hit+H.launch)/H.launch;strength=phase;travel=phase;
      }else if(rec&&t>=rec.t&&t-rec.t<(i?H.gust:H.bite)){
        source=rec.source;target=rec.target;
        phase=(t-rec.t)/(i?H.gust:H.bite);strength=(1-phase)**1.35;travel=1.10;
      }
      mesh.visible=!!source;
      if(source){
        const u=mesh.material.uniforms;u.source.value.copy(source);u.target.value.copy(target);
        u.phase.value=phase;u.travel.value=travel;u.strength.value=strength;
      }
    }
    const bite=records[0];
    if(bite&&t>=bite.t&&t-bite.t<H.embers){
      embers.visible=true;embersMat.uniforms.source.value.copy(bite.source);
      embersMat.uniforms.target.value.copy(bite.target);embersMat.uniforms.age.value=t-bite.t;
    }
  }
  function reset(){records.fill(null);for(const m of layers)m.visible=false;embers.visible=false;}
  reset();
  return {group,strike,draw,reset,dispose(){
    for(const m of layers){m.geometry.dispose();m.material.dispose();}geo.dispose();embersMat.dispose();
  }};
}
