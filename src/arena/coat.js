import * as T from 'three';
import {rng} from '../world/noise.js';
import {SURFACE as S} from '../timing.js';
import {tonemap,TAU} from './kit.js';

// The base skin still writes depth in all tiers. A single instanced draw grows
// every shell. A second batch of rooted, tapered fins bridges grazing angles.
const pars=`
  uniform vec4 coat;
  uniform vec3 uEye;
  uniform vec2 moisture;
  attribute vec3 strand;
  varying vec3 comb, tuft;
  varying float depth;
`;
const groom=`
  float h=strand.y;
  #ifdef SHELL
    h=(float(gl_InstanceID)+1.)/coat.x;
  #endif
  vec3 root=position;
  vec3 outward=normalize(N+vec3(.0001));
  float mane=smoothstep(.53,1.12,p.y)*(1.-smoothstep(.5,1.03,p.z));
  float len=mix(.009,.044,mane)*(1.-.45*smoothstep(.6,1.2,p.z));
  if(joint==5.)len=.036;
  if(coat.y>1.5)len=.031-.019*smoothstep(1.48,1.76,p.y);
  float seed=sin(dot(root,vec3(23.,31.,-13.)));
  len*=1.+.157*seed;
  float wet=moisture.x;
  len*=1.-.245*wet;
  vec3 lay=vec3(.12*sign(p.x),-.47+.39*mane,-.98);
  vec3 wind=vec3(.32*sin(time*${TAU/S.drift}+2.7*p.z),-.38-.32*wet,-.32*speed);
  vec3 D=normalize(.83*outward+lay*.73+vec3(.0001));
  vec3 force=wind-D*dot(wind,D);
  vec3 offset=len*(h*D+.5*h*h*force);
  comb=normalize(mat3(modelMatrix)*(D+h*force)+vec3(.00001));
  vec3 viewDir=normalize(uEye-(modelMatrix*vec4(p,1.)).xyz+vec3(.0001));
  #ifndef SHELL
    vec3 edge=normalize(cross(comb,viewDir)+vec3(.0001));
    float facing=1.-smoothstep(.25,.91,abs(dot(viewDir,mat3(modelMatrix)*outward)));
    offset+=edge*mat3(modelMatrix)*strand.x*len*(.14+.11*strand.z)*(.09+facing);
  #endif
  p+=offset;depth=h;tuft=strand;
`;
function material(source,shell,levels,id){
  return new T.ShaderMaterial({
    defines:shell?{SHELL:1}:{},side:T.DoubleSide,
    uniforms:{...source.uniforms,coat:{value:new T.Vector4(levels,id,1,0)}},
    vertexShader:pars+source.vertexShader.replace('vec4 world=modelMatrix',groom+'\nvec4 world=modelMatrix'),
    fragmentShader:`
      uniform vec3 uEye,uSun;
      uniform vec2 moisture;
      uniform vec4 hit,state,coat;
      uniform sampler2D tNoise;
      varying float depth,cavity;
      varying vec3 n,w,obj,comb,tuft;
      varying vec4 c;
      float noise3(vec3 p){
        p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yxz+33.33);
        return fract((p.x+p.y)*p.z);
      }
      void main(){
        vec3 v=normalize(uEye-w+vec3(.00001)),N=normalize(n+vec3(.0001));
        vec3 root=obj*vec3(167.,145.,135.);
        float hue=noise3(floor(root*.21));
        float seed=noise3(floor(root));
        if(seed<state.w||hue>coat.z)discard;
        #ifdef SHELL
          // Per-cell heights and tapered cross sections are fixed in bind space.
          vec3 q=fract(root)-.5;
          if(seed<.15+.74*depth||dot(q,q)>.50-.29*depth)discard;
        #else
          if(abs(tuft.x)>1.-.95*depth)discard;
          seed=tuft.z;
        #endif
        float occl=(.56+.44*depth)*cavity;
        float ndl=clamp(.51+.49*dot(N,uSun),.0,1.);
        vec3 H=normalize(uSun+v+vec3(.0001)),T=normalize(comb+vec3(.0001));
        float k=dot(T,H);
        float lobe=pow(max(.0001,1.-k*k),13.+11.*moisture.x);
        float rim=1.-clamp(abs(dot(N,v)),.0,1.);
        vec3 col=c.rgb*mix(vec3(.19,.27,.39),vec3(1.11,1.13,1.17),ndl);
        col*=occl*(.84+.38*seed+.33*hue)*(1.-moisture.x*.33);
        col+=vec3(1.,.84,.64)*(.084+.12*moisture.x)*lobe*ndl*occl;
        col+=mix(c.rgb,vec3(.93,.63,.32),.18)*rim*rim*depth*(.25+.45*ndl);
        float gild=pow(max(.001,dot(N,normalize(vec3(-.67,.15,.78)))),3.);
        col+=vec3(.22,.102,.047)*gild*(.24+.76*depth)*rim;
        col+=state.x*vec3(.58,.14,.03)*seed+state.z*vec3(.09,.024,.18)*(.25+.75*seed);
        col=mix(col,vec3(.19,.65,.93)*(.53+ndl),hit.x*.83);
        col+=hit.y*hit.y*vec3(.28,.112,.041)*(.22+.78*seed);
        gl_FragColor=vec4(col,1.);
        ${tonemap}
      }`
  });
}

export function coat(mesh,id,low,high){
  const g=mesh.geometry,attr=g.attributes,indices=g.index.array;
  const shells=new T.InstancedBufferGeometry(),fins=new T.BufferGeometry();
  const rand=rng(507+id),tri=[],hairs={};
  const max=low?8:high?24:16;
  for(const name of Object.keys(attr)){shells.setAttribute(name,attr[name]);hairs[name]=[];}
  const extras=[],finIx=[];
  const eligible=new Set((id===1?['4c2823','743321','402021','492728','692c1b','72331d','6c2817','562820','301b1c',
    ...(!low?['65251a','82391e','592822','914624','51221b','984123','a3431b']:[])]:['1a3446','c2d5cd']).map(hex=>Math.fround(new T.Color('#'+hex).r)));
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],c=indices[i+2],joint=attr.joint.getX(a);
    if(!eligible.has(attr.paint.getX(a))||attr.paint.getW(a)>0)continue;
    if(id===2&&joint>=3)continue;
    tri.push(a,b,c);
    if(rand()>(low?.39:id===1?.85:1))continue;
    const u=rand(),v=rand()*(1-u),f=extras.length/3,s=rand();
    for(const [x,y] of [[-1,0],[1,0],[0,.84+.56*s]]){
      for(const name of Object.keys(attr)){
        const src=attr[name],n=src.itemSize,w=src.array;
        for(let k=0;k<n;k++)hairs[name].push(name==='joint'?joint:w[a*n+k]*u+w[b*n+k]*v+w[c*n+k]*(1-u-v));
      }
      extras.push(x,y,s);
    }
    finIx.push(f,f+1,f+2);
  }
  for(const name of Object.keys(attr))fins.setAttribute(name,new T.Float32BufferAttribute(hairs[name],attr[name].itemSize));
  fins.setAttribute('strand',new T.Float32BufferAttribute(extras,3));fins.setIndex(finIx);
  shells.setAttribute('strand',new T.BufferAttribute(new Float32Array(attr.position.count*3),3));
  shells.setIndex(tri);shells.instanceCount=max;
  const pos=new T.Vector3();
  for(const geo of [shells,fins]){
    const shell=geo===shells;
    const m=material(mesh.material,shell,max,id),o=new T.Mesh(geo,m);
    o.name=shell?'coat-shell':'coat-fin';o.frustumCulled=false;
    o.onBeforeRender=(r,scene,camera)=>{
      const d=pos.setFromMatrixPosition(mesh.matrixWorld).distanceTo(camera.position);
      const n=Math.min(max,d<4?24:d<7?16:8);
      if(shell){geo.instanceCount=d>18?0:n;m.uniforms.coat.value.x=n;}
      m.uniforms.coat.value.z=Math.min(1,Math.max(0,(18-d)/6));
    };
    mesh.add(o);
  }
}
