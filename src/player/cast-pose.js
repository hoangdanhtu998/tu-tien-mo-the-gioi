import * as T from 'three';
import { STYLES } from '../combat/styles.js';
import { sampleStroke,articulate,thunderPose } from './techniques.js';
import {strokeFrame,strikePose} from './score-pose.js';
import { B } from './bones.js';
import { smooth, mix } from '../world/noise.js';
import { CAST_POSE as P, castTiming, THO_WIRE, thunderTime, thunderBeat, THUNDER as V } from '../timing.js';

// Shoulder pitch/abduction, elbow flexion, in radians. Each pose is approached
// from the current stride. The pelvis is lowered before solving both legs.
const motions = {
  //         wind up (right, left)                    release (right, left)             twist    lean   dip
  raise: [[-.20,.47,-.48, -.20,.47,-.48], [-1.68,.95,-.57, -1.68,.95,-.57],           .08, -.17, .146],
  slam:  [[-1.91,.83,-.87, -1.62,.72,-.74], [-.80,.42,-.17, -.74,.50,-.28],            .20,  .39, .135],
  slash: [[-.46,1.32,-.90, -.68,.39,-1.12], [-1.36,.16,-.32, .32,.89,-.29],             .88,  .19, .074],
  bind:  [[-.92,1.28,-.83, -.92,1.28,-.83], [-1.40,.17,-.73, -1.40,.17,-.73],           .10,  .15, .084],
  guard: [[-.21,.24,-1.57, -.22,.27,-1.57], [-1.22,.64,-.51, -1.22,.64,-.51],           .10,  .08, .089],
  pierce:[[ .24,.39,-1.41, -.87,.20,-.75], [-1.53,.17,-.15, .25,.65,-.46],              .53,  .22, .065],
  kick:  [[-.42,.45,-1.15, -.61,.57,-1.18], [.45,.95,-.44, -.71,.83,-.87],              .32, -.23, .063],
  call:  [[-.30,.62,-1.01, -.30,.62,-1.01], [-1.28,1.19,-.49, -1.28,1.19,-.49],         .12, -.09, .069],
  palm:  [[ .20,.42,-1.46, -.81,.59,-.96], [-1.29,.25,-.34, -.22,.80,-.93],             .44,  .18, .062],
};
function motion(move,form) {
  if(move.vfx==='tho')return 'raise';
  if(move.seq.endsWith('K')||/Cước|^Đá /.test(move.name))return 'kick';
  if(/hands|cage|chain|void|knot/.test(form))return 'bind';
  if(/skyblade|fall|hammer|bolt|axe/.test(form))return 'slam';
  if(/cut|sword|sweep|fan|moon|staff/.test(form))return 'slash';
  if(/shield|gate|dome|wall/.test(form))return 'guard';
  if(/needle|rail|lance|thread/.test(form))return 'pierce';
  if(/spike|ice|thorn|root|crest|pillar|slab/.test(form))return 'raise';
  return move.dmg>=3?'call':'palm';
}
export function makeCastPose() {
  const q=new T.Quaternion(),e=new T.Euler(),prev=Array.from({length:B.sash+1},()=>new T.Quaternion());
  const current=prev.map(()=>new T.Quaternion());
  const frame={};
  let contact, style, cue=null, kind, start, strength, weight=0, drive=0, sweep=0, dip=0, priorDip=0, overlap=false, gust=0, cross=1;
  function trigger(move,form,t,hits=null){
    contact=hits;
    overlap=!!cue && t-start<cue.cool;
    priorDip=dip;
    if(overlap)for(let i=0;i<prev.length;i++)prev[i].copy(current[i]);
    start=t;cue=move.vfx==='tho'?THO_WIRE:castTiming(move.dmg);
    style=STYLES[move.vfx];
    kind=motion(move,form);strength=.79+move.dmg*.042;
  }
  function prepare(t,speed,seated) {
    const a=t-start;
    if(!cue||a<0||a>=cue.cool||seated){weight=dip=gust=0;return 0;}
    const h=a-cue.hit;
    const load=smooth(0,cue.build,a), release=smooth(0,P.release,h);
    const settle=smooth(cue.hit+P.follow,cue.cool,a);
    drive=release*(1-.19*smooth(P.release,P.follow,h));
    weight=load*(1-settle);sweep=smooth(cue.build,cue.lock,a);
    cross=overlap?smooth(0,P.overlap,a):1;
    if(contact?.score){
      strokeFrame(frame,contact,a,speed);
      weight=frame.weight;gust=frame.gust*strength;
      dip=mix(priorDip,frame.dip,cross);
      return dip;
    }
    if(contact){
      const age=thunderTime(a,contact),ready=thunderBeat(0)-V.flight-V.hold;
      const p=frame.swing??=new Float32Array(3);
      for(let i=0;i<3;i++)p[i]=smooth(thunderBeat(i)-V.flight,thunderBeat(i),age);
      weight=smooth(0,ready,a)*(1-smooth(thunderBeat(2)+P.recoil,cue.cool,age));
      frame.tail=smooth(0,P.recoil,age-thunderBeat(2));
      gust=(p[0]-p[1]+p[2])*(1-frame.tail);
      dip=mix(priorDip,weight*(.098-.054*p[0]-.017*p[1]+.092*p[2]-.071*frame.tail)*(1-.82*smooth(.1,2,speed)),cross);
      return dip;
    }
    if(style){
      sampleStroke(frame,style,h);
      dip=mix(priorDip,frame.dip*weight*(1-.82*smooth(.1,2,speed)),cross);
      gust=frame.gust*strength;
      return dip;
    }
    const spring=kind==='slam'?(.36+.64*release):1-.79*release;
    dip=mix(priorDip,motions[kind][4]*spring*weight*(1-.82*smooth(.1,2,speed)),cross);
    gust=release*(1-smooth(P.release,P.billow,h))*strength;
    return dip;
  }
  function apply(pose,speed) {
    const r=pose.turn;
    if(weight>0){
      const [ready,hit,yaw,lean]=motions[kind];
      const twist=yaw*(-.59-.18*sweep+1.69*drive);
      const bend=mix(kind==='raise'?.26:-.04,lean,drive);
      function set(i,x,y,z,w=weight){
        r[i].slerp(q.setFromEuler(e.set(x,y,z,'YXZ')),w);
      }
      if(contact?.score)strikePose(frame,set);
      else if(contact)thunderPose(frame,set,weight);
      else if(style)articulate(frame,style,set,speed,weight,strength,sweep);
      else {
      set(B.spine,bend*.52,twist*.47,0);
      set(B.chest,bend*.48,twist*.53,-.13*twist);
      set(B.head,-bend*.71,-twist*.74,.078*twist);
      for(let i=0;i<=3;i+=3) {
        const sign=i?1:-1, arm=i?B.armL:B.armR;
        set(arm,mix(ready[i],hit[i],drive),-sign*.095,sign*mix(ready[i+1],hit[i+1],drive),weight*strength);
        set(arm+1,mix(ready[i+2],hit[i+2],drive),-sign*.16,0,weight*strength);
      }
      if(kind==='kick'){
        // Let the locomotion solver own both feet as soon as running takes over.
        const w=weight*(1-smooth(.1,1.6,speed));
        set(B.thighR,-1.18-.41*drive,-.06,-.10,w);
        set(B.shinR,1.52-1.29*drive,0,0,w);
        set(B.footR,.18,0,0,w);
      }
      set(B.sash,-.11-.29*gust,.07,twist*.28);
      }
    }
    for(let i=0;i<r.length;i++){
      if(cross<1&&weight>0)r[i].slerp(prev[i],1-cross);
      current[i].copy(r[i]);
    }
  }
  return {trigger,prepare,apply,reset(){cue=null;weight=dip=gust=0;cross=1;},get wind(){return 1.4+gust*3.6;}};
}
