import * as T from 'three';
import { createComicInkArcs } from '00gamedevs-vfx/runtime/comicInk';
import { CAST, castTiming } from '../timing.js';
import { cast, sparks, depthGLSL } from './cast.js';
import { motes, moteHead, moteTail } from './motes.js';
import { currents } from './current.js';
import { buildForm } from './forms.js';
import {weave} from './weave.js';
import { socketStroke } from './stroke.js';

// Each gesture has a different attack path. The vertex field animates only
// after the locked pose, including the flame tips and lightning forks.
const vertex=`
#ifdef MOTES
${moteHead}
#endif
attribute float style;
uniform float gesture, scaleFx, variation, rolling;
varying float kind;
varying vec2 q;
varying vec3 p, eye;
void main(){
  kind=style;
  #ifdef MOTES
    q=fieldUV;p=source;
  #else
    q=uv;p=position;
  #endif
  float u=phase.z, flight=beat.z, t=beat.x;
  float post=1.-phase.w;
  float h=sat(p.y*.5);
  if(kind==6.) {
    p.x+=.18*h*sin(5.*p.x+8.*p.z-t*22.);
    p.y*=1.+.12*sin(9.*p.x+t*16.);
  }
  if(kind==7.&&gesture==7.)p.x+=.072*accent*sin(10.*p.y+p.x*3.+t*53.)*sin(3.141593*q.x);
  if(kind==9.)p.x+=(gesture==21.?.028:.076)*sin(p.y*8.+floor(t*35.))*sin(p.y*2.4);
  if(kind==1.||kind==11.)p.z+=.13*sin(q.x*10.-t*18.)*sin(3.141593*q.x);
  if(kind==11.)p.x+=.39*sin(t*7.+p.y*2.);
  if(kind==12.)p.x+=.23*sin(p.y*3.+t*9.)*h;
  if(kind==13.)p.z+=.075*sin(8.*p.y+t*16.);
  float motion=u+flight*.24;
  vec3 at=vec3(target.x,0.,target.z);
  float open=.72+.28*u+.055*beat.y;
  // Custom motion paths (see signatures.js) use the locked beat and the
  // normalized hit-to-cool interval, so a seek produces the same pose.
  if(gesture==21.){
    float travel=smoothstep(0.,1.,u+beat.y);
    p.xz*=.31+.69*travel;
    if(kind==9.)p.y+=(1.-travel)*2.26;
    else p.y*=.25+.75*travel;
  }else if(gesture==17.){ // serpentine dive pitched around a fixed tail
    float bank=smoothstep(.12,1.35,p.y);
    p.x+=smoothstep(-1.58,-.02,p.x)*bank*.92;
    p.z-=.41*bank;
    float wave=sin(p.x*2.6+p.y*1.21-8.*flight);
    p.y*=.27+.73*u;
    p.z+=bank*(wave*.29+flight*.38);
    p.x+=bank*(.57*(1.-u)+.43*flight+.115*wave);
    p.y+=bank*(.28*sin(flight*5.8)-.32*phase.w);
    p.y*=.91;
  }else if(gesture==18.){
    p.xz*=.45+.46*u;
    p.y*=.07+.93*u;
    float swell=sin(p.y*12.-12.*flight);
    p.xz*=1.+.025*swell*(1.-flight);
  }else if(gesture==19.){
    float a=1.71*(1.-u)-flight*2.42;
    p.y-=1.61;
    p.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xy;
    p.xy*=.12+.88*u+.34*flight;
    p.y=(p.y+1.61)*.83;
    p.z+=.61*flight+.11*sin(p.x*6.+t*26.);
  }else if(gesture==20.){
    float front=smoothstep(.0,.62,1.29*u-.31*abs(p.x));
    p.x*=.26+.74*front;
    p.y*=.12+.88*front;
    p.z+=.13*sin(p.y*3.-18.*t);
  }else if(gesture==7.){ // unfold from a hinge
    p.x*=.22+.78*u;
    p.y+=.43*sin(flight*3.14159)*abs(p.x);
    p.z+=.46*(1.-u)*abs(p.x);
  }else if(gesture==8.){ // fall, compress, recoil
    p.y+=1.21*(1.-u*u)+.12*sin(flight*6.283)*(1.-flight);
    p.z+=.44*flight;
  }else if(gesture==9.){ // shear
    p.x*=.45+.66*u+.16*flight;
    p.z+=sign(p.x)*(.67-.43*u-.78*flight);
  }else if(gesture==10.){ // accelerate down the lane
    p.z+=(u*u-1.)*1.29+1.53*flight*(1.-.29*flight);
    p.y+=.24*sin(flight*3.14159);
  }else if(gesture==11.){ // opposing jaws
    p.x*=1.36-.44*u-.34*flight;
    p.z*=.68+.32*u;
  }else if(gesture==12.){ // upheaval and settling
    p.y*=.13+.87*u+.19*sin(flight*6.283)*(1.-flight);
    p.x*=.81+.19*u;
  }else if(gesture==13.){ // twist around the stem
    float a=(u-1.)*h*2.8+.82*flight;
    p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;
    p.y*=.53+.47*u;
  }else if(gesture==14.){ // a whip unfurls left to right
    float d=smoothstep(-.36,1.,u-.13*p.x);
    p.x+=.64*(d-1.)+.42*flight;
    p.z+=sin(d*3.14+flight*3.14)*.79;
    p.y*=.46+.54*d;
  }else if(gesture==15.){ // buoyant drift
    p.y+=.31*sin(t*7.+p.x)*u;
    p.x+=.17*sin(t*6.+p.y);
  }else if(gesture==16.){ // fragment velocities integrate against gravity
    p.xz*=.32+.683*u+.56*flight*(1.-.36*flight);
    p.y=p.y*(.42+.58*u)+1.92*flight*(1.-flight)-.28*phase.w;
  }else if(gesture==1.){ // cut through the socket plane
    float a=(.82-motion)*1.82;
    p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;
    p.z+=.72*flight;
  }else if(gesture==2.){ // descent
    p.y+=2.25*(1.-u)*(1.-u);p.y-=phase.w*.57;
  }else if(gesture==3.){ // pitched cast
    vec3 release=hand-vec3(.0,.88,.0);
    at=mix(release,at,phase.y);
    p.z+=flight*1.37;p.y+=sin(flight*3.141593)*.25;
  }else if(gesture==4.){ // gravity well
    p.y-=1.42;p*=.53+.47*u-.74*phase.w;p.y+=1.42;
    if(kind==0.)p.xz*=1.-.52*flight;
  }else if(gesture==5.){ // grasp or shackle
    p.x*=1.23-.23*u-.16*flight;
    p.y*=.34+.66*u-.43*phase.w;
  }else if(gesture==6.){ // wings and spirit lights
    p.y+=.27*sin(t*8.+p.x);p.x+=flight*.32;p.z+=.79*flight;
  }else { // walls, ruptures, pillars and spouts
    float rise=smoothstep(0.,1.,sat(u*1.27-.22*abs(sin(p.x*4.+variation))));
    p.y*=.24+.76*rise-.19*phase.w;
  }
  p*=scaleFx*open;
  if(rolling>.5){
    p.y+=.37*sin(flight*6.28)*(1.-flight);
    p.z+=flight*1.7;
  }
  p.xz*=1.+.06*variation*flight;
  p.y+=.09*phase.w*variation;
  // Per-clip transverse bend, depth and rise. Keep the base fixed on the
  // marked area. Impact pulses return to zero before the next strike.
  if(gesture!=4.&&gesture!=18.){
    float travel=sin(3.141593*flight);
    float high=smoothstep(.06,1.9,p.y);
    vec3 offset=vec3(pathControl.x*.35, .24*pathControl.z, .53*pathControl.y);
    float approach=u*(1.-u)*4.;
    p+=high*(offset*(travel+.46*approach)+accent*vec3(pathControl.w*.17,.15,.09));
    p.x+=high*approach*pathControl.z*(.16*p.y+.07*p.z);
  }
  p+=at;
  #ifdef MOTES
    ${moteTail}
  #else
    vec4 mv=modelViewMatrix*vec4(p,1.);
    eye=mv.xyz;gl_Position=projectionMatrix*mv;
  #endif
}`;
const fragment=`
varying float kind;
varying vec2 q;
varying vec3 p,eye;
uniform float variation,gesture;
void main(){
  float dz=gap();
  vec3 N=normalize(cross(dFdx(eye),dFdy(eye))+vec3(1e-6));
  vec3 view=normalize(-eye+vec3(1e-6));
  float rim=1.-sat(abs(dot(N,view)));
  float lit=sat(dot(N,vec3(-.54,.74,.38))*.56+.52);
  float t=beat.x;
  float k=floor(kind+.5);
  vec2 uv=p.xy+p.z*vec2(.68,.32);
  float grain=noise2(uv*17.);
  float n=noise2(uv*4.3+variation+grain*.37);
  float width=min(q.y,1.-q.y);
  float edge=line(width,.06);
  vec3 c=mid*(.14+.42*lit+.21*n)+hot*(.62*rim*rim);
  float opacity=.93;
  if (k==0.||k==14.) {
    float v=fract(5.*p.y+1.32*p.x+n*.74);
    c=vec3(.029,.022,.025)+mid*(.025+.19*lit*lit+.57*line(v-.54,.041));
    c*=.35+.49*grain+.26*lit;c+=hot*rim*rim*.13;
  }else if(gesture!=4.&&k!=2.){
    // Element-specific transport is evaluated in the moving-film block below.
  }else if(k==1. || k==11.) {
    float stream=noise2(vec2(q.x*9.-t*7.,q.y*24.)+n*.7);
    c=mid*(.27+1.05*stream)+hot*(line(width,.045)*1.52+.34*stream*stream);
    opacity=k==11.? .50*smoothstep(.14,.75,n)*sin(q.y*3.14159):sat(.29+stream*.58+.42*edge);
  }else if(k==2.) {
    c=mix(mid*.075+.012,hot*.60,lit*lit)+mid*(line(lit-.70,.082)*1.21+rim*.6);
  }else if(k==3.) {
    c=vec3(.001,.0004,.003)+mid*(rim*rim*rim*rim*.68);
    opacity=1.;
  }else if(k==4.) {
    float density=noise2(vec2(q.x*13.-t*14.,q.y*47.+.18*n));
    float streaks=smoothstep(.21,.84,density);
    c=mid*(.37+streaks*1.18)+hot*(streaks*streaks*1.13+.09);
    opacity=sat((.36+streaks)*(1.-smoothstep(.06,.98,q.y)));
  }else if(k==5.) {
    vec3 cold=mix(mid*.13,mid*1.05,lit);
    c=cold*(.48+.66*q.y)+hot*(.18*grain+rim*rim*1.35+line(n-.49,.042)*.39);
    opacity=.89;
  }else if(k==6.) {
    vec2 flow=vec2(uv.x*3.85,uv.y*1.94-t*9.);
    float swell=noise2(flow+noise2(flow*.66+t*2.)*1.34);
    float flame=.98-q.y+.96*(swell-.53)+.53*(noise2(flow*2.55)-.5);
    float feather=min(1.-abs(q.x*2.-1.),1.-q.y);
    opacity=smoothstep(.08,.36,flame)*smoothstep(.0,.20,feather)*smoothstep(.0,.095,q.y);
    c=mid*(.16+smoothstep(.14,.77,flame)) + hot*(.42*smoothstep(.59,.99,flame)+1.15*line(flame-.82,.028));
  }else if(k==7. || k==9. || k==10.) {
    c=mid*(.82+.63*grain)+hot*(k==10.?2.05:k==9.?1.71:.68+.50*rim);
  }else if(k==13.) {
    vec2 lattice=fract(vec2(q.x*20.+q.y*7.,q.x*20.-q.y*7.))-.5;
    float filigree=line(max(abs(lattice.x),abs(lattice.y))-.46,.062);
    c=mid*(.17+.39*filigree)+hot*(rim*rim*.91+.39*edge);
    opacity=.045+.13*filigree+.43*rim*rim+.29*edge;
  }else if(k==8.) {
    float vein=line(abs(fract(uv.y*4.+n*.69)-.5),.035);
    c=mid*(.08+lit*.39+.28*grain)+hot*(.31*vein+rim*rim*1.20+.12*lit);
    opacity=.54+.42*rim;
  }else {
    c=mix(vec3(.012,.089,.041),mid,lit*.57)+hot*(rim*rim*.52+line(q.y-.5,.048)*.72);
  }
  if(gesture!=4.){
    if(k==0.||k==14.){
      float vein=abs(fract(p.y*7.1+n*.91+grain*.24)-.5);
      c*=.55+.53*grain+.41*lit;
      c+=hot*(.41+beat.y)*line(vein,.027);
    }
     if(k==2.)c=c*(.50+.56*grain)+hot*.55*pow(lit,8.);
    c+=mid*rim*rim*(.52+.71*grain);
    c=mix(shade*(.43+grain),c,.74+.26*max(lit,rim));
    c+=hot*(.16+.62*rim)*accent;
  }
  // Translucent bodies have a dark interior and discontinuous bright crests.
  // Curved normals are evaluated from the final deformed position.
  if(gesture!=4.){
    float fr=pow(rim,2.3);
    vec2 filament=vec2(q.x*5.4-t*6.7,q.y*21.);
    float curl=noise2(filament*.36+variation*8.);
    float film=noise2(filament+vec2(curl*.6,curl*3.));
    float caustic=line(film-.48,.049)*smoothstep(.19,.72,curl);
    if(k==1.||k==11.||k==16.||k==18.){
      float rib=line(width,.039)*(.45+.55*curl);
      float nip=sin(3.14159*q.x);
      float vane=k==18.?line(fract(q.x*25.+q.y*2.)-.5,.12):0.;
      float spray=smoothstep(.19,.84,film);
      c=shade*.27+mid*(.19+spray*.86+fr*.61)+hot*(.10+1.31*rib+caustic*.79+.37*vane);
      opacity=(.07+.24*spray+.67*rib+.36*caustic+.25*fr+.33*vane)*(.62+.38*nip);
      if(k==11.)opacity*=.44*sin(q.y*3.14159);
      if(k==16.)opacity*=.72;
    }else if(k==15.){
      vec2 row=vec2(q.x*67.,q.y*17.);
      row.x+=.5*mod(floor(row.y),2.);
      vec2 cell=fract(row)-.5;
      float plate=cell.x+cell.y*cell.y*1.31-.23;
      float lap=line(plate,.091);
      float inner=.5+.5*cos(6.28*plate);
      c=shade*(.42+.37*grain)+mid*(.16+.55*inner+.86*lap+fr)+hot*(.63*lap*lit+.31*caustic+1.62*fr);
      opacity=.42+.25*inner+.22*grain+.15*lap+.21*fr;
    }else if(k==17.||k==13.){
      vec2 flow=vec2(p.x+.34*p.z,p.y)*vec2(2.51,4.2);
      float w=noise2(flow-vec2(t*3.,t*5.7)+.64*n);
      float current=noise2(flow*vec2(4.1,.75)+w*1.59+vec2(1.,-8.)*t);
      float silk=line(w*.38+current*.62-.47,.035)*smoothstep(.27,.72,n);
      float lip=line(q.y-.012,.026);
      float crest=smoothstep(.64,.99,q.y);
      float lace=smoothstep(.31,.85,current)*(.4+.6*grain);
      c=mid*(.44+.88*lace+.42*fr)+hot*(.77*silk+1.05*lip+fr*1.58+.53*crest*lace);
      opacity=.021+.12*lace+.34*fr+.23*lip+.24*silk+.19*crest*lace;
    }else if(k==6.){
      vec2 f=vec2(uv.x*3.45,uv.y*2.6-t*11.);
      float v=noise2(f+vec2(n,t*2.)+.77*noise2(f*1.75));
      float fuel=1.-q.y*.83+.81*(v-.52)+.31*(grain-.5)-.71*abs(q.x*2.-1.);
      float tip=line(fuel-.31,.095);
      c=shade*.39+mid*(.24+1.22*tip+max(0.,fuel)*.64)+hot*(1.29*smoothstep(.73,1.12,fuel)+.25*tip);
      opacity=smoothstep(.044,.50,fuel)*smoothstep(0.,.08,q.y)*(1.-smoothstep(.67,1.,q.y))*(.44+.37*v);
      opacity*=smoothstep(.0,.22,min(q.x,1.-q.x))*(.62+.33*v);
    }else if(k==7.||k==9.||k==10.){
      float filamentHot=.41+.67*curl+1.06*pow(grain,5.);
      c=mid*(.38+.89*film)+hot*filamentHot*(k==10.?2.38:k==9.?1.74:1.);
      opacity=(k==10.?.86:.55)+.27*curl;
    }else if(k==5.||k==8.||k==12.){
      float inside=line(n-.49,.031)*(.35+.65*grain);
      c=shade*(.13+.32*n)+mid*(.16+.59*lit*lit+.37*film)+hot*(.93*inside+1.21*fr+.38*caustic);
      opacity=.24+.28*lit+.32*fr+.27*inside;
    }
    if(k==9.){
      float spark=.24+pow(.5+.5*cos(43.*beat.x+p.y*2.8),4.);
      c=mid*(.61+.76*film)+hot*(.59+spark*.92+beat.y*.43);
      opacity=.57+.25*film+.18*spark;
    }
    c*=.88+.17*sin(t*17.+p.y*5.+variation)+.26*accent;
  }
  float contact=1.-smoothstep(.0,.11,dz);
  float impact=beat.y;
  // A bright cutting edge against dark, brushed metal. Do not tint the
  // whole blade, stone or the interior of a well with a white hit flash.
  if(k==2.){
    float etched=noise2(vec2(uv.x*5.,(uv.y+.21*uv.x)*91.)+.12*grain);
    float bevel=pow(rim,4.)+.83*line(lit-.74-.047*etched,.037);
    vec3 metal=mix(vec3(.032,.035,.047),mid*.34,lit*lit);
    c=metal*(.4+.51*etched+.26*grain)+mix(hot,vec3(.84,.68,.53),.37)*bevel*(.45+grain+.43*impact);
    c+=mid*(.25*lit+.09)*pow(etched,4.);
  }else if(k==0.||k==14.){
    float seam=line(fract(p.y*3.86+.78*p.x+1.36*n+grain*.13)-.49,.031);
    c=mix(vec3(.037,.032,.044)*(.27+grain),c,.26+.39*lit)+mid*seam*(.33+.74*impact);
  }else if(k!=3.){
    c+=hot*(contact*.31+.16*impact)+mid*impact*.19;
  }
  float fill=max(smoothstep(.0,.62,phase.z),.54*beat.y);
  float preview=phase.y*(.095+.37*rim+.19*edge);
  c=mix(mid*.47+hot*(rim+.13),c,fill);
  float cool=smoothstep(phase.w*.98,phase.w*.98+.22,.30+n*.67+grain*.22);
  opacity=mix(preview,opacity,fill)*cool*(1.-phase.w)*smoothstep(0.,.055,dz);
  if(gesture!=4.){
    float cover=inFrontOfEnemy(dz);
    float protectedArea=cover*(.95-.095*impact);
    opacity*=mix(.42,1.,stackGain)*(1.-protectedArea);
    opacity*=1.-smoothstep(.43,.99,beat.z)*(.37+.29*n);
  }
  if(gesture==4.)opacity*=1.-.72*inFrontOfEnemy(dz);
  if(dz<=0.||opacity<.018) discard;
  gl_FragColor=vec4(min(c,vec3(5.5)),opacity);
}`;

const groundV=`
varying vec2 p;
void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const groundF=`
uniform float gesture,variation;
varying vec2 p;
void main(){
  float r=length(p);
  float shape;
  if(gesture==1.)shape=abs(length(p*vec2(.77,1.36))-1.06)+max(0.,-.38-p.y);
  else if(gesture==2.)shape=abs(abs(p.x)+abs(p.y)-1.24);
  else if(gesture==3.)shape=abs(abs(p.x)-.37-.11*p.y)+max(0.,abs(p.y)-1.58);
  else if(gesture==4.)shape=abs(length(p*vec2(.81,1.14))-1.17)+.14*step(0.,sin(atan(p.x,p.y+.0001)*6.));
  else if(gesture==5.)shape=abs(max(abs(p.x),abs(p.y)*1.24)-1.18);
  else if(gesture==6.)shape=abs(abs(p.x)-.57*abs(p.y)-.58)+max(0.,abs(p.y)-1.18);
  else if(gesture==10.)shape=abs(abs(p.x)-.25-.17*(1.63-p.y))+max(0.,abs(p.y)-1.63);
  else if(gesture==11.)shape=abs(abs(p.x)-1.18+.34*p.y*p.y)+max(0.,abs(p.y)-1.02);
  else if(gesture==8.)shape=abs(abs(p.x)+abs(p.y)*.82-1.16);
  else if(gesture==18.)shape=abs(r-.92)+.04*abs(sin(12.*atan(p.x,p.y+.001)));
  else if(gesture==20.)shape=abs(abs(p.y)-.34-.11*sin(p.x*3.)) + max(0.,abs(p.x)-2.);
  else if(gesture==17.)shape=abs(length(vec2(.81*p.x,p.y))-.93+.12*sin(5.*p.x));
  else if(gesture==14.)shape=abs(p.y+.3*p.x*p.x-.47)+max(0.,abs(p.x)-1.73);
  else if(gesture==12.||gesture==16.)shape=abs(r-1.13+.27*cos(5.*atan(p.x,p.y+.0001)));
  else if(gesture==7.||gesture==9.)shape=abs(abs(p.y)-.66*abs(p.x))+max(0.,abs(p.x)-1.57);
  else shape=abs(abs(p.y)-.39-.13*sin(p.x*7.+variation))+max(0.,abs(p.x)-1.62);
  float rail=line(shape,.027)+.29*line(shape,.095);
  float shock=line(r-(.12+1.91*beat.w),.05+.046*beat.w)*(1.-beat.w)*smoothstep(0.,.12,beat.w);
  float light=rail*phase.y*(1.-.84*phase.z)+shock;
  float scorch=(1.-smoothstep(.26,1.51,r+.46*noise2(p*5.)))*phase.z;
  vec3 col=mid*(.17*scorch+1.34*light)+hot*(.86*shock+beat.y*.94*scorch);
  float a=sat(light+scorch*.58)*(1.-phase.w);
  if(gap()<=0.||a<.004)discard;
  gl_FragColor=vec4(col,a);
}`;

function gestureFor(form) {
  if(/void/.test(form))return 4;
  if(/hands|cage|chain|gate/.test(form))return 5;
  if(/fall|skyblade|hammer/.test(form))return 2;
  if(/cut|sweep|sword|axe|moon|fan|staff/.test(form))return 1;
  if(/rail|needle|lance|thread|orb/.test(form))return 3;
  if(/lamp|wing|leaf|coal|star|mist|rock/.test(form))return 6;
  return 0;
}

// The library's seeded, instanced ink brush is sampled at absolute age. The
// depth insert is necessary because the brush runs in the isolated FX pass.
function brush(rig) {
  const ink=createComicInkArcs(T,{ inkStyle:2, inkArcCount:5, inkArcWidth:.34,
    inkArcLength:1.24, inkRadius:.68, inkOpacity:.84, inkArcDuration:CAST.ink });
  const mat=ink.group.children[0].material;
  Object.assign(mat.uniforms,rig.uniforms);
  mat.uniforms.inkColor.value.copy(rig.uniforms.mid.value).multiplyScalar(.46);
  mat.fragmentShader=depthGLSL+mat.fragmentShader.replace('void main(){','void main(){if(gap()<=0.) discard;');
  ink.group.position.set(0,.68,.13);ink.group.rotation.z=.52;
  rig.root.add(ink.group);
  return ink;
}

export function makeSpell(origin,scene,start,form,palette) {
  const move=origin.move, power=move.dmg;
  const C=castTiming(power);
  const geo=buildForm(form);
  const gesture=geo.userData.path||gestureFor(form);
  const seed=Array.from(move.vfx).reduce((s,c)=>(s*31+c.charCodeAt(0))>>>0,13);
  const centered=/dome|hands|wall|cage|wave|sweep|fan|ice|root|gate|crown|helix/.test(form);
  const offset=origin.aim?0:geo.userData.path?-.82:centered?0:gesture===4?-1.35:gesture===1?-.33:-(.77+.24*(seed%3));
  const target=new T.Vector3(gesture===18?0:offset,gesture===4?1.42:.92,origin.aim?.reach??(form==='dome'?.08:gesture===1?.53:1.48));
  if(origin.action&&!origin.aim){
    target.x=0;target.z=origin.action.rule.area==='S'||origin.action.rule.area==='C'?0:2.86;
  }
  const rig=cast(origin,scene,start,C,palette,target,move.name);
  rig.root.userData.fx=move.vfx;
  rig.root.userData.form=form;
  rig.uniforms.gesture={value:gesture};
  rig.uniforms.rolling={value:!geo.userData.path&&form.startsWith('rock')?1:0};
  rig.uniforms.variation={value:(seed%197)/197};
  rig.uniforms.scaleFx={value:gesture===4?.81+power*.058:geo.userData.path?.996+power*.112:1.05+power*.142};
  // Aim lanes travel along the cast axis while pillars and slashes stay on the locked target.
  const body=rig.mesh(geo,vertex,fragment,3,{depthWrite:gesture!==18});
  if(origin.action){
    const art=weave(rig,origin,start),s=origin.action.score;
    const limit=form==='wall'?.85:gesture===4?.86:.95;
    // Keep the top bridge and the descending sword hilts inside the play camera.
    const headroom=form==='harp7,stream7,star7'?.79:/^(skyblade5|skyblade9|rail3,bolt2)/.test(form)?.85:1;
    const scale=rig.uniforms.scaleFx.value*limit;
    const wide=s.span/3,tilt=s.bow*.086;
    const fixed=/^(fissure|teeth|pillar|cage|fortress|bramble|wall|glacier|grove|lotus|dome|gates|crown|shield)$/.test(s.path);
    return {
      update(t){
        const live=rig.update(t);
        if(!rig.root.visible)return live;
        const release=art(t),height=rig.phase.w;
        const angle=wide*(1-release)*.36+tilt*rig.beat.z;
        const step=rig.uniforms.accent.value;
        body.visible=rig.phase.y>.001;
        rig.uniforms.scaleFx.value=scale*(.82+.18*release+.064*step);
        if(!fixed&&gesture!==4){
          body.rotation.z=angle;
          body.position.x=.31*wide*(1-release);
          body.position.z=-Math.min(target.z*.67,1.8)*(1-release);
        }
        body.scale.y=headroom*(1+step*.106);
        rig.root.userData.mass=gesture===4?rig.phase.z*(1-height):0;
        return live;
      },
      dispose:rig.dispose,
    };
  }
  const marker=rig.mesh(new T.PlaneGeometry(4.4,4.4).rotateX(-Math.PI/2),groundV,groundF,1);
  marker.position.set(target.x,.024,target.z);
  if(gesture!==4)marker.scale.setScalar(1+power*.108);
  if(gesture===4)sparks(rig,40+power*12,seed);
  else motes(rig,geo,vertex,move,seed);
  const ink=gesture===1?brush(rig):null;
  const field=gesture!==4?currents(rig,form,move,seed):null;
  const stroke=socketStroke(rig,origin,form);
  if(ink&&origin.aim)ink.group.position.z=origin.aim.reach*.73;
  const inkStart=ink?.lifecycle.start;
  return {
    update(t) {
      const alive=rig.update(t);
      if(!rig.root.visible)return alive;
      stroke?.update();
      body.visible=marker.visible=rig.phase.y>0;
      if(field)field.visible=rig.phase.y>0&&rig.uniforms.beat.value.z<1;
      const h=rig.uniforms.sinceHit.value;
      if(ink){
        ink.reset(); ink.update(Math.max(0,h)+inkStart);
        ink.group.visible=h>=0 && h<CAST.ink;
      }
      rig.root.userData.mass=gesture===4?rig.phase.z*(1-rig.phase.w):0;
      return true;
    },
    dispose(){ink?.dispose();rig.dispose();},
  };
}

