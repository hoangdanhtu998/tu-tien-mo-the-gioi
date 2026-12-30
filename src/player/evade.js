import { ARENA, EVADE } from '../timing.js';
import { smooth } from '../world/noise.js';
import { B } from './bones.js';
import * as T from 'three';

// The battle owns displacement. This layer only poses the body around that motion.
export function makeEvadePose(){
  let start=-Infinity,angle=0;
  const q=new T.Quaternion(),e=new T.Euler();
  function sample(t,face){
    const age=t-start;
    if(age<0||age>=ARENA.dodge+EVADE.settle)return null;
    const slide=smooth(0,EVADE.compress,age)*(1-smooth(ARENA.dodge*EVADE.release,ARENA.dodge,age));
    const land=smooth(ARENA.dodge*EVADE.release,ARENA.dodge+EVADE.absorb*.25,age)*
      (1-smooth(ARENA.dodge+EVADE.absorb*.25,ARENA.dodge+EVADE.settle,age));
    const dir=angle-face;
    return {x:Math.sin(dir),z:Math.cos(dir),slide,land,crouch:.105*slide+.075*land};
  }
  function apply(p,f){
    if(!f)return;
    const {x,z,slide:s,land:l}=f, r=p.turn;
    // Blend from the gait. The head counter-rotates to keep the target in view.
    function turn(i,a,b,c,w){r[i].slerp(q.setFromEuler(e.set(a,b,c,'YXZ')),w);}
    turn(B.spine,.22*z*s+.15*l,0,-.24*x*s,s*.72+l*.28);
    turn(B.chest,.24*z*s+.17*l,-.13*x*s,-.21*x*s,s*.75+l*.25);
    turn(B.head,-.22*z*s-.16*l,.14*x*s,.16*x*s,s*.68+l*.2);
    for(const [i,side] of [[B.armL,1],[B.armR,-1]]){
      turn(i,-.18-.40*z*s,side*.12*x*s,side*(.18+.28*s)-.18*x*s,.74*s+.18*l);
      turn(i+1,-.40-.37*s,0,0,.72*s+.18*l);
    }
    turn(B.sash,-.10-.27*z*s,0,-.28*x*s,.75*s+.2*l);
  }
  return {sample,apply,trigger(t,a){start=t;angle=a;},reset(){start=-Infinity;}};
}
