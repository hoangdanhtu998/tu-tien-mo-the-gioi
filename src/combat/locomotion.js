import { SCORES } from './scores.js';
import { scoreTiming } from '../timing.js';
import { smooth } from '../world/noise.js';

// Only these authored paths move the caster. The locked strike plane stays fixed.
export function makeLunge(rule,aim,t){
  const path=SCORES[rule.move.vfx]?.path;
  if(path!=='skate'&&path!=='ram')return null;
  const timing=scoreTiming(rule);
  return {path,start:t,launch:t+timing.launch,hit:t+timing.dates[0],dx:aim.dx,dz:aim.dz,
    distance:path==='skate'?.72:.48,done:0,cancelled:false,blocked:false};
}

// Fixed-tick movement, capped at the first body in the path. No teleporting
// through targets, and a blocked step never resumes behind them.
export function advanceLunge(p,l,t,mobs,bound){
  if(!l||l.cancelled||l.blocked||t<l.launch)return;
  const goal=l.distance*smooth(l.launch,l.hit,t),d=goal-l.done;
  if(d<=1e-8)return;
  let step=d;
  const along=p.x*l.dx+p.z*l.dz,disc=along*along+bound*bound-p.x*p.x-p.z*p.z;
  step=Math.min(step,Math.max(0,-along+Math.sqrt(Math.max(0,disc))));
  for(const m of mobs){
    if(m.hp<=0||m.y>1.1)continue;
    const x=m.x-p.x,z=m.z-p.z,along=x*l.dx+z*l.dz;
    const side=x*l.dz-z*l.dx,r=.34+m.r;
    if(along<0||Math.abs(side)>=r)continue;
    const entry=along-Math.sqrt(Math.max(0,r*r-side*side));
    step=Math.min(step,Math.max(0,entry-.015));
  }
  p.x+=l.dx*step;p.z+=l.dz*step;l.done+=step;
  if(step<d-1e-8){l.blocked=true;l.blockedAt=t;}
}
