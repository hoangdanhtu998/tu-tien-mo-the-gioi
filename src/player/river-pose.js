// The traveller turns from the hips, leads with the forearm and lets the
// shoulders and gaze settle after the wave. The leg solver retains foot contact.
import * as T from 'three';
import {B} from './bones.js';
import {smooth,mix} from '../world/noise.js';
import {castTiming,scoreTiming,RIVER as R} from '../timing.js';

export function makeRiverPose(){
  const q=new T.Quaternion(),e=new T.Euler();
  let start=0,score=null,until=0;
  function trigger(move,t){
    score=null;
    if(move.vfx!=='thanh-hu-mon-ik')return;
    const timing=castTiming(move.dmg);
    score=scoreTiming({timing,hits:1,power:move.dmg});
    start=t;until=timing.cool;
  }
  function apply(pose,t,speed){
    if(!score)return;
    const a=t-start;
    if(a<0||a>=until)return;
    const load=smooth(0,score.lock,a);
    const sweep=smooth(score.launch,score.dates[0],a);
    const fade=1-smooth(score.last+R.poseLag,until,a);
    const w=load*fade*(1-.45*smooth(.3,2.5,speed));
    const lag=smooth(score.launch+R.poseLag,score.dates[0]+R.poseLag,a);
    function turn(i,x,y,z,k){
      pose.turn[i].slerp(q.setFromEuler(e.set(x,y,z,'YXZ')),w*k);
    }
    const twist=mix(-.58,.64,sweep),bank=mix(-.14,.19,sweep);
    turn(B.spine,.16+.10*sweep,twist*.44,bank*.48,.60);
    turn(B.chest,.13+.10*sweep,twist*.56,bank*.52,.66);
    turn(B.head,-.10,-mix(-.42,.48,lag),-.45*bank,.60);
    // The leading palm cuts sideways; the other arm counterbalances.
    turn(B.armL,-.68-.35*sweep,-.30+.75*sweep,.48+.31*sweep,.55);
    turn(B.foreL,-.62+.38*sweep,-.08,0,.50);
    turn(B.armR,-.30+.28*sweep,.22-.25*sweep,-.49-.20*sweep,.45);
    turn(B.sash,-.14-.26*sweep,.09,twist*.27,.56);
  }
  return {trigger,apply,reset(){score=null;}};
}
