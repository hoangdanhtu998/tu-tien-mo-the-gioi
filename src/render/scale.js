import { SCALING as S } from '../timing.js';

// Frame intervals come from the shared game clock. A quick downshift and slow
// recovery avoid resizing offscreen targets around every single impact.
export function resolution(renderer,limit,enabled=true){
  let scale=1, count=0, elapsed=0, last, stable=0;
  function size(){
    const ceiling=enabled?Math.sqrt(2304000/(innerWidth*innerHeight)):Infinity;
    renderer.setPixelRatio(Math.min(devicePixelRatio,limit,ceiling)*scale);
    renderer.setSize(innerWidth,innerHeight,false);
  }
  function frame(t){
    const dt=t-last;last=t;
    if(!enabled||!(dt>0&&dt<=S.cap))return;
    count++;elapsed+=dt;
    if(elapsed<S.sample)return;
    const average=elapsed/count;
    const old=scale;
    stable=average<S.good?stable+elapsed:0;
    if(average>S.slow)scale=Math.max(.63,scale*.855);
    if(stable>=S.stable){scale=Math.min(1,scale/.855);stable=0;}
    if(Math.abs(old-scale)>.001)size();
    count=elapsed=0;
  }
  return {frame,size,get scale(){return scale;}};
}

