// Named compositions for moves that used to read as the same silhouette.
// All strokes are baked into the existing single indexed spell buffer.
import {hash} from './engine.js';
const {sin,cos,PI}=Math,TAU=2*PI;
const rock=0,silk=1,metal=2,ice=5,flame=6,light=7,jade=8,arc=9,core=10,mist=11,leaf=12,glass=13;
export const paths={unfurl:7,dive:8,split:9,surge:10,clamp:11,erupt:12,fold:13,whip:14,hover:15,shatter:16};

export function compose(form,ops){
  const {V,surface,oval,tube,line,ribbon,gem,chain}=ops;
  const {unfurl,dive,split,surge,clamp,erupt,fold,whip,hover,shatter}=paths;
  const sides=[-1,1],each=(n,fn)=>{for(let i=0;i<n;i++)fn(i,i/(n-1),TAU*i/n);};
  const vein=(f,r=.029,material=light)=>tube(f,u=>r*(.13+.87*sin(u*PI)**.43),material,18,5);
  function plume(f,w,style=silk,dx=0,dy=1,dz=.16){
    ribbon(f,w,style,V(dx,dy,dz),25);vein(f,Math.min(.035,w*.113));
  }
  function plumeFire(x,z,h,lean=0,width=.78){
    surface(7,14,flame,(u,v)=>V(x+v*lean+(u-.5)*width*(1-.68*v)+.136*v*sin(v*9+z),.025+h*v,z+.267*v*cos(v*5+x)+.18*sin(u*PI)));
  }
  function bud(x,y,z,size,material=jade){
    oval(V(x,y,z),size,size*1.22,size,material,0,14);
    oval(V(x,y,z-.86*size),size*.48,size*.65,size*.37,core,0,9);
  }
  function blade(a,b,w=.165,mat=ice){
    const p=a.clone().lerp(b,.233),d=b.clone().sub(a).normalize();
    const side=V(-d.y,d.x,0).normalize().multiplyScalar(w*1.91);
    line(a,p,.051,metal);gem(p,b,w,mat,4);line(p.clone().add(side),p.clone().sub(side),.043,metal);
    line(p.clone().add(V(0,0,-w*.78)),b,.022,light);
  }
  function crescent(x,y,z,r,tilt,width=.34,style=silk){
    const spine=u=>{const a=(u-.5)*4.53+tilt;return V(x+cos(a)*r,y+sin(a)*r,z+.28*sin(u*PI*2));};
    surface(32,5,style,(u,v)=>{
      const a=(u-.5)*4.53+tilt,s=width*v*sin(u*PI);
      return spine(u).add(V(-s*cos(a),-s*sin(a),.13*sin(v*PI)));
    });
    vein(spine,.026);
  }
  function feather(x,y,z,a,l,w,style){
    const f=u=>V(x+l*u*cos(a),y+l*u*sin(a)+.18*sin(u*PI),z+.35*u*u);
    plume(f,w,style,-sin(a),cos(a),.42);
  }
  function droplet(x,y,z,r){
    oval(V(x,y,z),r,1.45*r,r,ice,0,9);
    gem(V(x,y+.36*r,z),V(x,y+3.2*r,z),r*.81,ice);
  }
  function stars(x,y,z,r,n=4){
    const hub=V(x,y,z);
    // A riveted dart with an asymmetric swept tang and tapering cutting edge.
    each(n,(j,t,a)=>{
      const sweep=r*(j%2?.51:1.04),c=cos(a),s=sin(a);
      const tip=V(x+c*sweep,y+s*sweep,z+r*.52*sin(a*2+.3));
      const heel=V(x-.17*s*r,y+.17*c*r,z+.12*r);
      gem(heel,tip,.093*r,j%2?ice:metal,4);
      tube(u=>hub.clone().lerp(tip,u).add(V(-.21*s*r*sin(PI*u),.21*c*r*sin(PI*u),-.14*r)),u=>r*.032*(1-u*u),light,9,3);
    });
    oval(hub,r*.16,r*.16,r*.13,core,0,8);
  }
  function wings(x,y,z,l,feathers,style){
    for(const s of sides)each(feathers,(i,t)=>feather(x+s*.29*t,y+t*.23,z+t*.23,s<0?PI-.96+t*1.52:.96-t*1.52,l*(1.-.43*t),l*.177,style));
  }
  function talon(x,y,z,s,r){
    for(let i=0;i<4;i++){
      const f=u=>V(x+s*r*(.45*sin(3.5*u)-.21*i),y+r*(u*1.24-.05*i),z+.56*u*r-.09*i);
      tube(f,u=>r*.103*(1-u*u),metal,18);vein(u=>f(u).add(V(0,0,-.061)),.013);
    }
  }
  function rain(n,y,r,style=ice){
    each(n,(i,t)=>{const x=(t*2-1)*r,h=y*(.35+.65*hash(i,43)),z=sin(i*2.4);
      gem(V(x+.33,h+1.12,z),V(x,h,z-.29),.038+.057*hash(i,22),style);});
  }
  switch(form){
    // Tản tu. A staff throws two fish-tail wakes and the dash rips open a V.
    case 'staff,wave':
      blade(V(-1.34,2.38,-.73),V(.63,.064,.33),.146,metal);
      for(const s of sides)each(5,(i,t)=>plume(u=>V(.52+s*(.4+t)*u,.079+(.61+t)*sin(PI*u)*.79,(u-.4)*2.1+t),.166,silk,.4,1));
      return dive;
    case 'fan,rail':
      for(const s of sides)each(4,(j,t)=>plume(u=>V(s*(1-u)*(1.65-t*.49),.36+.71*t+.31*sin(3*u),3*u-1.63),.245,glass));
      gem(V(0,.49,-1.8),V(0,1.11,1.7),.204,ice);return surge;
    case 'fan,sweep':
      talon(-.9,.51,-.3,-1,.97);
      plume(u=>V(1.77*sin(u*2.58),.33+.76*u,-1.27+u*2.3),.44);
      return whip;
    case 'fan3':
      for(let i=-1;i<=1;i++){
        const x=i*1.22,y=1.3-Math.abs(i)*.57;
        oval(V(x,y,0),.351,.45,.17,jade,-.46*i);
        for(let j=-2;j<=2;j++)gem(V(x+j*.107,y+.16,0),V(x+j*.2+i*.43,y+.97-.1*j*j,.27),.094,light);
      }return split;
    case 'fan3,rock4,staff':
      each(6,(i,t,a)=>{blade(V(cos(a)*1.81,1.46+1.31*sin(a),sin(a*2)),V(0,1.26,0),.144,i%2?silk:rock);});
      bud(0,1.26,0,.44);return clamp;
    case 'rock2,rail':
      each(7,(i,t)=>oval(V(.43*sin(t*8),.21+.29*sin(3*t),-1.83+3.77*t),.36,.255,.38,rock,t,9));
      for(const s of sides)plume(u=>V(.43*sin(8*u)+s*.48,.24+u*.39,u*4-2),.22);
      return surge;
    // Hoàng Phong Cốc. Stem, curving thorns, seed pods and the healing blossom.
    case 'lotus,leaf7':
      each(7,(i,t,a)=>{
        const f=u=>V(cos(a)*(.31+.78*sin(u*2.46)),.12+1.62*u,sin(a)*(.31+.78*sin(u*2.46)));
        plume(f,.78,leaf,-sin(a),.07,cos(a));
      });bud(0,1.71,0,.31);return unfurl;
    case 'thorn5':
      each(5,(i,t)=>{
        const f=u=>V((t*2-1)*(1.82-u*.83),.02+sin(2.21*u)*(1.1+hash(i,6)),cos(4*t)*.7+.5*u);
        tube(f,u=>.186*(1.-u),leaf,15);vein(f,.026);
        for(let j=1;j<=3;j++)gem(f(j/5),f(j/5).add(V((t-.51)*.58,.34,-.13)),.071,leaf);
      });return clamp;
    case 'leaf3,sweep':
      each(9,(i,t)=>feather(1.54-3*t,.167+.38*t,sin(PI*t),.18+1.16*t,.74+.772*sin(t*PI),.32,leaf));return whip;
    case 'root2,leaf':
      tube(u=>V(-.82+.82*u*u,.03+u*2.52,.65*u),u=>.26*(1-u*.81),rock,19);
      each(12,(i,t)=>feather(-.68+.71*t,1.07+1.41*t,.1+.52*t,i%2?.39:2.81,.83-.3*t,.32,leaf));return fold;
    case 'rock3':
      for(const s of sides)gem(V(1.2*s,1.97,0),V(.38*s,.163,.516),.292,rock);
      oval(V(0,1.31,0),.83,.83,.83,rock,0,15);
      each(6,(i,t)=>vein(u=>V((u-.5)*1.53,1.28+.24*sin(u*6+i),.81*cos(PI*t)),.012));return dive;
    // Thanh Hư. Breaking trough, twin curling breakers, hanging rain and a rising koi.
    case 'sweep,wave':
      each(6,(i,t)=>plume(u=>V((u-.5)*3.94,.09+t*.32+u*u*(1.64-t),1.62*sin(3.57*u)-.83+t*.54),.32,silk,.2,1,.65));
      each(9,(i,t)=>droplet(1.26+.41*cos(i),.76+1.26*t,.65*sin(i),.074));return whip;
    case 'wave2,crest':
      for(const s of sides){
        const wave=(u,v)=>{const b=4.06*u,r=1.145-.54*u;return V(s*(.92+r*sin(b)),1.19-r*cos(b)+.132*sin(v*16),1.65*(v-.5)+.34*s);};
        surface(26,14,silk,wave);
        each(9,(i,t)=>{vein(u=>wave(u,t),.024);droplet(...wave(1,t).toArray(),.051+.051*hash(i,6));});
      }return clamp;
    case 'wave,helix':
      each(6,(i,t)=>plume(u=>V(-1.7+u*3.41,2.23*sin(PI*u)+.13+.46*t,.54*cos(6*u)+1.28*(t-.5)),.28,silk,.13,1,.59));
      each(13,(i,t)=>droplet((t-.5)*3.42,.34+1.4*sin(t*PI),sin(i*2.4)*.51,.038+hash(i,21)*.082));return erupt;
    case 'fall5,crest':
      for(let i=-2;i<=2;i++){
        const x=i*.56;
        droplet(x,.74+.48*(2-Math.abs(i)),.51*cos(i),.27);
        gem(V(x,3.2,.56*cos(i)),V(x,.12,.43*cos(i)),.078,light);
      }return dive;
    case 'crest':
      tube(u=>V(1.03*sin(4.21*u),.12+2.26*u,.5*cos(u*5)),u=>.367*sin(PI*u)**.73+.018,ice,25,10);
      for(const s of sides){
        feather(.78,1.06,-.33,s>0?.52:2.51,.94,.57,silk);
        feather(.52,.55,.35,s>0?-.48:3.62,1.15,.49,silk);
      }each(12,(i,t,a)=>droplet(.96*cos(a),.27+t*2.14,sin(a),.061));return erupt;
    // Cự Kiếm. Two shears, a thunder trident and a low sword sliding underfoot.
    case 'cut2,bolt':
      for(const s of sides){blade(V(1.4*s,1.83,-.63),V(.11*s,.37,.812),.177);
        vein(u=>V(s*(.87+.184*sin(u*32)),u*2.73,.12+u*.24),.061,arc);}
      return clamp;
    case 'rail,cut':
      blade(V(-1.45,.18,-.56),V(1.38,1.59,1.27),.219);
      each(7,(i,t)=>vein(u=>V(2.82*u-1.45,.19+1.45*u+.076*sin(45*u+i),.95*t+u*2.14-1.48),.036,arc));return surge;
    case 'sword,sweep':
      blade(V(1.66,.26,0),V(-1.78,.37,.82),.25);
      for(let i=-2;i<=2;i++)gem(V(i*.43,.28,.44),V(i*.57,.89+.51*cos(i),.81),.081,ice);
      return whip;
    case 'bolt':
      each(6,(i,t,a)=>vein(u=>V(.136*sin(48*u+i)+cos(a)*(.73-.48*u),1.13+.1*cos(u*52)+sin(a)*(.72-.46*u),4.6*u-2.29),.052,arc));
      stars(0,1.19,1.78,.61,7);return surge;
    case 'sword2,bolt2':
      for(const s of sides){blade(V(.42*s,.338,.55*s),V(1.33*s,2.56,-.47*s),.186);
        each(4,(i,t)=>vein(u=>V(s*(1.33-u*1.35),.54+t+.23*sin(u*18+i),.31*s+.27*cos(u*24)),.038,arc));}
      return split;
    // Hỏa Đao. A scissor, a three-tier fan, hot coals and a falling furnace.
    case 'cut2':
      for(const s of sides){
        crescent(.67*s,1.07,.48*s,.943,s>0?0:PI,.287,metal);
        each(6,(i,t)=>plumeFire(s*(.49+sin(PI*t)),.38*s,1.17+t,.46*s,.4));
      }return clamp;
    case 'cut3':
      each(3,(i,t)=>{const h=.39+.706*i;
        plume(u=>V((u-.5)*(3.64-t),h+.33*(u-.5)**2+.42*u,.82*sin(u*PI)-.44*t),.43);
        blade(V(-1.51+.53*t,h,-.2),V(1.17,h+.26,.46),.118,metal);});return whip;
    case 'sweep,coal6':
      each(24,(i,t)=>{const x=sin(i*2.4),y=hash(i,2);
        gem(V(.27*x,.11,.03),V(x*(1.1+t),.14+1.19*y,1.27*cos(i)),.067+.093*hash(i,4),i%3?rock:core);});
      return shatter;
    case 'flame3':
      for(const s of sides)each(6,(i,t)=>{const x=s*(.6+.315*t);
        plumeFire(x,sin(t*PI)*s,.71+t*1.49,-x*.72,.56);
        feather(x,.76+t*.37,.56*s,.93+s*.87,1.12,.228,metal);});
      return fold;
    case 'orb,cut':
      bud(-.4,1.16,0,.714,metal);
      each(13,(i,t,a)=>plume(u=>V(-.4+.67*cos(a)+u*1.78,1.16+.694*sin(a)+u*u,.59*sin(a*2)+1.64*u),.189));
      return surge;
    case 'cut,flame2':
      blade(V(-1.48,.49,.27),V(1.38,1.55,-.21),.252,metal);
      each(11,(i,t)=>plumeFire(2.43*t-1.24,-.2*t,1.57*t+.52,-.41,.39));
      return surge;
    case 'rail,flame5':
      each(6,(i,t)=>{const x=.98*sin(i*2.35),z=(t-.5)*3.55;
        plumeFire(x,z,.93+t*1.37,.29,.83);blade(V(x,.26,z),V(x*.37,1.225,z+.922),.117,metal);});return surge;
    case 'sweep,flame6':
      each(11,(i,t)=>{const x=(2*t-1)*1.9;plumeFire(x,.714*cos(t*5),.58+1.56*t,-.81,.68);
        gem(V(x,.17,.34),V(x-.51,.7+t,1.145),.118,metal);});return whip;
    case 'flame,helix':
      each(12,(i,t,a)=>plumeFire(.49*cos(a),.46*sin(a),2.51+.94*cos(a),.176*cos(a),.641));
      for(const s of sides)each(3,(i,t)=>feather(.31*s,1.66+t*.68,.44*s,s>0?.49:2.65,.76,.34,metal));
      return erupt;
    case 'skyblade,flame3':
      blade(V(-.24,3.21,.19),V(.23,.042,-.24),.404,metal);
      for(const s of sides)each(8,(i,t)=>plumeFire(.2*s,sin(i*2.4)*.62,.63+.79*t,s*(.6+t*1.38),.54));
      return dive;
    case 'skyblade9,wall,cut2':
      each(9,(i,t)=>{const x=t*2-1;
        blade(V(2.01*x,2.49-.69*Math.abs(x),.68*sin(7*t)),V(.83*x,.16,.59*cos(4*t)),.159,metal);
        plumeFire(.931*x,-.32,.517+.56*cos(t*9)**2,1.48*x,.875);});
      crescent(0,1.46,.78,.99,1.57,.42);return dive;
    // Ngự Linh. Real strands, joints, birds and puppet claws.
    case 'thread3,sweep':
      each(3,(i,t)=>{const end=V(1.44,.51+t,1.-t);
        vein(u=>V(-1.72+3.16*u,.52+t+.39*sin(6.28*u)*sin(PI*u),1.-t-1.41*(1-u)),.039);
        gem(end,end.clone().add(V(.31,.284,.028)),.13,metal);});
      return whip;
    case 'wing,thread':
      bud(0,.77,.27,.35);wings(0,.942,0,1.68,7,leaf);
      for(const s of sides)talon(s*.43,.075,-.38,s,.62);return unfurl;
    case 'wing2,fall2':
      for(const s of sides){wings(s*.919,1.77,.236*s,.906,5,silk);
        tube(u=>V(s*(.95-.58*u+.153*sin(6*u)),1.81-1.2*u,.22*s),.076,jade,19);
        gem(V(s*.36,.665,.23*s),V(.71*s,.1,.37*s),.127,metal);}
      return dive;
    case 'wing3,knot':
      bud(0,1.48,0,.327);
      each(5,(i,t,a)=>{const p=V(1.218*cos(a),1.35+1.04*sin(a),sin(a*2));
        vein(u=>p.clone().multiplyScalar(u).add(V(.18*sin(u*9),1.41*(1-u),.24*sin(u*5))),.035);
        wings(p.x,p.y,p.z,.512,3,glass);});return hover;
    case 'wing7,thread4':
      each(5,(i,t,a)=>{const x=1.46*cos(a),z=1.41*sin(a);
        talon(x,.254,z,i%2?-1:1,.83);bud(x,1.39,z,.186);
        vein(u=>V(x*(1-u),1.39-.55*sin(PI*u),z*(1-u)),.024);});return clamp;
    // Yểm Nguyệt. Resting crescent, lifted reflection and a field of broken mirrors.
    case 'moon,mist':
      crescent(.18,1.34,.426,PI*.36,2.92,.48,ice);
      each(5,(i,t)=>plume(u=>V((u-.5)*3.56,.13+t*.61+.124*sin(7*u+i),t-.31),.45,mist));return hover;
    case 'mist,vine3':
      for(const s of sides)each(4,(i,t)=>plume(u=>V(s*(.41+u*1.36),.18+.38*t+.85*sin(PI*u),cos(6*u+i)),.21,leaf,.31,.71,.49));
      return clamp;
    case 'veil,rail':
      each(5,(i,t)=>plume(u=>V((t-.5)*1.31+.52*cos(8*u+t),.58+1.36*u+.29*sin(i),u*3.3-1.65),.91,mist,.7,.72,.44));
      for(let i=-1;i<=1;i++)gem(V(i*.31,.13,-1.55),V(.79*i,1.21,1.383),.123,glass);return surge;
    case 'mirror2,sweep':
      each(10,(i,t)=>gem(V(.41*sin(i),.228,.01),V((t-.51)*3.63,.36+1.46*hash(i,44),cos(i*2.4)),.217,ice,3));
      return shatter;
    case 'helix,veil':
      each(5,(i,t,a)=>plume(u=>{const b=a+3.94*u,r=.217+1.44*u;return V(r*cos(b),1.239+.693*r*sin(b),1.09*u-.54);},.42,glass,sin(a),cos(a),.6));return fold;
    case 'moon3':
      for(let i=0;i<3;i++)crescent(0,.84+i*.77,.61*i-.63,1.17-i*.134,-PI/2,.25+i*.078);return erupt;
    // Thiên Khuyết. Separate plate, mantlet, covered gate and folded lattice.
    case 'shield':
      surface(26,9,metal,(u,v)=>V((u-.5)*2.181*(.018+.982*v**.35),.04+v*(1.85+.53*sin(PI*u)),.53*sin(PI*u)));
      bud(0,1.33,0,.272);
      for(const s of sides)vein(u=>V(s*1.04*u**.35,1.82*u,0),.052);
      return surge;
    case 'slab2':
      for(const s of sides)gem(V(.31*s,.016,.18),V(1.743*s,.936,.58*s),.473,rock,6);
      each(13,(i,t)=>gem(V(0,.17,.15),V(1.37*sin(i),1.24*t,cos(7*t)),.067,metal));return erupt;
    case 'spike6':
      each(7,(i,t,a)=>{const x=cos(a),z=sin(a);
        gem(V(.41*x,0,.531*z),V(1.556*x,.74+.43*cos(3*a),1.479*z),.29,rock,6);});
      return shatter;
    case 'rail,shield':
      for(const s of sides)each(4,(i,t)=>{
        const x=s*(.98-.86*t),z=2.6*t-1.33;
        blade(V(x,.13,z),V(x*1.31,1.24+t*.547,z+.56),.197,metal);
        vein(u=>V(s*(1.22-u),.179+.421*t,2.61*u-1.41));});return surge;
    case 'shield3':
      for(let i=-1;i<=1;i++){
        const x=1.12*i;
        gem(V(x*.61,.018,.32),V(x*1.38,2.276-.732*Math.abs(i),.725*i),.46,metal,6);
        bud(x,.961,.01,.177);}
      return erupt;
    case 'shield2,dome':
      for(const s of sides){
        surface(25,9,glass,(u,v)=>V(s*(.39+1.396*sin(PI*u)),.06+u*2.423,.86*(2*v-1)));
        for(const z of [-.86,.86])vein(u=>V(s*(.39+1.396*sin(PI*u)),.06+u*2.423,z),.045);
        bud(s*.91,1.24,-.72,.277,metal);}
      return clamp;
    case 'gate2,chain2':
      for(const s of sides){
        const p=V(s*1.62,2.42,.15);
        gem(V(s*1.55,.01,0),p,.279,rock,7);
        chain(p,V(-s*1.36,.116,0),.29,15);
        for(let i=0;i<4;i++)gem(V(s*1.5,.36+.49*i,0),V(s*.75,.52+.41*i,.55*s),.136,metal);}
      bud(0,1.071,-.171,.23);return clamp;
    // Thất Huyền. Bridge of strings, split elemental duet and a seven-pipe organ.
    case 'lotus,sweep':
      for(let i=-3;i<=3;i++)feather(.416*i,.156,cos(i),1.57-i*.28,.55+.76*cos(i*.49),.34,leaf);
      each(5,(i,t)=>vein(u=>V(3.26*u-1.63,.38+.23*t+.14*sin(11*u),.14+.418*sin(PI*u))));return whip;
    case 'rail,flame':
      for(const s of sides)each(4,(i,t)=>plume(u=>V(s*(.27+.424*sin(5.36*u))+.11*t,.807+.483*cos(5.36*u)+.191*t,u*4-2),.27,flame,.54,1,.15));
      return surge;
    case 'fall7,veil':
      each(7,(i,t)=>plume(u=>V((1.35+.56*t)*cos(PI*u),.09+(1.18+t)*sin(PI*u),1.35*(t-.5)+.4*sin(u*6)),.122,silk,1,.8,.46));return dive;
    case 'thread5,helix':
      each(7,(i,t)=>{const fn=u=>V((t-.5)*2.28*cos(3*PI*u),.07+2.58*u,.93*sin(3*PI*u)*(2*t-1));
        vein(fn,.031);stars(...fn(.12+.7*t).toArray(),.223,5);});return unfurl;
    case 'flame3,wave2':
      for(let i=0;i<10;i++){
        const f=i/10;plumeFire(-1.27+.79*f,.65*sin(i),.87+1.413*f,.91,.522);
        plume(u=>V(1.736-.881*f-1.36*u,2.31*sin(2.17*u)*(.61+.47*f),.79*cos(i)),.22,ice,.8,.56);
      }return split;
    case 'harp7,stream7,star7':
      each(7,(i,t)=>{const x=3.32*(t-.5),y=2.72-1.46*Math.abs(x*.66);
        gem(V(x,.16,.12),V(x,y,.023),.097,metal);stars(x,y,0,.21,6);
        vein(u=>V(x,.13+y*u,.07+.26*sin(17*u+4*t)));});
      for(const s of sides)plume(u=>V(3.67*u-1.83,.81+s*.324*sin(u*10),.63*s),.221);
      return erupt;
    // Ma Diệm. Hellfire takes the shape of living things rather than a generic plume.
    case 'flame':
      for(const s of sides)each(4,(i,t)=>{const f=u=>V(s*(.32+.63*sin(u*4.43))*(.71+.45*t),.11+u*(1.68+t),.43*cos(u*6+i));
        plume(f,.483,flame,1,.33);});
      bud(0,1.07,0,.238,metal);return fold;
    case 'flame2,sweep':
      each(7,(i,t)=>gem(V(1.48*t-.71,.144,.1),V(.533-2.21*t,1.24*t+.216,1.39),.191,metal));
      each(8,(i,t)=>plumeFire(1.52*t-.88,.31,.37+t,-1.08,.412));return whip;
    case 'flame5,crown':
      each(9,(i,t,a)=>{
        gem(V(.91*cos(a),0,.91*sin(a)),V(1.51*cos(a),i%2?1.81:.887,1.51*sin(a)),.223,metal);
        plumeFire(cos(a),sin(a),1.51+sin(3*a)*.41,.42*cos(a),.48);
      });return erupt;
    case 'orb2,flame':
      for(const s of sides){bud(.78*s,1.16,.45*s,.418,metal);
        each(6,(i,t,a)=>plume(u=>V(s*(.732+cos(a)*.445-.589*u),1.17+sin(a)*.395+u**2,.46*s-u*1.337),.249,flame));}return surge;
    case 'vine2,flame2':
      for(const s of sides)each(3,(i,t)=>plume(u=>V((1.66-1.41*u)*s*cos(u*6+i*.37),.076+u*.991,.84*sin(u*6+i*.31)),.418,flame,.33,1));
      talon(.49,.113,.28,1,.8);talon(-.49,.113,-.27,-1,.8);return clamp;
    case 'rail2,flame':
      gem(V(0,.73,-2.29),V(0,1.183,2.175),.26,metal);
      each(6,(i,t,a)=>gem(V(.34*cos(a),.94+.34*sin(a),.51),V(.92*cos(a),1.082+.85*sin(a),-.94),.169,flame,5));
      return surge;
    case 'flame4,rail':
      each(6,(i,t)=>{const x=i%2?.415:-.415,z=(t-.5)*3.47;
        oval(V(x,.147,z),.357,.061,.477,metal,0,9);
        for(const s of [-1,0,1])plumeFire(x+s*.141,z,.68+.471*t,.216*s,.366);});return erupt;
    case 'flame2,helix':
      for(const s of sides)each(7,(i,t)=>feather(s*.121,.436,.51*sin(6*t),s>0?.57+.671*t:2.57-.671*t,2.09,.462,flame));
      bud(0,1.124,.012,.383);return unfurl;
    case 'moon,flame4':
      crescent(0,1.27,0,1.36,-.78,.592,metal);
      each(10,(i,t)=>plumeFire(1.22*cos(4*t-2.53),.572*sin(i*3.4),.56+1.226*t,-.61,.63));
      return dive;
    case 'coal3,flame3':
      for(let i=-1;i<=1;i++){
        const p=V(i*1.16,1.226+i*.341,.62*sin(i*4));
        oval(p,.39,.358,.34,rock,0,11);
        each(7,(j,t,a)=>gem(p,p.clone().add(V(.81*cos(a),.78*sin(a),.527*cos(3*a))),.09,core));}
      return shatter;
    case 'wall,helix':
      each(12,(i,t)=>{const a=t*4.42,r=.49+1.213*t;
        plumeFire(r*cos(a),r*sin(a),.38+1.92*t,.51*cos(a),.831);
        feather(r*cos(a),.294+.791*t,r*sin(a),a,1.08,.262,metal);});
      return unfurl;
    case 'orb3,wall':
      each(3,(i,t,a)=>{const x=1.34*cos(a+.57),y=1.34+1.046*sin(a+.57);
        bud(x,y,.51*sin(a),.483,metal);
        each(8,(j,f,b)=>feather(x,y,.51*sin(a),b,.833,.258,flame));});
      return shatter;
    // Thiên Sát. Constellations are connected along the actual line of attack.
    case 'cut,star':
      stars(.81,1.47,.031,.89,5);
      blade(V(-1.67,.496,-.754),V(.876,1.54,.081),.204,metal);return surge;
    case 'cut2,star2':
      for(const s of sides){
        stars(1.14*s,1.16,.143,.78,6);
        blade(V(1.403*s,1.226,-.443),V(.052*s,.72,1.04),.168,metal);}
      return clamp;
    case 'needle,sweep':
      each(12,(i,t)=>gem(V(-1.24,t*.41+.62,-.74),V(1.621,t*1.46+.164,sin(i)*.61),.044,light));return surge;
    case 'cut3,star3':
      each(3,(i,t,a)=>{const p=V(1.42*sin(a),1.172+.997*cos(a),.43*sin(a*2));
        stars(...p.toArray(),.53,4);blade(p,V(.14,.941,.31),.152,ice);});return fold;
    case 'needle6,helix':
      each(9,(i,t,a)=>{
        gem(V(1.682*cos(a),1.35+1.31*sin(a),.96*sin(a*2)),V(.348*cos(a),1.27+.34*sin(a),0),.078,ice);
        stars(1.528*cos(a),1.35+1.11*sin(a),.845*sin(a*2),.116);});return clamp;
    case 'lance3,cut2,star':
      blade(V(-1.64,2.484,-1.39),V(1.49,.173,1.39),.268,metal);
      each(13,(i,t)=>stars(2.992*t-1.55,2.443-2.33*t+.53*sin(i*2.38),2.71*t-1.38,.088+.24*hash(i,11),5));
      return dive;
    // Huyết Sát. Blood vessels divide, fork and reconnect at the heart.
    case 'cut2,stream':
      for(const s of sides)each(4,(i,t)=>plume(u=>V((u-.5)*3.58,1.251+s*.736*sin(6.27*u)+t*.16,.46*s*cos(6.27*u)+.211*t),.201,jade));
      return split;
    case 'cut3,stream3':
      each(3,(i,t)=>{const a=t*2-1;plume(u=>V(a*(1.54-.932*u)+.56*sin(4*u),.093+2.14*u,.85*cos(PI*u+a)),.476,silk,1,.52);
        each(5,(j,z)=>droplet(a*1.41+.27*sin(j),1.247+z,.37*cos(j),.061));});return whip;
    case 'pillar3,stream4':
      each(4,(i,t,a)=>{const f=u=>V((.13+u*1.33)*cos(a+.63*u),2.75*u,(.13+u*1.33)*sin(a+.63*u));
        tube(f,u=>.242-.175*u,jade,21);bud(...f(.98).toArray(),.205);});return erupt;
    case 'pillar5,knot':
      tube(u=>V(.12*sin(10*u),3.02*u,0),u=>.113+.46*u**2,rock,24,10);
      each(14,(i,t,a)=>plume(u=>V((1.46*u+.19)*cos(a),.126+1.73*(1-u)**2,(1.46*u+.19)*sin(a)),.182,jade,1,.43));
      bud(0,2.641,-.41,.384);return fold;
    case 'fall11,thorn8,heart':
      bud(0,1.587,0,.526);
      rain(19,2.61,1.913,jade);
      for(const s of sides)each(6,(i,t)=>vein(u=>V(s*(.32+1.58*u),1.54+.61*sin(PI*u)-1.84*t*u,.463*cos(7*u+i)),.069,jade));
      return dive;
    // Quỷ Linh. Ghost lights and a chain hoist rise around the target.
    case 'mist,sweep':
      each(5,(i,t)=>{const x=3.2*t-1.6,y=.68+.481*cos(i);
        bud(x,y,.51*sin(i),.21);
        plume(u=>V(x-.59*u,y+u*.43+.216*sin(5*u),.51*sin(i)-u),.341,mist);});return whip;
    case 'veil,wing':
      wings(0,1.22,0,1.61,9,mist);
      for(const s of sides)crescent(s*.671,1.24,.246,.611,s>0?.433:2.7,.27,glass);return unfurl;
    case 'hands,chain3':
      for(const s of sides){
        const top=V(1.19*s,2.61,-.33),base=V(.47*s,.32,.057);
        chain(top,base,.24,12);talon(.26*s,.126,.26,s,.957);
        gem(top,top.clone().add(V(.41*s,.53,.31)),.213,metal);}
      bud(0,1.718,0,.398);
      vein(u=>V(.224*sin(5*u),.39+1.3*u,.176*cos(u*7)),.097,silk);return erupt;
    case 'lance,orb':
      blade(V(0,.95,-1.77),V(0,1.17,2.08),.198,metal);
      for(const s of sides)gem(V(0,.98,-1.21),V(s*.682,1.36,1.173),.139,jade);
      bud(0,1.069,-.77,.362);return surge;
    case 'lamp2,thread':
      for(const s of sides){
        bud(1.28*s,1.131,.115*s,.371,glass);
        for(let i=-1;i<=1;i++)vein(u=>V(1.28*s*(1-u),1.131+.716*u+.221*sin(9*u+i),.37*i),.028);}
      return clamp;
    case 'lamp3,rail':
      each(5,(i,t)=>{const x=sin(7*t)*.648;
        bud(x,.63+t,(t-.5)*3.97,.245);
        plume(u=>V(x,.63+t-.53*u,(t-.5)*3.97-.97*u),.31,mist,1,.51);});return surge;
    case 'staff':
      line(V(-1.29,.06,.03),V(.43,2.48,.38),.072,metal);
      each(6,(i,t)=>droplet(-1.49+.716*t,.19+.31*sin(t*PI),.45*sin(7*i),.076));
      for(const s of sides)vein(u=>V(-1.28+.54*u,.08+.27*sin(3.14*u),s*.92*u),.045);
      return dive;
    case 'rock3,fan':
      each(3,(i,t,a)=>{const x=(t-.5)*2.23,y=1.236+.689*cos(a+.79);
        oval(V(x,y,0),.31,.37,.282,rock,.8*t,10);
        plume(u=>V(x+.75*u,y+u*1.731,-u*.56),.34,mist,1,.24);});return dive;
    case 'leaf2':
      for(const s of sides)each(6,(i,t)=>feather(s*(1.39*t-.24),.331+.173*i,.68*s,.46+i*.21,.836,.27,leaf));return split;
    case 'root3,chain':
      chain(V(-1.56,.16,-.21),V(1.42,1.721,.24),.35,13);
      for(const s of sides)each(4,(i,t)=>plume(u=>V((1.5-.879*u)*s,.046+1.64*u*(.61+.63*t),.742*cos(u*4+t*3)),.274,leaf,.9,.21));return clamp;
    case 'star':
      stars(.19,1.24,.23,.83,8);
      gem(V(-.11,.64,-1.82),V(.19,1.24,.47),.132,ice);return surge;
    case 'harp,star':
      for(let i=-3;i<=3;i++){const x=i*.327,y=2.27-.112*i*i;
        vein(u=>V(x+.175*sin(6*u+i),.24+y*u,.34*sin(i)),.024);
        bud(x,y,.34*sin(i),.101);}
      plume(u=>V(u*2.6-1.3,.361+.16*sin(7*u),-.38),.216,metal);return hover;
    case 'harp,wing':
      for(const s of sides)each(6,(i,t)=>{
        const x=s*(.24+1.25*t);
        line(V(x,.78-.45*t,0),V(x,1.46+t,-.35*t),.021,light);
        feather(x,1.42+t,-.35*t,s>0?.73:2.411,.611-.391*t,.156,ice);
      });return unfurl;
    case 'thread':
      each(3,(i,t)=>plume(u=>V(3.64*u-1.82,.94+.814*sin(7*u+t)*(.36+u),.71*cos(7*u+t)),.085,silk));
      return whip;
    case 'thread2':
      for(const s of sides)each(5,(i,t)=>vein(u=>V(s*(1.54-1.38*u),.57+t*.77+.623*sin(u*6.28),1.77*u-.636),.035));
      return clamp;
    case 'needle3,thread':
      for(let i=-1;i<=1;i++){
        const x=.61*i;
        gem(V(x,.326,-1.742),V(.432*x,1.23,1.536),.071,metal);
        vein(u=>V(x+.37*sin(9*u),.326+.43*sin(7*u),-.432*u-1.742),.026);
      }return surge;
    case 'hammer,chain3':
      for(const s of sides){
        chain(V(.45*s,1.233,.214),V(1.32*s,2.87,.489*s),.21,11);
        gem(V(.93*s,1.33,0),V(.76*s,.167,.133),.27,metal);
      }
      tube(u=>V(2*u-1,.919,.052),.449,rock,6,10);
      for(let i=-1;i<=1;i++)gem(V(i*.377,.873,0),V(i*.41,.083,0),.146,ice);
      return dive;
    case 'chain2,hook':
      for(const s of sides){
        const a=V(1.562*s,1.741,-.684),b=V(.46*s,.37,.947);
        chain(a,b,.376,12);
        tube(u=>V(b.x+s*.537*sin(4.7*u),b.y+.46*(1-cos(4.7*u)),b.z-.124*u),u=>.12*(1.-u*u),metal,24);
      }return clamp;
    case 'mist':
      each(10,(i,t)=>plume(u=>V((u-.5)*(2.87+.83*t),.112+t*1.551+.32*sin(9*u+5*t),.686*cos(u*4+i)),.54,mist));
      return hover;
    case 'moon2':
      crescent(-.75,1.34,-.45,.897,.28,.238,ice);crescent(.75,1.03,.58,.927,3.46,.301,glass);
      return split;
    case 'mirror7,moon2':
      rain(15,2.33,1.57,glass);
      each(7,(i,t)=>{const a=(t-.5)*3.41;
        gem(V(.91*sin(a),1.513+.66*cos(a),.02),V(1.62*sin(a),.099+1.32*cos(a),.721*cos(4*a)),.242,ice,3);});return shatter;
    case 'gate,hammer':
      for(let i=-2;i<=2;i++)gem(V(i*.381,2.084,.029),V(i*.371,.119,.037),.127,metal);
      tube(u=>V(3.23*u-1.616,2.133+.38*(u-.5)**2,.037),.214,rock);
      for(const s of sides)bud(1.311*s,2.171,.02,.231);
      return dive;
    case 'gate,crown,spike3':
      each(5,(i,t)=>{const x=1.19*(2*t-1);
        gem(V(x,2.27,.531),V(x*.68,.046,-.21),.177,metal);});
      for(let j=0;j<3;j++)plume(u=>V(3.4*u-1.7,1.59+j*.22+.476*(2*u-1)**4,.24*j),.331,ice);
      return dive;
    case 'sweep,thorn4':
      each(7,(i,t)=>{const x=3.56*(t-.5);gem(V(x,.141,.53*sin(i)),V(x-.81,.59+.731*hash(i,1),.647),.207,jade,3);
        droplet(x,.772+.53*hash(i,1),.71,.118);});return whip;
    case 'cut,knot':
      bud(.18,1.37,0,.31);
      for(const s of sides)each(5,(i,t)=>vein(u=>V(s*u*1.285,1.34+.23*sin(8*u+t)+u*(1.28-t*2.1),.681*sin(7*u+i)),.054,jade));return fold;
    case 'lamp':
      oval(V(.32,1.414,.28),.497,.638,.49,glass,.0,18);
      bud(.32,1.414,.28,.27);
      for(const y of [.851,1.994])oval(V(.32,y,.28),.416,.083,.416,metal,0,14);
      each(7,(i,t)=>vein(u=>V(.19+t*.213+.145*sin(7*u+i),.868-.72*u,.28+.11*cos(i)),.026));return hover;
    case 'lamp3,knot':
      each(3,(i,t,a)=>{const p=V(1.27*sin(a),1.29+1.03*cos(a),.494*sin(2*a));
        bud(...p.toArray(),.319);
        plume(u=>p.clone().lerp(V(0,1.17,0),u).add(V(.373*sin(PI*u),.162*sin(5*u),.143*sin(6*u))),.219);
      });return clamp;
    case 'lamp9,thread6,crown':
      each(12,(i,t)=>{const x=(t-.5)*3.61,y=.61+1.41*sin(PI*t);
        bud(x,y,.72*sin(i*2.4),.122+.079*hash(i,4));
        vein(u=>V(x+.236*sin(u*9),y+.417*u,.72*sin(i*2.4)-1.28*u),.032);});
      return surge;
    case 'sweep,flame':
      each(11,(i,t)=>plumeFire(3.4*(t-.5),.39*sin(i),.29+1.52*sin(t*PI)**2,.56-.663*t,.443));
      plume(u=>V(3.32*u-1.66,.321+.714*u*u,1.14*sin(u*PI)),.231,metal);return whip;
    case 'staff3,fall3':
      for(let i=-1;i<=1;i++){
        const x=i*1.174;
        const p=V(x,.131+.48*Math.abs(i),.614*sin(i)),q=V(x*.761,2.31+.52*Math.abs(i),.41*i);
        line(p,q,.113,metal);
        for(const t of [.02,.14,.86,.98])oval(p.clone().lerp(q,t),.166,.066,.166,light,0,10);
        for(const s of sides)plume(u=>V(x+s*u*.86,p.y+.37*sin(u*3.41),p.z-.53*u),.132);
      }return dive;
    case 'fall3,rock3':
      each(3,(i,t)=>{const x=(t-.5)*2.97,h=.63+.73*(i%2);
        const p=V(x,h,cos(i*2.4)*.71);oval(p,.484,.412,.438,rock,.34*i,11);
        each(5,(j,f,a)=>plume(u=>p.clone().add(V(.31*cos(a)-.49*u,1.2*u,.29*sin(a)-.5*u)),.149,mist,1,.34));});
      return dive;
    case 'rock5,helix':
      each(8,(i,t)=>{
        const a=9.24*t,r=.39+t;
        const p=V(r*cos(a),.19+2.16*t,r*sin(a)),size=.138+t*.23;
        oval(p,size,size*1.12,size,rock,t,9);
        plume(u=>V(r*cos(a-u*1.43),p.y-u*.216,r*sin(a-u*1.43)),.21);
      });return fold;
    case 'leaf4,rail':
      for(let i=-2;i<=2;i++){
        const p=V(i*.24,.84+.24*cos(i),-.841),q=V(i*.41,1.22+.296*cos(i),1.53);
        plume(u=>p.clone().lerp(q,u).add(V(.15*sin(5*u),.23*cos(5*u),0)),.291,leaf,1,.31);
      }return surge;
    case 'rock4,leaf5':
      each(11,(i,t,a)=>{
        const p=V(1.36*cos(a),.72+1.44*t,sin(a));
        if(i%2)oval(p,.271,.324,.265,rock,i,9);
        else feather(p.x,p.y,p.z,a,.807,.42,leaf);});return dive;
    case 'root5':
      each(6,(i,t,a)=>{const fn=u=>V(cos(a)*(1.51-.76*u)+.286*sin(u*7),.07+u*(1.05+t),sin(a)*(.92-.4*u));
        tube(fn,u=>.149*(1-u*u),leaf,17);
        for(let j=1;j<=3;j++){
          const p=fn(j*.261);
          feather(p.x,p.y,p.z,i%2?.86:2.281,.475,.21,leaf);}
      });return erupt;
    case 'stream3,rail':
      each(3,(i,t)=>plume(u=>V(.81*sin(5.44*u+2.31*i),.878+t*.41+.64*cos(5.44*u+2.31*i),3.91*u-2),.444,silk,.61,.81));
      each(11,(i,t)=>droplet(.82*sin(i),.612+hash(i,25),t*3.19-1.64,.07));return surge;
    case 'moon,lotus,stream5':
      crescent(0,1.73,.016,.972,2.35,.37,ice);
      each(13,(i,t,a)=>plume(u=>V(cos(a)*1.43*u,.067+.69*u*u+.222*sin(4*u),sin(a)*1.43*u),.433,silk,-sin(a),.57,cos(a)));
      each(7,(i,t,a)=>droplet(1.31*cos(a),.79+.33*t,sin(a),.064));return hover;
    case 'rail3,bolt2':
      for(let j=-1;j<=1;j++){
        const p=V(j*1.073,.37,-1.22),q=V(j*.43,1.83,1.249);
        gem(p,q,.109,ice,4);
        each(3,(i,t)=>vein(u=>p.clone().lerp(q,u).add(V(.12*sin(34*u+i),.09*sin(23*u+j),.24*sin(i))),.031,arc));}
      return surge;
    case 'hammer3':
      for(let i=-1;i<=1;i++){
        const x=1.12*i,y=.561+.77*Math.abs(i);
        line(V(x*.59,2.54,.47),V(x,y,0),.087,metal);
        tube(u=>V(x+.851*(u-.5),y,.02),.251,rock,5,9);
        for(const s of sides)oval(V(x+.411*s,y,0),.064,.274,.274,metal,0,10);
      }return dive;
    case 'wing2,moon':
      for(const s of sides){wings(s*.896,1.39,.67*s,.866,6,glass);
        crescent(.971*s,.887,.42*s,.603,s>0?.1:3.04,.219,silk);}
      return unfurl;
    case 'pillar7,slab5':
      for(let i=-3;i<=3;i++){
        const x=.529*i,z=.23*cos(i),h=1.456+.53*(i%2)**2+.354*cos(i*2.4);
        surface(8,5,rock,(u,v)=>V(x+.343*cos(TAU*u),h*v,z+.328*sin(TAU*u)));
        oval(V(x,h,z),.402,.127,.396,metal,0,10);
        line(V(x,.079,z-.31),V(x,h,z-.31),.016,light);
      }return erupt;
    case 'needle2':
      for(const s of sides){
        gem(V(.92*s,.79,-1.51),V(.24*s,1.52,1.625),.116,ice);
        each(6,(j,t)=>droplet((.98-.63*t)*s,.49+t*.527,t*2.9-1.249,.067));}
      return surge;
    case 'star6,rail2':
      each(7,(i,t)=>{
        const f=u=>V(1.62*cos(2.88*t+.1)*(1-u),.518+1.596*sin(2.88*t+.1)*(1-u)+.61*u,u*2.82-1.628);
        stars(...f(0).toArray(),.216);vein(f,.031);
      });return surge;
    case 'lance,star':
      gem(V(-1.117,.421,-1.782),V(.633,1.51,1.426),.203,metal);
      stars(.633,1.51,1.426,.74,7);
      for(const s of sides)feather(-.71,.679,-1.46,s>0?.543:2.43,1.226,.338,glass);
      return surge;
    case 'star5,fall3':
      each(5,(i,t)=>{
        const p=V(3.381*t-1.72,.52+1.158*sin(PI*t),.811*cos(i*2.42));
        stars(...p.toArray(),.384,6);
        each(4,(j,k,a)=>plume(u=>p.clone().add(V(u*.673+.135*cos(a),1.475*u,.17*sin(a))),.184,silk,.88,.31));});
      return dive;
    case 'knot,vine3':
      bud(0,1.374,.084,.397);
      each(6,(i,t,a)=>vein(u=>V(1.571*cos(a)*u,1.371+.962*sin(a)*u+.187*sin(9*u),1.235*u*sin(a*2)),.076,jade));
      return clamp;
    case 'vine2,sweep':
      for(const s of sides)each(4,(i,t)=>vein(u=>V(3.62*u-1.84,.19+.27*t+.36*sin(PI*u),s*(.15+.72*sin(6*u+t))),.037,jade));return whip;
    case 'fall6,thorn3':
      each(14,(i,t,a)=>{const x=cos(a)*1.351,z=.89*sin(a);
        droplet(x,.15+1.94*t,z,.147);
        vein(u=>V(x+.15*sin(4*u),.041+1.81*t*u,z),.047,jade);});return erupt;
    case 'hook,vine2':
      for(const s of sides){
        const f=u=>V(s*(.817+.587*cos(5.73*u)),.68+.521*sin(5.73*u)+1.16*u*u,.561*s);
        tube(f,u=>.12*(1-u*u),metal,27);vein(u=>f(u).add(V(0,.113,0)),.027);
      }return erupt;
    default:return 0;
  }
}
