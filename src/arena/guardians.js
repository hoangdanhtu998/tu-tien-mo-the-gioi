import * as T from 'three';
import { ARENA as A, SPIRIT } from '../timing.js';
import { U } from '../world/air.js';
import { clamp,smooth } from '../world/noise.js';
import { TAU,tonemap } from './kit.js';

import {sculpt} from './beasts.js';

function shaded(id,low){
  const geometry=sculpt(id,low);
  // Bake cavity shading in the rest pose. A small occupancy grid approximates
  // nearby occluders without a per-frame shadow target for each guardian.
  const {position:P,normal:N}=geometry.attributes;
  const voxels=new Uint8Array(48**3),v=new T.Vector3(),n=new T.Vector3();
  const cell=(x,y,z)=>Math.floor(x*11+24)+48*(Math.floor(y*11+6)+48*Math.floor(z*11+24));
  for(let i=0;i<P.count;i++)voxels[cell(P.getX(i),P.getY(i),P.getZ(i))]=1;
  const ao=new Float32Array(P.count);
  for(let i=0;i<P.count;i++){
    v.fromBufferAttribute(P,i);n.fromBufferAttribute(N,i);
    let shade=0;
    for(let j=0;j<16;j++){
      const y=1-(j+.5)/8,a=j*2.39996,r=Math.sqrt(1-y*y),x=r*Math.cos(a),z=r*Math.sin(a);
      const weight=n.x*x+n.y*y+n.z*z;
      if(weight<.04)continue;
      for(const d of [.122,.218,.327]){
        if(voxels[cell(v.x+d*x,v.y+d*y,v.z+d*z)]){
          shade+=weight*(1.-d*1.24);break;
        }
      }
    }
    ao[i]=Math.max(.43,1-.218*shade);
  }
  geometry.setAttribute('occlusion',new T.BufferAttribute(ao,1));
  return geometry;
}

export function guardian(id,low,high){
  const uniforms={...U,moisture:{value:new T.Vector2()},motion:{value:new T.Vector4()},hit:{value:new T.Vector4()},state:{value:new T.Vector4()}};
  const shader=new T.ShaderMaterial({uniforms,side:T.DoubleSide,
    vertexShader:`
    attribute vec4 paint; attribute float joint,occlusion; varying float cavity;
    uniform vec4 motion,hit,state;
    varying vec3 n,w,obj; varying vec4 c; varying float vJoint;
    void main(){
      vec3 p=position,N=normal; c=paint; obj=p; cavity=occlusion; vJoint=joint;
      float walk=motion.x,speed=motion.y,attack=motion.z,time=motion.w;
      float step=sin(walk)*speed;
      ${id>=15?`
        p.y+=.065*sin(time*${SPIRIT.hover});
        if(joint==20.)p.y+=.043*sin(time*${SPIRIT.hover}-.8);
        if(joint==21.||joint==22.){
          float reach=smoothstep(.24,.99,abs(p.x));
          p.y+=reach*(.093*sin(time*${SPIRIT.hover}-abs(p.x)*2.)-.17*attack);
          p.z+=reach*(.42*attack+.05*sin(time*${SPIRIT.hover}+p.y));
        }`:''}
      if(joint==1.||joint==2.){
        float dir=joint==1.?1.:-1.;
        float weight=1.-smoothstep(.32,.96,p.y);
        // Linear stance in metres travelled. The opposing foot swings in a smooth arch.
        float travel=asin(clamp(sin(walk),-1.,1.))*${1.7*A.stride/TAU};
        float lift=max(0.,cos(walk)*dir);
        p.z+=travel*dir*weight*min(1.,speed*4.);
        p.y+=lift*lift*min(1.,speed*2.)*.131*weight;
      }
      if(joint>=12.&&joint<=17.){
        float leg=joint-12.;
        float row=floor(leg*.5),side=mod(leg,2.)<.5?-1.:1.;
        float z0=row<.5?.43:row<1.5?-.03:-.48;
        vec3 pivot=vec3(side*.25,.53,z0);
        float phase=walk+row*2.07+(side>0.?${Math.PI}:0.);
        vec3 d=p-pivot;float angle=sin(phase)*.21*speed;
        d.yz=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*d.yz;
        p=pivot+d;
        float foot=1.-smoothstep(.08,.44,p.y);
        p.z+=sin(phase)*.12*speed*foot;
        p.y+=max(0.,cos(phase))*min(1.,speed*2.)*.078*foot;
      }
      if(joint==3.||joint==4.){
        ${id===1?`float side=joint==3.?-1.:1.;
        float reach=smoothstep(.23,.89,abs(p.z));
        float pinch=sin(time*${TAU/A.sway}+side*.8)*.085-.11*attack;
        p.x+=side*pinch*reach;
        p.z+=attack*.24*reach;
        p.y+=attack*.06*reach;`:
        id===2?`float side=joint==3.?1.:-1.;
        float pulse=sin(time*${TAU/A.wing}+side*p.z*2.);
        float rim=smoothstep(.18,.75,abs(p.x));
        p.y+=rim*(.032*pulse-.035*attack);
        p.z+=side*.025*pulse*rim;`:
        id===3?`vec3 pivot=vec3(0.,1.10,.77);
        vec3 d=p-pivot;float side=joint==3.?-1.:1.;
        float pitch=.031*step+.11*attack-.21*hit.y+.012*sin(time*${TAU/A.breath});
        d.yz=mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch))*d.yz;
        d.x+=side*.012*sin(time*${TAU/A.sway}+side*.4)*(.25+speed);
        p=pivot+d;`:`p.z+=.07*sign(p.x)*step;`}
      }
      ${id===0?`if(joint>=6.&&joint<=11.){
        float armIndex=joint-6.;
        float row=floor(armIndex*.5);
        float side=mod(armIndex,2.)<.5?-1.:1.;
        vec3 pivot=row<.5?vec3(side*.184,1.03,0.):row<1.5?vec3(side*.45,1.575,-.13):vec3(side*.351,1.747,-.246);
        vec3 d=p-pivot;
        float phase=time*${TAU/A.sway}+row*1.71+side*walk;
        float angle=row<.5?.055*step+attack*.40:row<1.5?.085*step-attack*.34:.075*step+attack*.54;
        float cs=cos(angle),sn=sin(angle);
        d.xy=mat2(cs,sn,-sn,cs)*d.xy;
        d.z+=row<.5?-.07*attack:row<1.5?.11*attack:-.17*attack;
        d.x+=side*sin(phase)*.028*(.25+speed);
        p=pivot+d;
      }`:''}
      if(joint==5.){
        ${id===1?`float tail=smoothstep(.55,1.85,-p.z);
        p.y+=tail*(.06*sin(time*${TAU/A.sway}+p.z*2.)+.48*attack);
        p.z+=tail*(.52*attack);
        p.x+=tail*.045*sin(time*${TAU/A.sway}*1.7+p.z*3.);`:
        id===2?`float drape=1.-smoothstep(.12,1.42,p.y);
        p.x+=drape*(.075*sin(time*${TAU/A.sway}+p.y*3.6+p.z*2.)+.025*step);
        p.z+=drape*.055*cos(time*${TAU/A.sway}*.83+p.y*4.1);
        p.y+=drape*.018*sin(time*${TAU/A.breath}+p.z*3.);`:
        id===3?`float flex=smoothstep(.72,1.55,-p.z);
        float sway=sin(time*${TAU/A.sway}+p.z*1.7);
        p.y+=flex*(.065*sway+.24*attack-.13*hit.y);
        p.x+=flex*.052*sin(time*${TAU/A.sway}*.83+p.z*2.1);
        p.z+=flex*(.16*attack+.08*hit.y);`:
        `float flex=smoothstep(.3,1.47,-p.z);
        p.x+=flex*(.08*sin(time*${TAU/A.sway}+.91*p.z)+.05*step);
        p.y-=flex*(.06*attack+.04*speed)*abs(p.z);`}
      }
      float air=hit.z;
      p.y*=1.+.015*sin(time*${TAU/A.breath})-.078*hit.y-.046*abs(step);
      float core=smoothstep(.28,1.35,position.y);
      p.z+=core*(.12*attack-.093*hit.y*p.y-.048*min(air,2.35)*p.y);
      p.x+=core*(.045*step+.033*attack);
      ${id===1?`p.y+=core*(.041*step*position.z-.063*abs(attack)*max(0.,position.z));
      p.z+=core*.074*attack*smoothstep(.19,.92,position.z);`:''}
      ${id===2?`p.y+=.124*sin(time*${TAU/A.wing}-.79)+.081;`:''}
      vec4 world=modelMatrix*vec4(p,1.); w=world.xyz; n=mat3(modelMatrix)*N;
      gl_Position=projectionMatrix*viewMatrix*world;
    }`,
    fragmentShader:`
    varying vec3 n,w,obj; varying vec4 c; varying float vJoint;
    uniform vec3 uEye,uZenith,uHorizon,uSunCol,uSun;
    uniform sampler2D tNoise,tBump;uniform float uRain;varying float cavity;
    uniform vec2 moisture;
    uniform vec4 flare;uniform vec3 flareColor;
    uniform vec4 motion,hit,state;
    void main(){
      vec2 uv=obj.xy+obj.z*vec2(.71,.53);
      vec4 grain=texture2D(tNoise,uv*.82);
      if(grain.r<state.w)discard;
      vec4 bump=texture2D(tBump,uv*1.35)-.5;
      vec3 N=normalize(n*(gl_FrontFacing?1.:-1.)+vec3(bump.ba*.22+bump.xy*.15,.001));
      vec3 eye=normalize(uEye-w);
      vec3 L=normalize(vec3(-.52,.8,.39));
      vec3 H=normalize(L+eye+vec3(1e-5));
      float ndl=max(dot(N,L),0.);
      float ndv=max(dot(N,eye),.001);
      float ndh=max(dot(N,H),.001);
      float vdh=max(dot(eye,H),.001);
      float rim=pow(max(.001,1.-ndv),3.);
      float light=clamp(dot(N,L)*.53+.59,.12,1.28);
      float code=floor(c.a+.5);float hot=step(.5,code)*(1.-step(1.5,code));
      float brass=step(1.5,code)*(1.-step(2.5,code));
      float cloth=step(2.5,code)*(1.-step(3.5,code));
      float stone=step(3.5,code)*(1.-step(4.5,code));float bone=step(4.5,code);
      float etch=1.-smoothstep(.0,.058,grain.b);
      vec4 flecks=texture2D(tNoise,uv*vec2(2.94,4.93));
      float grainN=flecks.r-.5;
      float seam=smoothstep(.05,.15,grain.b+grainN*.14);
      float front=mix(moisture.x,moisture.y,brass)*1.4-.19;
      float wet=smoothstep(.87-obj.y*.42,1.12-obj.y*.42,front+grain.r*.13);
      wet*=.65+.35*smoothstep(.32,.74,grain.g+.13*N.y);
      float rough=clamp(stone*.89+brass*.38+cloth*.95+bone*.74+hot*.48+(grain.r-.5)*.16-wet*.24,.22,.98);
      float metal=clamp(brass*.76+stone*.04+hot*.10,0.,.86);
      float alpha=rough*rough,alpha2=alpha*alpha;
      float denom=ndh*ndh*(alpha2-1.)+1.;
      float D=alpha2/max(3.14159265*denom*denom,.001);
      float k=(rough+1.)*(rough+1.)*.125;
      float Gv=ndv/max(ndv*(1.-k)+k,.001),Gl=ndl/max(ndl*(1.-k)+k,.001);
      vec3 albedo=c.rgb*(.93+.13*grain.g+.06*grainN);
      float stoneMottle=texture2D(tNoise,uv*vec2(.47,.31)+vec2(vJoint*.019,.13)).r;
      albedo*=mix(vec3(1.),mix(vec3(.79,.82,.80),vec3(1.055,1.015,.945),stoneMottle),stone*.46);
      albedo=mix(albedo,albedo*vec3(.80,.73,.58),brass*.39);
      vec3 F0=mix(vec3(.04),albedo,metal);
      vec3 F=F0+(1.-F0)*pow(max(.001,1.-vdh),5.);
      vec3 reflected=reflect(-eye,N);
      float envHeight=smoothstep(-.32,.62,reflected.y);
      vec3 env=mix(uHorizon,uZenith,envHeight);
      float sunGlint=pow(max(.001,dot(normalize(uSun+vec3(1e-5)),reflected)),18.);
      env+=uSunCol*sunGlint*.16;
      vec3 spec=D*Gv*Gl*F/max(4.*ndv*max(ndl,.001),.02);
      vec3 col=albedo*(.20+light*ndl*.66)*(1.-metal)+spec*(env*.62+vec3(.035));
      col+=env*F0*pow(max(.001,1.-ndv),5.)*.12;
      float gloss=pow(max(.001,dot(N,H)),mix(7.,24.,1.-rough));
      float worn=brass*gloss*(.10+.34*flecks.g);
      float oxide=brass*(1.-smoothstep(.29,.47,grain.r+.12*grainN));
      col*=.89+.11*seam;
      ${id===1?`float striation=texture2D(tNoise,vec2(obj.z*2.6+obj.y*1.1,obj.x*5.2)).g;
      float shellGrain=texture2D(tNoise,uv*vec2(7.4,10.8)+vec2(vJoint*.031,.23)).g;
      float shellPits=smoothstep(.48,.76,texture2D(tNoise,uv*vec2(4.8,5.6)).r+grainN*.18);
      float ridge=abs(fract(obj.z*4.8+striation*.35)-.5);
      float magmaCrack=1.-smoothstep(.0,.055,abs(grain.b-.5)+.06*shellGrain);
      col*=.76+.34*striation+.16*shellGrain;
      col=mix(col,vec3(.07,.055,.048),stone*shellPits*.34);
      col=mix(col,col*vec3(.58,.74,.68),brass*smoothstep(.55,.82,grain.g)*.35);
      col+=vec3(.18,.11,.055)*rim*(.16+.28*striation)*brass;
      col+=vec3(1.15,.34,.04)*magmaCrack*stone*(.28+.24*sin(motion.w*3.4+obj.z*4.))*smoothstep(.15,.7,ridge);`:''}
      ${id===3?`float sediment=texture2D(tNoise,vec2(obj.z*.61+obj.y*.28,obj.x*2.35+obj.y*.63)).g;
      float mineral=texture2D(tNoise,uv*vec2(1.37,2.91)+vec2(vJoint*.017,.27)).r;
      float pits=smoothstep(.69,.88,texture2D(tNoise,uv*vec2(5.2,7.1)).b);
      float strata=1.-smoothstep(.008,.035,abs(sin((obj.z*3.2+obj.y*.47+sediment*.31)*3.14159)));
      col*=.88+.19*sediment;
      col=mix(col,col*vec3(.63,.59,.50),stone*pits*.27);
      col=mix(col,col*vec3(.69,.76,.70),stone*strata*.17);
      col+=vec3(.031,.074,.058)*stone*(1.-smoothstep(.61,.83,mineral))*.12;
      col+=vec3(.16,.105,.055)*brass*(.18+.22*strata);
      col*=1.-bone*.08*pits;`:''}
      ${id>=5&&id<=14?`// AAA Dark-Fantasy Boss Shader (id 5..14): Hammered Armor Scales + Pulsing Lava/Rune Veins + Menacing Rim Aura!
      float scalePat = texture2D(tNoise, vec2(obj.x * 3.4 + obj.z * 2.2, obj.y * 4.8)).g;
      float fineHammer = texture2D(tNoise, uv * vec2(8.5, 9.2) + vec2(vJoint * 0.04, 0.17)).r;
      float runeCrack = 1.0 - smoothstep(0.0, 0.042, abs(grain.b - 0.5) + 0.045 * (scalePat - 0.5));
      float veinPulse = 0.55 + 0.45 * sin(motion.w * 2.8 - obj.y * 2.6 + obj.x * 1.4);
      float edgeWear = smoothstep(0.55, 0.92, fineHammer) * (0.25 + 0.75 * rim);
      // Deepen hammered recesses & sharpen bronze/iron plate contrast
      col *= (0.72 + 0.44 * scalePat + 0.18 * fineHammer);
      col = mix(col, col * vec3(0.42, 0.36, 0.34), stone * smoothstep(0.52, 0.85, grain.r) * 0.42);
      col += vec3(0.42, 0.30, 0.18) * brass * edgeWear * 0.65;
      // Glowing molten demonic / ancient-boss fissures across stone & iron armor
      vec3 bossAuraCol = ${id===8||id===13?'vec3(0.55, 0.72, 1.35)':id===6||id===7||id===9?'vec3(1.35, 0.22, 0.18)':'vec3(1.35, 0.52, 0.14)'};
      col += bossAuraCol * runeCrack * (stone * 0.62 + brass * 0.28) * veinPulse * smoothstep(0.15, 1.85, obj.y);
      col += bossAuraCol * rim * (0.34 + 0.22 * veinPulse) * (0.5 + 0.5 * cavity);`:''}
      col=mix(col,vec3(.20,.16,.11)*(.72+.26*grain.g),.52*oxide);
      col+=worn*vec3(.55,.39,.23);
      ${id===0?`float armMask=step(5.5,vJoint)*(1.-step(11.5,vJoint))*stone;
      float armRow=floor((vJoint-6.)*.5);
      float armCy=armRow<.5?.48:armRow<1.5?1.55:2.03;
      float armCz=armRow<.5?.16:armRow<1.5?-.12:-.24;
      vec2 mineralUv=vec2((obj.y-armCy)*5.15+(obj.z-armCz)*1.35,
        obj.x*4.05+(obj.y-armCy)*.74+(obj.z-armCz)*.66);
      vec2 mineralNoise=texture2D(tNoise,mineralUv*.083+vec2(vJoint*.041,.173)).rg-.5;
      float warp=mineralNoise.x*.29+mineralNoise.y*.14;
      float bend=mineralUv.x+.22*sin(mineralUv.y*1.37+vJoint*1.71+warp*5.)
        +.087*sin(mineralUv.y*2.91+vJoint*.83+warp*2.)+.039*sin(mineralUv.y*5.2+vJoint*2.4);
      float fissureA=abs(bend-.035);
      float branchPath=mineralUv.x-.30-.13*sin(mineralUv.y*1.83+vJoint*2.09+warp*4.2);
      float branchSpan=smoothstep(-.38,-.02,mineralUv.y)*(1.-smoothstep(.61,.96,mineralUv.y));
      float fissureB=abs(branchPath);
      float cutout=texture2D(tNoise,mineralUv*.215+vec2(vJoint*.13,.41)).g;
      float broken=smoothstep(.20,.52,cutout+.16*mineralNoise.y);
      float core=(1.-smoothstep(.008,.029,fissureA))*.58+(1.-smoothstep(.007,.024,fissureB))*branchSpan*.43;
      float fracture=max(1.-smoothstep(.029,.11,fissureA),.78*(1.-smoothstep(.022,.083,fissureB))*branchSpan);
      float mineralPits=smoothstep(.54,.83,texture2D(tNoise,mineralUv*.29+vJoint*.07).b);
      core*=mix(.34,1.,broken);
      col=mix(col,vec3(.021,.061,.052),fracture*armMask*(.46+.22*mineralPits));
      float qiPulse=.92+.08*sin(motion.w*${TAU/A.breath}+vJoint*1.13);
      vec3 jadeVein=mix(vec3(.045,.46,.28),vec3(.16,.88,.58),clamp(.5+mineralNoise.x+.24*cutout,0.,1.));
      col+=jadeVein*core*armMask*qiPulse*3.15;
      col+=vec3(.24,.64,.44)*core*armMask*qiPulse*.42;`:''}
      ${id===0?`float fabricWeight=cloth*step(obj.y,1.);
      float weave=texture2D(tNoise,uv*vec2(15.,2.)).g;
      float curve=clamp((length(dFdx(n))+length(dFdy(n)))*4.,0.,1.);
      float scuff=smoothstep(.53,.81,flecks.g+grainN*.29)*curve;
      col+=vec3(.15,.105,.056)*scuff*(.2+.8*brass);
      col+=vec3(.10,.073,.041)*gloss*(.12+.24*brass)*cavity;
      vec3 robeReflection=reflect(-eye,N);
      float horizon=smoothstep(-.13,.35,robeReflection.y);
      float pit=smoothstep(.28,.76,grain.r+.21*grainN);
      float scratch=texture2D(tNoise,vec2(uv.x*3.1,uv.y*26.7+grain.r*.15)).b;
      col*=.91+.09*pit;
      col+=mix(vec3(.012,.009,.014),vec3(.087,.129,.16),horizon)*(.18+.25*pit)*cavity;
      col+=vec3(.42,.29,.15)*(.08+brass*.14)*pow(max(.001,dot(robeReflection,normalize(vec3(-.45,.73,.54)))),9.)*(.25+.55*pit);
      col+=vec3(.13,.088,.052)*curve*(1.-smoothstep(.0,.079,scratch));
      col*=.88+.12*smoothstep(.021,.17,grain.b+.08*grainN);
      vec3 fabric=c.rgb*(.58+weave*.76)*(.5+.64*light);
      float iron=stone+bone;
      float facet=smoothstep(.26,.64,env.y+.14*grainN);
      col+=iron*cavity*vec3(.044,.071,.093)*facet*(.25+.45*pit);
      col*=1.-.12*iron*(1.-facet);
      col=mix(col,fabric,fabricWeight);
      float glow=exp(-15.*length((obj-vec3(0.,1.44,.548))*vec3(1.2,.88,1.)));
      col+=vec3(.013,.36,.29)*glow*.72;`:''}
      ${id===2?`float silkFiber=texture2D(tNoise,vec2(obj.y*7.4+obj.z*3.1,obj.x*13.2+obj.y*.9)).g;
      float silkSheen=pow(max(.001,1.-ndv),2.1);
      col*=.90+.18*silkFiber;
      col+=mix(c.rgb,vec3(.52,.92,.84),.42)*cloth*silkSheen*(.24+.22*light);`:''}
      ${id===4?`float basaltGrain=texture2D(tNoise,uv*vec2(5.4,7.8)+vec2(obj.y*.5,.19)).g;
      float basaltPit=smoothstep(.48,.78,texture2D(tNoise,uv*vec2(6.2,6.2)).a+grainN*.2);
      float magmaVein=1.-smoothstep(.0,.045,abs(grain.b-.5)+.05*basaltGrain);
      col*=.78+.32*basaltGrain;
      col=mix(col,vec3(.07,.065,.06),stone*basaltPit*.42);
      col+=vec3(.92,.32,.06)*magmaVein*stone*(.34+.18*sin(motion.w*2.6+obj.y*3.5));`:''}
      col+=vec3(.12,.088,.052)*brass*(1.-seam);
      col*=.86+.14*smoothstep(.0,.78,obj.y);
      col*=mix(vec3(.90,.93,.96),vec3(1.06,1.02,.94),light);
      col+=vec3(.42,.31,.18)*brass*gloss*.18;
      float deepCavity=pow(clamp(cavity,.0,1.),1.28);
      col*=deepCavity*(1.-.26*wet);
      col+=vec3(.028,.038,.052)*deepCavity*(.34+.46*max(.0,N.y))*(1.-brass);
      if(hot>.5)col*=.65+.35*grain.a;
      col+=vec3(.20,.28,.36)*rim*(.26+.38*wet+.22*brass)*deepCavity;
      col+=vec3(.32,.29,.23)*wet*gloss*.28;
      col+=c.rgb*hot*(.78+.84*grain.r+1.82*pow(max(.001,ndv),6.));
      col=mix(col,vec3(.13,.52,.82)*(.45+light)+rim+etch*.26,hit.x*.59);
      col+=state.x*vec3(1.,.17,.012)*(.034+.46*etch+.94*rim);
      col+=state.y*vec3(.16,.44,.98)*(.032+.37*etch+.69*rim*rim);
      col+=state.z*vec3(.62,.24,1.)*(state.z>1.5?.021+.23*rim*rim:.042+.47*rim*rim+.17*etch);
      vec3 toward=vec3(flare.x,1.19,flare.y)-w;
      float attenuation=flare.z/(1.+.53*dot(toward,toward));
      col+=flareColor*(.043+.27*max(.0,dot(N,normalize(toward+vec3(.0001))))+.71*rim*rim)*attenuation;
      col+=hit.y*hit.y*vec3(.34,.15,.052)*(.095+.88*rim+.38*etch)+hit.w*vec3(.87,.17,.023)*(.21+rim);
      gl_FragColor=vec4(col,1.);
      ${tonemap}
    }`});
  const mesh=new T.Mesh(shaded(id,low),shader);mesh.frustumCulled=false;
  function update(m,t){
    mesh.visible=m.hp>0||t-m.dead<A.fade;
    if(!mesh.visible)return;
    const f=m.ice>t?m.freezeAt:t,dying=m.hp?0:clamp((t-m.dead)/A.fade);
    const pull=m.pull?.well?smooth(m.pull.start,m.pull.until,t):0;
    const prep=m.wind?smooth(m.wind.t,m.wind.hit-A.flinch,f):0;
    const drive=m.wind?smooth(m.wind.hit-A.flinch*.55,m.wind.hit,f):0;
    const swing=m.wind?drive*1.72:1-smooth(m.swing,m.swing+A.strike,f);
    const flash=clamp(1-(t-m.last)/A.flash);
    uniforms.motion.value.set(m.walk*TAU/(1.7*A.stride),m.speed*.49,swing-prep*.72,f);
    uniforms.moisture.value.set(m.soak,m.polish);
    uniforms.hit.value.set(m.ice>t?1:0,flash,m.y,prep);
    uniforms.state.value.set(m.dot?1:0,m.shock>t?1:0,m.pull?.well?1:m.pull||m.blind>t||m.root>t?2:0,dying);
    const size=Math.max(.001,(1.-.84*pull)*(1.-dying*.78));
    const land=clamp((t-(m.landed??-1))/A.settle);
    const squash=m.kick*Math.sin(land*Math.PI*2)*(1-land);
    mesh.scale.set(size*(1+.13*squash),size*(1-.22*squash),size*(1+.13*squash));
    mesh.position.set(m.x,m.y,m.z);
    mesh.rotation.set(m.lean-.15*flash-.38*dying,m.face+pull*TAU,-m.tilt+flash*.12+dying*.6+pull,'YXZ');
  }
  return {mesh,update};
}


