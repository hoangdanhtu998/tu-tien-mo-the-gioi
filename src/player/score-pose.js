import {B} from './bones.js';
import {arms} from './techniques.js';
import {smooth,mix} from '../world/noise.js';
import {ART,scoreTime} from '../timing.js';

const keys={
 R:arms.rest,B:arms.brace,P:arms.palm,E:arms.reach,O:arms.open,L:arms.low,T:arms.pull,
 H:arms.high,A:arms.loft,F:arms.fold,C:arms.cross,S:arms.sweep,D:arms.drive,K:arms.hook,
 I:arms.fist,X:arms.back,N:arms.point,W:arms.bow,G:arms.lid,M:arms.hammer,V:arms.spread,
};
export function strokeFrame(f,action,a,speed){
  const {timing:t,score:s,rule:r,hand,foot}=action,at=scoreTime(a,action);
  let i=0;
  while(i<t.dates.length-1&&at>=t.dates[i+1]-ART.swing)i++;
  const h=at-t.dates[i],u=smooth(i?-ART.swing:-t.travel,0,h);
  const pause=t.dates.length-1===i;
  const fade=smooth(t.last+ART.recover,r.timing.cool,at);
  const bend=4*u*(1-u),full=smooth(0,t.lock,at);
  const high=Math.min(1,s.rise*.27),wide=s.span*.28;
  const legAt=k=>Number(foot&&(k<=0||s.keys[k+1].includes('X'))||r.move.seq==='JK'&&s.school==='tan-tu'&&k===1);
  const kick=mix(legAt(i-1),legAt(i),u),active=i?1:u;
  f.u=u;f.bend=bend;f.weight=full*(1-fade);
  f.src=s.keys[Math.min(i,s.keys.length-1)];f.dst=s.keys[Math.min(i+1,s.keys.length-1)];
  f.follow=pause?smooth(0,ART.recover,h)*(1-fade):0;
  f.foot=kick*(1-smooth(.1,1.7,speed));f.extend=active;
  f.hand=hand;f.high=high;
  f.signedSpan=(i%2?-1:1)*wide;
  f.yaw=hand*(f.signedSpan*(u-.5)*1.42+.17*s.bow+wide*.16*f.follow);
  const sweep=/drop|cleave|hammer|slam|plunge/.test(action.kind);
  f.lean=mix((sweep?-.16:.04)*high,mix(sweep?.38:.12+s.bow*.092,-.24,kick),active)+.056*f.follow;
  f.bank=hand*(wide*.097+f.signedSpan*.12*bend-.08*f.follow);
  f.gust=f.weight*(.23*full+.82*bend+.53*active*(1-f.follow));
  f.dip=f.weight*(.058+high*.068+Math.abs(wide)*.025)*(sweep?.59+.41*active:1-.49*active)*(1-.82*smooth(.1,2,speed));
}
export function strikePose(f,set){
  const {bend,hand,bank,yaw,lean,follow,weight}=f;
  const lead=hand*f.signedSpan*bend*.13;
  set(B.spine,lean*.51,yaw*.52+lead,bank*.46);
  set(B.chest,lean*.49,yaw*.48-lead,bank*.54);
  set(B.head,-.63*lean,-.74*yaw,-.65*bank);
  for(let j=0;j<2;j++){
    const sign=j?hand:-hand,bone=sign<0?B.armR:B.armL;
    const a=keys[f.src[j]],b=keys[f.dst[j]];
    const u=f.u-bend*(j?.123:.034);
    const pitch=mix(a[0],b[0],u)-bend*(.067+.25*f.high)+.105*follow;
    const opening=mix(a[1],b[1],u)+.11*bend+Math.abs(f.signedSpan)*.065;
    set(bone,pitch,-sign*(.15+.094*f.high+.092*bend),sign*opening);
    set(bone+1,mix(a[2],b[2],u)-bend*.17-.14*follow,-sign*(.18+.135*f.signedSpan*(2*f.u-1)),sign*.08*f.high);
  }
  if(f.foot>0){
    const leg=hand===1?B.thighR:B.thighL,w=weight*f.foot;
    const reach=f.extend*(1-.39*follow);
    set(leg,-.87-.42*reach-.15*bend,.09*hand,-hand*(.095+.42*Math.abs(f.signedSpan)*reach),w);
    set(leg+1,1.32-1.18*reach,0,0,w);
    set(leg+2,.05+.22*reach,0,0,w);
  }
  set(B.sash,-.12-.28*f.gust+.14*follow,.06,.32*yaw-lead);
}
