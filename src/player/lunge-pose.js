import { EVADE } from '../timing.js';
import { smooth } from '../world/noise.js';

// Shares the ground-aware leg targets with the evade pose. The cast still owns
// the arms, and the battle owns the root displacement.
export function sampleLunge(l,t,face){
  if(!l||l.cancelled||t<l.start||t>=l.hit+EVADE.settle)return null;
  const stop=Math.min(l.hit,l.blockedAt??l.hit);
  const load=smooth(l.start,l.launch,t),out=1-smooth(stop,stop+EVADE.absorb,t);
  const slide=load*out,land=smooth(stop-EVADE.compress,stop,t)*(1-smooth(stop,stop+EVADE.settle,t));
  const x=l.dx*Math.cos(face)-l.dz*Math.sin(face),z=l.dx*Math.sin(face)+l.dz*Math.cos(face);
  return {x,z,slide,land,crouch:(l.path==='skate'?.10:.075)*slide+.055*land};
}
