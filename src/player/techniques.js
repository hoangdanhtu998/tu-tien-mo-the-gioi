import {B} from './bones.js';
import {ARENA as A,CAST_POSE as P} from '../timing.js';
import {smooth,mix} from '../world/noise.js';

// Shoulder pitch, lateral opening and elbow flexion in anatomical radians.
// Full rotations are mirrored for the opposite lead. Scapular travel is
// distributed across the two spine links, the planted foot stays under IK.
export const arms={
  rest:[-.28,.34,-1.06], brace:[-.6,.43,-1.68], palm:[-1.39,.21,-.23],
  reach:[-1.55,.08,-.12], open:[-.87,1.37,-.33], low:[-.45,.16,-.41],
  pull:[.41,.38,-1.52], high:[-2.22,.43,-.68], loft:[-1.86,.86,-.28],
  fold:[-.92,.08,-1.32], cross:[-1.19,-.21,-.46], sweep:[-.22,1.43,-.41],
  drive:[-.98,.45,-.37], hook:[-.77,1.08,-1.18], fist:[.19,.24,-1.62],
  back:[.61,.62,-.34], point:[-1.16,.17,-.37], bow:[-1.17,.67,-.93],
  lid:[-1.32,.96,-.64], hammer:[-1.91,.18,-1.19], spread:[-.86,.86,-.43]
};
// Two guard keys and two follow-through keys, torso twist, pitch, compression,
// vertical mid-stroke shaping and off-hand lag (fractions of the strike time).
const tracks={
  slash:'sweep rest cross back .94 .18 .09 -.39 .41',
  scoop:'back brace loft rest .61 -.18 .15 .34 .51',
  cleave:'high bow low drive .73 .38 .15 -.28 .19',
  punch:'fist palm reach pull .74 .22 .1 .09 .43',
  jab:'pull point reach rest .54 .19 .08 .1 .25',
  staff:'hook bow point low .63 .34 .11 -.38 .31',
  clap:'open open cross cross .17 .16 .09 -.22 .08',
  fan:'cross rest open drive -.66 .11 .08 -.31 .54',
  flick:'brace drive point hook .32 .11 .055 .23 .67',
  kick:'rest fold back bow .46 -.28 .08 .18 .44',
  skate:'spread hook back open .69 .21 .17 -.15 .36',
  stomp:'bow high low hook .35 .29 .18 -.32 .31',
  lift:'back low high spread .48 -.17 .158 .38 .35',
  raise:'low low loft loft .15 -.14 .18 .27 .23',
  hoist:'rest back high lid .29 -.23 .17 .4 .31',
  hammer:'hammer brace drive point .56 .44 .14 -.21 .52',
  drop:'high loft low palm .25 .34 .134 -.23 .44',
  slam:'hammer hammer drive low .13 .43 .135 -.35 .14',
  veil:'fold high open hook .18 -.08 .075 -.13 .69',
  gather:'open sweep fold fold .11 .1 .091 -.12 .46',
  draw:'reach open fist brace -.51 -.16 .09 -.42 .43',
  pull:'palm drive pull fist -.66 -.24 .111 .28 .31',
  dash:'fist rest palm back .64 .42 .093 .22 .52',
  palm:'pull fold palm spread .46 .2 .092 -.11 .45',
  seal:'rest bow fold cross .16 .14 .06 -.24 .62',
  push:'hook rest palm point .33 .31 .116 -.14 .14',
  shove:'brace brace reach palm .24 .31 .13 .12 .13',
  guard:'low rest fold bow -.19 .09 .111 -.23 .12',
  wall:'low fold open sweep -.44 .22 .145 -.46 .42',
  hook:'low spread brace pull .57 -.14 .118 -.33 .59',
  bind:'lid open cross palm .26 .18 .1 -.26 .33',
  open:'fold fold sweep open .19 -.13 .075 .21 .26',
  scatter:'high fold sweep spread .51 .21 .09 -.41 .56',
  spark:'loft hook cross back .71 .31 .097 .28 .43',
  freeze:'cross fold open palm -.34 .2 .127 .34 .64',
  coil:'low open lid cross .55 -.16 .112 -.51 .61',
  plunge:'high brace point back .59 .33 .122 .27 .56',
  whip:'hook pull cross spread .79 .16 .083 -.52 .78',
  pluck:'bow drive low fold .23 .21 .064 .24 .57',
  weave:'bow low open cross -.33 .1 .078 -.32 .83',
  sweep:'back open cross hook .83 .19 .12 .48 .44',
};
for(const [name,str] of Object.entries(tracks)){
  const a=str.split(' ');
  tracks[name]=a.map((x,i)=>i<4?arms[x]:Number(x));
}

// There is no independent clip clock. The same sample drives secondary
// cloth impulses, locomotion height and the socket ribbon history.
// Backhand rising cut, high return, descending split. Each contact key
// doubles as the wind-up of the following stroke, without snapping to idle.
const cuts=[
  [arms.hook,arms.brace,-.65,.08,-.14],
  [arms.cross,arms.open,.59,.23,.14],
  [arms.loft,arms.fold,-.44,-.095,-.18],
  [arms.drive,arms.back,.28,.36,.09],
];
export function thunderPose(f,set,weight){
  const i=f.swing[2]>0?2:f.swing[1]>0?1:0;
  const k=f.swing[i],arc=4*k*(1-k),a=cuts[i],b=cuts[i+1];
  const yaw=mix(a[2],b[2],k)-.08*f.tail,lead=(i===1?-1:1)*arc*.11;
  const lean=mix(a[3],b[3],k)-.13*f.tail,bank=mix(a[4],b[4],k);
  set(B.spine,.52*lean,.48*yaw+lead,.46*bank);
  set(B.chest,.48*lean,.52*yaw-lead,.54*bank);
  set(B.head,-.62*lean,-.73*yaw,-.58*bank);
  for(let j=0;j<2;j++){
    const sign=j?1:-1,id=j?B.armL:B.armR;
    const u=k-arc*(j?.108:.036);
    set(id,mix(a[j][0],b[j][0],u)-.16*arc+.11*f.tail,-.18*sign,sign*(mix(a[j][1],b[j][1],u)+.13*arc),weight);
    set(id+1,mix(a[j][2],b[j][2],u)-.13*arc-.14*f.tail,-sign*(.22+.17*arc),0,weight);
  }
  set(B.sash,-.12-.24*arc,.08,yaw*.31-lead);
}
export function sampleStroke(f,style,h){
  const tr=tracks[style.kind];
  const duration=(style.beats-1)*A.nextHit;
  const cycle=Math.max(0,Math.min(style.beats-1,Math.floor(h/A.nextHit)));
  const local=h-cycle*A.nextHit;
  const extend=smooth(0,P.strike,local);
  const retract=cycle<style.beats-1?smooth(P.strike,A.nextHit,local):smooth(P.strike,P.recoil,local)*.18;
  f.drive=extend-retract;
  f.delay=smooth(0,P.strike*(1+tr[8]),local)-retract;
  f.wheel=h<=0?0:Math.sin(Math.PI*Math.min(1,h/Math.max(P.strike,duration+P.strike)));
  f.whip=h<=0?0:Math.sin(Math.PI*Math.min(1,local/A.nextHit));
  f.tail=smooth(P.strike,P.recoil,h-duration)*(1-smooth(P.recoil,P.recover,h-duration));
  f.tr=tr;
  const down=tr[5]>.25||style.kind==='stomp';
  f.dip=tr[6]*(1+style.reach*.16)*(down?.43+.57*f.drive:1-.78*f.drive);
  f.gust=extend*(1-smooth(P.strike,P.billow,h-duration));
}
export function articulate(f,s,set,speed,weight,strength,sweep){
  const tr=f.tr,u=f.drive,hand=s.hand;
  const sway=tr[4]*(-.64-.16*sweep+1.64*u)+s.arc*.17*f.wheel;
  const heavy=['cleave','stomp','plunge','hammer'].includes(s.kind);
  const trail=heavy?.21:.115;
  const yaw=hand*(sway+s.reach*.118+trail*f.tail);
  const lean=mix(tr[5]<0?.22:-.07,tr[5],u)+.064*s.lift+.086*f.tail;
  const bank=hand*(s.arc*.131+s.lift*.09*f.whip-.141*sway);
  // The hips initiate the turn and the chest follows through after contact.
  const counter=hand*(u-f.delay)*.27;
  set(B.spine,lean*.57,yaw*.49+counter,bank*.47);
  set(B.chest,lean*.43+(heavy?.083:-.034)*f.tail,yaw*.51-counter,bank*.53);
  set(B.head,-.69*lean,-.79*yaw,-bank*.68);
  for(let j=0;j<2;j++){
    const sign=j?hand:-hand,bone=sign<0?B.armR:B.armL,a=tr[j],b=tr[j+2];
    const k=j?f.delay:u;
    const bend=4*k*(1-k);
    const pitch=mix(a[0],b[0],k)+s.lift*(j?.22:-.23)+bend*tr[7]+f.tail*(j?-.088:trail);
    const open=mix(a[1],b[1],k)+s.arc*(j?-.15:.17)+.18*s.reach*f.whip;
    const elbow=Math.min(-.06,mix(a[2],b[2],k)+s.reach*(j?-.17:.18)-.18*f.whip);
    const w=weight*Math.min(1,strength+.058);
    set(bone,pitch,-sign*(.15+s.reach*.153+s.arc*.25*k),sign*open,w);
    set(bone+1,elbow,-sign*(.23+s.arc*.21+tr[7]*f.whip),sign*.13*s.lift,w);
  }
  const stomp=s.kind==='stomp',slide=s.kind==='skate';
  if(s.kind==='kick'||stomp||slide){
    const w=weight*(1-smooth(.1,1.6,speed)),leg=hand===1?B.thighR:B.thighL;
    // The stomp reaches the contact height through the existing leg solver.
    const kick=stomp?1-smooth(0,.91,u):1;
    const side=-hand*(.14+s.arc*.11+(slide?.65:.28)*f.whip);
    set(leg,-1.16-(.47+s.lift*.31)*u,-hand*s.arc*.19,side,w*kick);
    set(leg+1,1.53-1.27*u,0,0,w*kick);
    set(leg+2,.19,0,0,w*kick);
  }
  set(B.sash,-.09-.32*f.gust+.14*f.tail,.07,yaw*.29-counter);
}
