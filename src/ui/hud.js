// Thin layer over the picture. Names come from the owner; until then a place shows its plain description.
import { PLACES } from '../world/place-list.js';
import { MOODS } from '../player/face.js';
const PLAIN = { square: 'Sân làng', tea: 'Quán trà', landing: 'Bến đò', herbs: 'Vườn linh dược', array: 'Trận tụ linh', cave: 'Động phủ', pavilion: 'Đình ngắm cảnh', gate: 'Cổng sơn môn' };
export const nameOf = (p) => (p.name === '[TEXT]' ? PLAIN[p.id] : p.name);
const CSS = `
.hud,.hud *{box-sizing:border-box;font:14px/1.35 system-ui,"Segoe UI",sans-serif;-webkit-user-select:none;user-select:none}
.hud button{color:#f5ebd4;background:rgba(11,15,22,.68);border:1px solid rgba(226,201,143,.32);border-radius:99px;min-height:34px;padding:0 13px;font-size:12.5px;cursor:pointer;touch-action:manipulation;backdrop-filter:blur(10px);box-shadow:0 4px 16px rgba(0,0,0,.32);transition:background .15s,border-color .15s,transform .1s}
.hud button:hover{background:rgba(24,32,46,.88);border-color:#f4d68c;box-shadow:0 4px 18px rgba(226,201,143,.22)}.hud button:active{transform:translateY(1px)}.hud button:focus-visible{outline:2px solid #e2c98f;outline-offset:2px}
.hud .top{position:fixed;left:max(12px,env(safe-area-inset-left));top:max(12px,env(safe-area-inset-top));z-index:20;display:flex;flex-wrap:wrap;max-width:min(620px,calc(100vw - 160px));gap:6px;align-items:center}
.hud .list{position:fixed;left:max(12px,env(safe-area-inset-left));top:56px;z-index:30;display:none;flex-direction:column;background:rgba(13,18,27,.94);border:1px solid rgba(226,201,143,.42);border-radius:10px;min-width:230px;max-width:min(340px,calc(100vw - 32px));max-height:calc(100dvh - 80px);overflow:auto;backdrop-filter:blur(12px);box-shadow:0 12px 34px rgba(0,0,0,.6)}
.hud .list.open{display:flex}.hud .list button{background:none;border:0;border-radius:0;min-height:36px;padding:0 14px;box-shadow:none;backdrop-filter:none;text-align:left}.hud .list button:hover,.hud .list button.on{background:rgba(226,201,143,.18);color:#ffe49c}
.hud .set{border-top:1px solid rgba(226,201,143,.22);padding:10px 14px 12px;color:#cfc9ba;display:flex;flex-direction:column;gap:8px}.hud .set div{display:flex;gap:6px}.hud .set .many{flex-wrap:wrap}.hud .set button{border:1px solid rgba(226,201,143,.28);border-radius:5px;padding:0 10px;text-align:center;flex:1}
.hud .act{position:fixed;left:50%;bottom:max(26px,env(safe-area-inset-bottom));transform:translateX(-50%);display:none}
.hud .say{position:fixed;left:50%;bottom:86px;transform:translateX(-50%);color:#f6ecd4;text-shadow:0 2px 6px rgba(0,0,0,.85);pointer-events:none;text-align:center;font-weight:600}
.hud .fps{position:fixed;right:12px;top:12px;color:#f1ece0;background:rgba(13,18,27,.8);border:1px solid rgba(226,201,143,.3);border-radius:6px;padding:5px 9px;font-variant-numeric:tabular-nums;display:none;pointer-events:none}
@media(max-width:640px){.hud .top{max-width:calc(100vw - 128px);gap:4px}.hud button{min-height:28px;padding:0 9px;font-size:11px}}
.stick{display:none;position:fixed;width:104px;height:104px;border-radius:50%;border:1px solid rgba(226,201,143,.45);background:rgba(13,18,27,.26);pointer-events:none}.stick i{position:absolute;left:30px;top:30px;width:44px;height:44px;border-radius:50%;background:rgba(244,214,140,.5)}`;

export function makeHud({ travel, act, tier, setTier, fpsOn, mood, talk, workshop, sects: toSects }) {
  const root = document.createElement('div'); root.className = 'hud'; const style = document.createElement('style'); style.textContent = CSS; document.head.append(style); document.body.append(root);
  const el = (tag, cls, text, to = root) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; to.append(e); return e; };
  const top = el('div', 'top'), open = el('button', '', '✦ Dịch chuyển (Tele)', top), list = el('div', 'list', '', top), rows = new Map(); open.setAttribute('aria-expanded', 'false');
  const menu = (on = !list.classList.contains('open')) => { list.classList.toggle('open', on); open.setAttribute('aria-expanded', on); }; open.onclick = (e) => { e.stopPropagation(); menu(); open.blur(); };
  addEventListener('pointerdown', (e) => { if (list.classList.contains('open') && !top.contains(e.target)) menu(false); });
  addEventListener('keydown', (e) => { if (e.code === 'Escape' && list.classList.contains('open')) menu(false); });
  for (const p of PLACES) { const b = el('button', '', `✦ Tele: ${nameOf(p)}`, list); b.onclick = () => { menu(false); b.blur(); travel(p); }; rows.set(p.id, b); }
  const set = el('div', 'set', 'Đồ họa (Máy yếu / Cao)', list), pick = el('div', 'tier many', '', set); for (const [id, label] of [['potato', '⚡ Máy yếu'], ['low', 'Thấp'], ['medium', 'Vừa'], ['high', '✨ Cao nhất']]) { const b = el('button', id === tier ? 'on' : '', label, pick); b.onclick = () => setTier(id); }
  // 1-click Weak-PC / High-Graphics toggle right on the main HUD!
  const liteBtn = el('button', '', tier === 'potato' ? '⚡ Đang bật: Máy Yếu (Bật Cao)' : '⚡ Bản Máy Yếu (Không GPU)', top);
  liteBtn.onclick = () => setTier(tier === 'potato' ? 'high' : 'potato');
  const look = el('div', 'set', 'Nét mặt', list), moods = el('div', 'many', '', look), moodB = new Map(); const setMood = (id) => { mood(id); moodB.forEach((b, k) => b.classList.toggle('on', k === id)); };
  for (const [id, label] of [[null, 'Tự nhiên'], ...Object.entries(MOODS).filter(([k]) => k !== 'calm').map(([k, [name]]) => [k, name])]) { const b = el('button', id === null ? 'on' : '', label, moods); b.onclick = () => { setMood(id); b.blur(); }; moodB.set(id, b); }
  const talkB = el('button', '', 'Nói', moods); talkB.onclick = () => { talkB.classList.toggle('on', talk()); talkB.blur(); };
  const shop = el('button', '', 'Đổi nhân vật, dán khuôn mặt', el('div', 'set', '', list)); shop.onclick = workshop;
  const picks = el("button", "", "Chọn môn phái", el("div", "set", "", list)); picks.onclick = toSects;
  const meter = el('button', '', 'Hiện fps', set), actB = el('button', 'act'), say = el('div', 'say'), box = el('div', 'fps'); actB.onclick = () => { act(); actB.blur(); };
  let count = 0, from = null, worst = 0, last = null, until = -1;
  const fps = () => { box.style.display = box.style.display === 'block' ? 'none' : 'block'; from = null; meter.textContent = box.style.display === 'block' ? 'Ẩn fps' : 'Hiện fps'; }; meter.onclick = fps; if (fpsOn) fps();
  return {
    menu, fps, say(text, t) { say.textContent = text; until = t + 3.2; },
    frame(t, { action, target }) {
      const s = action ?? ''; if (actB.textContent !== s) { actB.textContent = s; actB.style.display = s ? 'block' : 'none'; } if (until > 0 && t > until) { say.textContent = ''; until = -1; }
      if (this.target !== target) { this.target = target; rows.forEach((b, id) => b.classList.toggle('on', id === target)); }
      if (box.style.display !== 'block') return; if (from === null) { from = last = t; count = 0; worst = 0; return; }
      count++; worst = Math.max(worst, t - last); last = t; if (t - from >= 1) { box.textContent = `${(count / (t - from)).toFixed(0)} fps, khung chậm nhất ${(worst * 1000).toFixed(0)} ms`; from = t; count = 0; worst = 0; }
    },
  };
}
