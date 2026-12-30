// The combo layer in the game (PC only, see DECISIONS D6).
// makeFight wraps the matcher for the player's sect. makeFightView draws the chain and the move name.
// Keys come from the keyboard only; a phone or touch screen never sends these, so it never shows the overlay.
import { createCombat } from './combo.js';
import { MOVES } from './moves.js';
import { SECTS } from '../data/sects.js';

export const COMBO_KEYS = { KeyJ: 'J', KeyK: 'K', KeyL: 'L', KeyU: 'U', KeyI: 'I', KeyO: 'O' };
export const SHOW = 2.2;   // seconds (game time) a fired move stays on screen

// The sect a figure belongs to. Unknown figures get the free cultivator's list.
export function sectOfPerson(personId) {
  return SECTS.find((s) => Object.values(s.people).includes(personId))?.id ?? 'tan-tu';
}

export function makeFight(sectId) {
  const moves = MOVES[sectId] ?? MOVES['tan-tu'];
  const combat = createCombat(moves);
  let shown = null, until = -Infinity;

  // Events come from the matcher; a fired move is shown for SHOW seconds of game time.
  const apply = (events, t) => { const fired = []; for (const e of events) if (e.type === 'fire') { shown = e; until = t + SHOW; fired.push(e.combo); } return fired; };

  return {
    moves,
    press(letter, t) { return apply(combat.press(letter, t), t); },
    update(t) { return apply(combat.update(t), t); },
    view(t) { return { buffer: combat.buffer, shown: t < until ? shown : null }; },
  };
}

const CSS = `
.combo{position:fixed;left:50%;top:max(72px,env(safe-area-inset-top));transform:translateX(-50%);min-width:220px;max-width:min(520px,92vw);z-index:18;
  text-align:center;color:#f1ece0;background:rgba(18,22,22,.66);border:1px solid rgba(226,201,143,.45);border-radius:4px;padding:10px 16px 12px;
  pointer-events:none;font:14px/1.35 system-ui,"Segoe UI",sans-serif;text-shadow:0 1px 2px #000}
.combo .keys{letter-spacing:.18em;color:#e2c98f;min-height:1.3em;font-variant-numeric:tabular-nums}
.combo .name{font-size:22px;font-weight:600;margin-top:2px}
.combo .desc{color:#cfc9ba;font-size:14px}
.combo .next{margin-top:6px;color:#e2c98f;font-size:13px;display:flex;flex-direction:column;gap:2px}
`;

// The overlay: the keys being typed, then the move's name and the moves that may follow it.
export function makeFightView() {
  const style = document.createElement('style'); style.textContent = CSS; document.head.append(style);
  const box = document.createElement('div'); box.className = 'combo'; box.style.display = 'none';
  box.innerHTML = '<div class="keys"></div><div class="name"></div><div class="desc"></div><div class="next"></div>';
  document.body.append(box);
  const [keys, name, desc, next] = box.children;
  return {
    draw({ buffer, shown }) {
      if (shown) {
        keys.textContent = shown.combo.seq.split('').join(' · ');
        name.textContent = shown.combo.name; desc.textContent = shown.combo.desc;
        next.replaceChildren(...shown.next.map((n) => { const d = document.createElement('div'); d.textContent = `${n.seq.split('').join(' · ')}   ${n.name}`; return d; }));
        box.style.display = 'block';
      } else {
        keys.textContent = buffer ? buffer.split('').join(' · ') : '';
        name.textContent = ''; desc.textContent = ''; next.replaceChildren();
        box.style.display = buffer ? 'block' : 'none';
      }
    },
  };
}
