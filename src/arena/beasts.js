import {relicKit,pi,sin,cos,abs} from './relic-kit.js';
import {sixArms} from './six-arms.js';
import {stoneWarden} from './stone-warden.js';
import {sculptBoss10} from './bosses-10.js';

const TAU=Math.PI*2;
const clamp01=x=>Math.max(0,Math.min(1,x));

function sixArmedGuardian(low){
  const k=relicKit(low);
  sixArms(k);
  const g=k.build(),j=g.attributes.joint;
  const pairs=new Set();
  for(let i=0;i<j.count;i++)if(j.getX(i)>=6&&j.getX(i)<=11)pairs.add(j.getX(i));
  if(pairs.size!==6)throw Error('Luc Thu must have exactly six articulated arm groups; found '+pairs.size);
  return g;
}

function scorpion(k,low){
  const {line,bead,panel,seam}=k;
  const charcoal='#302d28',soft='#544238',shell='*#69483a',shellLight='*#a56d50',
    sand='^#c9b38d',edge='+#51483f',iron='+#484039',copper='+#9a7855',
    amber='!#e6ad4f',eye='!#f0d391',under='#45332b';

  // A low, continuous abdomen under overlapping shell plates.
  line(under,[[0,.43,-.82,.16,.17],[0,.53,-.48,.34,.27],[0,.60,-.05,.40,.30],
    [0,.56,.35,.31,.24],[0,.52,.67,.19,.17]],0,14,22,[1,0,0]);
  line('*#573b32',[[0,.48,-.65,.20,.18],[0,.61,-.38,.30,.25],[0,.68,.04,.33,.28],
    [0,.61,.43,.24,.20],[0,.55,.65,.15,.14]],0,14,18,[1,0,0]);

  // Five separate dorsal plates leave dark flexible seams between segments.
  const segments=[[-.54,.24,.35,.24],[-.18,.24,.42,.29],[.18,.24,.42,.29],[.49,.22,.31,.22]];
  for(let i=0;i<segments.length;i++){
    const [zc,len,rx,bulge]=segments[i];
    const plate=(u,v)=>{
      const a=(u-.5)*pi,axial=(v-.5)*2,cap=Math.sqrt(Math.max(.025,1-axial*axial));
      const x=rx*cap*sin(a),y=.52+bulge*cap*cos(a),z=zc+axial*len*.5;
      return [x,y,z];
    };
    panel(i%2?shellLight:sand,plate,low?10:16,low?5:8,0);
    for(const side of [-1,1]){
        seam(iron,u=>{
        const a=(u-.5)*pi;
        return [rx*sin(a),.527+bulge*cos(a),zc+side*len*.49];
        },.018,0,low?8:13,[1,0,0]);
    }
    if(!low){
      seam(copper,u=>{
        const a=(u-.5)*pi*.76;
        return [rx*.78*sin(a),.52+bulge*cos(a)+.014,zc];
      },.009,0,12,[1,0,0]);
    }
  }

  // Distinct head, sensory palps and warm mineral eyes.
  line(shellLight,[[0,.54,.48,.20,.18],[0,.62,.70,.18,.16],[0,.57,.88,.12,.11]],0,11,12,[1,0,0]);
  line(charcoal,[[0,.56,.75,.105,.08],[0,.52,.92,.074,.05],[0,.49,.99,.025,.025]],0,8,9,[1,0,0]);
  for(const s of [-1,1]){
    bead(eye,s*.142,.685,.746,.037,.031,.026);
    line(iron,[[s*.11,.53,.78,.038],[s*.22,.48,.93,.025],[s*.25,.42,1.03,.006]],0,6,8,[1,0,0]);
    line(copper,[[s*.16,.52,.81,.018],[s*.245,.45,.99,.003]],0,5,6,[1,0,0]);
  }

  // Six bent legs. Each side is one gait group; the three roots sit at different
  // stations and the distal joints widen into planted, split feet.
  for(const s of [-1,1]){
    const starts=[.43,-.03,-.48];
    for(let i=0;i<3;i++){
      const joint=12+i*2+(s>0?1:0);
      const z=starts[i],front=i===0,back=i===2;
      line(iron,[[s*.25,.53,z,.08],[s*(front?.38:.40),.38,z+(front?.08:-.04),.062],
        [s*(front?.54:.52),.18,z+(front?.28:-.25),.040],[s*(front?.57:.50),.105,z+(front?.37:-.34),.037]],joint,7,9,[0,1,0]);
      line(shellLight,[[s*(front?.38:.40),.38,z+(front?.08:-.04),.034],
        [s*(front?.54:.52),.18,z+(front?.28:-.25),.017]],joint,5,5,[0,1,0]);
      bead(charcoal,s*(front?.57:.50),.082,z+(front?.37:-.34),.075,.060,.112,joint,0,0,s*.12);
      if(!low)line(copper,[[s*(front?.34:.37),.43,z,.011],
        [s*(front?.43:.45),.27,z+(front?.15:-.12),.008]],joint,4,3,[0,1,0]);
    }
  }

  // Unequal pincers: the heavier left crusher and the longer right hook.
  for(const s of [-1,1]){
    const joint=s<0?3:4,reach=s<0?.91:1.12,thick=s<0?.145:.088;
    line(shell,[[s*.28,.61,.38,.105],[s*.40,.64,.60,.12],[s*.48,.61,.78,.090],
      [s*.50,.56,reach-.07,thick*.72]],joint,10,11,[0,1,0]);
    line(edge,[[s*.36,.66,.51,.020],[s*.46,.67,.71,.017],[s*.50,.62,reach-.08,.005]],joint,5,6,[0,1,0]);
    // The upper hook turns inward while the lower tooth stays wide, leaving a
    // visible crushing gap instead of a pair of forward-pointing tubes.
    line(shellLight,[[s*.50,.56,reach-.07,thick*.70],[s*.48,.61,reach+.10,.060],
      [s*.42,.70,reach+.25,.003]],joint,7,8,[0,1,0]);
    line(iron,[[s*.50,.54,reach-.08,thick*.45],[s*.57,.48,reach+.08,.044],
      [s*.64,.39,reach+.21,.002]],joint,7,7,[0,1,0]);
    bead(copper,s*.44,.62,.73,.035,.034,.052,joint);
  }

  // Segmented tail arches above the abdomen, then carries a single forward
  // stinger. The distal joint is animated as the warning/strike hinge.
  const tail=[[0,.57,-.50,.145,.14],[0,.73,-.77,.135,.12],[0,1.02,-1.00,.112,.10],
    [0,1.31,-1.20,.090,.078],[0,1.48,-1.21,.070,.061],[0,1.51,-1.00,.012,.012]];
  line(shell,tail,5,11,22,[1,0,0]);
  const links=[[.67,-.69,.135],[.82,-.84,.124],[1.00,-1.00,.108],[1.18,-1.13,.090],[1.34,-1.20,.070]];
  for(let i=0;i<links.length;i++){
    const [y,z,r]=links[i];
    bead(i%2?shellLight:sand,0,y,z,r*1.10,r*.85,r*1.18,5);
    if(!low)line(edge,[[-r*.62,y+.015,z+.018,.006],[r*.62,y+.015,z+.018,.006]],5,4,2,[0,1,0]);
  }
  line(iron,[[0,1.45,-1.02,.076],[0,1.55,-.88,.052],[0,1.72,-.72,.002]],5,7,8,[1,0,0]);
  bead(amber,0,1.52,-.91,.043,.067,.050,5);
}

function lanternWraith(k,low){
  const {line,bead,panel,seam}=k;
  const charcoal='#38332e',bone='^#dfd4bd',silver='+#a7a398',jade='~#91bba0',
    mutedJade='~#6e9a83',coral='~#c77d68',glow='!#c6e4ad',warm='!#e8c58e';

  // Narrow hanging body: an open lantern cage with a visible, contained core.
  line(charcoal,[[0,.42,.02,.105,.10],[0,.65,.04,.18,.16],[0,.94,.06,.20,.18],
    [0,1.20,.03,.17,.15],[0,1.43,0,.115,.10],[0,1.57,0,.055,.06]],0,10,18,[0,1,0]);
  line(silver,[[0,.55,.13,.12],[0,.76,.18,.135],[0,1.05,.16,.13],[0,1.32,.11,.10],
    [0,1.52,.045,.055]],0,7,14,[0,1,0]);
  line(jade,[[0,.77,.195,.015],[0,1.05,.225,.024],[0,1.28,.154,.007]],0,5,9,[0,1,0]);
  bead(glow,0,1.12,.205,.092,.154,.084);
  bead(warm,0,1.10,.273,.033,.065,.019);
  bead(charcoal,0,.83,.17,.15,.07,.12);
  line(silver,[[0,.80,.184,.10],[0,.83,.232,.115],[0,.87,.184,.10]],0,8,8,[0,1,0]);

  // Eight separated canopy petals make an airy, wind-bent ritual lantern.
  // Gaps remain visible between cloth panels, so the silhouette never closes.
  const count=low?7:9;
  for(let i=0;i<count;i++){
    const a=i*TAU/count,sideJoint=Math.cos(a)>=0?3:4;
    const petal=(u,v)=>{
      const h=Math.sin(pi*v),width=.205*Math.pow(Math.max(.001,h),.72);
      const radius=.105+.67*v;
      const angle=a+(u-.5)*width/Math.max(.2,radius);
      const scallop=.085*Math.cos((u-.5)*pi*2);
      const y=1.56+.16*h-.17*v+scallop*(.42+.58*v)+.023*Math.sin(a*3.+v*5.);
      return [radius*Math.cos(angle),y,radius*Math.sin(angle)];
    };
    panel(i%3===0?coral:i%2?bone:jade,petal,low?8:12,low?4:7,sideJoint);
    line(silver,[[.11*Math.cos(a),1.57,.11*Math.sin(a),.012],
      [.40*Math.cos(a),1.70,.40*Math.sin(a),.010],
      [.78*Math.cos(a),1.55,.78*Math.sin(a),.002]],sideJoint,5,9,[0,1,0]);
    if(!low)seam(bone,u=>{
      const v=.82,r=.105+.67*v,w=.205*Math.pow(Math.sin(pi*v),.72);
      const angle=a+(u-.5)*w/Math.max(.2,r);
      return [r*Math.cos(angle),1.56+.16*Math.sin(pi*v)-.17*v+.085*Math.cos((u-.5)*pi*2),r*Math.sin(angle)];
    },.004,sideJoint,9,[0,1,0]);
  }

  // The cage rails stop short of a full ring. Their broken arcs read as a
  // crafted lantern frame, not a generic orbiting circle.
  for(let arc=0;arc<3;arc++){
    const start=-.95+arc*2.22,end=start+1.34,r=.44+arc*.10;
    const path=[];
    const steps=low?5:9;
    for(let i=0;i<=steps;i++){
      const a=start+(end-start)*i/steps;
      path.push([r*Math.cos(a),1.42-.10*arc+.022*Math.sin(a*3),r*Math.sin(a),.014]);
    }
    line(silver,path,0,4,steps*2,[0,1,0]);
  }

  // Five cloth streamers fall from separate anchors and taper toward the floor.
  const strands=low?4:6;
  for(let i=0;i<strands;i++){
    const a=(i/strands)*TAU+.21,side=i%2?1:-1;
    const r=.25+.12*(i%3),x=r*Math.cos(a),z=r*Math.sin(a);
    const color=i%3===0?coral:i%2?jade:bone;
    line(color,[[x,1.38,z,.045],[x+side*.11,.98,z-.06,.042],
      [x+side*.16,.58,z+.07,.030],[x+side*.11,.18,z+.14,.003]],5,6,15,[1,0,0]);
    line(silver,[[x,1.37,z+.03,.006],[x+side*.10,.92,z-.025,.004],
      [x+side*.14,.48,z+.09,.001]],5,4,10,[1,0,0]);
  }
  // A weighted clapper and two jade beads ground the lantern's centre.
  line(silver,[[0,.84,.15,.018],[0,.60,.16,.014],[0,.49,.18,.004]],5,6,8,[0,1,0]);
  bead(jade,0,.54,.20,.032,.045,.026,5);
  bead(coral,0,.48,.20,.018,.023,.018,5);
}

function frostWyrm(k,low){
  // Huyền Thiết Cổ Giao — Ancient Basalt-Bone Dragon Wyrm (grounded, jagged, ZERO neon cyan!)
  const {line,bead}=k;
  const basalt='*#262422',slate='*#3d3a35',bone='^#b8ad96',
    bronze='+#6e5738',ember='!#d96b24',eye='!#ffb65c',ash='~#4d463e';

  // Heavy rugged basalt serpentine spine grounded solidly on the stone floor
  line(basalt,[
    [0,.20,-1.02,.15,.13],[.46,.28,-.58,.25,.22],[.56,.44,.06,.31,.26],
    [.20,.80,.42,.34,.29],[-.16,1.26,.28,.30,.26],[-.04,1.74,.22,.26,.23],
    [0,2.14,.42,.22,.19],[0,2.22,.80,.14,.12]
  ],0,low?9:14,low?18:28,[1,0,0]);

  // Jagged overlapping basalt armor plates + weathered ivory bone ribs & spines
  const ribs=[
    [.36,.46,-.24,.32],[.24,.84,.38,.34],[-.12,1.28,.28,.31],
    [-.04,1.70,.24,.28],[0,2.02,.36,.24]
  ];
  for(let i=0;i<ribs.length;i++){
    const [x,y,z,r]=ribs[i];
    bead(i%2?slate:basalt,x,y,z,r*1.16,r*.58,r*1.08,0);
    // Cracked ivory bone rib flanges on both sides
    for(const s of [-1,1]){
      line(bone,[[x+s*r*.45,y,z,.052],[x+s*r*1.18,y+.12,z-.12,.028],[x+s*r*1.45,y+.34,z-.28,.004]],0,5,6,[1,0,0]);
    }
    // Jagged dorsal bone spire
    line(bone,[[x,y+r*.32,z-.10,.068],[x,y+r*.88,z-.30,.034],[x,y+r*1.38,z-.50,.004]],0,5,7,[1,0,0]);
  }

  // Smoldering furnace core set inside tarnished bronze collar
  bead(ember,0,1.62,.46,.14,.20,.11,0);
  for(let i=0;i<10;i++){
    const a=i*TAU/10;
    bead(bronze,Math.cos(a)*.21,1.62+Math.sin(a)*.24,.44,.032,.032,.032,0);
  }

  // Craggy dragon-skull snout, glowing amber eyes & heavy tarnished bronze antlers
  bead(bone,0,2.20,.64,.24,.18,.30,3);
  bead(basalt,0,2.08,.90,.16,.10,.20,3);
  for(const s of [-1,1]){
    bead(eye,s*.14,2.28,.74,.044,.030,.036,3);
    line(bronze,[
      [s*.12,2.34,.56,.062],[s*.30,2.60,.34,.046],
      [s*.50,2.92,.06,.026],[s*.64,3.18,-.22,.005]
    ],3,6,10,[1,0,0]);
    line(bone,[[s*.30,2.60,.34,.030],[s*.52,2.72,.32,.018],[s*.66,2.86,.24,.004]],3,5,6,[1,0,0]);
    line(ash,[[s*.12,2.12,.90,.018],[s*.38,2.00,.94,.012],[s*.64,1.82,.74,.004]],4,4,8,[0,1,0]);
  }

  // Heavy spiked stone-bone tail (joint 5)
  line(basalt,[
    [0,.20,-1.02,.15,.13],[-.40,.34,-1.32,.12,.11],
    [-.64,.62,-1.56,.09,.08],[-.48,.96,-1.72,.05,.04],[-.26,1.24,-1.60,.006,.006]
  ],5,8,16,[1,0,0]);
  bead(bone,-.48,.96,-1.72,.08,.11,.08,5);

  // Tarnished dark-bronze ritual shackle ring behind neck (no glowing neon orbs!)
  const segs=low?10:18;
  const ring=[];
  for(let i=0;i<=segs;i++){
    const a=i*TAU/segs;
    ring.push([Math.cos(a)*.88,1.88+Math.sin(a)*.88,-.30,.034]);
  }
  line(bronze,ring,0,5,segs*2,[0,0,1]);
  for(let i=0;i<6;i++){
    const a=i*TAU/6;
    bead(i%2?bronze:ember,Math.cos(a)*.88,1.88+Math.sin(a)*.88,-.30,.052,.052,.042,0);
  }
}

import { sentinel } from './sentinel.js';
export function sculpt(id,low){
  if(id>=15 && id<=17)return sentinel(id,low);
  if(id>=5&&id<=14)return sculptBoss10(id,low);
  if(id===4){const k=relicKit(low);frostWyrm(k,low);return k.build();}
  if(id===3)return stoneWarden(low);
  if(id===0)return sixArmedGuardian(low);
  const k=relicKit(low);
  if(id===1)scorpion(k,low);
  else if(id===2)lanternWraith(k,low);
  else throw Error('Unknown guardian '+id);
  return k.build();
}
