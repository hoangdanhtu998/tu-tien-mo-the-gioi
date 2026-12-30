// Keyboard, mouse and touch. Left half of a touch screen is the walking stick, right half turns the camera.
import { COMBO_KEYS } from '../combat/fight.js';

export function makeInput(el, { drag, zoom, act, menu, fps, combo }) {
  const keys = new Set(), out = { x: 0, y: 0 }, MAP = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
  addEventListener('keydown', (e) => { if (e.ctrlKey || e.metaKey || e.altKey) return; keys.add(e.code); if (e.repeat) return; if (COMBO_KEYS[e.code] && combo) combo(COMBO_KEYS[e.code]); if (e.code === 'KeyE') act(); if (e.code === 'KeyM') menu(); if (e.code === 'KeyF') fps(); if (e.code.startsWith('Arrow')) e.preventDefault(); });
  addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); stick = null; ring.style.display = 'none'; look.clear(); });
  const ring = document.createElement('div'); ring.className = 'stick'; ring.innerHTML = '<i></i>'; document.body.append(ring); const knob = ring.firstChild, R = 52;
  let stick = null; const look = new Map();
  el.addEventListener('pointerdown', (e) => {
    el.setPointerCapture(e.pointerId);
    if (e.pointerType !== 'mouse' && !stick && e.clientX < innerWidth * 0.5) { stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; ring.style.cssText = `display:block;left:${e.clientX - R}px;top:${e.clientY - R}px`; knob.style.transform = ''; } else look.set(e.pointerId, [e.clientX, e.clientY]);
  });
  el.addEventListener('pointermove', (e) => {
    if (stick?.id === e.pointerId) { let x = (e.clientX - stick.x) / R, y = (e.clientY - stick.y) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick.dx = x; stick.dy = -y; knob.style.transform = `translate(${x * R}px,${y * R}px)`; return; }
    const p = look.get(e.pointerId); if (!p) return;
    if (look.size === 2) { const o = [...look].find(([id]) => id !== e.pointerId)[1], a = Math.hypot(p[0] - o[0], p[1] - o[1]), b = Math.hypot(e.clientX - o[0], e.clientY - o[1]); if (a > 10 && b > 10) zoom(a / b); } else drag((e.clientX - p[0]) * 0.0048, (e.clientY - p[1]) * 0.0040);
    look.set(e.pointerId, [e.clientX, e.clientY]);
  });
  const up = (e) => { if (stick?.id === e.pointerId) { stick = null; ring.style.display = 'none'; } look.delete(e.pointerId); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('wheel', (e) => { e.preventDefault(); zoom(Math.exp(e.deltaY * 0.0011)); }, { passive: false });
  /** Direction on the screen: x right, y forward, length 0..1. */
  return () => { if (stick) { out.x = stick.dx; out.y = stick.dy; return out; } let x = 0, y = 0; for (const k of keys) if (MAP[k]) { x += MAP[k][0]; y += MAP[k][1]; } const l = Math.hypot(x, y) || 1, m = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 0.6 : 1; out.x = x / l * m; out.y = y / l * m; return out; };
}
