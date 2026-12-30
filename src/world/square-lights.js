// Silk lanterns, ties and scattered leaves. One local batch, no texture files.
import * as T from 'three';
import {vows} from './vows.js';
import { U } from './air.js';
import { WIND_PERIOD,MIST_DRIFT } from '../timing.js';
import { getSites } from './terrain-height.js';
import { rng } from './noise.js';

export function makeSquareLights(low=false) {
  const site=getSites().pads.find(s=>s.id==='square');
  const lamps=[];
  const p=[], data=[], ix=[], random=rng(741);
  const vertex=(x,y,z,material,u,v,drop=0)=>{
    p.push(x,y,z); data.push(material,u,v,drop);
    return p.length/3-1;
  };
  function strip(n,m,fn) {
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++) {
      const b=fn(i/n,j/m);
      if(i&&j)ix.push(b-m-2,b-m-1,b,b-m-2,b,b-1);
    }
  }
  function lantern(x,y,z,r,cord) {
    lamps.push(x,y-cord-1.23*r,z,random());
    const section=(y0,y1,w0,w1,kind,steps=1)=>{
      strip(steps,12,(v,u)=>{
        const w=r*(w0+(w1-w0)*v+(kind===2?.37*Math.sin(Math.PI*v):0));
        const drop=cord+r*(y0+(y1-y0)*v);
        return vertex(x+w*Math.cos(u*Math.PI*2),y-drop,z+w*Math.sin(u*Math.PI*2),kind,u,v,drop);
      });
    };
    section(-cord/r,0,.045,.045,0);
    section(0,.22,.48,.73,1);
    section(.22,2.30,.63,.63,2,6);
    section(2.3,2.54,.7,.39,1);
    section(2.54,2.95,.046,.079,1);
    section(2.95,3.71,.052,.14,3);
  }
  for(const [x,y,z,lift,sag] of [[-5.6,2.45,-6.48,0,.51],[6,2.88,6,0,.58],[-9.4,1.88,5.6,2.36,.91],[-9.4,1.88,-3.2,1.94,.81]]){
    if(lift)strip(1,6,(u,v)=>vertex(x+.044*Math.cos(6.283*v),y+lift*u,z+.044*Math.sin(6.283*v),0,u,v));
    const rope=t=>5.37+(y+lift-5.37)*t-4*sag*t*(1-t);
    strip(20,4,(t,u)=>vertex(x*t+.014*Math.cos(6.283*u),rope(t)+.013*Math.sin(6.283*u),z*t,0,t,u));
    for(let i=0;i<5;i++){
      const t=.194+i*.151;
      lantern(x*t,rope(t),z*t,.123+.118*random(),.10+random()*.31);
    }
  }
  // Red prayer ribbons tied high to the trunk. Tiny brass weights catch the light.
  const knotY=a=>3.25+.12*Math.cos(a*3);
  strip(48,2,(u,v)=>{
    const a=u*2*Math.PI;
    return vertex(.92*Math.cos(a),knotY(a)+v*.058,.92*Math.sin(a),1,u,v);
  });
  for(let i=0;i<15;i++){
    const a=i*2.4,h=knotY(a)+.016,l=.32+random()*.96;
    strip(7,1,(u,v)=>vertex(.91*Math.cos(a)+.085*(v-.5)*Math.sin(a),h-u*l,
      .91*Math.sin(a)-.085*(v-.5)*Math.cos(a),3,v,u,u*l));
  }
  for(let i=0;i<224;i++){
    const a=random()*6.283,r=2.4+random()**2*8.15,b=random()*6.283,w=.036+.063*random(),kind=4+random();
    strip(2,1,(u,v)=>{
      const f=(u-.5)*w*2,g=(v-.5)*w*(1-Math.abs(2*u-1)*.93);
      return vertex(r*Math.cos(a)+f*Math.cos(b)-g*Math.sin(b),.11+.012*u,r*Math.sin(a)+f*Math.sin(b)+g*Math.cos(b),kind,u,v);
    });
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('silk',new T.Float32BufferAttribute(data,4));geo.setIndex(ix);
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide, uniforms:{uNight:U.uNight,uTime:U.uTime,tNoise:U.tNoise},
    vertexShader:`
      uniform float uTime;
      attribute vec4 silk; varying vec3 v;
      void main(){
        vec3 p=position;v=silk.xyz;
        float a=uTime*${(Math.PI*2/WIND_PERIOD).toFixed(5)}+p.x*.52+p.z*.30;
        p.xz+=vec2(.089*sin(a),.065*cos(a*.84))*silk.w;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec3 v;uniform float uNight;uniform sampler2D tNoise;
      void main(){
        vec3 c=vec3(.041,.014,.007);
        if(v.x>3.5)c=mix(vec3(.063,.048,.014),vec3(.41,.105,.016),fract(v.x))*(1.-uNight*.76);
        else if(v.x>2.5)c=vec3(.51,.021,.008)*(.48+v.y*.68);
        else if(v.x>1.5){
          float rib=.76+.24*abs(sin(37.699*v.y));
          float band=1.-smoothstep(.03,.13,abs(v.z-.50));
          float warm=sin(3.141593*v.z);
          float grain=texture2D(tNoise,vec2(v.y*1.9,v.z*.8)).g;
          float paper=.71+grain*.27+.08*cos(84.*v.z);
          float bamboo=smoothstep(.93,.98,cos(75.398*v.y));
          float seal=abs(abs(fract(v.y*4.)-.5)+abs(v.z-.5)*1.22-.251);
          paper*=1.-.35*bamboo-.41*(1.-smoothstep(.014,.033,seal));
          paper*=1.-.53*step(.433,abs(v.z-.5));
          c=mix(vec3(.22,.004,.001),vec3(1.39,.303,.028),warm*warm)*rib*paper;
          c+=vec3(.48,.19,.021)*band*.18;
        }else if(v.x>.5)c=mix(vec3(.053,.014,.005),vec3(.59,.245,.044),step(.64,v.z));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const lights=new T.Group();
  const shrine=vows(low);lights.userData.shrine=shrine;
  lights.add(new T.Mesh(geo,mat),shrine);
  // Very restrained volumetric-looking lantern shafts. Two crossed tapered
  // planes per lantern keep the silhouette legible from a moving camera while
  // sharing a single draw call. Existing world uniforms drive all animation.
  const shaft=new T.InstancedBufferGeometry();
  shaft.setAttribute('position',new T.Float32BufferAttribute([-1,0,0, 1,0,0, 1,1,0, -1,1,0],3));
  shaft.setIndex([0,1,2,0,2,3]);
  const beamData=[],beamCross=[];
  for(let i=0;i<lamps.length;i+=4){
    const x=lamps[i], top=lamps[i+1], z=lamps[i+2], height=Math.max(.7,top-.18);
    for(let cross=0;cross<2;cross++){
      beamData.push(x,.15,z,height);
      beamCross.push((i/4)*2+cross);
    }
  }
  shaft.instanceCount=beamCross.length;
  shaft.setAttribute('beam',new T.InstancedBufferAttribute(new Float32Array(beamData),4));
  shaft.setAttribute('beamCross',new T.InstancedBufferAttribute(new Float32Array(beamCross),1));
  const shafts=new T.Mesh(shaft,new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    uniforms:{uNight:U.uNight,uMist:U.uMist,uRain:U.uRain,uTime:U.uTime,tNoise:U.tNoise},
    vertexShader:`
      attribute vec4 beam; attribute float beamCross;
      uniform float uTime; varying vec2 vUv; varying vec3 vWorld;
      void main(){
        float h=beam.w;
        float phase=uTime*${(Math.PI*2/WIND_PERIOD).toFixed(5)}+beam.x*.52+beam.z*.3;
        float angle=beamCross*1.5707963;
        vec2 axis=vec2(cos(angle),sin(angle));
        float taper=mix(.74,.19,position.y);
        float sway=sin(phase)*.036*position.y;
        vec3 p=vec3(beam.x+axis.x*(position.x*taper+sway),beam.y+h*position.y,
                    beam.z+axis.y*(position.x*taper+sway));
        vUv=position.xy;vWorld=p;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform float uNight,uMist,uRain,uTime;uniform sampler2D tNoise;
      varying vec2 vUv;varying vec3 vWorld;
      void main(){
        float edge=pow(max(0.,1.-abs(vUv.x)),2.6);
        float cap=smoothstep(0.,.11,vUv.y)*(1.-smoothstep(.83,1.,vUv.y));
        float n=texture2D(tNoise,vWorld.xz*.31+vec2(.006,-.004)*uTime*${MIST_DRIFT}).g;
        float broken=.62+.38*smoothstep(.2,.82,n);
        float atmosphere=clamp(uMist*.64+uRain*.32,0.,.66);
        float night=smoothstep(.1,.56,uNight);
        float a=edge*cap*broken*atmosphere*night*.105;
        if(a<.003)discard;
        vec3 col=mix(vec3(.41,.22,.10),vec3(.88,.49,.20),n);
        gl_FragColor=vec4(col,a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  shafts.frustumCulled=false;
  lights.add(shafts);
  lights.userData.shafts=shafts;
  // Project a virtual image of each lamp onto the wet paving. Its base moves
  // with the eye and the broken highlights are stable in world space.
  const mirror=new T.InstancedBufferGeometry();
  mirror.setAttribute('position',new T.Float32BufferAttribute([-1,0,-1, 1,0,-1, 1,0,1, -1,0,1],3));
  mirror.setIndex([0,1,2,0,2,3]); mirror.instanceCount=lamps.length/4;
  mirror.setAttribute('lamp',new T.InstancedBufferAttribute(new Float32Array(lamps),4));
  const sheen=new T.Mesh(mirror,new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,blending:T.AdditiveBlending,
    uniforms:{uRain:U.uRain,tNoise:U.tNoise},
    vertexShader:`
      attribute vec4 lamp;
      varying vec2 q,plane;
      void main(){
        vec3 eye=cameraPosition-modelMatrix[3].xyz;
        vec2 dir=normalize(lamp.xz-eye.xz+vec2(.00001));
        vec2 anchor=mix(eye.xz,lamp.xz,clamp((eye.y-.1)/max(.01,eye.y+lamp.y-.2),0.,1.));
        q=position.xz;
        plane=anchor+vec2(-dir.y,dir.x)*q.x*.35+dir*q.y*(.91+lamp.w*.42);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(plane.x,.113,plane.y,1.);
      }`,
    fragmentShader:`
      uniform float uRain;
      uniform sampler2D tNoise;
      varying vec2 q,plane;
      void main(){
        if(length(plane)>10.8)discard;
        float n=texture2D(tNoise,plane*vec2(.93,.25)).g;
        vec2 v=q+vec2((n-.5)*.7,0.);
        float a=exp(-dot(v,v)*4.6)*smoothstep(.36,.64,n)*uRain;
        gl_FragColor=vec4(1.,.37,.062,a*.67);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  sheen.frustumCulled=false;
  lights.add(sheen);
  lights.userData.reflection=sheen;
  lights.position.set(site.x,site.y,site.z);
  return lights;
}
