// Embroidered shoulder panels and a bound weapon case, driven by the existing rig.
import * as T from 'three';
import {B,BONES} from './bones.js';
import {U} from '../world/air.js';
import {SILK} from '../timing.js';

const cloth={
 'tan-tu':['#32483d','#93b695','#aa844b',.86],
 tho:['#593320','#ca7932','#d9ae65',.81],
 loi:['#142d4e','#5996c6','#d0d9dc',1.03],
 thuy:['#214055','#84c5c5','#e2d7b0',1.09],
 hoa:['#571628','#d95f31','#ebbb71',.79],
 'hinh-nhan':['#1f3637','#408889','#cda260',.91],
 'thoi-mien':['#40234b','#af73b4','#edcaa1',1.12],
};
export function regalia(mesh,id,rig){
  // This traveller and Hunyuan3D sculpted immortals already have bespoke woven mantles/pauldrons.
  if(id==='thuy-vu'||id.startsWith('hy3d-')||id.startsWith('modular-'))return {step(){},dispose(){}};
  const style=id.replace(/-nam$/,''),[warp,weft,wire,length]=cloth[style]||cloth['tan-tu'];
  const pos=[],detail=[],index=[],TAU=2*Math.PI;
  const {sin,cos,PI}=Math;
  const vec=(...p)=>new T.Vector3(...p);
  function panel(nx,ny,kind,side,fn){
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/ny,p=fn(u,v),b=pos.length/3;
      pos.push(p.x,p.y,p.z);detail.push(u,v,kind,side);
      if(i&&j)index.push(b-nx-2,b-nx-1,b,b-nx-2,b,b-1);
    }
  }
  function rod(a,b,r,tip,kind,n=9){
    const d=b.clone().sub(a).normalize(),x=d.clone().cross(vec(0,0,1)).normalize(),y=d.clone().cross(x);
    panel(n,1,kind,0,(u,v)=>{
      const k=r+(tip-r)*v;
      return a.clone().lerp(b,v).addScaledVector(x,k*cos(TAU*u)).addScaledVector(y,k*sin(TAU*u));
    });
  }
  // Garments are tailored to the kit already modelled on the back. Offsets are
  // local metres in bind space, not separate world-space animation tracks.
  const cut={
    'tan-tu':     [.186,.63,.61,.74,.082,1],
    tho:          [.143,.96,.91,.81,.135,1],
    loi:          [.117,1.04,1.02,.86,.105,2],
    thuy:         [.105,1.17,.96,.99,.143,2],
    hoa:          [.132,.87,1.24,.71,.136,2],
    'hinh-nhan':  [.191,.57,.82,.77,.064,1],
    'thoi-mien':  [.111,.92,1,.88,.175,2],
  };
  const [shoulder,width,left,right,sweep,tails]=cut[style]||cut['tan-tu'];
  const lineOf=id=>({
    'tan-tu':'abs(u-.49)-.27*abs(sin(v*19.))',
    tho:'max(abs(u-.5),abs(v-.74)*1.65)-.194',
    loi:'u-.46-.42*(abs(fract(v*4.1)-.39)-.3)-.13*sign(v-.76)',
    thuy:'u-.45-.21*sin(v*16.)-.15*sin(v*29.)',
    hoa:'abs(u-.5)-.32*pow(abs(sin(v*10.)),3.)',
    'hinh-nhan':'max(abs(u-.5)-.18,abs(fract(v*5.)-.5)-.23)',
    'thoi-mien':'length(vec2(u-.46,(v-.8)*1.6))-.27',
  })[id]||'abs(u-.5)-.18';
  function hemCut(u,v,s){
    const point=Math.abs(u-.32);
    const shape=style==='hoa'?.099*sin(PI*2.7*u+.25*s)+.087:
      style==='thuy'?.35*(u-.5)**2:style==='loi'?.235*point:
      style==='thoi-mien'?.17*(1-sin(PI*u)):style==='hinh-nhan'?.045*u:.064*point;
    return v**6*shape;
  }
  for(const s of [-1,1]){
    // A two-part swallow tail with a narrow inner lining. Do not cover the
    // central back ornament, or the shoulder-to-elbow articulation.
    const hem=(s>0?right:left)*length;
    panel(11,23,1,s,(u,v)=>{
      const curve=sin(v*PI),x=width*(u-.5)*(.073+.125*curve+.064*v-.058*v**4);
      const pleat=.021*sin(9*u+2*v)+.009*cos(15*u-v*7);
      return vec(s*(shoulder+sweep*v-.031*curve+x+.036*sin(5*v+s*.5)),1.409-hem*v-.043*u+hemCut(u,v,s),
        -.098-pleat*(.41+curve)-.158*(1-(1-v)**3)-v*.079);
    });
    // A folded short yoke and two keepsakes anchored at each shoulder.
    panel(10,9,2,s,(u,v)=>{
      const r=.114+.048*v;
      return vec(s*(.06+.153*u+.044*v),1.462-.056*u-v*(.146+.036*sin(PI*u)),
        -.078-.054*sin(PI*u)-.047*v+.03*u*u-.01*sin(u*10+v));
    });
    const a=vec(.152*s,1.413,-.135);
    rod(a.clone().add(vec(0,-.052,0)),a,.003,.028,4);
    rod(a,a.clone().add(vec(0,.036,0)),.028,.002,4);
    rod(a.clone().add(vec(0,-.023,-.018)),a.clone().add(vec(0,.016,-.018)),.004,.014,5);
    // Narrow streamers split away from the outer fold in the slipstream.
    for(let k=0;k<tails;k++)panel(2,18,3,s,(u,v)=>vec(
      s*(shoulder+.043+v*(.066+.042*k)+.044*sin(v*5+k+.8)+(u-.5)*(.018+.011*k)),
      1.387-v*(hem*(k?.85:1.11))+.016*u,
      -.14-.173*(1-(1-v)**3)-.062*v+.018*sin(v*8+3*k)));
  }
  // A waist knot, interlinked jade and a bound pendant. The lower end follows
  // the pelvis instead of dragging across the sword during a two-handed cast.
  for(const s of [-1,1]){
    const anchor=vec(s*.164,1.043,-.162);
    const loop=(x,z,y,r,rise,kind)=>{
      panel(5,17,kind,s,(u,v)=>{
        const a=v*TAU,b=u*TAU,d=r+.0045*cos(b);
        return anchor.clone().add(vec(x+d*cos(a),y+d*rise*sin(a),z+.0045*sin(b)));
      });
    };
    loop(0,0,0,.032,1,7);
    loop(0,-.005,-.078,.026,1.88,8);
    for(let j=0;j<4;j++)panel(2,9,9,s,(u,v)=>anchor.clone().add(vec(
      s*((u-.5)*.009+v*(.068+.013*j)), - .111-(.131+.031*j)*v,-.013-.106*v)));
  }
  if(style==='thuy'){
    // A jade xiao flute wrapped in pale silk in two places.
    const at=t=>vec(-.235+.48*t,.828+.232*t,-.316+.047*t);
    rod(at(0),at(1),.019,.019,8,8);
    for(const i of [0,.058,.23,.67,.8,.94])rod(at(i),at(i+.027),.022,.022,7,8);
    for(let i=0;i<6;i++){
      const o=at(.28+i*.063);
      rod(o.clone().add(vec(0,-.005,-.019)),o.clone().add(vec(0,.005,-.019)),.005,.005,10,5);
    }
  }else if(style==='tho'){
    // Travelling herbalist's case, with beaten bronze edging.
    const centre=vec(.212,.851,-.218);
    const at=(x,y,z)=>centre.clone().add(vec(x-.26*y,y+.26*x,z));
    rod(at(0,-.097,0),at(0,.103,0),.067,.064,10,10);
    for(const y of [-.099,-.076,.065,.094])rod(at(0,y,0),at(0,y+.012,0),.069,.069,7,10);
    rod(at(0,.105,0),at(0,.126,0),.067,.014,7);
    rod(at(0,.126,0),at(0,.141,0),.016,.012,8);
  }
  if(style==='loi'||style==='hoa'){
    const at=t=>vec(-.288+.627*t,.569+1.14*t,-.375+.205*t);
    rod(at(0),at(.744),.023,.042,6,8);
    rod(at(-.057),at(0),.001,.026,4,8);
    for(const f of [.016,.05,.284,.571,.705,.737])rod(at(f),at(f+.014),.027+.025*f,.027+.025*f,4);
    for(const s of [-1,1]){
      const start=at(.753),end=start.clone().add(vec(s*.099,-s*.057,.003));
      rod(start,end,.03,.018,4);rod(end,end.clone().add(vec(.023,.043,0)),.018,.002,4);
    }
    rod(at(.75),at(.975),.022,.018,6);
    for(let i=0;i<8;i++)rod(at(.771+i*.025),at(.778+i*.025),.023,.023,4,7);
    rod(at(.964),at(.994),.018,.035,4);
    rod(at(.994),at(1.024),.035,.002,5);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('detail',new T.Float32BufferAttribute(detail,4));geo.setIndex(index);
  const flow=new T.Vector3(),color=h=>({value:new T.Color(h)});
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{uBones:rig.uBones,uFold:rig.uFold,uDrench:rig.uDrench,
      flow:{value:flow},warp:color(warp),weft:color(weft),wire:color(wire),uEye:U.uEye,uSun:U.uSun,uNight:U.uNight},
    vertexShader:`
    attribute vec4 detail;
    uniform mat4 uBones[${BONES.length}];uniform vec3 flow,uDrench;uniform float uFold;
    varying vec4 st;varying vec3 w;
    void main(){
      st=detail;vec3 p=position;
      float u=detail.x,v=detail.y,k=detail.z,s=detail.w;
      float blend=0.;
      if(k==1.||k==3.){
        float t=flow.x*${TAU/SILK.wave},f=flow.y;
        float wave=sin(t-6.*v+s*.9)+.37*cos(t*1.91-14.*v+u*2.);
        float air=(.043+.087*f+.029*flow.z)*(1.-.34*uDrench.x);
        p.x+=v*v*air*(wave+s*(.28+.32*flow.z));
        p.z-=v*v*(.034+.42*f+.077*flow.z+air*sin(t*1.3+3.*u-7.*v));
        p.y+=v*v*(.16*f+.053*wave*air+uFold*.66);
        p.z-=.18*uFold*v;
        blend=smoothstep(.04,.62,v);
      }
      if(k>6.5){
        blend=1.;
        if(k>8.5&&k<9.5){
          p.z-=v*v*(.082*flow.y+.023*flow.z);
          p.x+=.037*v*v*sin(flow.x*${TAU/SILK.wave}*1.6+s-2.*v);
          p.y+=v*v*uFold*.13;
        }
      }
      vec4 pt=vec4(p,1.);
      w=mix((uBones[${B.chest}]*pt).xyz,(uBones[${B.hips}]*pt).xyz,blend);
      gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
    }`,
    fragmentShader:`
    uniform vec3 warp,weft,wire,uEye,uSun,uDrench;
    uniform float uNight;varying vec4 st;varying vec3 w;
    void main(){
      vec3 d=normalize(uEye-w+vec3(1e-6));
      vec3 N=normalize(cross(dFdx(w),dFdy(w))+vec3(1e-9));
      float rim=1.-min(1.,abs(dot(d,N))),facing=abs(dot(N,uSun));
      float u=st.x,v=st.y,k=st.z;
      float bright=.39+.61*facing;
      vec3 col;
      if(k<3.5){
        float edge=min(u,1.-u),aa=clamp(fwidth(u)*.52,.003,.12);
        float border=1.-smoothstep(.018,.024+aa,edge);
        float rib=1.-smoothstep(.006,.009+aa,abs(edge-.087));
        float band=1.-smoothstep(.009,.013+fwidth(v),abs(v-.935));
        float fold=.52+.34*cos(14.*u-3.*v)+.14*sin(27.*u+4.*v);
        float arc=${lineOf(style)};
        float thread=1.-smoothstep(.009,.016+aa,abs(abs(u-.5)-.21*abs(sin(20.*v))));
        float damask=thread*smoothstep(.22,.5,v)*(1.-smoothstep(.53,.79,v));
        float embroidery=(1.-smoothstep(.012,.014+aa,abs(arc)))*smoothstep(.52,.83,v);
        float gild=k==3.?.04:max(max(.63*border,.26*rib),max(.57*band,.73*embroidery));
        gild=mix(gild*.38,gild,smoothstep(.61,.92,v));
        col=mix(warp,weft,(k==3.?.23:.017)+fold*.137+.064*v+damask*.113);
        col*=bright*(.33+.97*fold)*(1.-.32*uDrench.x);
        col+=weft*(.026+.17*rim*rim+.072*fold*fold);
        col=mix(col,wire*(.16+.74*bright+.22*rim),gild*.81);
      }else{
        float reflected=pow(max(.0001,abs(dot(N,normalize(uSun+d+vec3(.00001))))),17.);
        col=k>5.5?warp*.32+wire*.047:k>4.5?weft*1.52:wire*(.33+.5*facing);
        if(k>6.5)col=k>9.5?warp*.24:k>8.5?weft*.26:k>7.5?vec3(.028,.32,.24):wire*.41;
        col+=wire*(.17*rim+.69*reflected);
      }
      gl_FragColor=vec4(col*(1.-.37*uNight),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  const item=new T.Mesh(geo,material);item.name='Vân kiên';item.frustumCulled=false;mesh.add(item);
  return {step(t,speed,wind){flow.set(t,Math.min(1,speed/5),Math.max(0,Math.min(1,(wind-1.4)/3.6)));},
    dispose(){item.removeFromParent();geo.dispose();material.dispose();}};
}
