import {pi,sin,cos,abs,pow,mirror,rgb} from './relic-kit.js';

const ink='#292a27',iron='+#777166',blue='*#b5a88f',brass='+#9a805d',old='+#6c5a44',gilt='+#c5ad7d',
 bone='^#e0d3b6',red='~#a95143',cord='~#c7775c',coal='!#83c4a3',eye='!#ecd7a7';

// The mandorla is bolted to the two rear shoulder sockets. Cut-outs between
// the tongues of flame keep the crown visible behind the upper pair of arms.
function aureole(k){
  const {line,seam,panel,bead,low}=k;
  const at=(a,r,z=0)=>[r*sin(a),1.99+r*cos(a),-.375+z];
  for(const [radius,w,c] of [[.75,.045,old],[.77,.011,gilt],[.69,.012,brass],[.60,.014,coal]]){
    seam(c,u=>at((u-.5)*4.35,radius,.01),w,0,low?34:60,[0,0,1]);
  }
  for(let i=-7;i<=7;i++){
    const a=i*.277,h=(i%2?.15:.272)+.14*cos(a)+(i===0?.13:0),s=i<0?-1:1;
    const flame=(u,v)=>{
      const f=sin(u*pi)**.62,delta=(v-.5)*(.193*f+.002);
      return at(a+delta+s*(.09*u-.065*sin(u*5.2)),.72+u*h,.026+f*(.063-.09*abs(v-.5)));
    };
    panel(i%2?old:brass,flame,9,4);
    seam(gilt,u=>flame(u,.54),u=>.002+.013*sin(pi*u),0,8);
    if(!low)seam(coal,u=>flame(.08+.78*u,.13),.005,0,7);
    bead(i%2?brass:coal,...at(a,.692,.041),.017,.027,.022,0,-a);
  }
}
function mask(k){
  const {line,bead,low}=k;
  line(ink,[[0,1.81,.12,.10],[0,1.99,.15,.226,.19],[0,2.19,.11,.227,.217],[0,2.35,.08,.16],[0,2.38,.08,.005]],0,16);
  // Broad angular snout with a recessed mouth and upturned ivory canines.
  line(old,[[0,1.865,.375,.005],[0,1.945,.403,.137,.074],[0,2.026,.397,.16,.088],[0,2.092,.369,.105,.094],[0,2.24,.293,.037],[0,2.36,.26,.002]],0,10);
  line(ink,[[0,1.935,.49,.003],[0,1.985,.487,.115,.02],[0,2.038,.478,.12,.024],[0,2.058,.464,.003]],0,10);
  for(const s of [-1,1]){
    const arm=mirror(k,s);
    // Side locks, cheek guard and brow converge on the centre ridge.
    for(let i=0;i<7;i++){
      const f=i/6;
      arm(i%2?'#272028':'#141521',[[.124,2.28,.16-f*.21,.053],[.23,2.12,.125-f*.28,.079],
        [.29+.1*f,1.94,.075-f*.28,.055],[.43+.13*f,1.73+f*.28,-.08-.23*f,.002]],0,7);
    }
    arm(brass,[[.014,2.15,.40,.014],[.105,2.20,.377,.065,.05],[.209,2.24,.307,.066],[.291,2.30,.219,.029],[.367,2.38,.174,.001]],0,9);
    arm(gilt,[[.019,2.16,.421,.003],[.113,2.23,.404,.017],[.232,2.272,.296,.011],[.32,2.34,.202,.001]]);
    arm(coal,[[.035,2.12,.411,.002],[.093,2.13,.404,.022],[.152,2.152,.361,.018],[.212,2.183,.299,.001]]);
    arm(eye,[[.079,2.134,.425,.002],[.101,2.139,.42,.01],[.121,2.144,.406,.002]]);
    arm(brass,[[.044,2.058,.431,.015],[.174,2.09,.351,.054],[.248,2.127,.26,.041],[.31,2.195,.226,.002]]);
    arm(bone,[[.147,2.046,.384,.037],[.17,1.989,.41,.034],[.166,1.906,.43,.003]]);
    arm(gilt,[[.073,1.936,.469,.017],[.149,1.95,.467,.024],[.212,2.042,.44,.002]]);
    arm(old,[[.018,2.04,.467,.03],[.055,2.055,.478,.043],[.102,2.035,.457,.013]]);
    for(let i=0;i<3;i++)bead(bone,s*(.024+.031*i),2.022,.508-i*.006,.014,.025,.013);
    // Forked antlers rooted behind the mask, with tapered carved spurs.
    arm(old,[[.13,2.24,.12,.09],[.287,2.347,.09,.079],[.381,2.533,.038,.049],[.44,2.697,-.08,.033],[.43,2.84,-.21,.001]],0,10,16);
    arm(gilt,[[.178,2.30,.181,.015],[.312,2.39,.148,.027],[.414,2.63,.018,.013],[.439,2.747,-.105,.001]]);
    arm(brass,[[.35,2.46,.05,.033],[.5,2.533,.062,.037],[.62,2.69,.001,.003]]);
    arm(gilt,[[.274,2.329,.11,.031],[.241,2.504,.177,.016],[.27,2.63,.159,.001]]);
    if(!low)for(let i=0;i<4;i++){
      arm(i===0?old:ink,[[.025*i,1.94,.411,.024],[.031*i,1.817,.40,.021],[.023*i,1.69+.022*i,.36,.001]]);
    }
  }
  line(brass,[[0,2.107,.426,.003],[0,2.26,.353,.066,.037],[0,2.42,.246,.092,.058],[0,2.668,.085,.002]],0,8,10);
  line(coal,[[0,2.164,.422,.001],[0,2.269,.392,.015],[0,2.36,.347,.001]]);
}

// Upper hands hold a mudra, middle hands open outwards, front hands carry
// the weight of the slam. Each finger has its own curved, tapered nail.
function arms(k,s){
  const {bead,low}=k,arm=mirror(k,s);
  for(let row=1;row<3;row++){
    const j=6+row*2+(s>0?1:0);
    const [base,elbow,wrist,palm]=[
      [[.39,1.57,.05],[.805,1.248,.16],[.895,.894,.52],[.872,.747,.609]],
      [[.45,1.575,-.13],[.94,1.461,-.24],[1.281,1.616,-.057],[1.413,1.698,.029]],
      [[.351,1.747,-.246],[.878,1.946,-.389],[1.034,2.276,-.16],[1.069,2.39,-.022]]
    ][row];
    const heavy=row===0,scale=heavy?1.21:.91;
    const between=(a,b,u,r)=>[...a.map((x,i)=>x*(1-u)+b[i]*u),r*scale];
    arm(blue,[[...base,.184*scale],between(base,elbow,.45,.171),[...elbow,.124*scale],
      between(elbow,wrist,.46,.143),[...wrist,.088*scale],[...palm,.09*scale]],j,12,14,[0,1,.2]);
    arm(iron,[between(elbow,wrist,-.075,.114),between(elbow,wrist,.14,.181),between(elbow,wrist,.45,.168),
      between(elbow,wrist,.86,.119),[...wrist,.102*scale]],j,10,9,[0,1,.3]);
    for(const t of [.22,.84]){
      arm(brass,[between(elbow,wrist,t-.035,t<.4?.186:.132),between(elbow,wrist,t+.028,t<.4?.183:.127)],j,10,1,[0,1,.3]);
    }
    const [x,y,z]=palm;
    bead(old,s*x,y,z,.122*scale,.152*scale,.086*scale,j,(-.38*row)*s);
    const F=heavy?-1:1;
    for(let i=0;i<4;i++){
      const a=(i-1.5)*.058*scale,open=row===2&&i>1?.48:1;
      const len=(.224+.075*sin(i*1.1))*scale*open,dx=row===1?.12:0;
      arm(i%2?old:brass,[[x+a,y+.03*F,z,.039*scale],
        [x+a*1.21+dx*.5,y+F*len*.54,z+.025,.033*scale],
        [x+a*1.34+dx,y+F*len*.88,z+.071,.026*scale],
        [x+a*1.26+dx,y+F*len,z+.134,.012]],j,7,8);
      arm(gilt,[[x+a*1.34+dx,y+F*len*.88,z+.086,.020],
        [x+a*1.26+dx,y+F*len,z+.142,.016],[x+a*1.13+dx,y+F*len*.88,z+.205,.001]],j,5,4);
    }
    arm(brass,[[x-.065,y-.047*F,z,.055],[x-.149,y+.041*F,z+.055,.045],[x-.147,y+.109*F,z+.118,.032],[x-.081,y+.135*F,z+.15,.003]],j);
    if(!low||heavy)bead(coal,s*x,y,z+.089*scale,.034,.058,.017,j);
    if(row===0){
      for(let i=0;i<3;i++){
        const u=i*.066;
        arm(i===1?iron:blue,[[.338+u,1.635-u,.058,.09],[.544+u,1.761-u,.07,.238-u*.27,.262],[.744+u,1.873-u,.099,.118],[.92+u,1.95-u,.053,.003]],j,11);
        arm(brass,[[.398+u,1.683-u,.199,.012],[.567+u,1.707-u,.335,.022],[.784+u,1.82-u,.212,.013],[.91+u,1.949-u,.062,.001]],j);
      }
    }
  }
}

export function sixArms(k){
  const {line,bead,panel,seam,low}=k;
  aureole(k);
  line(ink,[[0,.8,0,.315,.241],[0,1.18,0,.302,.264],[0,1.59,0,.557,.326],[0,1.807,0,.416,.253],[0,1.96,0,.17]],0,18);
  for(const s of [-1,1]){
    const arm=mirror(k,s),j=6+(s>0?1:0),leg=s<0?1:2;
    // Two weight-bearing legs remain visible under the split robe.
    arm(iron,[[.145,.78,-.055,.125],[.19,.54,-.024,.117],[.225,.27,.038,.126],[.247,.12,.18,.151]],leg,10,12,[0,1,0]);
    arm(old,[[.19,.53,.002,.132],[.225,.27,.038,.134],[.247,.12,.18,.156]],leg,8,7,[0,1,0]);
    bead(ink,s*.247,.092,.216,.158,.083,.206,leg);
    bead(bone,s*.247,.125,.275,.084,.040,.082,leg);
    // First pair of arms: low, braced gauntlets that carry the slam.
    arm(ink,[[.184,1.033,0,.233],[.279,.704,.102,.222],[.364,.528,.091,.14],[.367,.159,.057,.114]],j,12);
    arm(iron,[[.364,.15,.068,.144],[.366,.391,.095,.188,.163],[.343,.549,.113,.21,.187],[.343,.642,.12,.023]],j,10);
    arm(old,[[.364,.114,-.12,.119],[.367,.135,.106,.178,.136],[.395,.117,.289,.164,.117],[.46,.092,.426,.075,.063],[.488,.145,.473,.003]],j,10,11);
    arm(brass,[[.371,.139,.234,.033],[.354,.434,.272,.042],[.343,.603,.233,.009]],j);
    // Split, upswept cuirass. Brass ribs are separate from the woven sash.
    for(let i=0;i<4;i++){
      const y=1.047+i*.152;
      arm(i%2?iron:blue,[[.009,y,.293,.068,.07],[.154,y+.088,.247,.132,.121],
        [.3+.04*i,y+.162,.128,.131,.15],[.34+.05*i,y+.24,-.08,.085],[.283,y+.22,-.24,.008]],0,10,10,[0,1,0]);
      arm(i===3?gilt:old,[[.009,y-.051,.346,.006],[.182,y+.02,.337,.017],[.33+.035*i,y+.121,.25,.01],[.36+.05*i,y+.205,.104,.003]]);
    }
    // Long strips of brocade behind the stance.
    for(let l=0;l<3;l++){
      const tail=(u,v)=>[s*(.165+.18*l+u*(.185+.087*l)+.15*sin(u*4)+.244*(v-.5)),
        1.36-u*(1.24-.131*l)+.076*u*sin(v*7+l),-.181-u*(.68+.38*l)+.123*cos(6*u+l)+.09*sin(13*v+u*3)];
      panel(l===1?red:'#431823',tail,16,6,9);
      if(!low)seam(brass,u=>tail(u,.86),.006,9);
    }
    arms(k,s);
  }
  for(let i=-3;i<=3;i++){
    const a=i*.68,cloth=(u,v)=>{
      const b=a+(v-.5)*.804+.069*sin(5*u+a),r=.372+.3*u+.03*sin(v*12+a);
      return [r*sin(b),1.131-u*(.969-.14*abs(i))+.09*u*u*(v-.5)*sin(i*2+1),r*cos(b)+.052*cos(a)];
    };
    panel(i===0?red:i%2?blue:'#421d23',cloth,12,8,9);
    seam(i%2?old:brass,v=>cloth(.93,v),.011,9,8,[0,1,0]);
    if(!low)seam(i%2?brass:cord,u=>cloth(u,.85),.006,9);
  }
  for(let i=0;i<2;i++)seam(i?red:cord,u=>[.427*sin(2*pi*u),1.13+.058*i+.04*sin(4*pi*u),.387*cos(2*pi*u)],.045,0,27,[0,1,0]);
  for(let i=-9;i<=9;i++){
    const a=i*.248;
    bead(i%4===0?brass:'#372126',.521*sin(a),1.821-.451*cos(a),.442*cos(a),.067,.068,.067);
  }
  for(let i=0;i<4;i++)line(i%2?brass:gilt,[[0,1.07,.466,.004],[(i%2?1:-1)*.113,1.164,.457,.038],[0,1.254,.421,.006]],0,6,6);
  line(coal,[[0,1.073,.473,.001],[0,1.161,.486,.038],[0,1.25,.466,.002]]);
  mask(k);
}
