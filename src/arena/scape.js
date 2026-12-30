import * as T from 'three';
import { ARENA as A,SURFACE as S } from '../timing.js';
import { broken,clusters } from './blocks.js';
import { U } from '../world/air.js';
import { makeLeaves } from '../world/textures.js';
import { rng } from '../world/noise.js';
import { kit, tonemap, TAU, PI } from './kit.js';

export function landscape(low,wind,rich,damage,uRealm={value:0}){
  const random=rng(715),k=kit(low),{rock,beam,section,stone,shard,loft,oval}=k;
  const sin=Math.sin,cos=Math.cos,p=(a,r,y)=>[sin(a)*r,y,cos(a)*r];
  const brass='#a57643',timber='#532a20',slate='#26333b',bone='#867c6c',fire='!#ffad4e';
  U.tLeaf.value=makeLeaves(low?256:512);
  const leavesPos=[],leafTint=[],st=[],leafSlots=[],ends=[];
  let tree=-1;
  function foliage(x,y,z,d,b,color){
    const tint=new T.Color(color);
    for(const [u,v] of [[0,0],[0,1],[1,0],[0,1],[1,1],[1,0]]){
      const across=(u-.5)*d;
      leavesPos.push(x+cos(b)*across,y+(.52-v)*d*.69+across*.29,z+sin(b)*across+(.65-v)*d*.22);
      leafSlots.push(tree);
      leafTint.push(tint.r,tint.g,tint.b);st.push(u*.495,v*.495);
    }
  }
  const pick=a=>a[Math.floor(random()*a.length)];
  function pine(x,y,z,s,maple=false){
    const shape=sin(x*.83+z*.49);
    const dx=s*(random()-.5+.32*shape),dz=s*(random()-.5);
    const crown=maple&&shape<-.3?['#2c3024','#363829','#484634','#282a22']:null;
    const bark='#2c231e';
    const code=tree>=0?tree+10:0;
    if(code)beam('#422e22',[x,y-.4,z],[x,y+.16,z],s*.074,s*.061);
    beam(bark,[x,y-.4,z],[x+dx*.33,y+s*.55,z+dz*.32],s*.062,s*.032,7,code);
    beam(bark,[x+dx*.33,y+s*.53,z+dz*.32],[x+dx,y+s,z+dz],s*.036,.012,7,code);
    const hues=crown??(maple?['#8c2e1c','#9c3a1a','#b8481c','#7a2618','#5c2219']:['#272d22','#1f251d','#353a2a']);
    for(let i=0;i<(maple?13:low?4:6);i++){
      const a=i*2.4+shape*2,f=random()*(.45+.13*shape)+.53,w=(1.28-f)*s*(maple?.76-.21*shape:.42),u=x+dx*f+sin(a)*w,v=z+dz*f+cos(a)*w;
      const fork=[x+dx*(f-.38),y+s*(f-.24),z+dz*(f-.38)];
      const elbow=[fork[0]*.47+u*.53,fork[1]+s*(.057+.055*sin(i)),fork[2]*.44+v*.56];
      beam(bark,fork,elbow,s*.026,s*.016,6,code);beam(bark,elbow,[u,y+s*f,v],s*.017,.016,5,code);
      beam(bark,elbow,[u+.67*sin(i),y+s*f+.45,v+.48*cos(i)],s*.013,.012,4,code);
      for(let b=0;b<(low?5:9);b++)foliage(u+s*(random()-.5)*.34,y+s*(f+random()*.145),v+s*(random()-.5)*.34,s*(.256+random()*.24),a+b*2.4,pick(hues));
    }
  }
  function palace(x,y,z,w,levels){
    const oct=(a,b,r,h)=>[x+r*((1-b)*sin(a)+b*sin(a+PI/4)),h,z+r*((1-b)*cos(a)+b*cos(a+PI/4))];
    const beams=low?3:4;
    for(let f=0;f<levels;f++){
      const h=y+w*.66;
      beam('#493123',[x,y-.045*w,z],[x,h,z],.472*w,.472*w,8);
      for(let j=0;j<8;j++){
        const a=j*PI/4;
        const loc=(b,r,dy)=>oct(a,b,w*r,y+dy*w);
        const post=loc(0,.588,.0);
        beam(timber,post,loc(0,.588,.659),.037*w,.027*w,low?5:8);
        beam(brass,loc(0,.58,.49),loc(0,.60,.586),.062*w,.102*w,6);
        beam('#352424',loc(0,.702,0),loc(1,.702,0),.047*w,.047*w,5);
        beam('#8c472b',loc(0,.718,.18),loc(1,.718,.18),.022*w,.022*w,5);
        section((j+f)%3===0?'!#ff9b49':'#ca6537',(u,v)=>loc(.08+.84*u,.49,.179+.307*v),1,1);
        for(let i=1;i<beams;i++){
          const t=i/beams;
          beam(timber,loc(t,.502,.15),loc(t,.502,.522),w*.012,w*.012,4);
          if(!low)beam(timber,loc(t,.713,0),loc(t,.713,.184),w*.014,w*.014,4);
        }
        if(!low)beam(timber,loc(0,.509,.381),loc(1,.509,.381),w*.009,w*.009,4);
        const roof=(u,v)=>{
          const lift=.245*Math.pow(Math.abs(2*u-1),3.35)*(1.-v)**2;
          return loc(u,1.07-(f===levels-1?1.064:.924)*v,.593+.543*v*v+lift);
        };
        section(slate,roof,low?8:14,low?5:8,4);
        section('#38424a',(u,v)=>{const p=roof(u,0);p[1]-=v*w*.047;return p;},low?8:14,1,4);
        if(!low)for(let n=1;n<8;n++){
          section('#495258',(u,v)=>{
            const q=roof(n/8+(u-.5)*.019,.84*v);
            q[1]+=.009*w;return q;
          },1,6,4);
        }
        // Ridgelines and stepped supports under each upturned corner.
        const ridge=Array.from({length:6},(_,i)=>[...roof(0,i/5),w*.028]);
        loft('#867153',ridge,0,6,7);
        const tip=roof(0,0);
        loft(brass,[[...roof(0,.17),w*.042],[...tip,w*.042],[...loc(0,1.152,1.012),.003]],0,6,5);
        for(let i=0;i<beams;i++)beam('#59402a',roof(i/beams,0),roof((i+1)/beams,0),.024*w,.024*w,4);
        if(j%2===0){
          const l=loc(0,.961,.516);
          beam(brass,tip,l,.011*w,.009*w,4);
          oval(fire,...l,.05*w,.086*w,.05*w);
        }
      }
      y+=w*.838;w*=.848;
    }
    loft(brass,[[x,y,z,.29*w],[x,y+.25*w,z,.154*w],[x,y+.37*w,z,.058*w],[x,y+.46*w,z,.15*w],[x,y+.58*w,z,.071*w],[x,y+.96*w,z,.003]],0,10);
  }
  // Clouds over distant karst peaks, close fractured faces and temple islands.
  for(let i=0;i<(low?25:rich?48:34);i++){
    const a=TAU*random(),r=42+106*random(),w=8+random()*15;
    const h=(.086+random()*.34)*r*(cos(a+.33)>.95?.32:1);
    const [x,,z]=p(a,r,0);
    const cliff=(u,v)=>{
      const b=TAU*u, f=.9+.18*sin(5*b+a)+.114*cos(8*b-a)+.093*sin(15*b+a*3.);
      const cap=Math.sqrt(Math.max(0,1-v**6));
      const radius=w*(.452+Math.pow(1-v,1.46))*f*cap;
      return [x+cos(b)*radius+v*v*w*.12,-17+(h+17)*(1-(1-v)**1.48)+v*v*cap*(1.83*cos(3*b+a)+sin(6*b)),z+sin(b)*radius];
    };
    section('#243648',cliff,low?18:rich?36:27,low?8:12);
    for(let j=0;j<4;j++)stone('#394753',x+(random()-.5)*w,-20,z+(random()-.5)*w,w*.52,14+h*.37*random(),w*.48,.078,j,.09);
    ends.push(k.mark());
  }
  for(const [a,r,h,size,levels] of [[.466,34,.96,6.21,3],[-.86,24,1,6,1],[1.87,27,4,6,2],[-2.32,32,3,8,4],[3.14,27,1,6,1],[.057,44,2.4,5.42,2],[-1.46,56,10,5,3]]){
    const [x,y,z]=p(a,r,h);
    const base=(u,v)=>{
      const a=u*TAU,r=size*(1.19-.29*v)*(.91+.07*sin(7*a+v)+.059*cos(a*11));
      return [x+r*cos(a),y+.98-15*(1-v)**1.68+.29*sin(3*a),z+r*sin(a)];
    };
    section('#313e42',base,low?22:36,low?8:11);
    for(let i=0;i<(low?10:rich?18:13);i++){
      const b=i*2.4,f=size*(i%5)/5;
      const u=x+f*sin(b),v=z+f*cos(b),top=y+random()*1.9-.9;
      const tint=pick(['#313c43','#404547','#485252']),lean=random()*.21;
      section(tint,(s,j)=>{
        const a=s*TAU,r=size*(.17+.27*(1-j*j*j))*(.88+.14*sin(3*a+b)+.11*cos(5*a+lean*j*6));
        return [u+r*cos(a)+j*lean*size,top+1.19-16*(1-j)**1.39+.42*sin(a+b)*j,v+r*sin(a)];
      },low?7:11,low?4:7);
      if(i%3===1)pine(u+1.85*sin(b),top+.28,v+1.85*cos(b),1.62+random()*3.21,i%7===1);
    }
    palace(x,y+.88,z,size*.55,levels);
    ends.push(k.mark());
    for(let j=0;j<5;j++)section('#b2d2dc',(u,v)=>[x+sin(-a+1.57)*(j*.45+u*.84)-sin(a)*size*.8, h-.1-v*16,z+sin(a)*(j*.45+u*.84)-cos(a)*size*.96-v*2],2,2,3);
  }
  // =========================================================================
  // COLOSSAL MONUMENT: CỔ KIẾM PHONG (Ancient Black-Iron Titan Sword
  // plunged diagonally into the mountain ridge in the open left sky gap!)
  // =========================================================================
  {
    const sx = 4.8, sy = -6.5, sz = 29.0;
    const dir = [0.14, 0.98, -0.04];
    const pt = (h, ox = 0, oz = 0) => [sx + dir[0] * h + ox, sy + dir[1] * h, sz + dir[2] * h + oz];
    const blackIron = '#1c1e22', fullerGlow = '!#d96c28', oldBronze = '#6b5332';

    // Colossal diamond-section blade (height 0 -> 14.5m so crossguard & hilt frame cleanly in sky!)
    section(blackIron, (u, v) => {
      const h = v * 14.5;
      const w = (0.95 + 0.85 * Math.sin(v * PI * 0.85)) * (0.35 + 0.65 * v);
      const a = u * TAU;
      return pt(h, Math.cos(a) * w, Math.sin(a) * w * 0.25);
    }, 8, 12);

    // Subtle smoldering ancient rune fuller channel running up the center of the blade
    beam(fullerGlow, pt(4.0, 0, -0.35), pt(13.6, 0, -0.35), 0.10, 0.14, 5);

    // Massive engraved antique-bronze crossguard sitting prominently in the open left sky
    beam(oldBronze, pt(14.6, -3.4, 0), pt(14.6, 3.4, 0), 0.45, 0.45, 6);
    shard(oldBronze, ...pt(14.6, -3.6, 0), 0.85, 1.15, 0.65);
    shard(oldBronze, ...pt(14.6, 3.6, 0), 0.85, 1.15, 0.65);
    oval(fullerGlow, ...pt(14.6, 0, -0.32), 0.48, 0.48, 0.30);

    // Monumental wrapped hilt & pommel ring
    beam('#2b1a15', pt(14.8, 0, 0), pt(18.6, 0, 0), 0.50, 0.40, 8);
    oval(oldBronze, ...pt(19.1, 0, 0), 0.76, 0.76, 0.76);

    // Twin colossal rusted bronze chains draping down into the misty cliffside
    for (const sign of [-1, 1]) {
      const chainPts = [];
      for (let c = 0; c <= 12; c++) {
        const f = c / 12;
        const p0 = pt(14.4, sign * 2.9, 0);
        const p1 = [sx + sign * 12.5, -4.0, sz - 3.5];
        const sag = Math.sin(f * PI) * 3.8;
        chainPts.push([
          p0[0] + (p1[0] - p0[0]) * f,
          p0[1] + (p1[1] - p0[1]) * f - sag,
          p0[2] + (p1[2] - p0[2]) * f,
          0.16,
        ]);
      }
      loft(oldBronze, chainPts, 0, 6);
    }
    ends.push(k.mark());
  }
  // A continuous carved parapet. Lantern shades and the coping use the same
  // surface builder as the roof so the silhouette stays round at grazing angles.
  section('#524f46',(u,v)=>p(u*TAU,11.26-.32*v,.16),128,1);
  section('#36383a',(u,v)=>p(u*TAU,10.94,-.32+.48*v),128,1);
  for(let i=0;i<32;i++){
    const a=i*TAU/32,lit=i%4===0,h=lit?.967:.581;
    const at=(y,r=11.15)=>p(a,r,y);
    const turn=(style,profile,sides=10)=>{
      section(style,(u,v)=>{
        const [radius,y]=profile[Math.round(v*(profile.length-1))];
        const [x,,z]=at(y);
        return [x+radius*cos(TAU*u),y,z+radius*sin(TAU*u)];
      },low?Math.max(6,sides-3):sides,profile.length-1);
    };
    turn(slate,[[.242,.13],[.235,.249],[.146,.326],[.142,h],[.226,h+.078],[.214,h+.144],[.103,h+.189],[.001,h+.203]]);
    turn(brass,[[.171,.273],[.183,.315],[.135,.34]]);
    for(const [j,y] of [.227,.476].entries()){
      const parts=j?4:1;
      for(let b=0;b<parts;b++){
        section(j?bone:slate,(s,v)=>{
          const u=(b+s)/parts;
          return p(a+TAU*u/32,11.15+.065*cos(v*TAU),y+.057*sin(v*TAU)+.075*(2*u-1)**2);
        },j?2:6,low?7:12,j?10+i+b*.12:0);
      }
    }
    for(const s of [1,2,3]){
      const b=a+TAU*s/128;
      beam(slate,p(b,11.15,.214),p(b,11.15,.489),.055,.044,5);
    }
    if(!lit){oval(bone,...at(h+.204),.115,.145,.115);continue;}
    turn('#63402a',[[.095,1.105],[.22,1.155],[.229,1.204],[.151,1.226]]);
    turn('!#ffa756',[[.123,1.208],[.216,1.264],[.25,1.387],[.22,1.509],[.127,1.565]],14);
    const [x,,z]=at(0);
    for(let b=0;b<8;b++){
      const rib=(y,r)=>[x+sin(b*PI/4)*r,y,z+cos(b*PI/4)*r,.013];
      loft(timber,[rib(1.2,.154),rib(1.303,.242),rib(1.413,.253),rib(1.557,.172)],0,5,4);
    }
    const hood=(u,v)=>{
      const b=TAU*u,r=.397*(1-v)+.035;
      return [x+sin(b)*r,1.568+.297*v*v+.055*cos(4*b)*(1-v),z+cos(b)*r];
    };
    section(slate,hood,low?16:24,5,4);
    section(brass,(u,v)=>{const pt=hood(u,0);pt[1]-=v*.04;return pt;},low?16:24,1);
    oval(brass,...at(1.865),.063,.101,.063);
  }
  for(let i=0;i<8;i++){
    const a=(i+.5)*TAU/8, [x,,z]=p(a,15.7,0);
    for(let j=0;j<8;j++)rock('#363d40',x+random()*2-1,-2+random()*1.2,z+random()*2-1,1.8,2.1,1.4,0,j);
    tree=i+32;pine(x,.22,z,3.86+random()*2.38+1.07*cos(i*2.1),i%3!==2);
    // Hanging swallow-tail standards have a motion weight baked from the hem.
    const b=a+.195,[u,,v]=p(b,12.45,0);
    beam(timber,[u,-4,v],[u,5,v],.105,.059);
    shard(brass,u,5.2,v,.17,.43,.17);
    beam(brass,p(b-.064,12.45,4.69),p(b+.064,12.45,4.69),.054);
    const banner=(s,f)=>[u+cos(b)*s*1.17+sin(b)*.19,4.65-(2.54+.61*sin(i*1.73))*f+.54*(1.-2.*Math.abs(s))*f**6,v-sin(b)*s*1.17+cos(b)*.19];
    section(i%3?'#632222':'#164442',(s,f)=>banner(s-.5,f),10,16,1);
    for(const sign of [-1,1]){
      section('#dda554',(s,f)=>banner(sign*(.429+.023*s),f),1,16,1);
      section('#daa761',(s,f)=>banner(sign*(sin(f*PI)*.30+.037*s),.19+f*.33),1,8,1);
    }
  }
  for(let i=0;i<235;i++){
    const a=random()*TAU,r=6.2+random()*4.84;
    shard(pick(['#9a3726','#81482e','#c57028']),...p(a,r,.011),.03+random()*.036,.012,.081,0,i);
  }
  const env={...U,wind,uRealm,brokenAt:{value:damage.times}};
  const mesh=new T.Mesh(k.build(),new T.ShaderMaterial({side:T.DoubleSide,uniforms:env,
    vertexShader:`
    ${broken}
    attribute vec4 paint;attribute float joint;uniform float uTime,uRain;uniform vec4 wind;
    uniform vec4 uWho;
    varying vec4 c;varying vec3 w,n;varying float part;
    void main(){
      w=position;n=normal;c=paint;part=joint;
      if(joint>=10.){
        int slot=int(floor(joint))-10;
        w=slot>=32?fell(w,slot,uTime):shatter(w,slot,uTime,fract(joint)*24.);
        part=0.;
      }
      if(joint==1.){
        float h=clamp((4.66-w.y)*.32,0.,1.), a=(w.x+w.z)*6.-uTime*${TAU/A.wind}*4.+h*4.;
        float ripple=sin(a*2.61+sin(uTime*${TAU/S.flutter}-w.y)*1.3);
        vec2 away=w.xz-uWho.xz;
        w.xz+=h*away*exp(-.32*dot(away,away))*.26;
        w.x+=h*(.38+.25*sin(a*.4)+.057*ripple);w.z+=.127*sin(a)*h;w.y+=h*.085*sin(a);
        vec2 delta=w.xz-wind.xy;
        float dist=length(delta);
        float age=uTime-wind.z-dist/${A.impactWave};
        float falloff=1.-smoothstep(.0,${A.wake},age);
        float wave=sin(age*${TAU/A.flutter})*step(.0,age)*falloff;
        w.xz+=delta/max(.01,dist)*h*h*wave*wind.w*.81;
        w.y-=h*(.124*uRain+.112*abs(wave));
        n.x+=cos(a)*.32;
      }
      gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
    }`,
    fragmentShader:`
    uniform float uRain,uTime,uRealm; uniform sampler2D tNoise,tBump;uniform vec3 uEye;uniform vec4 uWho;
    varying vec4 c;varying vec3 w,n;varying float part;
    void main(){
      if(length(w.xz-uEye.xz)<length(uWho.xz-uEye.xz)-.22)discard;
      vec2 uv=w.xz+vec2(.52,.91)*w.y;
      float dist=length(uEye-w);
      vec3 N=normalize(n+vec3(.001)); N*=sign(dot(N,uEye-w)+.0001);
      float side=dot(N,normalize(vec3(-.42,.81,.75)));
      vec4 a=texture2D(tNoise,uv*.23),b=texture2D(tNoise,uv*1.35);
      float grain=.41+.63*a.r+.51*b.g-.17*(1.-smoothstep(.0,.055,a.b));
      vec3 color=c.rgb*grain*(mix(vec3(.32,.52,.72),vec3(1.12,1.,.9),.5+.5*side));
      color*=.62+.38*smoothstep(.0,.51,w.y);
      if(part==1.){
        float weave=.5+.5*sin(64.*w.y+4.*a.g)*sin(74.*(w.x+w.z));
        color*=.78+.32*weave;
        color+=vec3(.048,.011,.004)*(1.+N.x);
      }
      if(dist<28. && part==0.)color*=.64+.76*texture2D(tNoise,uv*vec2(.7,1.89)).g;
      if(part==0.&&dist>18.&&c.a<.1){
        vec2 wall=w.xz*.071+vec2(.009,.021)*w.y;
        vec4 sediment=texture2D(tNoise,wall);
        vec2 folds=texture2D(tBump,wall*.84).ba-.5;
        float ledge=smoothstep(.31,.86,N.y+folds.y*.73);
        float scar=1.-smoothstep(.01,.14,sediment.b+.048*(b.g-.5));
        float rock=smoothstep(.035,.078,c.b-c.r+.052);
        vec3 face=normalize(N+vec3(folds.x,folds.y,.0)*.73);
        float direct=max(.0,dot(face,normalize(vec3(-.71,.33,.59))));
        vec4 mineral=texture2D(tNoise,w.xz*.25+w.y*vec2(.031,.014));
        float flute=smoothstep(.28,.72,mineral.g+folds.y*.28-.16*scar);
        vec3 patina=color*(.32+.58*sediment.r+.68*direct-.26*scar+.53*flute);
        patina+=vec3(.051,.058,.057)*flute*direct;
        patina+=vec3(.111,.086,.059)*pow(direct,4.)*a.g;
        patina=mix(patina,vec3(.024,.055,.042)*(.68+sediment.g),ledge*.55);
        color=mix(color,patina,rock);
      }
      if(part==4.){
        float rib=cos(dot(w.xz,normalize(N.xz+vec2(.01)))*19.);
        float course=.5+.5*cos(w.y*42.+.06*a.g);
        color*=.73+.36*course+.14*rib;
        color+=vec3(.076,.105,.14)*pow(max(.0,N.y),5.)*course;
      }
      if(uRain>.0&&dist<32.&&c.a<.5){
        float run=texture2D(tNoise,vec2((w.x+w.z)*1.47,w.y*.18+uTime/${S.runoff})).r;
        float trickle=smoothstep(.62,.93,run)*(1.-abs(N.y));
        color*=1.-uRain*(.12+trickle*.32);
        color+=vec3(.081,.134,.17)*uRain*(trickle+.26)*pow(max(.0,1.-abs(dot(N,normalize(uEye-w)))),2.);
      }
      if(part==3.){
        float flow=texture2D(tNoise,vec2(w.x+w.z*.1,w.y*.034+uTime/${A.waterfall})).g;
        color*=.22+flow*.6;
      }
      color*=.78+.26*a.r;
      color+=c.a*c.rgb*3.6;
      float cloud=texture2D(tNoise,.017*w.xz+vec2(.0,uTime/${A.mist.toFixed(3)}*.076)).r;
      float valley=exp(-.138*max(0.,w.y+6.-7.*cloud));
      float fog=1.-exp(-max(0.,dist-11.)*(.0071+.014*valley+.012*uRain));
      vec3 fogBase=mix(vec3(.055,.125,.195),vec3(.16,.075,.12),uRealm);
      vec3 fogVal=mix(vec3(.082,.13,.15),vec3(.32,.14,.08),uRealm);
      color=mix(color,fogBase+fogVal*valley,clamp(fog+smoothstep(.0,15.,-w.y)*.64,0.,1.));
      float haze=smoothstep(16.,74.,dist)*valley*cloud*(.46+.28*cloud);
      color=mix(color,mix(vec3(.24,.36,.44),vec3(.52,.26,.18),uRealm),haze*.72);
      vec3 dir=normalize(w-uEye);
      float sunbeam=pow(max(.0,dot(dir,normalize(vec3(-.196,.078,1.)))),13.);
      color+=mix(vec3(.09,.21,.27),vec3(.48,.22,.08),uRealm)*sunbeam*min(.75,fog+.51*haze)*(1.-.65*uRain);
      gl_FragColor=vec4(color,1.);
      ${tonemap}
    }`}));
  const sky=new T.Mesh(new T.SphereGeometry(220,40,22),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{...U,uRealm},
    vertexShader:`varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader:`
    varying vec3 w;uniform vec3 uEye;uniform float uTime,uRain,uRealm;uniform sampler2D tNoise;
    void main(){
      vec3 d=normalize(w-uEye);
      vec2 uv=d.xz/max(.21,d.y+.24)*vec2(.22,.55)+uTime*.067/${A.mist.toFixed(3)};
      vec4 a=texture2D(tNoise,uv),b=texture2D(tNoise,uv*2.86+.14*a.r);
      float cloud=smoothstep(.28,.72,.7*a.r+.3*b.g);
      vec3 horizon=mix(vec3(.175,.305,.415),vec3(.72,.28,.14),uRealm);
      vec3 zenith=mix(vec3(.009,.028,.072),vec3(.055,.025,.14),uRealm);
      vec3 col=mix(horizon,zenith,smoothstep(.0,.34,d.y));
      float r=length(d-normalize(vec3(-.196,.078,1.)));
      vec3 haloCol=mix(vec3(.26,.57,.81),vec3(1.15,.44,.14),uRealm);
      col+=haloCol*(.82*exp(-5.2*r)+.72*exp(-13.*r));
      vec3 discCol=mix(vec3(1.08,1.34,1.52),vec3(1.65,.78,.28),uRealm);
      float eclipse=mix(1.,smoothstep(.038,.066,r),uRealm*.85);
      col+=discCol*(1.-smoothstep(.069,.073,r))*(.64+.52*b.r)*eclipse;
      vec3 cloudCol=mix(vec3(.17,.25,.35),vec3(.32,.14,.20),uRealm);
      col=mix(col,cloudCol,cloud*(.52+.26*uRain));
      float high=texture2D(tNoise,uv*vec2(.73,4.18)+a.r*.41).g;
      col*=.86+.24*high;
      col=mix(col,mix(vec3(.17,.25,.33),vec3(.26,.14,.16),uRealm),.44*uRain);
      col=mix(col,mix(vec3(.30,.38,.44),vec3(.56,.25,.16),uRealm),1.-smoothstep(-.25,.05,d.y));
      gl_FragColor=vec4(col,1.);
      ${tonemap}
    }`}));
  mesh.onBeforeRender=clusters(mesh.geometry,ends);
  const leaves=new T.BufferGeometry();
  leaves.setAttribute('position',new T.Float32BufferAttribute(leavesPos,3));
  leaves.setAttribute('slot',new T.Float32BufferAttribute(leafSlots,1));
  leaves.setAttribute('color',new T.Float32BufferAttribute(leafTint,3));
  leaves.setAttribute('uv',new T.Float32BufferAttribute(st,2));
  const canopy=new T.Mesh(leaves,new T.ShaderMaterial({side:T.DoubleSide,uniforms:env,vertexColors:true,
    vertexShader:`${broken}
      uniform vec4 wind,uWho;attribute float slot;
      uniform float uTime;varying vec2 st;varying vec3 w,c;
      void main(){c=color;st=uv;w=position;
        if(slot>=32.)w=fell(w,int(slot),uTime);
        vec2 delta=w.xz-wind.xy;
        float dist=length(delta);
        float age=max(0.,uTime-wind.z-dist/${A.impactWave});
        float wave=sin(age*${TAU/A.flutter})*(1.-smoothstep(.0,${A.wake},age));
        w.xz+=delta/max(.01,dist)*wave*wind.w*.68;
        float flutter=sin(uTime*${TAU/S.flutter}+w.x*4.+w.z);
        w.y+=.052*flutter*sin(uTime*${TAU/S.drift}+w.z*2.);
        w.x+=.087*sin(uTime*${TAU/A.wind}+w.z*1.28+.6*w.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader:`uniform sampler2D tLeaf;uniform vec3 uEye;uniform vec4 uWho;varying vec2 st;varying vec3 w,c;
      void main(){
        float dist=length(w-uEye);
        if(length(w.xz-uEye.xz)<length(uWho.xz-uEye.xz)+.34)discard;
        vec4 leaf=texture2D(tLeaf,st);
        if(leaf.a<.32)discard;
        float edge=smoothstep(.36,.54,st.x+.29*st.y);
        vec3 color=c*pow(max(.01,leaf.g*1.58),2.)*(1.25-1.41*st.y);
        color+=c*vec3(.63,.32,.12)*edge*(.5+.5*sin(w.y*2.7+w.x));
        color=mix(color,vec3(.107,.205,.246),1.-exp(-max(0.,dist-13.)*.022));
        gl_FragColor=vec4(color,1.);
        ${tonemap}
      }`}));
  return [mesh,sky,canopy];
}

