// node tests/combo.mjs : combo matching on the pilot sect's moves, with game time only.
import { createCombat } from '../src/combat/combo.js'; import { MOVES } from '../src/combat/moves.js';
let bad = 0; const check = (ok, what) => { if (!ok) bad++; console.log(ok ? 'PASS' : 'FAIL', what); };
const fires = (evs) => evs.filter((e) => e.type === 'fire').map((e) => e.combo.name);
const moves = MOVES['hoang-phong-coc'];
check(moves.length >= 10, `pilot sect has ${moves.length} moves (need 10+)`);
check(new Set(moves.map((m) => m.seq)).size === moves.length, 'no two moves share a sequence');
// every key of the set is accepted, and an unknown key is refused
for (const k of ['J','K','L','U','I','O']) { let ok = true; try { createCombat(moves).press(k, 0); } catch { ok = false; } check(ok, `key ${k} is accepted`); }
try { createCombat(moves).press('P', 0); check(false, 'key P is refused'); } catch { check(true, 'key P is refused'); }

// single J waits for the window (JJ exists), then fires J alone
let c = createCombat(moves);
let ev = c.press('J', 0); check(ev[0].type === 'wait', 'J waits, because JJ, JJKL and JJKLO may follow');
check(fires(c.update(0.30)).length === 0, 'nothing fires before the window ends');
check(fires(c.update(0.50))[0] === 'Thảo Phiến', 'after the window J fires Thảo Phiến');

// JJ fires Lá Ngã Liên Hoàn after the window
c = createCombat(moves); c.press('J', 0); ev = c.press('J', 0.2);
check(fires(ev).length === 0 && ev[0].type === 'wait', 'JJ waits, because JJKL and JJKLO may follow');
check(fires(c.update(0.7))[0] === 'Lá Ngã Liên Hoàn', 'JJ fires after the window');

// JJKLO goes straight through: the finisher fires at once, with the next options before it
c = createCombat(moves); const seq = [['J', 0], ['J', 0.15], ['K', 0.30], ['L', 0.45], ['O', 0.60]]; let got = [];
for (const [k, t] of seq) got = got.concat(c.press(k, t));
const fin = got.find((e) => e.type === 'fire'); check(fin && fin.combo.name === 'Vạn Thảo Quy Cốc', 'JJKLO fires Vạn Thảo Quy Cốc at once');
check(got.filter((e) => e.type === 'fire').length === 1, 'the earlier keys do not fire by themselves');

// after JJKL, the game names the next two options
c = createCombat(moves); let jk = []; for (const [k, t] of [['J', 0], ['J', 0.15], ['K', 0.30], ['L', 0.45]]) jk = jk.concat(c.press(k, t));
const after = c.update(1.0); const f = after[0] || jk.find((e) => e.type === 'fire');
check(f && f.combo.name === 'Hoàng Thổ Phủ', 'JJKL fires Hoàng Thổ Phủ when the window ends');
check(f && f.next.length === 1 && f.next[0].key === 'O' && f.next[0].name === 'Vạn Thảo Quy Cốc', 'it names the next key O and Vạn Thảo Quy Cốc');

// a wrong key restarts the chain from that key
c = createCombat(moves); c.press('J', 0); const broke = c.press('O', 0.2); // no combo starts with JO
check(broke.some((e) => e.type === 'miss') && c.buffer === 'O', 'a wrong key breaks the chain and starts again from that key');

// a pause longer than the window forgets the chain
c = createCombat(moves); c.press('J', 0); c.press('J', 2.0);
const lone = fires(c.update(3.0)); check(lone.length === 1 && lone[0] === 'Thảo Phiến', 'after a long pause the second J is a new single strike, not JJ');

try { createCombat(moves).press('R', 0); check(false, 'R is refused'); } catch { check(true, 'R is refused'); }

// Every sect in the game has a move list of at least 10, with names unique across all sects.
{
  const { MOVES: ALL } = await import('../src/combat/moves.js'); const { SECTS } = await import('../src/data/sects.js');
  let allBad = 0; const names = [];
  for (const s of SECTS) {
    const list = ALL[s.id] ?? []; const seqs = list.map((m) => m.seq);
    const ok = list.length >= 10 && new Set(seqs).size === seqs.length && seqs.every((q) => [...q].every((k) => ['J','K','L','U','I','O'].includes(k))) && list.every((m) => m.dmg >= 1 && m.dmg <= 5 && (m.vfx === '' || /^[a-z][a-z0-9-]*$/.test(m.vfx)));
    if (!ok) { allBad++; console.log('FAIL', s.id, list.length); }
    names.push(...list.map((m) => m.name));
  }
  const dup = names.length - new Set(names).size;
  check(allBad === 0, `every sect has 10+ moves with valid keys, unique sequences and dmg 1..5 and vfx empty or an effect family name (${SECTS.length} sects, ${names.length} moves)`);
  check(dup === 0, `no move name repeats across sects (${dup} repeats)`);
  if (dup) { const seen = new Set(); for (const n of names) { if (seen.has(n)) console.log('  repeat:', n); seen.add(n); } }
  if (allBad || dup) bad++;
}
console.log(bad ? `RESULT: FAIL (${bad})` : 'RESULT: PASS'); process.exit(bad ? 1 : 0);
