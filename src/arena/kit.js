import * as T from 'three';

// Bake each kit into one indexed geometry. The fourth colour channel is reserved
// for emissive inlays. Free hanging pieces share a joint code.
export function kit(low=false){
  const p=[],c=[],j=[],ix=[],norm=[];
  const m=new T.Matrix4(), v=new T.Vector3(),normal=new T.Matrix3(),q=new T.Quaternion(),col=new T.Color();
  function add(g,paint,x=0,y=0,z=0,w=1,h=1,d=1,rx=0,ry=0,rz=0,joint=0){
    const a=g.attributes.position;
    if(!g.attributes.normal)g.computeVertexNormals();
    const base=p.length/3;
    m.compose(v.set(x,y,z),q.setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(w,h,d));
    normal.getNormalMatrix(m);
    const glow=typeof paint==='string'&&paint.startsWith('!');
    col.set(glow?paint.slice(1):paint);
    for(let k=0;k<a.count;k++){
      v.fromBufferAttribute(a,k).applyMatrix4(m);
      if(!Number.isFinite(v.x)||!Number.isFinite(v.y)||!Number.isFinite(v.z))
        throw new Error(`Non-finite relic vertex at ${p.length/3} (joint ${joint})`);
      p.push(v.x,v.y,v.z);
      v.fromBufferAttribute(g.attributes.normal,k).applyNormalMatrix(normal);norm.push(v.x,v.y,v.z);
      c.push(col.r,col.g,col.b,glow?1:0);j.push(joint);
    }
    if(g.index)for(const n of g.index.array)ix.push(base+n);
    else for(let k=0;k<a.count;k++)ix.push(base+k);
  }
  const cube=new T.BoxGeometry(),crystal=new T.OctahedronGeometry(),boulder=new T.DodecahedronGeometry(1,0),gem=new T.IcosahedronGeometry(1,0);
  const box=(...args)=>add(cube,...args);
  const shard=(...args)=>add(crystal,...args);
  const rock=(...args)=>add(boulder,...args);
  const stone=(...args)=>add(gem,...args);
  function section(color,fn,n=10,l=2,joint=0){
    const verts=[],idx=[];
    for(let i=0;i<=n;i++)for(let k=0;k<=l;k++){
      verts.push(...fn(i/n,k/l));
      if(i&&k){const b=verts.length/3-1;idx.push(b-l-2,b-1,b,b-l-2,b,b-l-1);}
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);
    add(geo,color,0,0,0,1,1,1,0,0,0,joint);
  }
  function beam(color,a,b,r,s=r,n=7,joint=0){
    const v1=new T.Vector3(...a),v2=new T.Vector3(...b);
    const delta=v2.clone().sub(v1);
    const g=new T.CylinderGeometry(s,r,delta.length(),low?Math.min(n,5):n,1,n<8);
    g.applyQuaternion(q.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()));
    const mid=v1.lerp(v2,.5);
    add(g,color,mid.x,mid.y,mid.z,1,1,1,0,0,0,joint);
  }
  // Sweep elliptical sections along a spline with a parallel-transport frame.
  // Nodes are [x,y,z,half-width,half-depth]. Rings share the seam, including
  // normals, so highlights follow the curve without a ridge at the join.
  function loft(color,nodes,joint=0,sides=10,steps=(nodes.length-1)*2,axis=[1,0,0]){
    const points=nodes.map(([x,y,z])=>new T.Vector3(x,y,z));
    const curve=new T.CatmullRomCurve3(points,false,'catmullrom',.46);
    const right=new T.Vector3(...axis),up=new T.Vector3(),tangent=new T.Vector3(),mid=new T.Vector3();
    const verts=[],indices=[];
    if(low){sides=Math.max(5,Math.round(.7*sides));steps=Math.max(nodes.length-1,Math.round(.65*steps));}
    for(let j=0;j<=steps;j++){
      const t=j/steps;
      curve.getPoint(t,mid);curve.getTangent(t,tangent);
      if(Math.abs(right.dot(tangent))>.98)right.set(0,0,1);
      up.crossVectors(tangent,right).normalize();right.crossVectors(up,tangent).normalize();
      const k=t*(nodes.length-1),i=Math.min(nodes.length-2,Math.floor(k)),u=k-i;
      const a=nodes[i],b=nodes[i+1],w=a[3]*(1-u)+b[3]*u,d=(a[4]??a[3])*(1-u)+(b[4]??b[3])*u;
      for(let q=0;q<sides;q++){
        const angle=q*TAU/sides;
        v.copy(mid).addScaledVector(right,w*Math.cos(angle)).addScaledVector(up,d*Math.sin(angle));
        verts.push(v.x,v.y,v.z);
        if(j){const p=j*sides+q,f=j*sides+(q+1)%sides;indices.push(p-sides,f-sides,f,p-sides,f,p);}
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(indices);
    add(g,color,0,0,0,1,1,1,0,0,0,joint);
  }
  const smooth=new T.SphereGeometry(1,low?9:14,low?6:10);
  const bead=new T.SphereGeometry(1,low?6:8,low?4:5);
  const oval=(color,x,y,z,w,h,d,...rest)=>add(Math.max(w,h,d)>.245?smooth:bead,color,x,y,z,w,h,d,...rest);
  function build(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
    g.setAttribute('paint',new T.Float32BufferAttribute(c,4));
    g.setAttribute('joint',new T.Float32BufferAttribute(j,1));
    g.setIndex(ix);return g;
  }
  return {add,box,beam,rock,shard,stone,section,loft,oval,build,mark:()=>ix.length};
}
export const tonemap=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
`;
export const PI=Math.PI,TAU=2*PI;

