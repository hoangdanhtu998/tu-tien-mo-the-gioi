import * as T from 'three';
import {kit,TAU} from './kit.js';

// Colour prefix encodes the surface response. The joined mesh retains just one
// material and one shadow caster. Each attachment has its own pivot ID.
export function relicKit(low){
  const k=kit(low);
  function ink(c,j){
    const i='!+~*^'.indexOf(c[0])+1;
    return [i?c.slice(1):c,j+100*i];
  }
  function bead(c,x,y,z,w,h,d,j=0,rz=0,rx=0,ry=0){
    const [color,id]=ink(c,j); k.oval(color,x,y,z,w,h,d,rx,ry,rz,id);
  }
  function panel(c,f,n,l,j=0){
    const [color,id]=ink(c,j);
    k.section(color,f,low?Math.max(2,Math.round(n*.64)):n,low?Math.max(1,Math.round(l*.67)):l,id);
  }
  function line(c,path,j=0,sides=7,steps,axis){
    const [color,id]=ink(c,j);
    k.loft(color,path,id,sides,steps,axis);
  }
  // Trace the raised seam on the very same surface as the shell.
  function seam(c,fn,r,j=0,n=12,axis){
    const path=Array.from({length:n+1},(_,i)=>[...fn(i/n),typeof r==='function'?r(i/n):r]);
    line(c,path,j,5,n,axis);
  }
  function rock(c,x,y,z,w,h,d,j=0){
    const [color,id]=ink(c,j);k.rock(color,x,y,z,w,h,d,0,0,0,id);
  }
  function shard(c,x,y,z,w,h,d,j=0){
    const [color,id]=ink(c,j);k.shard(color,x,y,z,w,h,d,0,0,0,id);
  }
  function build(){
    const g=k.build(),a=g.attributes;
    for(let i=0;i<a.joint.count;i++){
      const v=a.joint.getX(i);
      a.paint.setW(i,Math.floor(v/100));a.joint.setX(i,v%100);
    }
    return g;
  }
  return {low,line,bead,panel,seam,rock,shard,build};
}

export const tau=TAU, pi=Math.PI;
export const {sin,cos,abs,sqrt,pow}=Math;
export const rgb=(a,b,u)=>'#'+new T.Color(a).lerp(new T.Color(b),u).getHexString();
export function mirror(k,s){
  return (c,points,...args)=>k.line(c,points.map(([x,...p])=>[x*s,...p]),...args);
}
