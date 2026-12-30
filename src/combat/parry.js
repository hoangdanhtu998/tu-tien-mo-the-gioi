// Pure deterministic Parry (G) state machine for Arena combat.
// Triggered by pressing `G`: opens a 0.34s golden guard window; negates 100% incoming damage,
// staggers the attacker, and reflects counter-damage on Perfect Parry!

export const PARRY_WINDOW = 0.34;
export const PARRY_COOLDOWN = 1.15;
export const PARRY_CHAIN_COOLDOWN = 0.28;
export const PARRY_STAGGER = 1.45;
export const PARRY_COUNTER_MULT = 1.35;

export function makeParry() {
  const s = {
    until: -10,
    ready: -10,
    lastSuccess: -10,
    count: 0,
  };

  function reset() {
    s.until = -10;
    s.ready = -10;
    s.lastSuccess = -10;
    s.count = 0;
  }

  function trigger(t) {
    if (t + 1e-6 < s.ready) return false;
    s.until = t + PARRY_WINDOW;
    s.ready = t + PARRY_COOLDOWN;
    return true;
  }

  function isActive(t) {
    return t <= s.until + 1e-6;
  }

  function tryDeflect(t, incomingDamage = 18) {
    if (!isActive(t)) return null;
    s.until = -10;
    s.ready = t + PARRY_CHAIN_COOLDOWN; // reward perfect timing with rapid follow-up parry!
    s.lastSuccess = t;
    s.count += 1;
    return {
      blocked: true,
      counterDamage: Math.max(12, Math.round(incomingDamage * PARRY_COUNTER_MULT)),
      staggerSec: PARRY_STAGGER,
      count: s.count,
    };
  }

  function cooldownRatio(t) {
    if (t >= s.ready) return 0;
    return Math.min(1, Math.max(0, (s.ready - t) / PARRY_COOLDOWN));
  }

  return { state: s, reset, trigger, isActive, tryDeflect, cooldownRatio };
}
