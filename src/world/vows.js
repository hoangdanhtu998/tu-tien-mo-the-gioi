// Vow tree. One indexed batch, in square-local metres. Roots, relief and
// the well mechanism stay within the existing stone and timber footprints.
import * as T from 'three';
import {rng} from './noise.js';
import {U} from './air.js';
import {SILK} from '../timing.js';
const {sin,cos,PI}=Math,TAU=2*PI;
const V=(...p)=>new T.Vector3(...p);
export function vows(low){
  const rand=rng(9071),pos=[],attributes=[],ix=[],base=[];
  const polar=(a,r,y)=>V(r*cos(a),y,r*sin(a));
  const grid=(nx,ny,kind,color,fn,flex=0)=>{
    const tint=new T.Color(color);
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/ny,k=pos.length/3,p=fn(u,v);
      pos.push(p.x,p.y,p.z);base.push(tint.r,tint.g,tint.b);
      attributes.push(u,v,kind,flex);
      if(i&&j)ix.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1);
    }
  };
  function line(f,r,c,kind=0,n=7,sides=6,flex=0){
    let x,y,o;
    grid(sides,n,kind,c,(u,v)=>{
      if(!u){
        o=f(v);
        const tangent=f(v+.0005).sub(f(v-.0005)).normalize();
        x=tangent.clone().cross(Math.abs(tangent.y)>.993?V(0,0,1):V(0,1,0)).normalize();
        y=x.clone().cross(tangent);
      }
      const a=TAU*u,w=typeof r==='function'?r(v):r;
      return o.clone().addScaledVector(x,cos(a)*w).addScaledVector(y,sin(a)*w);
    },flex);
  }
  const segment=(a,b,r,c,m=0,n=8)=>line(t=>a.clone().lerp(b,t),r,c,m,1,n);
  const wood='#422922',bark='#352324',gold='#aa7443',jade='#65816b';
  // Buttressed root flare with helical ridges cut into the cambium.
  grid(low?32:64,23,0,wood,(u,v)=>{
    const a=TAU*u+.18*sin(7*v),t=1-v;
    const r=(.52+.17*t+.39*t**6)*(.97+.091*sin(7*a+.2)+.087*sin(13*a-v*4)+.045*sin(21*a+v*8));
    return polar(a,r,.54+v*4.1).add(V(.073*sin(4*v),0,.086*v));
  });
  for(let i=0;i<16;i++){
    const a=TAU*i/16,h=1.78+rand()*2.3,length=.84+rand()*.65;
    const root=t=>polar(a+.28*sin(5*t+i)*(1-t),.48+length*t*t,.48+h*(1-t)**3+.13*sin(3*t));
    line(root,t=>(.067+.18*sin(PI*t))*(1-t**5),i%3?wood:bark,0,14,8);
    const little=t=>root(.54+.38*t).add(polar(a+.77,t*.38,-t*.12));
    line(little,t=>.115*(1-t),bark,0,8,5);
    for(let k=0;k<5;k++){
      const pos=root(.48+.12*k).add(polar(a+.17,.129,.09));
      for(let j=0;j<6;j++){
        const s=a+TAU*j/6;
        grid(1,3,2,j%2?'#70804b':'#325444',(u,v)=>pos.clone().add(polar(s,v*.14,v*(.046+.072*sin(s))+.055*sin(PI*v))).add(polar(s+PI/2,(u-.5)*.077*sin(PI*v),0)));
      }
    }
  }
  // A flowering crown with uneven drooping branches and wispy racemes.
  const palette=['#d18a69','#e4b590','#bb6152','#d89064','#eba751'];
  for(let i=0;i<8;i++){
    const angle=i*2.39996,dist=3.47+rand()*2.27,up=.42+rand()*1.46;
    const branch=t=>polar(angle+.14*sin(t*4+i),.34+dist*t,3.87+up*t+.46*sin(5*t+i*.37)*t+.14*cos(3*i));
    line(branch,t=>.276*Math.max(0,1-t)**1.24+.021,bark,0,14,8);
    for(let j=0;j<6;j++){
      const p=branch(.35+j*.113),a=angle+((j%2)?1:-1)*(.65+.56*rand());
      const end=.93+rand(),dy=rand()-.58;
      const tip=t=>p.clone().add(polar(a+.22*t,t*end,dy*t+.28*sin(PI*t)));
      line(tip,t=>.067-.06*t,wood,0,7,5);
      for(let k=0;k<(low?2:4);k++){
        const q=tip(.58+.139*k),h=.43+.97*rand(),arc=.17+rand()*.21;
        const tendril=t=>q.clone().add(polar(a+k,.076*sin(6*t+k)+arc*t,-h*t));
        line(tendril,t=>.013*(1-t),jade,2,6,3,1);
        const warm=(k+i)%4!==0;
        for(let b=0;b<(low?9:15);b++){
          const f=(b+.12)/(low?9:15),o=tendril(f),s=b*2.391+k;
          const r=(.093+.22*rand())*(1-.57*f);
          const tint=warm?palette[(b*i+2*k)%5]:b%2?'#4b7461':'#70834d';
          grid(1,3,2,tint,(u,v)=>o.clone().add(polar(s,r*v,r*(.13*sin(PI*v)-.71*v)))
            .add(polar(s+PI/2,(u-.5)*r*.52*sin(PI*v),0)),.36+f);
        }
      }
    }
  }
  // Two layered bronze bands on the shrine, with raised cloud-scroll ornaments.
  for(const y of [.17,.49])grid(112,3,1,gold,(u,v)=>{
    const a=TAU*u,rad=2.3*cos(PI/16)/cos(((u*16)%1-.5)*PI/8);
    return polar(a,rad+.011+.016*sin(v*PI),y+v*.027);
  });
  for(let j=0;j<16;j++){
    const a=TAU*(j+.5)/16,at=(x,h,d)=>polar(a,2.264+d,h).add(polar(a+PI/2,x,0));
    for(const s of [-1,1]){
      line(t=>at(s*(.025+.297*t),.32+.12*sin(4.6*t)*sin(PI*t),.021),t=>.018*(1-.64*t),gold,1,13,4);
      line(t=>at(s*.18+.067*t*cos(TAU*t),.325+.059*t*sin(TAU*t),.032),.011,jade,1,11,3);
    }
  }
  // Water, iron wheel, suspended bucket and crank under the well roof.
  const well=(x,y,z)=>V(6+x,y,6+z);
  segment(well(0,1.65,-1.24),well(0,1.65,1.26),.081,wood);
  for(let j=0;j<18;j++){
    const z=(j-8.5)*.028;
    line(t=>well(.087*sin(TAU*t),1.65+.087*cos(TAU*t),z+.028*t),.014,'#ad8252',0,14,4);
  }
  segment(well(.085,1.66,.03),well(.085,.55,.03),.015,gold);
  for(const z of [-1.23,1.23]){
    line(t=>well(.285*sin(TAU*t),1.65+.285*cos(TAU*t),z),.036,wood,0,22,6);
    for(let j=0;j<6;j++)segment(well(0,1.65,z),well(.28*sin(TAU*j/6),1.65+.28*cos(TAU*j/6),z),.021,gold);
  }
  grid(32,1,4,'#18434b',(u,v)=>well(v*.651*cos(TAU*u),.45,.651*v*sin(TAU*u)));
  grid(14,1,0,'#90502b',(u,v)=>well(.085+(.13+.027*v)*cos(TAU*u),.46+.27*v,.03+(.13+.027*v)*sin(TAU*u)));
  for(const v of [.16,.86])line(t=>well(.085+(.13+.027*v)*cos(TAU*t),.46+.27*v,.03+(.13+.027*v)*sin(TAU*t)),.012,gold,1,14,4);
  // Loose petals and fireflies follow absolute time even when the scene is scrubbed.
  for(let j=0;j<(low?73:148);j++){
    const fly=j%4===0,p=polar(j*2.399,.95+rand()*6.3,.5+rand()*4.8),size=fly?.021:.034+rand()*.041;
    grid(1,1,fly?6:5,palette[j%5],(u,v)=>p.clone().add(V(size*(u-.5),size*(v-.5),size*(u+v-1)*.55)),rand());
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('dye',new T.Float32BufferAttribute(base,3));
  geo.setAttribute('mark',new T.Float32BufferAttribute(attributes,4));geo.setIndex(ix);
  const mat=new T.ShaderMaterial({
    uniforms:U,side:T.DoubleSide,
    vertexShader:`
      attribute vec3 dye;attribute vec4 mark;uniform float uTime;
      varying vec3 tint,p;varying vec4 st;
      void main(){
        p=position;st=mark;tint=dye;
        float f=mark.w,phase=uTime*${TAU/SILK.prayer};
        if(st.z==2.){
          float wave=sin(phase+p.x*.93+p.z)+.33*sin(2.7*phase+p.y*4.);
          p.xz+=vec2(.19*wave,.103*cos(phase+p.x))*f*f;
        }else if(st.z==5.){
          float h=fract(f+uTime/${SILK.falling});
          p.y=4.82-h*4.69+.073*(st.y-.5);
          p.xz+=vec2(.42*sin(15.*h+27.*f),.73*cos(8.*h+17.*f));
        }else if(st.z==6.){
          float a=uTime*${TAU/SILK.fireflies}+f*61.;
          p+=vec3(.62*cos(a),.27*sin(3.*a),.51*sin(a));
          tint*=1.6+1.5*sin(a*4.);
        }
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec3 tint,p;varying vec4 st;uniform sampler2D tNoise;
      uniform float uNight,uRain,uTime;
      void main(){
        vec3 n=normalize(cross(dFdx(p),dFdy(p))+vec3(1e-7));
        vec2 q=p.xz+vec2(.26,.7)*p.y;
        vec4 a=texture2D(tNoise,q*.53),b=texture2D(tNoise,q*vec2(4.5,1.7));
        float key=max(0.,dot(n,normalize(vec3(-.36,.73,.6))));
        float lit=(.4+.85*key)*(.85+.31*a.r)*(.94-.58*uNight);
        vec3 c=tint*lit;
        if(st.z<.5){
          float x=st.x*57.+a.r*3.5+b.g*1.13;
          float r=1.-smoothstep(.005,.23,abs(fract(x)-.52));
          c*=.44+.83*b.g+.57*a.r-.34*r;
          c=mix(c,vec3(.044,.07,.024),smoothstep(.52,.89,b.r*.44+a.r*.31+.25*n.y));
          c+=vec3(.29,.096,.012)*(.12+.62*b.r)*exp(-abs(p.y-3.16)*1.74)*(.5+.5*sin(p.x*5.+p.z));
        }else if(st.z<1.5)c+=vec3(.32,.22,.11)*pow(key,6.)*(.47+b.r);
        else if(st.z<3.5)c*=.64+.45*b.g+.46*st.y;
        else if(st.z<4.5)c+=vec3(.35,.53,.54)*pow(abs(sin((st.y+a.g*.05)*21.-uTime*${TAU/SILK.wave})),21.)*.71;
        else if(st.z>5.5)c=tint*1.6;
        else c*=1.26;
        gl_FragColor=vec4(c*(1.-.26*uRain),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh=new T.Mesh(geo,mat);mesh.name='Cổ thụ kết duyên';
  return mesh;
}
