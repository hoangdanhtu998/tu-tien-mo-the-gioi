import * as T from 'three';
import { LOOP, RAIN, SURFACE as S } from '../timing.js';
import { U } from './air.js';
import { rng, smooth } from './noise.js';

export function rainAt(t, weather) {
  if (weather === 'clear') return 0;
  if (weather === 'rain') return 1;
  const a=((t%LOOP)+LOOP)%LOOP;
  let k=0;
  for(const [start,on,off,end] of RAIN.showers)k=Math.max(k,smooth(start,on,a)*(1-smooth(off,end,a)));
  return k;
}

// A repeating, world-aligned volume. Wrapping is relative to the eye, so rain
// does not stick to the screen while the player turns or runs.
export function makeRain(tier,arena=false) {
  const g=new T.InstancedBufferGeometry(), random=rng(138);
  const count=tier==='low'?2900:tier==='medium'?4600:6600;
  const drops=new Float32Array(count*4);
  for(let i=0;i<drops.length;i++)drops[i]=random();
  g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));
  g.setAttribute('drop',new T.InstancedBufferAttribute(drops,4));
  g.setIndex([0,1,2,0,2,3]); g.instanceCount=count;
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    defines:arena?{ARENA_RAIN:1}:{},
    uniforms:{uEye:U.uEye,uTime:U.uTime,uRain:U.uRain,uNight:U.uNight},
    vertexShader:`
      attribute vec4 drop;
      uniform vec3 uEye;
      uniform float uTime,uRain;
      varying float light;
      varying vec2 q;
      void main(){
        float speed=.76+.48*drop.w;
        float gust=sin(uTime*${(Math.PI*2/RAIN.gust).toFixed(5)});
        vec3 box=vec3(19.,13.,19.);
        vec3 vel=vec3(.61,-${RAIN.fall.toFixed(3)},${RAIN.drift.toFixed(3)})*speed;
        vec3 p=mod(drop.xyz*box+vel*uTime+vec3(0.,0.,gust*.74)-uEye+.5*box,box)-.5*box;
        float splash=0.,height=1.;
        #ifdef ARENA_RAIN
          height=mod(drop.y*13.+vel.y*uTime+2.45,13.)-2.45;
          p.y=height-uEye.y;
          if(height<0.){
            float age=height/vel.y;
            float life=${S.splash}*(.68+.32*drop.x);
            if(age>life||length(p.xz+uEye.xz)>10.95){
              gl_Position=vec4(2.,2.,2.,1.);light=0.;q=vec2(0.);return;
            }
            float phi=drop.z*69.11;
            vec2 direction=vec2(sin(phi),cos(phi));
            p.xz-=vel.xz*age;
            p.xz+=direction*age*(.48+drop.y*.73);
            p.y=.014+8.4*age*(life-age)-uEye.y;
            splash=1.-age/life;
          }
        #endif
        float dist=length(p);
        light=(1.-smoothstep(6.,9.5,dist))*smoothstep(1.,2.4,dist)*(.19+.19*drop.y)
          *smoothstep(.0,.165,uRain-drop.w*.80);
        vec4 mv=viewMatrix*vec4(p+uEye,1.);
        vec3 axis=mat3(viewMatrix)*(vel+vec3(0.,0.,.80*gust));
        q=position.xy;
        if(splash>0.){
          light*=2.4*splash;
          mv.xy+=vec2(position.x,position.y-.5)*vec2(.014,.041)*(.45+.55*splash);
        }else{
          mv.xyz+=axis*(position.y-.5)*min(.013+.017*drop.x,2.*height/abs(vel.y));
          mv.xy+=normalize(vec2(-axis.y,axis.x)+vec2(.00001))*position.x*.0054;
        }
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      varying vec2 q;
      varying float light;
      uniform float uNight;
      void main(){
        float a=light*(1.-abs(q.x))*sin(q.y*3.14159);
        gl_FragColor=vec4(vec3(.55,.76,.93)*(1.-.65*uNight),a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh=new T.Mesh(g,mat);
  mesh.name='Mưa';mesh.frustumCulled=false;mesh.renderOrder=8;
  return mesh;
}
