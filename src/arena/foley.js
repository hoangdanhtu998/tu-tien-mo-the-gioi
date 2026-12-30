import { FOLEY as D, THUNDER as V, thunderBeat, scoreTiming, ART } from '../timing.js';
import { rng } from '../world/noise.js';

// All one-shots are cached mono buffers. Audio time is only the output clock.
export function bank(ctx,edge){
  const sounds={},rate=24000;
  for(const [i,key] of ['wind','iron','hide','grit','jade','fire','arc','well','gust'].entries()){
    const random=rng(321+i),len=D[key];
    const b=ctx.createBuffer(1,Math.round(rate*len),rate),data=b.getChannelData(0);
    let brown=0,prev=0,peak=.001;
    for(let j=0;j<data.length;j++){
      const t=j/rate,u=t/len,n=random()*2-1;
      const tone=hz=>Math.sin(2*Math.PI*hz*t);
      brown+=.12*(n-brown);
      const hiss=n-prev;prev=n;
      const thud=tone(71+124*Math.exp(-12*u))*Math.exp(-9*u);
      let x;
      switch(key){
        case 'wind':x=(brown+.07*n)*Math.sin(Math.PI*u*u)**2;break;
        case 'iron':x=thud+.28*(tone(321)+.65*tone(883)+.39*tone(1703))*Math.exp(-7*u)+n*Math.exp(-23*u);break;
        case 'hide':x=thud+2*brown*Math.exp(-6*u)+.08*hiss*Math.exp(-14*u);break;
        case 'grit':x=(brown+n*.32)*(.13+Math.max(0,tone(17)*tone(31))**3)*(1-u)**2;break;
        case 'jade':x=(tone(1342)+.42*tone(2007)+.28*tone(3374))*Math.exp(-6*u);break;
        case 'fire':x=(brown*2+.22*hiss*(n>.86?1:.04))*(1-u)**2;break;
        case 'arc':x=(hiss*.45+tone(943-651*u))*(.3+.7*Math.max(0,tone(43)))*Math.exp(-4*u);break;
        case 'well':x=(tone(128-44*u)+brown*1.52)*Math.sin(Math.PI*Math.sqrt(u))**2;break;
        case 'gust':x=(n*.15+brown)*Math.sin(Math.PI*u)**2;break;
      }
      data[j]=x*Math.min(1,u*120,(1-u)*40);
      peak=Math.max(peak,Math.abs(data[j]));
    }
    for(let j=0;j<data.length;j++)data[j]/=peak;
    sounds[key]=b;
  }
  sounds.edge=edge;
  return sounds;
}

// School timbre, launch, contact, base pitch. No attack transient on miss.
const scoreAudio={
  'mac-van-cac':['jade','wind','jade',1.15],
  'cu-kiem-mon':['jade','gust','arc',1.23], 'hoang-phong-coc':['wind','gust','grit',.78],
  'thanh-hu-mon':['wind','gust','jade',.96], 'hoa-dao-o':['fire','gust','fire',1.16],
  'ngu-linh-tong':['jade','wind','hide',1.32], 'yem-nguyet-tong':['well','wind','jade',1.43],
  'thien-khuyet-bao':['wind','gust','iron',.72], 'that-huyen-mon':['jade','wind','jade',1.21],
  'ma-diem-mon':['well','fire','fire',.69], 'thien-sat-tong':['wind','gust','edge',1.54],
  'huyet-sat-tong':['well','gust','hide',.9], 'quy-linh-mon':['well','wind','well',1.34],
  'tan-tu':['wind','gust','grit',1.08],
};
export function cues(kind,e,play){
  const {t,rule:r,m}=e;
  if(r?.move?.vfx===V.id){
    if(kind==='cast'){
      play('wind',t,.17,D.wind/(thunderBeat(0)-V.flight));
      play('jade',t,.054,1.38);
      for(let i=0;i<3;i++){
        const pitch=[1.53,1.78,1.11][i];
        play('gust',t+thunderBeat(i)-V.flight*.5-D.gust*.5/pitch,.19+i*.026,pitch);
      }
    }
    return; // the generic impact event includes misses
  }
  if(kind==='thunder'){
    play('arc',t,.147+e.step*.044,[1.26,1.57,.86][e.step]);
    if(e.step===2){
      play(e.wet?'gust':'grit',t+V.glint,.135,e.wet?1.4:.79);
      play('jade',t+V.echo,.083,.71);
    }
  }else if(kind==='cast'){
    const [load,launch,,pitch]=scoreAudio[r.id]??scoreAudio['tan-tu'],s=scoreTiming(r);
    play(load,t,load==='jade'?.048:.138,load==='wind'?D.wind/s.launch:pitch);
    for(const [i,date] of s.dates.entries()){
      const rate=(launch==='wind'?1.9:1.12)*pitch*(1+.09*i-.038*r.power);
      const windup=(i?ART.swing:s.travel)*.55+D[launch]*.45/rate;
      play(launch,t+Math.max(0,date-windup),.157,rate);
    }
  }else if(kind==='contact'||(kind==='impact'&&r.area==='S')){
    const [,,tone,pitch]=scoreAudio[r.id]??scoreAudio['tan-tu'],i=e.step??0;
    play(tone,t,.146+.012*r.power,pitch*(1+.064*i-.04*r.power));
    if(i===r.hits-1)play(r.tags.includes('i')?'jade':e.wet?'gust':r.voidWell?'well':'wind',t+ART.ring,.065,.92);

  }else if(kind==='hurt'){
    const key=['iron','hide','gust'][m.index];
    play(key,t,.29,.96+.04*(e.amount%4));
    if(m.index===0)play('grit',t,.12,1);
  }else if(kind==='land'||kind==='break'){
    play('hide',t,.23,.73);
    play('grit',t,.16,m.index===0?.74:1.25);
  }else if(kind==='wound')play('hide',t,.25,1.12);
  else if(kind==='heal'||kind==='ward')play('jade',t,.13,1.25);
  else if(kind==='evade')play('gust',t,.18,.79);
}

export function output(ctx){
  const clip=ctx.createWaveShaper(),curve=new Float32Array(2049);
  for(let i=0;i<curve.length;i++)curve[i]=.87*Math.tanh((i/1024-1)*1.23);
  clip.curve=curve;clip.connect(ctx.destination);
  return clip;
}
export function voice(ctx,mix,buffer,when,volume,pitch){
  const src=ctx.createBufferSource(),amp=ctx.createGain();
  src.buffer=buffer;src.playbackRate.value=pitch;
  amp.gain.value=volume;
  src.connect(amp).connect(mix);
  src.start(when);
  return src;
}
export function arenaSound(probe){
  let ctx,mix,sounds,muted=false,latest=-1,enabled=false;
  const pending=[],live=new Set(),trace=probe?[]:null;
  function clear(){
    pending.length=0;
    for(const src of live)src.stop();
    live.clear();
  }
  function unlock(){
    if(muted||!window.AudioContext)return;
    if(!ctx){
      ctx=new AudioContext();mix=output(ctx);sounds=bank(ctx,null);
      fetch(import.meta.env.BASE_URL+'audio/edge.wav').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b))
        .then(b=>{sounds.edge=b;}).catch(()=>{sounds.edge=sounds.gust;});
    }
    enabled=true;
    if(ctx.state!=='running')ctx.resume().catch(()=>{enabled=false;});
  }
  const inputs=['keydown','pointerdown','touchend'];
  for(const k of inputs)addEventListener(k,unlock,true);
  function event(kind,e){
    if(kind==='reset'){clear();latest=e.t;trace?.splice(0);return;}
    if(muted||(!probe&&!enabled))return;
    cues(kind,e,(key,t,gain,rate)=>pending.push({key,t,gain,rate}));
  }
  function frame(t){
    if(t<latest){clear();trace?.splice(0);}
    latest=t;
    for(let i=pending.length-1;i>=0;i--){
      const c=pending[i];
      if(c.t>t)continue;
      pending.splice(i,1);
      if(t-c.t>D.stale)continue;
      trace?.push({...c,frame:t});
      if(!enabled||ctx.state!=='running'||document.hidden)continue;
      if(live.size>=18){const old=live.values().next().value;old.stop();live.delete(old);}
      const src=voice(ctx,mix,sounds[c.key]||sounds.gust,ctx.currentTime,c.gain,c.rate);
      live.add(src);src.onended=()=>live.delete(src);
    }
  }
  function dispose(){
    for(const k of inputs)removeEventListener(k,unlock,true);
    clear();ctx?.close();
  }
  return {event,frame,trace,clear,dispose,toggle(){muted=!muted;clear();if(!muted)unlock();return muted;}};
}
