import { relicKit, pi, sin, cos } from './relic-kit.js';

// One fused, low-slung six-limbed mineral beast. The shell is grown from
// overlapping asymmetric plates; the belly and limbs stay broad and load-bearing.
export function stoneWarden(low=false){
  const k=relicKit(low),{line,bead,panel,seam,rock,shard}=k;
  const dark='#51493d',body='#927e62',stone='*#77766b',stoneWarm='*#95836b',
    calcite='^#d1bd91',bone='^#dccba5',copper='+#96734d',
    jade='#588d70',eye='#a77b43',socket='#292a25';

  // A compressed thorax with a sloping shoulder and a counterweighted rear.
  line(dark,[[0,.76,-1.04,.10,.10],[0,.82,-.78,.32,.31],[0,.89,-.39,.48,.43],
    [0,.96,.02,.51,.44],[0,1.02,.40,.43,.38],[0,1.04,.70,.28,.29],[0,1.01,.86,.08,.10]],0,15,30,[1,0,0]);
  line(body,[[0,.65,-.77,.20,.18],[0,.69,-.45,.37,.27],[0,.72,-.05,.43,.29],
    [0,.76,.34,.35,.25],[0,.79,.58,.22,.18]],0,12,20,[1,0,0]);
  // Broad chest keel and overlapping throat folds carry the head's weight.
  line(stoneWarm,[[0,.84,.32,.27,.26],[0,.92,.57,.30,.27],[0,1.08,.78,.24,.22],
    [0,1.17,.92,.19,.17]],3,13,16,[1,0,0]);
  line(calcite,[[0,.69,.39,.21,.11],[0,.73,.58,.24,.12],[0,.78,.76,.18,.08]],3,9,12,[1,0,0]);

  // Four shell plates use uneven crowns and chipped shoulders, not a repeated
  // row of spikes. Their slight offsets give the back a readable broken ridge.
  const plates=[
    {z:-.53,len:.42,w:.42,h:.34,x:-.035,phase:.6,c:stone},
    {z:-.16,len:.48,w:.48,h:.42,x:.018,phase:2.3,c:stoneWarm},
    {z:.25,len:.44,w:.48,h:.47,x:-.026,phase:4.1,c:stone},
    {z:.59,len:.34,w:.40,h:.40,x:.045,phase:5.8,c:stoneWarm},
  ];
  for(const a of plates){
    const crown=(x,z)=>Math.pow(Math.max(.012,1-x*x),.58)*(.78+.22*Math.cos(z*pi/2));
    panel(a.c,(u,v)=>{
      const x=(u-.5)*2,z=(v-.5)*2,edge=Math.sqrt(Math.max(.04,1-z*z*.68));
      const chipped=.036*sin(a.phase+x*3.7+z*2.4)+.018*sin(a.phase*1.7+x*7.1-z*4.2);
      return [a.x+a.w*x*edge+.025*sin(z*2.5+a.phase),
        1.15+a.h*crown(x,z)+chipped*(.25+.75*Math.abs(x)),
        a.z+a.len*z+.025*sin(x*3.4+a.phase)];
    },low?12:19,low?6:10,0);
    // Broken mineral seams follow just portions of each plate edge.
    seam(copper,u=>{
      const x=(u-.5)*1.72,edge=Math.sqrt(Math.max(.04,1-.74*.74));
      return [a.x+a.w*x*edge,1.164+a.h*crown(x,.74),a.z+a.len*.74+.02*sin(x*3+a.phase)];
    },.009,0,low?7:12,[1,0,0]);
    seam(dark,u=>{
      const x=(u-.5)*1.62,edge=Math.sqrt(Math.max(.04,1-.71*.71));
      return [a.x+a.w*x*edge,1.163+a.h*crown(x,-.71),a.z-a.len*.71+.02*sin(x*3+a.phase)];
    },.013,0,low?7:12,[1,0,0]);
  }

  // Two shoulder mantles differ in height and damage. The left carries a
  // weathered calcite horn; the right is split into a low broken ridge.
  panel(stoneWarm,(u,v)=>{
    const s=(u-.5)*2,t=v;
    return [-.38-.23*s*(.75+.25*t),1.05+.31*t+.12*(1-s*s)-.045*s*t,.42-.33*t+.05*s];
  },low?9:14,low?5:8,0);
  panel(stone,(u,v)=>{
    const s=(u-.5)*2,t=v;
    return [.39+.19*s*(.8+.2*t),1.08+.21*t+.10*(1-s*s)+.025*sin(s*4),.24-.30*t+.04*s];
  },low?8:13,low?5:7,0);
  line(calcite,[[-.44,1.25,.48,.12,.10],[-.50,1.49,.55,.092,.07],[-.48,1.70,.61,.052,.045],[-.42,1.79,.69,.004,.004]],0,9,13,[1,0,0]);
  line(stoneWarm,[[.08,1.32,.31,.23,.17],[.13,1.51,.22,.20,.13],[.21,1.68,.07,.15,.10],
    [.32,1.82,-.12,.09,.065],[.39,1.86,-.24,.002,.003]],0,10,12,[1,0,0]);
  line(calcite,[[.10,1.39,.29,.022,.016],[.18,1.57,.13,.017,.013],[.29,1.74,-.07,.005,.004]],0,5,8,[1,0,0]);
  line(stone,[[.00,1.32,-.14,.17,.12],[-.04,1.47,-.23,.12,.08],[-.10,1.55,-.34,.045,.035],[-.14,1.56,-.41,.002,.003]],0,8,8,[1,0,0]);
  line(stoneWarm,[[.43,1.23,.27,.13,.10],[.50,1.43,.30,.08,.055],[.57,1.55,.20,.025,.025]],0,8,9,[1,0,0]);
  line(dark,[[.44,1.24,.31,.07,.06],[.49,1.38,.35,.035,.025]],0,7,5,[1,0,0]);
  // Angular chips break the soft outline of the eroded shell without turning
  // the whole creature into a pile of separate rocks.
  const chips=[
    [-.50,1.20,.40,.075,.055,.10,stoneWarm],[-.50,1.19,-.25,.068,.050,.11,stone],
    [.50,1.20,.34,.070,.052,.095,stone],[.47,1.19,-.43,.078,.050,.10,stoneWarm],
  ];
  for(const [x,y,z,w,h,d,c] of chips)rock(c,x,y,z,w,h,d,0);

  // Head: a short wedge, deep jaw hinge, nasal shield and embedded side eyes.
  line(body,[[0,1.06,.66,.23,.24],[0,1.10,.88,.25,.23],[0,1.06,1.09,.22,.18],
    [0,1.00,1.29,.17,.145],[0,1.02,1.41,.10,.095]],3,14,17,[1,0,0]);
  line(stoneWarm,[[0,.91,.78,.20,.13],[0,.90,1.02,.205,.12],[0,.94,1.20,.16,.085]],4,11,12,[1,0,0]);
  line(calcite,[[0,1.16,1.10,.17,.09],[0,1.18,1.30,.15,.06],[0,1.15,1.39,.075,.04]],3,10,10,[1,0,0]);
  // A single off-centre horn and opposing broken boss avoid mirrored toy horns.
  line(bone,[[-.12,1.26,.91,.105,.09],[-.19,1.43,.99,.074,.06],[-.27,1.55,1.08,.038,.034],[-.32,1.61,1.18,.002,.002]],3,8,9,[1,0,0]);
  line(calcite,[[.13,1.27,.91,.075,.065],[.25,1.42,.93,.052,.045],[.36,1.45,.85,.031,.027],[.42,1.39,.76,.002,.003]],3,8,8,[1,0,0]);
  line(stoneWarm,[[-.18,1.25,.91,.075,.07],[-.28,1.33,.83,.052,.045],[-.34,1.34,.74,.002,.003]],3,7,6,[1,0,0]);
  bead(copper,.20,1.29,.98,.105,.075,.12,4,0,0,-.24);
  for(const s of [-1,1]){
    bead(socket,s*.195,1.20,1.04,.061,.034,.032,3,0,.10,s*.12);
    bead(eye,s*.205,1.205,1.071,.022,.013,.010,3,0,.10,s*.12);
    line(stoneWarm,[[s*.14,1.28,.94,.078,.043],[s*.22,1.29,1.02,.061,.036],[s*.27,1.25,1.08,.025,.018]],3,7,5,[0,1,0]);
    line(stone,[[s*.14,1.31,.91,.08,.055],[s*.27,1.27,1.00,.10,.07],[s*.31,1.19,1.11,.045,.035]],3,8,8,[0,1,0]);
    // Paired nostril grooves and short sensory whisker plates.
    line(dark,[[s*.07,1.115,1.32,.024,.012],[s*.095,1.10,1.365,.012,.008]],3,6,3,[1,0,0]);
    line(calcite,[[s*.16,.99,.91,.028,.025],[s*.24,.90,1.02,.018,.016],[s*.28,.85,1.13,.002,.003]],3,6,6,[0,1,0]);
  }

  // Six planted legs: three pairs with different knee offsets and foot plans.
  const rows=[
    {z:.48,front:true,rear:false},
    {z:-.04,front:false,rear:false},
    {z:-.53,front:false,rear:true},
  ];
  for(let r=0;r<rows.length;r++)for(const s of [-1,1]){
    const a=rows[r],joint=12+r*2+(s>0?1:0),forward=a.front?1:a.rear?-.34:.28;
    const hipX=s*(a.front?.39:.43),kneeX=s*(a.front?.57:a.rear?.60:.60),ankleX=s*(a.front?.54:.56);
    const footZ=a.z+forward*.30;
    line(body,[[hipX,.99,a.z,.17,.16],[s*(a.front?.50:.52),.78,a.z+forward*.09,.155,.145],
      [kneeX,.51,a.z+forward*.21,.105,.108],[ankleX,.23,footZ,.075,.085],[ankleX,.135,footZ+.035,.145,.105]],joint,10,15,[0,1,0]);
    line(stone,[[s*(a.front?.48:.50),.82,a.z+forward*.08,.118,.112],
      [s*(a.front?.56:.59),.64,a.z+forward*.16,.104,.095],
      [s*(a.front?.58:.61),.53,a.z+forward*.22,.06,.065]],joint,8,8,[0,1,0]);
    bead(body,ankleX,.145,footZ+.035,.145,.072,.18,joint,0,0,s*.05);
    const toeN=a.front?3:2;
    for(let q=0;q<toeN;q++){
      const across=(q-(toeN-1)*.5)*(a.front?.105:.13),x=ankleX+s*across;
      const z=footZ+(a.rear?-.025:.07)+.02*(q%2);
      line(calcite,[[x,.13,z,.042,.044],[x+s*across*.22,.087,z+.11,.033,.031],
        [x+s*across*.34,.055,z+.145,.002,.003]],joint,6,5,[1,0,0]);
    }
    if(!low){
      // Narrow, broken mineral cuffs sit on the outer side of the forelegs.
      const x=s*(a.front?.61:a.rear?.67:.64);
      line(copper,[[x,.75,a.z+forward*.10,.018,.023],[x+s*.012,.62,a.z+forward*.16,.014,.018],
        [x,.54,a.z+forward*.20,.003,.005]],joint,5,5,[0,1,0]);
      if(a.front)shard(stoneWarm,s*.50,.71,a.z+.16,.095,.14,.11,joint);
    }
  }

  // Segmented, heavy tail that balances the forward head instead of ending in
  // a needle. Its plates sit over a flexible dark underside.
  line(dark,[[0,.83,-.78,.20,.18],[0,.80,-1.04,.17,.15],[0,.74,-1.28,.14,.14],
    [0,.67,-1.48,.21,.22],[0,.62,-1.65,.24,.18],[0,.65,-1.76,.10,.09]],5,11,18,[1,0,0]);
  line(stoneWarm,[[0,.83,-.95,.17,.14],[0,.80,-1.19,.15,.13],[0,.73,-1.42,.17,.17],
    [0,.67,-1.60,.22,.18]],5,10,11,[1,0,0]);
  for(const [z,y,w] of [[-1.02,.81,.16],[-1.27,.75,.14],[-1.48,.69,.17]]){
    seam(copper,u=>[(u-.5)*w*1.55,y+.035*sin(u*pi),z+.012*sin(u*2*pi)],.008,5,8,[1,0,0]);
  }
  line(calcite,[[-.11,.77,-1.47,.07,.06],[-.21,.88,-1.57,.05,.045],[-.28,.94,-1.65,.002,.003]],5,7,6,[1,0,0]);
  line(stone,[ [.10,.76,-1.49,.075,.06],[.23,.84,-1.58,.05,.043],[.30,.88,-1.64,.002,.003] ],5,7,6,[1,0,0]);

  // Sparse jade mineral growth follows impact cracks on only one shell flank.
  // Its low chroma stays readable with bloom disabled and cannot wash out stone.
  line(jade,[[-.30,1.39,.39,.014,.012],[-.23,1.33,.22,.011,.010],[-.29,1.27,.10,.008,.009],[-.22,1.23,-.05,.002,.003]],0,5,7,[1,0,0]);
  line(jade,[[.32,1.42,-.10,.012,.010],[.25,1.35,-.23,.009,.008],[.30,1.29,-.36,.003,.004]],0,5,5,[1,0,0]);
  // Calcite freckles and old copper scars are embedded along the mantle edge.
  for(const [x,y,z,w,h,d] of [[-.47,1.32,.08,.05,.032,.045],[.46,1.29,-.34,.044,.028,.04],
    [-.42,1.29,-.61,.038,.026,.033],[.39,1.31,.52,.042,.03,.04]]){
    bead(calcite,x,y,z,w,h,d,0,0,.14,x*.22);
  }
  return k.build();
}
