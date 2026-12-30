// node tests/fx.mjs : every sect has an effect family, every move resolves to one, samples are finite and repeat exactly, and an effect ends.
import { sample, countOf } from '../src/fx/engine.js';
import { FAMILY, SECT_FAMILY, effectFor } from '../src/fx/families.js';
import { MOVES } from '../src/combat/moves.js';
import { SPELLS } from '../src/fx/spells.js';
import { SECTS } from '../src/data/sects.js';

let bad = 0; const check = (ok, what) => { if (!ok) bad++; console.log(ok ? 'PASS' : 'FAIL', what); };
const arrays = (n) => ({ pos: new Float32Array(3 * n), col: new Float32Array(3 * n), alp: new Float32Array(n), siz: new Float32Array(n) });

check(SECTS.every((s) => FAMILY[SECT_FAMILY[s.id]]), `every sect maps to a family (${SECTS.length} sects)`);
const mapped = Object.values(SECT_FAMILY).every((f) => FAMILY[f]);
check(mapped, 'every family name in SECT_FAMILY exists in FAMILY');

let moveCount = 0, badMove = 0, finite = true, same = true, ends = true;
for (const s of SECTS) {
  for (const m of MOVES[s.id] ?? []) {
    moveCount++;
    if (!m.vfx || !SPELLS[s.id].forms[m.vfx]) { badMove++; continue; }
    const fam = effectFor(s.id, m), n = countOf(fam), A = arrays(n), B = arrays(n);
    for (const tau of [0, 0.05, 0.2, 0.6, 1.1, 2.0]) {
      sample(fam, tau, A); sample(fam, tau, B);
      for (let i = 0; i < n; i++) {
        if (![A.pos[3 * i], A.pos[3 * i + 1], A.pos[3 * i + 2], A.alp[i], A.siz[i]].every(Number.isFinite)) finite = false;
      }
      if (A.pos.join() !== B.pos.join() || A.alp.join() !== B.alp.join()) same = false;
    }
    if (sample(fam, fam.duration + 0.01, A) !== false) ends = false;
  }
}
check(badMove === 0, `every move's vfx has a registered form (${moveCount} moves)`);
check(finite, 'all sampled particle values are finite');
check(same, 'the same time gives the same picture');
check(ends, 'each effect reports its end after its duration');
check(effectFor('hoang-phong-coc', MOVES['hoang-phong-coc'].find((m) => m.name === 'Thổ Bật')).layers.length === FAMILY.tho.layers.length, 'Thổ Bật uses the tho family');
const big = effectFor('cu-kiem-mon', { dmg: 5, vfx: '' }), small = effectFor('cu-kiem-mon', { dmg: 1, vfx: '' });
check(countOf(big) > countOf(small), 'stronger moves draw more particles');

console.log(bad ? `RESULT: FAIL (${bad})` : 'RESULT: PASS'); process.exit(bad ? 1 : 0);
