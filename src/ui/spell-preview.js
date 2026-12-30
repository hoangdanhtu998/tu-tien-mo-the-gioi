import { SECTS } from '../data/sects.js';
import { MOVES } from '../combat/moves.js';

// Try a move with the current avatar without switching schools, spending
// resources, changing the combo buffer or overwriting the player's save.
export function makeSpellPreview({ sect, spawn, weather, chooseWeather, closeTravel }) {
  const style=document.createElement('style');
  style.textContent=`
  .spell-preview{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));color:#eedbb0;user-select:none}
  .spell-preview .toggle{float:right;background:#131e20df;border-color:#e0bf8087;border-radius:4px}
  .spell-preview .toggle::before{content:'✧';color:#ebc783;font-size:20px;margin-right:7px;vertical-align:-1px}
  .spell-preview .panel{position:absolute;right:0;bottom:52px;padding:16px;width:min(278px,calc(100vw - 32px));max-height:calc(100dvh - 96px);overflow:auto;background:linear-gradient(140deg,#19282af7,#101919f7);box-shadow:0 6px 32px #0005;border:1px solid #cfb57866;border-radius:6px}
  .spell-preview label{display:block;font-size:13px;color:#ccba90;margin-bottom:10px}
  .spell-preview select{display:block;width:100%;margin-top:4px;min-height:44px;padding:0 7px;background:#233034;color:#fffaed;border:1px solid #fff2;border-radius:3px;touch-action:manipulation}
  .spell-preview .cast{width:100%;background:#e5c682;color:#202422;font-weight:600;border:0}
  .spell-preview .cast:hover{background:#ffdf9a}
  .spell-preview .description{color:#c4d5cd;font-size:13px;margin:0 0 12px}
  @media(max-height:450px){.spell-preview .panel{padding:10px}.spell-preview label{font-size:12px;margin-bottom:4px}.spell-preview select{margin-top:0}.spell-preview .description{display:none}}
  `;
  document.head.append(style);
  const ui=document.createElement('div');ui.className='hud spell-preview';
  ui.innerHTML=`<button class="toggle" aria-expanded="false">Thử chiêu</button>
    <div class="panel" hidden>
      <label>Môn phái<select name="school"></select></label>
      <label>Chiêu thức<select name="move"></select></label>
      <p class="description"></p>
      <label>Thời tiết<select name="weather"><option value="auto">Theo thời gian</option><option value="clear">Trời quang</option><option value="rain">Mưa</option></select></label>
      <button class="cast">Thi triển</button>
    </div>`;
  document.body.append(ui);
  const toggle=ui.querySelector('.toggle'),panel=ui.querySelector('.panel');
  const [school,move,sky]=ui.querySelectorAll('select');
  const current=()=>MOVES[school.value][move.selectedIndex];
  const describe=()=>{ui.querySelector('p').textContent=current().desc;};
  const refresh=()=>{
    move.replaceChildren(...MOVES[school.value].map(m=>new Option(m.name+'  ·  '+m.seq,m.vfx)));
    describe();
  };
  for(const s of SECTS)school.add(new Option(s.name,s.id));
  school.value=sect;sky.value=weather??'auto';refresh();
  function open(show){
    if(show)closeTravel();
    panel.hidden=!show;toggle.setAttribute('aria-expanded',String(show));
  }
  toggle.onclick=()=>{open(panel.hidden);toggle.blur();};
  school.onchange=refresh;move.onchange=describe;
  sky.onchange=()=>chooseWeather(sky.value);
  ui.querySelector('.cast').onclick=()=>{open(false);spawn(school.value,current());};
  document.addEventListener('pointerdown',e=>{if(!ui.contains(e.target))open(false);});
  ui.addEventListener('keydown',e=>{if(e.key==='Escape'){open(false);toggle.focus();}else if(e.target.tagName==='SELECT')e.stopPropagation();});
}
