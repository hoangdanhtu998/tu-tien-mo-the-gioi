// Paths describe an extra layer of geometry around the school's sculpted
// mesh. Coordinates are in the cast plane, with signed bow along local Z.
// No textures, clock sampling or mutable simulation in this layer.
const {sin,cos,PI,abs,min,max,sqrt}=Math;
const tau=2*PI;
export function drawMantle(m){
  const {s,step,begin,point,grain,low,power,reach,unfold:f,after:v,strength:g}=m;
  if(f<=0||g<=0)return;
  const path=s.path,w=s.span*(step%2?-1:1),y=s.rise,z=s.bow;
  const n=low?16:26,extra=low?0:2,dir=step%2?-1:1;
  const size=.65+.08*power;
  const open=.16+.84*f,advance=.75*v*dir;
  // Begin narrow at the seat of the gesture. A taper at each end leaves
  // space for the target, even on the last pulse of an ultimate.
  function dot(x,h,d,u,r=1,mode=1,heat=1){
    const edge=max(0,sin(PI*u)),gain=g*f*heat*min(1,edge*4.1);
    point(x*open,max(.045,h*(.62+.38*f)),reach+d*open,
      (.018+.072*edge)*r*size,gain,mode);
  }
  const sides=[-1,1];
  for(const side of sides){
    begin();
    for(let j=0;j<=n;j++){
      const u=j/n,q=sin(PI*u),b=2*u-1,a=PI*b;
      const signed=side*w,d=z*side,breath=v*q;
      switch(path){
        case 'glint':dot(signed*(q*.62+b),y+.61*b*side,d*(u-.6)-.74+advance,u,1.14);break;
        case 'skewer':dot(signed*(1-u)*cos(7*u),y+.45*side*(1-u)*sin(7*u),-reach*(1-u)+1.2*u,u,1.45);break;
        case 'stitch':dot(signed*.74*sin(2*a),y*.73+.42*side*sin(4*a),-reach*(1-u)+.71*u,u,.73);break;
        case 'dart':dot(signed*q*(.5-u),y*(.4+.6*u)+side*.16*q,-(1-u)*reach+.57*u+z*q,u,1.6);break;
        case 'shears':dot(w*b,y*(side>0?u:1-u)+.18,d*q-.67+advance,u,1.74,0);break;
        case 'diagonal':dot(w*b,y*(.14+.82*u)+side*.16*q,z*b+q-.86+advance,u,side>0?2.26:.71,side>0?0:2);break;
        case 'cleave':dot(w*(u-.38)+side*.12*q,y*(1-u*u)+.06,z*b-.55+advance,u,side>0?2.17:.76,side>0?0:1);break;
        case 'split':dot(signed*u,y*(.74-.47*u)+.32*sin(5*u),z*(q-u)+advance,u,1.68,0);break;
        case 'skate':dot(signed*(.2+.84*u),y*(.4+.65*q),-1.9+2.78*u+.34*sin(a)+advance,u,1.87,0);break;
        case 'ram':dot(signed*(1-u*u),.28+y*(.45+.4*u),z*(1-u)-2.38*(1-u)**2+advance,u,1.73);break;
        case 'draw':dot(signed*q,y*u*u+.026,z*b+v-.55,u,1.46);break;
        case 'lift':dot(signed*(.16+.73*u*u),y*(1-cos(u*PI*.5)),d*sin(a)+advance,u,1.31);break;
        case 'petals':dot(signed*q*(.62-.32*cos(a*3)),y*(.16+.83*u),d*sin(a*2)+.43*v,u);break;
        case 'bind':case 'braid':{
          const spin=a*(path==='bind'?1.42:2.36)+.6*step+v*2,rad=path==='bind'?1-u*.61:q*.65;
          dot(signed*rad*sin(spin),u*y+.08,d*rad*cos(spin)-.14,u,1.09);break;
        }
        case 'whip':dot(w*b,y*(.49+.25*side*sin(2*a)+.15*q),d*(u-.5)+2.2*u-1.25,u,1.21);break;
        case 'comet':dot(w*(1-u)+side*.28*q,y*(1-u*u)+.69*u,d*(1-u)-1.23*q+advance,u,1.52,0);break;
        case 'feather':dot(signed*sqrt(u),y*(.31+.72*u+.17*q),d*(q-.3)+advance,u);break;
        case 'spiral':case 'vortex':case 'surge':{
          const spin=a*(path==='spiral'?.93:1.28)+1.55*v*dir;
          const rad=path==='vortex'?1-u:path==='surge'?sqrt(u):.29+.64*u;
          dot(signed*rad*cos(spin),y*(path==='vortex'?1-.85*u:u),side*rad*sin(spin)*abs(w)*.76,u,1.64,0);break;
        }
        case 'teeth':dot(signed*u,y*(.097+.43*abs(sin(4*a)))*(1-u*.52),z*u-1.13+v,u);break;
        case 'branch':dot(signed*(u*.8+.102*sin(a*2)),y*u,d*(q-.5)+u*.27,u,1.75);break;
        case 'roots':dot(signed*(.91-.34*q+.18*cos(2*a)),y*u*u+.07,d*sin(3*a)+v*.56,u,1.34);break;
        case 'fissure':dot(signed*(.16+u),.08+.21*q,z*b+side*.14*sin(3*a)+v,u,1.44);break;
        case 'bramble':dot(signed*(1-u*.8)*q,.08+y*u,d*b+v*.52+.17*sin(4*a),u,1.46);break;
        case 'frond':dot(signed*u,y*.58+.32*q+.17*sin(3*a),z*(q-u)+v,u,2.08,0);break;
        case 'hammer':dot(signed*(.77-.28*u),y*(1-u)**2+.12,d*(.56+.42*b)+v,u,1.81);break;
        case 'plummet':dot(signed*(1-u)*.87,y*(1-u)+.06,d*b+.16*q-.24,u,1.33);break;
        case 'anchor':dot(signed*(.16+.75*q),y*(1-u)+.16,d*(1-u)-reach*u*u*.77,u,1.2);break;
        case 'pollen':dot(signed*q,y*(.21+.5*u+.26*q),1.5*b+d*q,u,1.25,3);break;
        case 'lotus':dot(signed*(.74*q+.1*u),y*(.28+.39*b*b+.19*b),d*cos(2*a),u,.96);break;
        case 'crest':dot(signed*(.92*u),y*(.18+.59*q+.22*u),z*b-.44+advance,u,1.74,0);break;
        case 'tide':dot(signed*u,y*(.78+.22*cos(3*a))*(.5+u*.46),.94*sin(PI*u)-.54+advance,u,2.36,0);break;
        case 'veil':dot(w*b,y*(.55+.15*side+.27*sin(1.6*a+v)),d*cos(a)+v,u,2.27,0);break;
        case 'mist':dot(signed*(q+.23*u),y*(.43+.3*side*cos(a)),-2.27+u*3.1+v,u,2.2,0);break;
        case 'glacier':dot(signed*(1-u*.62),y*(.28+.67*q+.11*cos(6*a)),d*b,u,1.04);break;
        case 'cataract':dot(signed*(.71+.23*q),y*(1-u),z*cos(a)+.49*side+advance,u,1.95,0);break;
        case 'spring':dot(signed*(.096+.62*u),y*(u+.12*q),d*(1-u)+.51*sin(a),u,1.16);break;
        case 'leviathan':dot(w*.85*sin(1.27*a),y*(.5+.45*cos(a))+.14*side,d*sin(2*a)+advance,u,1.64);break;
        case 'plume':dot(signed*q*.68,y*u,d*cos(a)*q+v,u,2.24,0);break;
        case 'blaze':dot(signed*u,y*(.18+.81*u*u+.22*q),z*cos(a)*.6+advance,u,1.45);break;
        case 'wings':case 'phoenix':dot(signed*(1-(1-u)**2),y*(.3+.69*u-.17*q),d*(1-u)+.68*sin(a),u,2.15,0);break;
        case 'dive':dot(signed*sqrt(1-u),y*(.12+.88*(1-u)**2),z*(1-u)-.42*sin(a),u,1.39);break;
        case 'hunt':dot(signed*cos(a+step*1.35)*(.98-.61*u),y*(.17+.39*sin(a)**2),side*1.9*sin(a+step*1.35),u,1.52);break;
        case 'crescent':dot(w*(.92*cos(a*.71)-.17)+.25*side*q,y*(.5+.48*sin(a*.71)),d*.27+v,u,1.72);break;
        case 'iris':dot(w*b,y*(.5+.26*side*q-.18*b),d*cos(a)*.43,u,1.41);break;
        case 'shatter':case 'shards':dot(signed*u,y*(.89-.74*u)+.19*sin(6*a),d*b+v,u,.95);break;
        case 'shield':case 'brace':dot(signed*sqrt(u),y*(.03+.96*u),d*(q-.5)+v,u,1.24);break;
        case 'dome':dot(signed*cos(PI*u*.5),y*sin(PI*u*.5),d*q,u,1.65);break;
        case 'gates':case 'cage':case 'pillar':dot(signed*(.69+.21*u),y*u,d*q-.29,u,1.21);break;
        case 'anvil':dot(signed*min(1,u*2),y*max(.08,2*u-1),d*u-.54,u,1.66);break;
        case 'wall':dot(signed*u,y*(.08+.74*abs(sin(PI*3.5*u))),d*q,u,.98);break;
        case 'fortress':dot(signed*min(1,u*1.78),y*(1-.92*max(0,2*u-1)),d*b,u,1.57);break;
        case 'rainbow':dot(w*b,y*(.27+.62*q)+.13*side,d*cos(a)+advance,u,1.02);break;
        case 'grasp':dot(signed*(1-.68*u),y*(.18+.59*q+.18*u),d*b+.25*v,u,1.4);break;
        case 'chains':dot(signed*(1-u*.57),y*u+.13,d*(q-.37)+.11*sin(13*a),u,1.16);break;
        case 'skip':dot(signed*(.11+.8*u),.09+y*abs(sin(2*a)),u*reach-reach+.24,u,1.6);break;
        case 'eclipse':dot(signed*cos(a*.63),y*.39+.48*sin(a)+side*.29*cos(a),side*1.7*sin(a),u,1.58,0);break;
        case 'heart':dot(signed*q*(.68+.27*b),y*(.26+.38*(1-cos(PI*u))-.23*u**5),d*b,u,1.52);break;
        case 'execution':dot(signed*(1-u)**2,y*(.36+.49*side*q),-reach*(1-u)+.68*u,u,1.38);break;
        case 'convergence':dot(signed*(1-u)*cos(1.2*a),y*(1-u)+.13,d*sin(2*a),u,1.37);break;
        default:dot(signed*(.18+.82*u),y*(.25+.56*q),d*sin(a),u,.92,1,.45);
      }
    }
  }
  // Fine tracery. Keep the primary contours intact at lower quality.
  let count=0;
  switch(path){
    case 'grove':case 'furnace':case 'rain':case 'hail':case 'crown':case 'burst':
    case 'bramble':case 'lotus':case 'glacier':case 'phoenix':case 'wings':
    case 'feather':case 'pollen':case 'shatter':case 'star':case 'shards':
    case 'leviathan':case 'fortress':case 'tempest':case 'petals':case 'teeth':
      count=4+power+extra;break;
    case 'vigil':case 'lantern':count=path==='vigil'?9:power;break;
    case 'mirrors':count=5+extra;break;
    case 'zither':case 'strings':case 'rainbow':count=7;break;
    default:count=power+extra;
  }
  for(let i=0;i<count;i++){
    const a=tau*(i+.17)/count+.36*step,c=cos(a),b=sin(a),x=2*i/max(1,count-1)-1;
    const seed=grain[i+103],l=low?9:15;
    begin();
    for(let j=0;j<=l;j++){
      const u=j/l,q=sin(PI*u),k=tau*u,flutter=.1*sin(4*k+i+6*v);
      if(path==='tempest'||m.s.school==='cu-kiem-mon'&&path!=='petals'){
        const crack=(grain[(i*21+j)%512]-.5)*.34*q;
        if(path==='tempest'){
          dot(w*(x*.95*(1-u)+.24*c)+crack,y*(.67+.34*seed)*(1-u)+.12,z*b+.31*sin(k+i),u,1.35);
        }else dot(w*x*(.1+.89*u)+crack,.86+y*(.15+.27*b)*q+crack,z*c*u-.36,u,.8,2,.67);
      }else if(path==='strings'||path==='zither'){
        const struck=(i===step*2||i===6-step*2);
        dot(w*x*(.52+.43*u)+.082*q*sin((i+1)*PI*u+v*15),.12+y*u*(.79+.2*x*x),z*x*x+.33*q,u,struck?1.47:.58,struck?2:1,struck?1.24:.64);
      }else if(path==='rainbow')dot(w*(u*2-1),y*(.26+.63*q)-.16*i,z*sin(k)+x,u,.78,i%3+1,.74);
      else if(path==='mirrors'||path==='shatter'||path==='shards'){
        const h=path==='mirrors'?.84:.35;
        dot(w*c*(.75+.28*v)+.27*sin(k)**3,y*(.56+.3*b)+h*cos(k)**3,z*b+.22*sin(k),u,1.02,2);
      }else if(path==='lantern'||path==='vigil'){
        dot(w*c*(.64+.18*v)+.206*sin(k),y*(.56+.33*b)+.32*cos(k)+.67*v,z*sin(a)+.18*cos(2*k),u,1.21,2);
      }else if(path==='star'||path==='petals'||path==='pollen'||path==='burst'){
        dot(w*(c*q+.077*b*sin(k)),y*(.48+.46*b*q)-v*v,z*c*u+sin(k)*.19,u,1.04,path==='pollen'?3:1);
      }else if(path==='rain'||path==='hail'||path==='furnace'){
        dot(w*x*(1-.45*u)+.56*b,y*(.69+.31*seed)*(1-u)+.079,z*c+.63*sin(a)*u,u,1.4,i%3?1:2);
      }else if(path==='grove'||path==='lotus'||path==='crown'||path==='bramble'||path==='glacier'||path==='teeth'){
        const branch=path==='grove'?flutter*q:0;
        dot(w*c*(.39+.62*u)+branch,y*(.52+.41*seed)*u+.06,z*b*(.51+u)+branch,u,1.08,i%2+1);
      }else if(path==='feather'||path==='phoenix'||path==='wings'){
        const flip=i%2?1:-1;
        dot(w*flip*(.19+.54*abs(x)+.31*u),y*(.27+.64*abs(x)-.28*u+.19*q),z*(q-abs(x)),u,1.59,i%3?1:0);
      }else if(path==='leviathan')dot(w*.81*sin(u*7.4+1.77),y*(.51+.44*cos(u*7.4+1.77))+.32*x,z*sin(4*k)+.23*x,u,.67,2,.62);
      else if(path==='fortress')dot(w*x,y*(.24+.62*abs(x))+.5*q,z*.28+sin(k)*.26,u,.91);
      else if(s.school==='thien-sat-tong'){
        dot(w*c*u,y*(.47+.44*b*u),z*(.65-u),u,.81,2);
      }else if(s.school==='ngu-linh-tong'){
        dot(w*x*(.88-.58*u),y*(.08+.9*u-.24*q),z*b+q*.35,u,.66,3);
      }else if(s.school==='quy-linh-mon'||s.school==='ma-diem-mon'||s.school==='hoa-dao-o'){
        dot(w*x*(.56+.17*q)+flutter,.12+y*(.37+.53*seed)*u+.39*v,z*b+.14*sin(k),u,1.66,i%2?0:1,.82);
      }else if(s.school==='huyet-sat-tong'){
        dot(w*c*q,y*(.12+.69*u),z*sin(k)+b*(1-u),u,1.04,1,.71);
      }else{
        dot(w*x*(1-.94*u),.18+y*(.12+.36*seed)*q,z*b+.21*cos(k)+advance,u,.59,2,.68);
      }
    }
  }
}
