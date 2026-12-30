// Bảng Ấn Thức (Spellbook UI) — Displays full J/K/L/U/I/O combo sequences for the active sect
// with 1-click "Thử chiêu" casting & parry/control cheat sheet.
import { MOVES } from '../combat/moves.js';
import { SECTS } from '../data/sects.js';

export function makeSpellbook({ getSect, onCastMove }) {
  const modal = document.createElement('div');
  modal.className = 'rpg-modal';
  modal.hidden = true;

  function render() {
    const sectId = getSect();
    const sect = SECTS.find((s) => s.id === sectId);
    const list = MOVES[sectId] || [];
    modal.innerHTML = `
      <div class="rpg-box" style="width:min(580px,94vw);max-height:84vh;overflow:auto">
        <div class="rpg-box-head">
          <h3>📜 Bảng Ấn Thức · ${sect?.name || sectId} (${list.length} chiêu)</h3>
          <button class="rpg-btn" id="sb-close" type="button">Đóng (Esc)</button>
        </div>
        <div style="font-size:12px;color:#b8c6d8;margin-bottom:10px">
          Nhấn chuỗi phím <b style="color:#ffdf86">J · K · L · U · I · O</b> để thi triển tuyệt kỹ · Nhấn <b style="color:#ffe08a">G</b> để <b>Đỡ Đòn (Đấu Trường)</b> hoặc <b>Phản Lôi (⚡ Độ Kiếp 3D)</b>.
        </div>
        <div id="sb-list" style="display:grid;gap:7px"></div>
      </div>`;
    modal.querySelector('#sb-close').onclick = () => { modal.hidden = true; };
    const wrap = modal.querySelector('#sb-list');
    for (const m of list) {
      const seq = m.seq || m.keys || 'J';
      const row = document.createElement('div');
      row.className = 'pill-row';
      row.innerHTML = `
        <div>
          <h4><span style="display:inline-block;min-width:68px;color:#ffdf86;font-family:ui-monospace,Consolas,monospace;letter-spacing:.12em">${seq}</span> ${m.name}</h4>
          <p>${m.desc || 'Chiêu thức bản mệnh tông môn.'}</p>
        </div>
        <div class="pill-acts">
          <button class="rpg-btn" type="button">✦ Thử chiêu</button>
        </div>`;
      row.querySelector('button').onclick = () => {
        modal.hidden = true;
        onCastMove?.(m);
      };
      wrap.append(row);
    }
  }

  modal.onclick = (e) => { if (e.target === modal) modal.hidden = true; };
  addEventListener('keydown', (e) => { if (e.code === 'Escape' && !modal.hidden) modal.hidden = true; });
  document.body.append(modal);

  function toggle(force) {
    modal.hidden = force !== undefined ? !force : !modal.hidden;
    if (!modal.hidden) render();
  }

  return {
    toggle,
    isOpen: () => !modal.hidden,
    refresh: () => { if (!modal.hidden) render(); },
  };
}
