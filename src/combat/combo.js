// Combo matching for the keys J K L U I O (PC only; see DECISIONS D6).
// Time is game time (seconds) passed in by the caller. No Date.now, no timers: call press(key, t) and update(t).
// A combo fires when its sequence is complete and no longer combo still starts with it. If a shorter combo is complete
// and a longer one could still follow, the shorter one waits for the window (WINDOW seconds) before it fires.

export const KEYS = ['J', 'K', 'L', 'U', 'I', 'O'];
// What each key means in play (see DECISIONS D6). The same role for every sect.
export const KEY_ROLE = {
  J: 'Đấm: đánh thường nhẹ, nối nhanh',
  K: 'Đá: đánh nặng, đẩy lùi',
  L: 'Chiêu: kỹ năng có năng lượng',
  U: 'Bay: đòn trên không, đánh bay địch',
  I: 'Lướt: tiến nhanh, mở đường cho đòn sau',
  O: 'Tuyệt kỹ: đòn cuối của chuỗi, cần đủ năng lượng',
};
export const WINDOW = 0.45;   // seconds allowed between two presses inside one combo
export const MAX_LEN = 6;     // longest chain the buffer keeps

export function createCombat(combos, { window = WINDOW } = {}) {
  for (const c of combos) {
    if (!c.seq || [...c.seq].some((k) => !KEYS.includes(k))) throw new Error(`bad sequence for ${c.name}: ${c.seq}`);
  }
  const bySeq = new Map(combos.map((c) => [c.seq, c]));
  const starts = (s) => combos.filter((c) => c.seq.startsWith(s));

  let buffer = '', last = -Infinity, pending = null;

  // Fire the combo: clear the buffer and say what can follow it (at most two names).
  function fire(combo, t) {
    const next = starts(combo.seq).filter((c) => c.seq.length > combo.seq.length).sort((a, b) => a.seq.length - b.seq.length).slice(0, 2);
    buffer = ''; pending = null;
    return { type: 'fire', combo, next: next.map((c) => ({ name: c.name, seq: c.seq, key: c.seq[combo.seq.length] })), t };
  }

  function press(key, t) {
    if (!KEYS.includes(key)) throw new Error(`unknown key ${key}`);
    const events = [];
    // a pending shorter combo is decided by time before the new key is read
    if (pending && t - last >= window) events.push(fire(pending, t));
    if (buffer && t - last > window) buffer = '';
    let s = buffer + key;
    if (s.length > MAX_LEN) s = s.slice(-MAX_LEN);
    if (starts(s).length === 0) {
      // the chain broke: start again with this key alone
      s = key;
      events.push({ type: 'miss', t });
    }
    buffer = s; last = t;
    const exact = bySeq.get(s), longer = starts(s).some((c) => c.seq.length > s.length);
    if (exact && !longer) events.push(fire(exact, t));
    else if (exact) { pending = exact; events.push({ type: 'wait', combo: exact, t }); }
    else events.push({ type: 'input', buffer: s, t });
    return events;
  }

  // Call every frame (or after a pause) so a waiting combo fires when the window ends.
  function update(t) {
    if (pending && t - last >= window) return [fire(pending, t)];
    if (buffer && !pending && t - last > window) { buffer = ''; return [{ type: 'reset', t }]; }
    return [];
  }

  return { press, update, get buffer() { return buffer; }, combos };
}
