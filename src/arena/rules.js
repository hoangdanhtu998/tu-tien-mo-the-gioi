import { MOVES } from '../combat/moves.js';
import { castTiming, THO_WIRE } from '../timing.js';

// Authored per combo. The first letter denotes the collision volume. The
// remainder denotes reactions, applied in order. A digit sets the hit count.
// A arc, L swept lane, T target, F floor, W wall, C caster, S self.
const entries={
  'mac-van-cac': 'J:Ah JJ:Ah2 JK:Fd JJK:Ap3 K:Ap KL:Sw L:Lm U:Au UJ:Au2 IJ:Lh IK:Ap ULO:Fd JKLO:Fv3 IJKLO:Fde3',
  'tan-tu': 'J:Ap K:Lp L:At JK:Ap2 U:Fu LJ:At2 KJ:Tp2 IJ:Lp IK:Lp UK:Au2 JJK:Ap3 UIO:Td2 LLO:Fv JKLO:Fv3',
  'hoang-phong-coc': 'J:Ah JJ:Ah2 JK:Fu JJK:Tp2 JJKL:Fs JJKLO:Fvr K:At KK:Fd2 KL:Ahg KLO:SG L:Tr LL:Ft2 U:Fu UJ:Td UK:Ap IJ:Lh IK:Ap',
  'thanh-hu-mon':'J:Lh JJ:Ts2 K:Ap KJ:Wp2 L:Fm LK:Fip JKL:Fd IJL:Tv IK:Ap U:Tu UL:Fur UO:Fd JKLO:Fv',
  'cu-kiem-mon':'J:Ah JJ:Ah2 JJJ:Ae3 K:Ap KL:Fue L:Le LJ:Le2 IJ:Le IJK:Lpe U:Au UJ:Au2 UL:Tue UIO:Tde JKLO:Fde',
  'hoa-dao-o':'J:Ab JJ:Ab2 JJJ:Ab3 JK:Apb K:Apb KO:Fpb L:Cbx LJ:Lb IJ:Lb IJL:Lb2 IKL:Wb U:Tub UK:Adb ULO:Wub JKLO:Fdb3',
  'ngu-linh-tong':'J:Lr K:Tt L:Ft JJ:Tr2 JK:Ap LU:Tu UK:Td IJ:Lr JJK:Ap3 KLO:Td UJO:Td2 LJKO:Fr3 JLO:Tq',
  'yem-nguyet-tong':'J:Am K:As L:Fm JJ:Ah2 KJ:Fr IJ:Lm IK:Lp JKL:Fvm JLU:Tum UK:Au2 LJJ:Tv2 ULO:Fd JKLO:Fm3',
  'thien-khuyet-bao':'J:Ap K:Ct L:Sw JJ:At2 KK:Ft2 IJ:Lp KL:Sw LU:Fu LLK:Apw UJK:Td LKO:Wd JKLO:Fr UO:Fd',
  'that-huyen-mon':'J:Lh K:At L:Ap JK:Tr JL:Lb KI:Lp UJ:Fu UO:Fd LO:Fr JJK:Ap3 KLJ:Asbp3 LJU:Fub IJKLO:Fe4',
  'ma-diem-mon':'J:Ab K:Ab L:Cb JJ:Tb2 JK:Trb KI:Lb LI:Wb UJ:Tub UO:Tdb JJK:Ab3 JLK:Wvb LLO:Fb3 JKLO:Fvb',
  'thien-sat-tong':'J:Lc K:As L:Lh JJ:Lc2 JK:Adc KI:La LI:La UJ:Td UO:Fd JJK:Ac3 KLJ:Tt3 LJO:Lc3 IJLKO:Lac4',
  'huyet-sat-tong':'J:Lc K:Ac L:Tlr U:Tu JJ:Ac2 JK:Ac JL:Axc JJK:Ac3 UJ:Td IL:Ll UIO:Td LLO:Fxd JKLO:Fvl3 JJKO:Fc3',
  'quy-linh-mon':'J:Lh K:As L:Tb U:Tu JJ:Fr JL:Tq KJ:La IJ:Lh IL:Lb UK:Tdr JKL:Tv3 KKLO:La2 UIO:Tu LLJO:Fa3',
};
export const shapes={A:'Quét',L:'Xuyên',T:'Điểm',F:'Vùng',W:'Trận tuyến',C:'Quanh thân',S:'Hộ thân'};
export const verbs={h:'Trúng đòn',p:'Đẩy lùi',u:'Hất tung',d:'Dập đất',s:'Làm chậm',m:'Mê hoặc',r:'Trói',i:'Đóng băng',e:'Tê liệt',b:'Thiêu đốt',c:'Chảy máu',l:'Hút máu',v:'Hút xoáy',q:'Kéo về',a:'Xuyên giáp',w:'Hộ thể',g:'Hồi máu',G:'Hồi phục',x:'Đổi máu',t:'Choáng'};
export const RULES={};
for(const [id,moves] of Object.entries(MOVES)){
  const table=new Map(entries[id].split(' ').map(s=>s.split(':')));
  for(const move of moves){
    const code=table.get(move.seq);
    if(!code)throw Error('Thiếu phản ứng '+move.vfx);
    const area=code[0], tags=code.slice(1).replace(/[0-9]/g,''), hits=Number(code.at(-1))||1;
    const power=move.dmg;
    const voidWell=move.vfx==='ma-diem-mon-jklo'||move.vfx==='yem-nguyet-tong-ljj';
    const radius=voidWell?4.95:area==='F'?1.58+.30*power:area==='C'?3.25:area==='T'?1.16+.12*power:area==='L'?.61+.07*power:area==='W'?2.8+.24*power:0;
    const range=area==='A'?3.5+.26*power:area==='C'||area==='S'?0:area==='L'?10:8;
    RULES[move.vfx]={move,id,area,tags,hits,radius,range,power,voidWell,
      damage:area==='S'?0:8+power*9, timing:move.vfx==='tho'?THO_WIRE:castTiming(power),
      label:[...tags].map(k=>verbs[k]).join(' · ')};
  }
}
export const RING=10.85;
export const roster=[
  {name:'Thiên Luân Vệ',hp:320,r:.76,mass:1.22,height:2.28,spawn:[0,-.98],range:2.55,danger:1.88,attack:23},
  {name:'Xích Đao',hp:210,r:.51,mass:.88,height:1.76,spawn:[-2.73,1.08],range:2,danger:1.43,attack:14},
  {name:'Tử Dực',hp:185,r:.53,mass:.75,height:1.76,spawn:[2.65,1.32],range:8.6,danger:1.55,attack:17},
];
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const alive=m=>m.hp>0;
export function acquire(hero, yaw, enemies, picked=-1){
  const dx=Math.sin(yaw),dz=Math.cos(yaw);
  let score=Infinity, lock=null;
  for(const m of enemies){
    if(!alive(m))continue;
    const d=dist(hero,m), front=((m.x-hero.x)*dx+(m.z-hero.z)*dz)/Math.max(.001,d);
    if(front<.35&&d>1.4)continue;
    const rank=(1-front)*5+d*.48-(m.index===picked?30:0);
    if(rank<score){score=rank;lock=m;}
  }
  return lock;
}
export function targetOf(rule,hero,yaw,enemy){
  const face=enemy?Math.atan2(enemy.x-hero.x,enemy.z-hero.z):yaw;
  const reach=Math.min(rule.range,enemy?dist(hero,enemy):rule.range*.72);
  const dx=Math.sin(face),dz=Math.cos(face);
  return {face,dx,dz,ox:hero.x,oz:hero.z,x:hero.x+dx*reach,z:hero.z+dz*reach,reach};
}
export function intersects(rule,aim,m){
  const x=m.x-aim.ox,z=m.z-aim.oz;
  const forward=x*aim.dx+z*aim.dz,side=Math.abs(x*aim.dz-z*aim.dx);
  switch(rule.area){
    case 'S':return false;
    case 'L':return forward>=-m.r && forward<=rule.range+m.r && side<=rule.radius+m.r;
    case 'A':return forward>=-m.r && Math.hypot(x,z)<=rule.range+m.r && side<=forward*1.18+.55+m.r;
    case 'W':return side<=rule.radius+m.r&&Math.abs(forward-aim.reach)<=1.35+m.r;
    default:return dist(aim,m)<=rule.radius+m.r;
  }
}

