import * as T from 'three';
import {SURFACE as S, ARENA as A} from '../timing.js';

// Keep a single batch. Static mountain and temple clusters share all vertices,
// only their index ranges change when crossing the frustum boundary.
export function clusters(geo,ends){
  const pos=geo.attributes.position,idx=geo.index,src=idx.array.slice();
  const p=new T.Vector3(),box=new T.Box3(),clip=new T.Frustum(),vp=new T.Matrix4();
  let start=0;
  const list=ends.map(end=>{
    box.makeEmpty();
    for(let j=start;j<end;j++)box.expandByPoint(p.fromBufferAttribute(pos,src[j]));
    box.expandByScalar(.35);
    const item={start,end,box:box.clone(),visible:true};start=end;
    return item;
  });
  idx.setUsage(T.DynamicDrawUsage);
  return (r,scene,camera)=>{
    clip.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    let changed=false;
    for(const item of list){
      const visible=clip.intersectsBox(item.box);
      if(visible!==item.visible){changed=true;item.visible=visible;}
    }
    if(!changed)return;
    let w=0;
    for(const item of list)if(item.visible){
      idx.array.set(src.subarray(item.start,item.end),w);w+=item.end-item.start;
    }
    idx.array.set(src.subarray(start),w);w+=src.length-start;
    geo.setDrawRange(0,w);idx.clearUpdateRanges();idx.addUpdateRange(0,w);idx.needsUpdate=true;
  };
}

// Break only the decorative top course of the parapet and trees outside
// the play space. The raised stone rim is solid, including after a break.
export function fractures(){
  const times=new Float32Array(40).fill(1e8);
  const anchors=Array.from(times,(_,i)=>{
    const tree=i>=32,a=(tree?(i-32+.5)/8:(i+.5)/32)*2*Math.PI;
    return {x:Math.sin(a)*(tree?15.7:11.15),z:Math.cos(a)*(tree?15.7:11.15)};
  });
  function strike(p,t,energy){
    if(energy<.68)return;
    let best=-1,dist=Infinity;
    for(let i=0;i<40;i++){
      const anchor=anchors[i],tree=i>=32;
      const d=Math.hypot(anchor.x-p.x,anchor.z-p.z);
      if(times[i]<1e7)continue;
      if(tree){
        if(energy>=.87&&d<6.1+1.7*energy)times[i]=t+d/S.fractureWave;
      }else if(d<1.55+energy*1.69&&d<dist){dist=d;best=i;}
    }
    if(best>=0)times[best]=t+dist/S.fractureWave;
  }
  return {times,strike,reset(){times.fill(1e8);}};
}

export const broken=`
uniform float brokenAt[40];
vec3 fell(vec3 w,int slot,float t){
  float k=clamp((t-brokenAt[slot])/${S.breakTime},0.,1.);
  if(k<=0.)return w;
  float ang=(float(slot-32)+.5)*.78539816;
  vec2 radial=vec2(sin(ang),cos(ang));
  vec2 d=w.xz-radial*15.7;
  float along=dot(radial,d),rise=w.y-.31;
  float turn=k*k*1.56;
  w.xz+=radial*(along*(cos(turn)-1.)+rise*sin(turn));
  w.y=.31+rise*cos(turn)-along*sin(turn)-2.8*k*k*k;
  return w;
}
vec3 shatter(vec3 w,int slot,float t,float partId){
  float dt=max(0.,t-brokenAt[slot]);
  if(dt<=0.)return w;
  float a=(float(slot)+.5)*.19634954,phase=partId*.057;
  vec2 ray=vec2(sin(a),cos(a)),side=vec2(ray.y,-ray.x);
  vec3 center=vec3(ray.x*11.15,.53,ray.y*11.15);
  vec3 d=w-center;
  float x=dot(d.xz,side);
  float v=dt*(6.+phase*2.);
  w.xz+=side*(x*(cos(v)-1.)-d.y*sin(v)+phase*dt*.46)+ray*(dt*(1.3+phase));
  w.y=center.y+x*sin(v)+d.y*cos(v)+dt*(1.37+phase-${(A.gravity*.5).toFixed(1)}*dt);
  return w;
}
`;
