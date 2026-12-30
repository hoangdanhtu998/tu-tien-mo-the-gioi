import * as T from 'three';
import { ARENA as A } from '../timing.js';
import { rng, clamp } from '../world/noise.js';
import { TAU } from './kit.js';

// One reusable batch for fractured stone, frozen plates, soul knots and leaves.
export function makeFragments(low){
  const geo=new T.OctahedronGeometry(),mat=new T.MeshStandardMaterial({roughness:.69,metalness:.09,flatShading:true});
  const mesh=new T.InstancedMesh(geo,mat,500),o=new T.Object3D(),color=new T.Color(),rand=rng(22);
  mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const bursts=[],leaves=Array.from({length:low?47:93},()=>[rand(),rand(),rand(),rand()]);
  let n=0;
  const fronts=[];
  function gust(p,t,force){
    if(fronts.length===4)fronts.shift();
    fronts.push({x:p.x,z:p.z,t,force});
  }
  function piece(c,x,y,z,w,h,d,a,b,r){
    if(n>=500)return;
    o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(a,b,r,'YXZ');o.updateMatrix();
    mesh.setMatrixAt(n,o.matrix);mesh.setColorAt(n++,color.set(c));
  }
  function burst(p,t,kind='stone'){
    if(bursts.length===7)bursts.shift();
    bursts.push({x:p.x,z:p.z,y:Math.max(0,p.y||0),t,kind,
      vx:.41*(p.vx||0)+(p.impulseX||0),vz:.41*(p.vz||0)+(p.impulseZ||0),energy:Math.max(.71,Math.min(1.34,Math.abs(p.vy||0)*.119))});
  }
  function draw(state,t){
    n=0;
    for(const b of bursts){
      const a=t-b.t, ice=b.kind==='ice', fire=b.kind==='burn', high=b.kind==='break';
      if(a>=A.mark)continue;
      for(let i=0;i<(high?25:15);i++){
        const l=leaves[i],angle=TAU*l[0],speed=1.15+l[1]*4.26;
        const up=(2.39+l[2]*4.46)*b.energy,land=(up+Math.sqrt(up*up+2*A.gravity*b.y))/A.gravity;
        const dt=a-land,air=dt<=0;
        const bound=Math.sqrt(up*up+2*A.gravity*b.y)*(.16+.19*l[3]);
        const y=air?b.y+up*a-.5*A.gravity*a*a:Math.max(0,dt*(bound-.5*A.gravity*dt));
        const slide=air?a:land+A.skid*(1-Math.exp(-dt/A.skid))*(ice?.81:.47);
        const r=.15+speed*slide,scale=(.021+.061*l[3])*clamp((A.mark-a)/A.settle)*(high?2:1);
        let x=b.x+Math.cos(angle)*r+b.vx*slide,z=b.z+Math.sin(angle)*r+b.vz*slide;
        const d=Math.hypot(x,z);
        if(d>10.94&&y<.31){const f=(10.94-.24*(d-10.94))/d;x*=f;z*=f;}
        piece(ice?'#abedff':fire?'#ff982e':i%4?'#817464':'#c89650',x,.021+y,z,
          scale,scale*(fire?3.1:ice?2.16:.66),scale,angle+slide*12,angle,angle*.5);
      }
    }
    for(const m of state.mobs){
      if(!m.hp)continue;
      const ice=m.ice>t, bind=m.root>t||m.shock>t,fire=m.dot;
      if(ice)for(let i=0;i<13;i++){
        const a=i*TAU/13,l=leaves[i],r=m.r*.93,k=clamp((t-m.freezeAt)/A.flash)*clamp((m.ice-t)/A.flash);
        const h=k*m.height*(.16+.32*l[1]);
        piece(i%3?'#76bbdf':'#caeeff',m.x+Math.sin(a)*r,m.y+h*.78,m.z+Math.cos(a)*r,.17,h,.213,-.31,a,.1);
      }
      if(bind||fire)for(let i=0;i<26;i++){
        const f=i/26,r=m.r+.074,h=(t/A.ember*3+leaves[i][2])%1;
        const a=TAU*f,b=bind?.067:.034;
        piece(bind?m.shock>t?'#a7caff':'#b6fcba':'#ff8724',m.x+Math.sin(a)*r,m.y+(bind?.68+.23*Math.sin(a*2):h*1.9),m.z+Math.cos(a)*r,b,bind?.052:.13,bind?.123:b,.1,a+1.57,0);
      }
    }
    const h=state.player;
    if(h.shield>0)for(let i=0;i<8;i++){
      const a=i*TAU/8+t/A.spin;
      piece('#fdd693',h.x+Math.sin(a)*.71,.67+.16*Math.sin(2*a),h.z+Math.cos(a)*.71,.093,.245,.066,0,a,0);
    }
    for(const l of leaves){
      const f=(t/A.snow+l[3])%1;
      let x=(l[0]-.5)*23+2*Math.sin(TAU*f),z=(l[1]-.5)*23,y=7*(1-f);
      for(const front of fronts){
        const age=t-front.t;
        if(age>A.wake+1)continue;
        const dx=x-front.x,dz=z-front.z,d=Math.sqrt(dx*dx+dz*dz+.013);
        const f=(age-d/A.impactWave)/A.wake;
        if(f<0||f>1)continue;
        const thrust=front.force*Math.sin(f*Math.PI)*Math.exp(-.36*(d+y));
        x+=dx/d*thrust*3.36;z+=dz/d*thrust*3.36;y+=thrust*2.53;
      }
      for(const m of state.mobs){
        if(m.pull?.well){
          const d=Math.hypot(x-m.x,z-m.z);
          if(d<7){const u=clamp((t-m.pull.start)/A.pull);x+=(m.x-x)*u;z+=(m.z-z)*u;y+=(1.4-y)*u;}
          break;
        }
      }
      piece(l[2]<.5?'#ad4522':'#d49438',x,y,z,.026,.06,.006,t/A.wing+l[2],f*17,f*12);
    }
    mesh.count=n;mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
  }
  return {mesh,draw,burst,gust,clear(){bursts.length=fronts.length=0;}};
}

