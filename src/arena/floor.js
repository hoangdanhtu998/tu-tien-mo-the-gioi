import * as T from 'three';
import { ARENA as A,RAIN,EVADE } from '../timing.js';
import { U } from '../world/air.js';
import { TAU,tonemap } from './kit.js';
import { RING } from './rules.js';
import { B } from '../player/bones.js';
import {castShadow} from './shadows.js';

// Hand-shaped brass inlays baked into one mask. The stone joints still run
// across the design. Roughness is driven by a separate world-space texture.
function inlay(s){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=s;
  const g=canvas.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,s,s);
  g.translate(s/2,s/2);g.scale(s/1024,s/1024);g.strokeStyle='#fff';g.fillStyle='#fff';
  const ring=(r,w)=>{g.beginPath();g.lineWidth=w;g.arc(0,0,r,0,TAU);g.stroke();};
  for(const [r,w] of [[33,3],[44,1],[145,1],[153,3],[170,1],[354,1],[363,2],[379,1],[452,3],[458,1],[485,4],[493,1]])ring(r,w);
  for(let i=0;i<16;i++){
    g.rotate(TAU/16);g.lineWidth=1.7;
    for(const sign of [-1,1]){
      g.save();g.scale(sign,1);
      g.beginPath();g.moveTo(0,41);g.bezierCurveTo(17,76,22,75,0,132);g.stroke();
      g.beginPath();g.moveTo(4,179);g.bezierCurveTo(52,207,49,243,16,275);g.lineTo(0,335);g.stroke();
      g.beginPath();g.moveTo(13,190);g.bezierCurveTo(89,249,20,253,6,313);g.stroke();
      g.beginPath();g.moveTo(1,399);g.lineTo(19,416);g.lineTo(1,435);g.stroke();
      g.beginPath();g.moveTo(6,416);g.lineTo(43,417);g.lineTo(51,411);g.lineTo(71,411);g.stroke();
      g.restore();
    }
    g.beginPath();g.moveTo(0,207);g.lineTo(7,235);g.lineTo(0,279);g.lineTo(-7,235);g.fill();
    for(let k=0;k<3;k++){
      const y=383+14*k;
      g.fillRect(64,y,16,3);g.fillRect(80+(i>>k&1)*7,y,16,3);
    }
  }
  for(let i=0;i<192;i++){g.rotate(TAU/192);g.fillRect(-1,466,2,i%4?7:15);g.fillRect(-.65,368,1.3,6);}
  const tex=new T.CanvasTexture(canvas);tex.anisotropy=4;return tex;
}
export function makeFloor(low){
  const stride=[new T.Vector4(),new T.Vector4()];
  const shadows=Array.from({length:4},()=>new T.Vector4());
  const soles=[new T.Vector3(),new T.Vector3()];
  const attacks=Array.from({length:3},()=>new T.Vector4());
  const waves=Array.from({length:7},()=>new T.Vector4(0,0,-99,0));
  const scrapes=Array.from({length:8},()=>new T.Vector4(0,0,-99,0));
  const mark=new T.Vector4(0,0,-50,0);
  const ink=new T.Color(),angle=new T.Vector4(),tint=new T.Color();
  let cursor=0,lastStep=0,skimCursor=0,skimTime=-Infinity,skimAngle=0;
  const mat=new T.ShaderMaterial({
    defines:low?{}:{SUN_MAP:1},
    uniforms:{...U,soles:{value:soles},design:{value:inlay(low?1024:2048)},shadows:{value:shadows},stride:{value:stride},alerts:{value:attacks},
      waves:{value:waves},scrapes:{value:scrapes},mark:{value:mark},ink:{value:ink},angle:{value:angle},tint:{value:tint}},
    vertexShader:`varying vec3 pos;void main(){pos=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader:`
    uniform sampler2D design,tNoise,tBump;
    uniform vec4 flare;
    #ifdef SUN_MAP
      uniform sampler2D sunDepth;
      uniform mat4 sunMatrix;
      uniform float texel;
    #endif
    uniform vec3 uEye,ink,tint;
    uniform vec3 soles[2];
    uniform float uRain,uTime;
    uniform vec4 stride[2],shadows[4],alerts[3],waves[7],scrapes[8],mark,angle;
    varying vec3 pos;
    float line(float x,float w){return 1.-smoothstep(.0,w,abs(x));}
    void main(){
      vec2 p=pos.xz;
      float r=length(p);
      vec4 n=texture2D(tNoise,p*.089),d=texture2D(tNoise,p*.39),fine=texture2D(tNoise,p*1.39);
      vec2 tile=p*vec2(.56,.97);tile.x+=fract(floor(tile.y)*.382)*.87;
      vec2 key=floor(tile),local=fract(tile);
      float h=fract(sin(dot(key,vec2(2.54,8.33)))*839.343);
      vec2 edge=min(local,1.-local)*vec2(1.786,1.031);
      float joint=min(edge.x,edge.y)+.016*(fine.g-.6)+.019*min(d.b-.26,0.);
      float seam=smoothstep(.002,.012+min(fwidth(joint)*.62,.015),joint);
      float inlay=texture2D(design,p/22.4+.5).r;
      float scratch=texture2D(tNoise,p*vec2(.69,5.32)).b;
      float tones=.54+.28*h+.47*(d.r-.5)+.39*(fine.g-.5)+.41*(n.g-.5);
      vec3 stone=mix(vec3(.057,.082,.105),vec3(.187,.207,.217),smoothstep(.1,.91,n.r+.23*h));
      stone=mix(stone,vec3(.038,.068,.075),.52*smoothstep(7.68,7.84,r)*(1.-smoothstep(8.2,8.4,r)));
      stone*=tones*(.8+.2*smoothstep(.0,.12,d.b+.04*n.g));
      stone+=.045*line(joint-.014,.009)*(.25+fine.r);
      vec2 bump=texture2D(tBump,p*.48).xy-.5;
      float chips=(1.-smoothstep(.0,.032,d.b))*smoothstep(.46,.81,fine.r);
      float vein=abs(fract(n.r*4.35+.82*d.r+.21*fine.r)-.5);
      stone*=.79+.24*fine.r+.058*line(vein,.049)-.23*chips;
      stone*=1.-.54*(1.-seam)*smoothstep(.5,.9,fine.g);
      float wet=(.16+.84*uRain)*smoothstep(.34,.74,.69*n.r+.21*d.r+.16*fine.r+.22*uRain);
      vec3 v=normalize(uEye-pos), l=normalize(vec3(-.4,.36,.9));
      float friction=.21+.46*d.g;
      vec2 chipped=sign(local-.5)*(1.-smoothstep(vec2(.0),vec2(.042),edge))*(.32+.52*fine.g);
      vec3 norm=normalize(vec3(bump.x*friction+chipped.x,1.,bump.y*friction+chipped.y));
      vec3 refl=reflect(-v,norm);
      float glaze=pow(max(dot(refl,l),0.),mix(28.,86.,wet));
      float rim=pow(max(0.,1.-v.y),4.);
      // Wear from foot traffic exposes slate in the central lanes; weathered olive-slate moss (non-neon)
      float patina=smoothstep(.24,.72,.6*n.g+.3*d.r+.26*scratch);
      float metal=inlay*mix(.32,.98,smoothstep(5.8,8.4,r))*(.38+.62*patina);
      stone=mix(stone,stone*vec3(.38,.48,.34),.48*smoothstep(.50,.76,n.g)*smoothstep(4.8,9.8,r));
      vec3 c=mix(stone,vec3(.48,.32,.135)*(.38+.78*d.r+.32*h+.92*glaze+.35*rim),metal);
      c*=.44+.56*seam;
      c*=.66+.30*seam+.14*texture2D(tNoise,p*.16).a;
      c*=mix(.70,1.18,smoothstep(-.6,.3,norm.z*3.+.24));
      c*=1.-.54*wet;
      c+=seam*(vec3(.33,.48,.65)*(.08+rim*.32)+vec3(.95,.82,.64)*glaze*.82)*wet;
      if(uRain>.01){
        vec2 a=p*2.2;float seed=fract(dot(floor(a),vec2(.1284,.7156)));
        float f=fract(uTime/${RAIN.ripple}+seed*23.);
        c+=vec3(.12,.2,.24)*line(length(fract(a)-.5)-f*.42,.043)*(1.-f)*wet;
      }
      vec2 projected=p+vec2(.6,-1.)*.82;
      float canopy=texture2D(tNoise,projected*.048).r;
      float shade=smoothstep(.29,.68,canopy+.25*(d.g-.5));
      vec3 cool=vec3(.37,.49,.67), warm=vec3(.81,.92,1.04);
      c*=mix(cool,warm,shade*.7+.27*smoothstep(-6.,3.,p.y));
      vec2 toLight=(p-vec2(-2.,6.))*vec2(.35,.079);
      c+=vec3(.15,.24,.31)*exp(-dot(toLight,toLight))*(.065+wet*.9)*seam;
      // Fold to the nearest of the eight lanterns — rich warm amber pools contrasting cool moonlight.
      vec2 octant=abs(p);
      float nearAxis=max(octant.x,octant.y);
      float nearDiag=(octant.x+octant.y)*.7071068;
      float range2=max(.0,dot(p,p)+125.2161-22.38*max(nearAxis,nearDiag));
      c+=vec3(.92,.41,.085)*exp(-.30*range2)*(.72+.48*wet)*seam;
      c*=.92+.24*dot(norm,normalize(vec3(-.57,.61,.72)));
      c*=.54+.46*(1.-smoothstep(9.87,11.2,r));
      #ifdef SUN_MAP
        ${castShadow}
      #endif
      vec2 fx=p-flare.xy;
      c+=tint*flare.z*exp(-dot(fx,fx)*.16)*(1.28+wet*1.45+.32*fine.r)*seam;
      for(int i=0;i<4;i++){
        vec4 s=shadows[i];vec2 q=(p-s.xy)/max(.01,s.z);
        if(s.w<=.0||dot(q,q)>31.)continue;
        float contact=.48*exp(-dot(q,q)*1.17)+.18*exp(-dot(q,q)*6.3);
        if(i==0&&dot(q,q)<3.){
          for(int j=0;j<2;j++){
            vec3 foot=soles[j];float height=max(foot.y-.075,0.);
            vec2 d=p-foot.xz;
            float ao=exp(-dot(d,d)/(.018+height*.06))/(1.+height*12.);
            contact=max(contact,.91*ao);
          }
        }
        if((i==1||i==2)&&dot(q,q)<3.){
          vec4 feet=stride[i-1];
          vec2 local=vec2(dot(p-s.xy,vec2(feet.y,-feet.x)),dot(p-s.xy,feet.xy));
          float dir=-sign(local.x);
          local.x=abs(local.x)-(i==1?.33:.27);
          if(i==2){
            float rear=step(local.y,.0);
            dir*=1.-2.*rear;
            local.y-=mix(.563,-.471,rear);
          }else local.y-=.117;
          local.y-=dir*feet.z;
          vec2 footprint=local*(i==1?vec2(3.4,2.22):vec2(6.25,4.85));
          contact=max(contact,.95*exp(-dot(footprint,footprint))*(1.-max(.0,dir*feet.w)));
        }
        vec2 axis=vec2(dot(q,vec2(.913,.408)),dot(q,vec2(.408,-.913)));
        float spread=(i==0?2.61:i==1?2.48:i==2?1.77:2.27);
        float penumbra=.07+.29*max(.0,axis.y)+.64*(1.-s.w);
        vec2 proj=axis-vec2(.0,clamp(axis.y,.0,spread));
        float width=i==0?.34:i==1?.74:.61;
        float umbra=1.-smoothstep(width*.52,width+penumbra,length(proj));
        #ifdef SUN_MAP
          c*=1.-contact*s.w*.93;
        #else
          c*=1.-max(contact,umbra*(.5-.22*uRain))*s.w;
        #endif
      }
      for(int i=0;i<7;i++){
        vec4 w=waves[i];
        float age=(uTime-w.z)/${A.ripple};
        if(age>=0.&&age<1.){
          float d0=length(p-w.xy);
          float a=1.-age;
          float front=d0-w.w*(1.-a*a);
          c+=vec3(.37,.47,.52)*line(front,.045+.05*age)*a*min(1.,w.w);
          if(w.w>1.&&uRain>.01){
            float pool=wet*seam*a*uRain;
            c+=vec3(.37,.59,.81)*pool*(line(front+.13,.024)+.52*line(front+.26,.03));
            c*=1.-.44*pool*line(front+.067,.038);
          }
          c+=tint*max(0.,w.w-1.)*.61*a*exp(-1.24*d0);
          if(w.w>1.){
            float scar=1.-smoothstep(.013,.069,n.b+.08*d.r-.026);
            c*=1.-.61*scar*(1.-wet)*a*(1.-smoothstep(.9,2.9,d0));
            c+=tint*scar*.91*a*a*(1.-smoothstep(.82,2.46,d0));
          }
        }
      }
      // A boot displaces the thin film along its actual path. Dry stone catches
      // a little grit, while wet stone shows a darker, narrow dragged streak.
      for(int i=0;i<8;i++){
        vec4 m=scrapes[i];float age=(uTime-m.z)/${EVADE.markLife};
        vec2 delta=p-m.xy;
        if(age<0.||age>=1.||dot(delta,delta)>.42)continue;
        vec2 dir=vec2(sin(m.w),cos(m.w));
        vec2 local=vec2(dot(delta,vec2(dir.y,-dir.x)),dot(delta,dir));
        float taper=1.-smoothstep(.16,.43,abs(local.y));
        float track=(1.-smoothstep(.025,.080,abs(abs(local.x)-.13)))*taper;
        float grain=.42+.58*fine.g,fade=(1.-age)*(1.-age)*track*grain;
        c*=1.-fade*(.23+.31*wet);
        c+=fade*mix(vec3(.090,.074,.052),vec3(.045,.072,.086),wet)*seam;
      }
      float u=mark.z,s=length(p-mark.xy);
      if(u>0.){
        vec2 rel=p-mark.xy;
        float side=abs(dot(rel,vec2(angle.y,-angle.x)));
        float z=dot(rel,angle.xy);
        float f=angle.z<.5?s-mark.w:angle.z<1.5?max(side-mark.w,abs(z)-1.35):
          angle.z<2.5?max(side-mark.w,abs(z)-angle.w):max(s-mark.w,side-.56-1.18*z);
        c+=ink*(.075*(1.-smoothstep(-.15,.1,f))+.49*line(f,.045)+.11*line(f,.225))*u;
      }
      for(int i=0;i<3;i++){
        vec4 a=alerts[i];
        if(a.z<=0.)continue;
        float k=length(p-a.xy)/a.z;
        c+=vec3(1.,.105,.024)*(line(k-1.,.046)+.42*line(k-a.w,.086)+.21*(1.-smoothstep(.86,1.,k)));
      }
      gl_FragColor=vec4(c,1.);
      ${tonemap}
    }`,
  });
  const mesh=new T.Mesh(new T.CircleGeometry(11.2,128).rotateX(-Math.PI/2),mat);
  function pulse(obj,t,r){ waves[cursor++%waves.length].set(obj.x,obj.z,t,r); }
  function update(t,state,bones){
    soles[0].set(0,0,.05).applyMatrix4(bones[B.footL]);
    soles[1].set(0,0,.05).applyMatrix4(bones[B.footR]);
    const h=state.player;shadows[0].set(h.x,h.z,.54,1);
    for(const m of state.mobs){
      shadows[m.index+1].set(m.x,m.z,m.r*1.4,m.hp>0?(m.index===2?.48:1)/(1+m.y):0);
      if(m.index<2){
        const phase=m.walk*TAU/(1.7*A.stride);
        stride[m.index].set(Math.sin(m.face),Math.cos(m.face),Math.asin(Math.sin(phase))*(1.7*A.stride/TAU)*Math.min(1,m.speed*1.96),.72*Math.cos(phase)*Math.min(1,m.speed*.98));
      }
      const a=m.wind;
      if(a)attacks[m.index].set(a.x,a.z,m.danger,Math.min(1,(t-a.t)/(a.hit-a.t)));
      else attacks[m.index].z=0;
    }
    mark.z=0;
    const c=state.casts.at(-1);
    if(c&&c.hit>t){
      const a=c.aim,r=c.rule,lane=r.area==='L',arc=r.area==='A';
      const z=lane?r.range*.5:arc?0:a.reach;
      mark.set(a.ox+a.dx*z,a.oz+a.dz*z,Math.min(1,(t-c.t)/r.timing.build),arc?r.range:r.radius);
      angle.set(a.dx,a.dz,arc?3:lane?2:r.area==='W'?1:0,z);
    }
    if(Math.abs(h.phase-lastStep)>.5){lastStep=h.phase;pulse(h,t,.42);}
  }
  function skid(p,t){
    if(t-skimTime+1e-7<EVADE.stamp)return;
    scrapes[skimCursor++%scrapes.length].set(p.x,p.z,t,skimAngle);skimTime=t;
  }
  function beginSkid(p,t,angle){skimAngle=angle;skimTime=-Infinity;skid(p,t);}
  function reset(){waves.forEach(w=>w.z=-99);scrapes.forEach(w=>w.z=-99);skimTime=-Infinity;skimCursor=0;}
  return {mesh,ink,tint,pulse,update,reset,beginSkid,skid};
}

