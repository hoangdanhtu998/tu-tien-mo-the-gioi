import {STYLES} from './styles.js';
import {SCORES} from './scores.js';
import {scoreTiming} from '../timing.js';

// Pure presentation state, one record per cast. No references back to enemies.
export function performanceFor(rule){
  const id=rule.move.vfx,score=SCORES[id];
  if(!score)return null;
  const style=STYLES[id],kind=style?.kind??'bind',hits=[],spots=[];
  return {score,rule,kind,hand:style?.hand??1,foot:/^(kick|skate|stomp)$/.test(kind),
    hits,spots,timing:scoreTiming(rule)};
}
export function registerContact(action,cast,step,m,t){
  const a=cast.aim,earth=action.rule.move.vfx==='tho',x=m.x-(earth?a.x:a.ox),z=m.z-(earth?a.z:a.oz);
  const age=t-cast.t,first=action.hits[step]===undefined;
  if(first)action.hits[step]=age;
  action.spots.push({step,age,x:x*a.dz-z*a.dx,y:m.y+m.height*(action.foot?.28:.52),z:x*a.dx+z*a.dz-m.r*.82});
  return first;
}
