// What a face does, as numbers: moods, blinking, glances, speech. The shader bends the face picture by them (person.js),
// so a drawn face and a photograph move in the same way.
import { FACE } from '../timing.js';
import { smooth } from '../world/noise.js';

const dice = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
//                    smile open browUp browIn(+ angry, - sad) lids(lowered) squint pucker
export const MOODS = {
  calm:      ['Bình thản', [0.10, 0, 0, 0, 0.06, 0, 0]],
  smile:     ['Mỉm cười', [0.85, 0, 0.12, 0, 0.05, 0.35, 0]],
  laugh:     ['Cười lớn', [1.05, 0.75, 0.35, 0, 0.25, 0.70, 0]],
  sad:       ['Buồn', [-0.75, 0, 0.10, -0.95, 0.30, 0, 0]],
  angry:     ['Giận', [-0.45, 0.06, -0.55, 1.0, 0.18, 0.35, 0]],
  surprised: ['Ngạc nhiên', [0, 0.62, 1.0, -0.15, -0.16, 0, 0.45]],
  focus:     ['Nhập định', [0.12, 0, 0, 0.05, 1, 0, 0]],
};
const N = 7;

export function makeFace(uA, uB, uC, seed = 1) {
  let from = [...MOODS.calm[1]], to = [...from], since = -10; const now = [...from];
  const level = (t) => { const k = smooth(0, FACE.change, t - since); for (let i = 0; i < N; i++) now[i] = from[i] + (to[i] - from[i]) * k; return now; };
  let mood = 'calm', talking = false, hold = null;
  return {
    get mood() { return mood; }, get talking() { return talking; },
    set(name, t) { if (name === mood) return; from = [...level(t)]; to = [...MOODS[name][1]]; since = t; mood = name; },
    talk(on) { talking = on; },
    /** Fixed numbers for the studio's sliders; null gives the face back to itself. */
    pin(v) { hold = v; },
    draw(t) {
      const m = level(t), i = Math.floor(t / FACE.blinkEvery), at = (i + 0.15 + 0.7 * dice(i, seed)) * FACE.blinkEvery, b = Math.max(0, 1 - Math.abs(t - at) / (FACE.blink * 0.5)), shut = smooth(0, 0.8, b);
      const j = Math.floor(t / FACE.glanceEvery), g = smooth(0, FACE.glance, t - j * FACE.glanceEvery), look = (k) => [(dice(k, seed + 3) - 0.5) * 1.1 * (dice(k, seed + 9) > 0.45), (dice(k, seed + 5) - 0.5) * 0.5 * (dice(k, seed + 9) > 0.45)], p = look(j - 1), q = look(j);
      let open = m[1], puck = m[6]; if (talking) { const s = t / FACE.syllable, a = Math.floor(s), f = smooth(0, 1, s - a), w = (k) => (dice(k, seed + 11) > 0.22 ? 0.18 + 0.55 * dice(k, seed + 13) : 0.02), z = (k) => 0.7 * (dice(k, seed + 17) > 0.7); open = Math.max(open, w(a) + (w(a + 1) - w(a)) * f); puck += z(a) + (z(a + 1) - z(a)) * f; }
      const v = hold ?? { smile: m[0], open, browUp: m[2], browIn: m[3], lids: Math.max(m[4], shut), squint: m[5], pucker: puck, x: p[0] + (q[0] - p[0]) * g, y: p[1] + (q[1] - p[1]) * g };
      uA.value.set(v.lids, v.lids, v.x, v.y); uB.value.set(v.smile, v.open, v.browUp, v.browIn); uC.value.set(v.squint, v.pucker, 0, 0);
    },
  };
}
