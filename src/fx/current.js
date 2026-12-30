import * as T from 'three';
import { attribute,tau } from './cast.js';
import { hash } from './engine.js';

// A ribbon stores a centreline and the tangent on each side, so its width
// survives a grazing view. All branches, wakes and filaments share one draw.
export function currents(rig,form,move,seed){
  const xyz=[],dir=[],st=[],extra=[],ix=[];
  const sin=Math.sin,cos=Math.cos,pi=Math.PI,power=move.dmg;
  const size=.84+power*.146,swirl=hash(seed,86)*2-1;
  const rand=(i,j)=>hash(seed,i,j);
  const {arc,lift,reach,hand,kind}=rig.style||{arc:0,lift:0,reach:0,hand:1,kind:'fan'};
  function strand(fn,w,delay,kind=0,N=28){
    const first=xyz.length/3;
    let prev=fn(0),here=prev;
    for(let i=0;i<=N;i++){
      const u=i/N,next=i<N?fn(u+1/N):here;
      for(let side=0;side<2;side++){
        xyz.push(...here);dir.push(next[0]-prev[0],next[1]-prev[1],next[2]-prev[2]);
        st.push(u,2*side-1);extra.push(w,delay,kind);
      }
      if(i){const b=first+2*i;ix.push(b-2,b-1,b,b,b-1,b+1);}
      prev=here;here=next;
    }
  }
  // Converging streams originate at the actual casting socket.
  const rising=/^(scoop|lift|raise|hoist)$/.test(kind);
  const falling=/^(drop|slam|plunge|hammer)$/.test(kind);
  const low=/^(kick|stomp|skate)$/.test(kind);
  const inverted=/^(draw|pull|bind|gather)$/.test(kind);
  const throwHeight=low?-.22:falling?1.19:rising?-.16:.30+.27*lift;
  const weave=kind==='weave'||kind==='whip';
  for(let i=0;i<3;i++)strand(u=>{
    const b=tau*i/3+hand*u*((weave?7.3:2.9)+swirl*1.26),bend=sin(pi*u);
    const width=(.23+.13*reach)*(weave?1.7:1);
    return [bend*(cos(b)*width+.45*arc),bend*(throwHeight+sin(b)*width),u];
  },i?.056:.13,.012*i,1);
  const gesture=rig.uniforms.gesture.value;
  if(gesture===21){
    for(let j=0;j<3;j++)for(let i=0;i<4;i++){
      const s=j-1,h=.38+.35*rand(i,j);
      strand(u=>[s*(.19+1.54*u)+i*.067*sin(9*u),.13+u*(2.16-.41*Math.abs(s))+.38*sin(3*u),s*u*h],i?.035:.1,i*.042,2,19);
    }
  }else if(gesture===20){
    for(const s of [-1,1])for(let i=0;i<14;i++){
      const a=rand(i,4)*1.3,r=1.62+.82*rand(i,3),h=.4+2.04*rand(i,12);
      strand(u=>[s*(r*sin(u*1.98)+u*.28),.02+h*u*u,.4*sin(6*u+a)+.2*sin(i*5)],
        .036+.104*rand(i,0),a*.15,3);
    }
  }else if(gesture>=7||/hands|cage|knot|gate|leaf$|hammer|star3|lamp|hook/.test(form)){
    // The authored shape provides its own wake. Keep only the caster tether.
  }else if(/bolt/.test(form)){
    // Forked step leaders descend separately, then meet on the sword cut.
    for(let i=0;i<Math.min(5,power+1);i++){
      const b=i*2.4+swirl,r=1.31+rand(i,14)*1.5;
      const pts=Array.from({length:33},(_,j)=>{
        const u=j/32,k=(1-u)*r,rough=.09+.45*sin(pi*u);
        return [cos(b)*k+(rand(i,j)-.5)*rough+.25*sin(15*u+b),.06+6.51*(1.-u),sin(b)*k+.46*sin(14*u+b)];
      });
      strand(u=>pts[Math.round(u*32)],.127+.072*rand(i,6),i*.027,2,32);
      for(let j=0;j<5;j++){
        const a=pts[12+3*j],s=j%2?-1:1;
        strand(u=>[a[0]+s*u*(1+rand(i,j))+sin(u*23)*.099,a[1]-u*.66+.101*sin(u*15),a[2]+u*.53],.062,.04+j*.029,2,14);
      }
    }
  }else if(/wall|flare|coal/.test(form)){
    // A low flame front rolls out in both directions before the tips fold back.
    for(let i=0;i<18;i++){
      const x=(i-8.5)*.29, h=(.69+rand(i,2))*(form.includes('wall')?1.83:1.1);
      const phase=tau*rand(i,0);
      strand(u=>[x*(.38+.81*sin(u*2.31))+.16*sin(u*8+phase),.04+h*u,
        .73*cos(x*1.1)+.46*sin(4*u+phase)-.22],.18+.23*rand(i,1),Math.abs(x)*.059,3);
    }
  }else if(/skyblade|fall|star/.test(form)){
    for(let i=0;i<7+2*power;i++){
      const x=rand(i,12)*4-2,z=rand(i,9)*3-1.5,h=2.7+2*rand(i,1);
      strand(u=>[x+(1-u)*swirl*1.94,.09+h*(1-u*u),z+(u-1)*1.3],i%3?.039:.11,rand(i,39)*.21,0,15);
    }
  }else if(/wing|veil|fan/.test(form)){
    for(let i=0;i<7;i++)for(const sign of [-1,1]){
      const h=.24*i, a=1.72+.84*sin(i*.4);
      strand(u=>[sign*(.13+a*u),.71+h*u+.72*sin(3.8*u)+.35*u,.19*(i-3)+.61*sin(pi*u)],
        .04+.061*rand(i,0),.027*i,4,21);
    }
  }else if(/root|vine|thorn|leaf|rock|slab|pillar/.test(form)){
    // Follow the fractures in the floor and peel small chips upward at their tips.
    const grow=/root|vine|thorn|leaf/.test(form);
    for(let i=0;i<10+power;i++){
      const b=i*2.4,r=.92+1.87*rand(i,3),lift=(grow?1.84:.65)*rand(i,4);
      strand(u=>{
        const a=b+(grow?.51*sin(u*5+b):.081*sin(u*14+b));
        return [r*u*cos(a),.035+lift*u**4+.086*Math.abs(sin(u*5+b)),r*u*sin(a)];
      },.034+.07*rand(i,5),.14*rand(i,7),5,grow?25:9);
    }
  }else if(/mist|wave|crest|stream/.test(form)){
    const fog=form.includes('mist');
    for(let i=0;i<11;i++){
      const z=i*.26-1.28,h=fog?.28:.56+rand(i,6);
      strand(u=>[5*(u-.5),.14+h*(.62+.46*sin(6.3*u+z+swirl)),z+.54*cos(6*u+z)],
        fog?.23:.035+.088*rand(i,4),i*.017,4);
    }
  }else if(/shield|dome|gate|crown/.test(form)){
    const arch=form.includes('dome');
    for(let i=0;i<5;i++)for(const sign of [-1,1]){
      const r=1.38+.155*i;
      strand(u=>[sign*r*(arch?cos(u*pi*.5):1.-u**3),.06+r*1.18*(arch?sin(u*pi*.5):u),.24*(i-2)+.19*sin(3*u)],
        i===0?.116:.036,i*.04,5);
    }
  }else if(/flame/.test(form)){
    // Broken, rising plumes swept outward like long flight feathers.
    for(let i=0;i<13+power*3;i++){
      const sign=i%2?-1:1,f=rand(i,1),b=rand(i,13)*tau,h=.65+rand(i,6)*2.3;
      strand(u=>[sign*(.29+1.26*f+(1.17-f)*u+.35*sin(7*u+b)),
        .028+h*u*u+.52*sin(2.7*u),1.45*cos(b)*(.53+u)+.27*cos(u*6+b)],
        .245+.28*rand(i,43),.17*f,3);
    }
  }else if(/ice/.test(form)){
    for(let i=0;i<16;i++){
      const s=i%2?-1:1,b=i*tau/16,h=.66+rand(i,4)*2.09;
      strand(u=>[s*(.51+2.37*u-.48*u*u)*(.42+.58*Math.abs(sin(b))),.11+h*sin(2.49*u),1.86*cos(b)*u-.25],
        i%3?.032:.083,.13*rand(i,7),4);
    }
  }else if(/sweep|cut|moon|sword|staff|axe/.test(form)){
    const cuts=Number(form.match(/(?:cut|moon|sword|fan)(\d+)/)?.[1]||1);
    for(let i=0;i<cuts*3+2;i++){
      const j=i%cuts,tilt=form.startsWith('sweep')?.14:(j%2?-1:1)*(.44+.41*rand(j,42));
      const r=1.01+rand(i,52)*1.09,delta=(i%4)*.082;
      strand(u=>{
        const b=(u-.5)*3.87+.16*i;
        return [sin(b)*r,1.25+tilt*sin(b)*r*.75+delta,cos(b)*r-.77];
      },i%4?.041:.158,j*.052+.018*(i%3),0,40);
    }
  }else if(/cage|chain|hands|thread|knot|lamp/.test(form)){
    const count=6+power*2;
    for(let i=0;i<count;i++){
      const b=i*tau/count,spin=(i%2?1:-1)*(1.51+rand(i,5));
      strand(u=>{
        const a=b+spin*u,r=1.93-.96*sin(u*pi)+.26*swirl;
        return [cos(a)*r,.09+u*(1.9+rand(i,9)),sin(a)*r];
      },i%2?.066:.15,rand(i,11)*.17,5);
    }
  }else if(/rail|lance|harp/.test(form)){
    const strings=form.includes('harp');
    for(let j=-3;j<=3;j++){
      strand(u=>[j*(strings?.39:.31-.2*u),.91+(strings?.37*sin(u*9+j):Math.abs(j)*.094),
        (u-.5)*(strings?2.7:4.78)],j?.044:.093,.034*Math.abs(j),0);
    }
  }else if(/needle|orb/.test(form)){
    for(let i=0;i<6+power*2;i++){
      const b=tau*rand(i,2),r=.46+1.16*rand(i,4);
      strand(u=>[cos(b)*r*(1-u),1.03+sin(b)*r*(1.-u)*.73,-1.82+u*(3.56+rand(i,34))],i%3?.057:.138,.14*rand(i,17),0);
    }
  }else{
    const count=9+power;
    for(let i=0;i<count;i++){
      const b=i*tau/count,r=1.2+rand(i,5),h=1.15+rand(i,8)*2.12;
      strand(u=>[r*cos(b+swirl*u)*(.72+.37*u),u*h,r*sin(b+swirl*u)*(.72+.37*u)],i%3?.037:.088,.2*rand(i,1),5);
    }
  }
  const g=new T.BufferGeometry();
  attribute(g,'position',xyz,3);attribute(g,'slope',dir,3);attribute(g,'uv',st,2);attribute(g,'brush',extra,3);
  g.setIndex(ix);
  rig.uniforms.span={value:size};
  rig.uniforms.reverseFlow={value:+inverted};
  const vs=`
    attribute vec3 slope,brush;
    uniform float span,reverseFlow;
    varying vec2 coord;varying float kind,fade;
    void main(){
      kind=brush.z;coord=uv;
      float u=uv.x;
      float t=beat.x,k=phase.z,f=beat.z;
      float age=sat(k*.65+f*1.43-brush.y);
      vec3 p=position*span+vec3(target.x,.0,target.z);
      vec3 tangent=slope;
      float envelope=pow(max(.00001,sin(u*3.1415926)),.39);
      float open=smoothstep(.0,.44,age);
      float reveal=smoothstep(u-.13,u+.08,age*2.34);
      fade=(1.-phase.w)*open*reveal*(1.-smoothstep(.44+u*.22,1.,f));
      if(kind==1.){
        vec3 anchor=hand;
        vec3 shoot=mix(anchor,target,u);
        tangent=target-anchor;
        p=shoot+vec3(position.xy,0.)*(1.-.51*k);
        float current=phase.y*.59+k*.51;
        fade=smoothstep(mix(u,1.-u,reverseFlow)-.2,mix(u,1.-u,reverseFlow)+.3,current);
        fade*=max((1.-smoothstep(.01,.48,f))*(.44+.47*k),.52*accent);
      }else if(kind==2.){
        p.x+=sin(floor(beat.x*40.)+position.y*13.)*.098;
        fade*=.44+.56*abs(sin(floor(t*38.)+u));
      }else if(kind==3.){
        p.y*=.54+.63*open;
        p.x+=sin(t*19.+p.y*4.)*.17*u;
      }else if(kind==4.){
        p.y*=.55+.63*open;
      }else if(kind==5.){
        p.xz+=position.xz*(1.-open)*.39;
      }
      vec4 eye=modelViewMatrix*vec4(p,1.);
      vec2 axis=(mat3(modelViewMatrix)*tangent).xy;
      axis=vec2(-axis.y,axis.x)/max(.0001,length(axis));
      eye.xy+=axis*uv.y*brush.x*envelope*(.88+.41*open);
      gl_Position=projectionMatrix*eye;
    }`;
  const fs=`
    varying vec2 coord;varying float kind,fade;
    uniform float reverseFlow;
    void main(){
      float dz=gap();if(fade<=.005||dz<=0.)discard;
      vec2 uv=coord;
      float u=uv.x,x=abs(uv.y);
      float flow=kind==1.?1.-2.*reverseFlow:1.;
      float n=noise2(vec2(u*15.-beat.x*23.*flow,uv.y*5.2));
      float edge=1.-smoothstep(.22,1.,x);
      float core=line(x,.094);
      float thread=line(x-.51,.044)*.4;
      vec3 col=mid*(1.03+1.91*n)+hot*(core*2.4+thread+beat.y);
      float a=fade*edge*(.41+.68*n+.42*core);
      if(kind==3.){
        float turbulent=noise2(vec2(u*6.-beat.x*14.,uv.y*2.7)+n);
        turbulent+=.24*(noise2(vec2(u*26.,uv.y*4.)+n+turbulent)-.5);
        float fuel=turbulent+.33*n+.27-.67*x-.45*u;
        col=mid*(.41+1.96*fuel)+hot*smoothstep(.53,.96,fuel)*1.56;
        a*=smoothstep(.13,.49,fuel);
      }
      if(kind==2.)col+=hot*(core*3.7+.35);
      // Filaments frame the solid weapon. Only leaders and the casting socket
      // receive a full-strength core so overlapping curves keep their colour.
      a*=kind==1.?1.:kind==2.?.76:kind==3.?.68:kind==4.?.45:kind==5.?.28:.47;
      float fil=noise2(vec2(6.*u-beat.x*12.,uv.y*13.+n));
      a*=stackGain*(1.-.91*inFrontOfEnemy(dz))*(.41+.69*fil+.23*core);
      col*=.78+.51*fil;
      gl_FragColor=vec4(min(col,vec3(5.8)),sat(a)*smoothstep(.0,.125,dz));
    }`;
  return rig.mesh(g,vs,fs,4,{blending:T.AdditiveBlending,side:T.DoubleSide});
}

