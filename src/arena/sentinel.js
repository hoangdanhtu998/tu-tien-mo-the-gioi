import { relicKit, tau } from './relic-kit.js';

// Suspended temple sentinels. Joint 20 carries the crown, 21/22 the two blade fans.
export function sentinel(id,low){
  const k=relicKit(low),{line,shard,bead}=k;
  const king=id===15, bow=id===17;
  const jade=king?'#50efdc':bow?'#b9acff':'#ff8841';
  const enamel=king?'#15656a':bow?'#53437d':'#963c26';
  const gold='+#e3af5e',dark='*#162439',fire='!'+jade;
  const y=1.24;
  // Tapered hollow-looking breastplate and pendant keel
  line(dark,[[0,.17,0,.016],[0,.78,0,.24,.18],[0,1.34,0,.41,.31],[0,1.64,0,.29,.2],[0,1.85,0,.02]],0,8);
  for(let j=0;j<3;j++){
    const b=.61+j*.18;
    line(j===2?gold:enamel,[[-.23,b+.14,.1,.025],[0,b,.29,.076],[.23,b+.14,.1,.025]],0,5,6,[0,0,1]);
  }
  shard(fire,0,.45,.155,.056,.21,.061);
  // Broken solar disc, clasped at each end
  for(const s of [-1,1]){
    const joint=s<0?21:22;
    if(king||bow){
      const r=king?.88:.68;
      const arc=Array.from({length:19},(_,i)=>{
        const a=(.04+i*.025)*tau;
        return [s*r*Math.sin(a),y+r*Math.cos(a),-.28,i===0||i===18?.012:.032];
      });
      line(gold,arc,20,6,24,[0,0,1]);
      for(const i of [2,9,16])shard(fire,...arc[i].slice(0,3),.054,.094,.052,20);
    }
    // Crown prongs, visor and a swept cheek
    line(gold,[[s*.14,1.55,0,.105],[s*.38,1.79,0,.085],[s*.51,2.14,-.12,.005]],20);
    line(enamel,[[s*.07,1.36,.32,.04],[s*.32,1.56,.2,.14],[s*.57,1.65,0,.01]],0,5);
    line(fire,[[s*.05,1.35,.34,.015],[s*.21,1.4,.31,.036],[s*.33,1.48,.24,.005]]);
    for(let i=0;i<(king?5:bow?4:3);i++){
      const base=1.44-i*.105, x=(bow?1.45:king?1.14:.91)-i*.093;
      const h=(bow?2.06:king?1.96:1.2)-i*(bow?.35:.38);
      line(i%2?dark:enamel,[[s*.27,base,0,.055],[s*.55,base+.04,.01,.141,.18],
        [s*x*.8,(base+h)/2,-.04,.104,.13],[s*x,h,-.16,.003]],joint,6,9,[0,1,0]);
      line(gold,[[s*.36,base+.05,.14,.012],[s*.61,base+.07,.15,.032],
        [s*x,h,-.16,.004]],joint,5,7,[0,0,1]);
    }
    if(!bow)line(gold,[[s*.57,1.14,.08,.08],[s*.72,.88,.32,.098],[s*.61,.48,.54,.003]],joint);
  }
  shard(gold,0,1.65,.26,.13,.35,.1,20);
  shard(fire,0,1.68,.35,.053,.15,.03,20);
  bead(gold,0,1.1,.31,.169,.174,.06);
  shard(fire,0,1.1,.37,.103,.132,.083);
  const g=k.build();
  if(!king)g.scale(.77,.77,.77);
  return g;
}
