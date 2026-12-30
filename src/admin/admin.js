import { CULTIVATION_REALMS } from '../data/cultivation.js';
import { ARENA_REALMS } from '../arena/realms.js';
import { BOSS_CATALOG } from '../arena/bosses-10.js';
import {
  ADMIN_PIN_KEY,
  DEFAULT_ADMIN_CONFIG,
  readAdminConfig,
  writeAdminConfig,
  sendAdminCommand,
  readPlayers,
  removePlayerRecord,
} from '../data/admin-store.js';

const $ = (id) => document.getElementById(id);
const toastEl = $('toast');
let toastTimer = null;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.hidden = true; }, 3200);
}

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const h = String(Math.floor(s / 3600)).padStart(2, '0');
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const r = String(s % 60).padStart(2, '0');
  return `${h}:${m}:${r}`;
}

// --- PIN Lock ---
const getPin = () => { try { return localStorage.getItem(ADMIN_PIN_KEY) || '8888'; } catch { return '8888'; } };
const lockEl = $('lock');
if (sessionStorage.getItem('tu_tien_admin_unlocked') === '1') lockEl.hidden = true;

$('unlockBtn').onclick = () => {
  if ($('pinInput').value === getPin()) {
    sessionStorage.setItem('tu_tien_admin_unlocked', '1');
    lockEl.hidden = true;
    toast('✦ Đã mở khóa Thiên Đạo Admin!');
  } else {
    toast('Sai mã PIN! (Mặc định: 8888)');
  }
};
$('lockBtn').onclick = () => {
  sessionStorage.removeItem('tu_tien_admin_unlocked');
  lockEl.hidden = false;
};
$('savePinBtn').onclick = () => {
  const v = $('newPinInput').value.trim();
  if (v.length < 4) { toast('Mã PIN cần ít nhất 4 ký tự.'); return; }
  try { localStorage.setItem(ADMIN_PIN_KEY, v); } catch {}
  $('newPinInput').value = '';
  toast('✦ Đã cập nhật mã PIN Admin!');
};

// --- Populate Dropdowns & Teleport Decks ---
const realmSel = $('cfgRealm');
for (const r of CULTIVATION_REALMS) realmSel.add(new Option(`${r.level + 1}. ${r.name}`, String(r.level)));

const bossSel = $('cfgBossPack');
const bossPacks = [
  ['raid-1', 'Trùm 1: Chiến Khôi · Cự Viên · Ma Long'],
  ['raid-2', 'Trùm 2: Bạch Cốt · Huyết Hồ · Tu La'],
  ['raid-3', 'Trùm 3: Cổ Đồng · Ma Bằng · Chu Vương'],
  ['raid-4', 'Trùm 4: Vạn Kiếm · Ma Long · Tu La'],
  ...BOSS_CATALOG.map((b, i) => [`boss-${b.id}`, `Boss ${i + 1}: ${b.name}`]),
  ['classic', 'Cổ điển: Lục Thủ · Xích Hạt · U Đăng'],
];
for (const [k, label] of bossPacks) bossSel.add(new Option(label, k));

const arenaTeleGrid = $('arenaTeleGrid');
for (const r of ARENA_REALMS) {
  const btn = document.createElement('button');
  btn.className = 'tele-btn';
  btn.innerHTML = `<b>✦ ${r.name}</b><span>${r.desc.slice(0, 52)}...</span>`;
  btn.onclick = () => {
    writeAdminConfig({ arenaRealm: r.id });
    sendAdminCommand({ type: 'tele-arena', realmId: r.id });
    toast(`✦ Đã truyền tống toàn server tới ${r.name}!`);
  };
  arenaTeleGrid.append(btn);
}

const WORLD_PLACES = [
  ['square', 'Quảng Trường Làng'],
  ['tea', 'Trà Quán Cổ'],
  ['landing', 'Bến Thuyền Sông Mây'],
  ['herbs', 'Dược Viên Linh Thảo'],
  ['array', 'Tụ Linh Pháp Trận'],
  ['cave', 'Động Phủ Bế Quan'],
  ['pavilion', 'Đình Vọng Sơn'],
  ['gate', 'Sơn Môn Tiên Đạo'],
];
const worldTeleGrid = $('worldTeleGrid');
for (const [id, name] of WORLD_PLACES) {
  const btn = document.createElement('button');
  btn.className = 'tele-btn';
  btn.innerHTML = `<b>⚑ ${name}</b><span>Tele Thế Giới Mở</span>`;
  btn.onclick = () => {
    sendAdminCommand({ type: 'tele-world', placeId: id });
    toast(`⚑ Đã truyền tống tới ${name}!`);
  };
  worldTeleGrid.append(btn);
}

// --- Load & Bind Config Controls ---
function syncFormFromConfig(cfg) {
  realmSel.value = cfg.realmLevel === null || cfg.realmLevel === undefined ? '' : String(cfg.realmLevel);
  $('cfgCharLvl').value = cfg.charLevel ?? 1; $('valCharLvl').textContent = cfg.charLevel ?? 1;
  $('cfgMaxHp').value = cfg.maxHp; $('valMaxHp').textContent = cfg.maxHp;
  $('cfgDmg').value = cfg.dmgMult ?? 1; $('valDmg').textContent = Number(cfg.dmgMult ?? 1).toFixed(2);
  $('cfgBossHp').value = cfg.bossHpMult; $('valBossHp').textContent = Number(cfg.bossHpMult).toFixed(1);
  $('cfgSpeed').value = cfg.moveSpeedMult ?? 1; $('valSpeed').textContent = Number(cfg.moveSpeedMult ?? 1).toFixed(1);
  $('cfgVfx').value = cfg.vfxScaleMult; $('valVfx').textContent = Number(cfg.vfxScaleMult).toFixed(1);
  $('cfgWeather').value = cfg.weather || 'clear';
  $('cfgGod').checked = !!cfg.godMode;
  bossSel.value = cfg.bossPack || 'raid-1';
  $('cfgApi').value = cfg.apiEndpoint || '';
  $('kpiRealm').textContent = cfg.realmLevel === null || cfg.realmLevel === undefined
    ? `Cấp ${cfg.charLevel ?? 1} · Tự do`
    : `Cấp ${cfg.charLevel ?? 1} · ${CULTIVATION_REALMS[cfg.realmLevel]?.short ?? ''}`;
}
syncFormFromConfig(readAdminConfig());

$('cfgCharLvl').oninput = () => { $('valCharLvl').textContent = $('cfgCharLvl').value; };
$('cfgMaxHp').oninput = () => { $('valMaxHp').textContent = $('cfgMaxHp').value; };
$('cfgDmg').oninput = () => { $('valDmg').textContent = Number($('cfgDmg').value).toFixed(2); };
$('cfgBossHp').oninput = () => { $('valBossHp').textContent = Number($('cfgBossHp').value).toFixed(1); };
$('cfgSpeed').oninput = () => { $('valSpeed').textContent = Number($('cfgSpeed').value).toFixed(1); };
$('cfgVfx').oninput = () => { $('valVfx').textContent = Number($('cfgVfx').value).toFixed(1); };

function bumpLevel(delta) {
  const cur = readAdminConfig();
  const nextLvl = Math.max(1, Math.min(999, (cur.charLevel || 1) + delta));
  const autoMaxHp = Math.min(5000, 160 + (nextLvl - 1) * 20);
  const cfg = writeAdminConfig({ charLevel: nextLvl, maxHp: Math.max(cur.maxHp || 160, autoMaxHp) });
  syncFormFromConfig(cfg);
  sendAdminCommand({ type: 'announce', text: `Chúc mừng Đột Phá lên Cấp Tu Vi ${nextLvl} (+${delta} cấp)!` });
  toast(`✦ Đã tăng +${delta} cấp (Hiện tại: Cấp ${nextLvl})!`);
}
$('addLvl1Btn').onclick = () => bumpLevel(1);
$('addLvl10Btn').onclick = () => bumpLevel(10);

$('applyCfgBtn').onclick = () => {
  const cfg = writeAdminConfig({
    charLevel: Math.max(1, Math.min(999, Number($('cfgCharLvl').value) || 1)),
    realmLevel: realmSel.value === '' ? null : Number(realmSel.value),
    maxHp: Number($('cfgMaxHp').value),
    dmgMult: Number($('cfgDmg').value),
    bossHpMult: Number($('cfgBossHp').value),
    moveSpeedMult: Number($('cfgSpeed').value),
    vfxScaleMult: Number($('cfgVfx').value),
    weather: $('cfgWeather').value,
    godMode: $('cfgGod').checked,
    bossPack: bossSel.value,
    apiEndpoint: $('cfgApi').value.trim(),
  });
  syncFormFromConfig(cfg);
  toast('✦ Đã đồng bộ cấu hình mới tới toàn bộ người chơi!');
};

$('resetCfgBtn').onclick = () => {
  const cfg = writeAdminConfig({ ...DEFAULT_ADMIN_CONFIG });
  syncFormFromConfig(cfg);
  toast('Đã khôi phục toàn bộ chỉ số mặc định.');
};

$('spawnBossBtn').onclick = () => {
  writeAdminConfig({ bossPack: bossSel.value });
  sendAdminCommand({ type: 'boss-pack', pack: bossSel.value });
  toast(`✦ Đã triệu hồi đội hình ${bossSel.selectedOptions[0].text}!`);
};

$('healAllBtn').onclick = () => { sendAdminCommand({ type: 'heal' }); toast('✦ Đã hồi đầy chân nguyên cho tất cả!'); };
$('resetAllBtn').onclick = () => { sendAdminCommand({ type: 'reset' }); toast('✦ Đã đặt lại trận đấu!'); };

$('announceBtn').onclick = () => {
  const text = $('announceInput').value.trim();
  if (!text) return;
  writeAdminConfig({ announcement: text, announcementId: Date.now() });
  sendAdminCommand({ type: 'announce', text });
  $('announceInput').value = '';
  toast('✦ Đã phát Thông Báo Thiên Đạo!');
};

// Export / Import JSON
$('exportBtn').onclick = () => {
  const blob = new Blob([JSON.stringify({ config: readAdminConfig(), players: readPlayers() }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'tu-tien-admin-backup.json';
  a.click();
  URL.revokeObjectURL(a.href);
};
$('importTrigger').onclick = () => $('importFile').click();
$('importFile').onchange = async () => {
  const f = $('importFile').files[0];
  $('importFile').value = '';
  if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (data.config) { syncFormFromConfig(writeAdminConfig(data.config)); toast('✦ Đã nhập cấu hình Admin thành công!'); }
  } catch { toast('Tệp JSON không hợp lệ.'); }
};

// --- Live Player Roster Refresh ---
function renderPlayers() {
  const list = readPlayers();
  const onlineCount = list.filter((p) => p.online).length;
  const totalSec = list.reduce((a, p) => a + (p.totalSeconds || 0), 0);
  const totalDmg = list.reduce((a, p) => a + (p.damage || 0), 0);

  $('kpiOnline').textContent = `${onlineCount} / 10`;
  $('kpiHours').textContent = fmtTime(totalSec);
  $('kpiDmg').textContent = totalDmg.toLocaleString('vi-VN');

  const tbody = $('playerRows');
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="9" style="color:var(--muted);text-align:center;padding:18px">Chưa có tab game nào đang mở. Hãy mở Đấu trường hoặc Thế giới mở để xem người chơi trực tiếp.</td></tr>';
    return;
  }
  tbody.innerHTML = '';
  for (const p of list.slice(0, 10)) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><span class="badge"><i class="dot ${p.online ? '' : 'off'}"></i>${p.online ? 'Online' : 'Offline'}</span></td>
      <td><code>${p.id}</code></td>
      <td><b>${p.name || 'tu-si'}</b><br><span style="color:var(--muted);font-size:12px">${p.sect || 'tan-tu'}</span></td>
      <td>${p.mode || 'Arena'} · <span style="color:var(--gold2)">${p.location || '—'}</span></td>
      <td>${p.realm || 'Trúc Cơ Sơ Kỳ'}</td>
      <td><code>${fmtTime(p.totalSeconds)}</code></td>
      <td>${p.hp ?? 160} / ${p.maxHp ?? 160}</td>
      <td>${p.damage ?? 0} / ${p.kills ?? 0}</td>
      <td class="row">
        <button data-act="heal">Hồi máu</button>
        <button data-act="kick" class="danger">Kick</button>
      </td>`;
    tr.querySelector('[data-act="heal"]').onclick = () => { sendAdminCommand({ type: 'heal', targetId: p.id }); toast(`Đã hồi máu cho ${p.id}`); };
    tr.querySelector('[data-act="kick"]').onclick = () => { sendAdminCommand({ type: 'kick', targetId: p.id }); removePlayerRecord(p.id); renderPlayers(); toast(`Đã ngắt phiên ${p.id}`); };
    tbody.append(tr);
  }
}

renderPlayers();
setInterval(renderPlayers, 2000);
if (typeof BroadcastChannel !== 'undefined') {
  const ch = new BroadcastChannel('tu-tien-admin-sync');
  ch.addEventListener('message', renderPlayers);
}
addEventListener('storage', renderPlayers);

// --- Portal Hub: Tổng hợp tất cả liên kết Game, Công cụ 3D & Deploy ---
const hubGrid = $('portalHubGrid');
if (hubGrid) {
  const origin = location.origin.replace(/\/$/, '');
  const links = [
    {
      title: '⛰️ Thế Giới Mở 3D (Game Chính)',
      desc: 'Khám phá bản đồ tu tiên, hái linh thảo, thiền định, luyện đan, đột phá cảnh giới & kỳ quan viễn cảnh.',
      url: `${origin}/`,
    },
    {
      title: '⚔️ Đấu Trường · Tiên Cảnh',
      desc: '6 Tiên Cảnh 3D thử chiêu thức & combo J K L U I O cho toàn bộ 14 môn phái.',
      url: `${origin}/?arena=1`,
    },
    {
      title: '👘 Xưởng Nhân Vật & Trang Phục',
      desc: '11 nhân vật 3D, 14 môn phái, giới tính, độ tuổi, 8 thần binh, 12 bộ preset & 8 màu nhuộm lụa.',
      url: `${origin}/nhan-vat.html`,
    },
    {
      title: '💎 Kho Assets 3D (Xoay 360°)',
      desc: 'Soi trực tiếp 3D toàn bộ Nhân vật, Thần binh, 193 Chiêu thức & Bộ Preset trang phục.',
      url: `${origin}/assets.html`,
    },
    {
      title: '📜 Thư Viện Môn Phái',
      desc: 'Danh mục 14 môn phái, hệ thống chiêu thức & bản sắc từng tông môn.',
      url: `${origin}/mon-phai.html`,
    },
    {
      title: '🛡️ Thiên Đạo Admin (Trang này)',
      desc: 'Quản trị nội bộ ≤10 người chơi, đồng bộ Cloudflare KV (mã PIN mặc định: 8888).',
      url: `${origin}/admin`,
    },
    {
      title: '🐙 GitHub Repository',
      desc: 'Mã nguồn dự án — mỗi lần push nhánh main sẽ tự động build & deploy lên Cloudflare.',
      url: 'https://github.com/hoangdanhtu998/tu-tien-mo-the-gioi',
    },
    {
      title: '☁️ Cloudflare Workers Dashboard',
      desc: 'Quản lý lịch sử build, logs, KV TU_TIEN_KV và cấu hình tên miền.',
      url: 'https://dash.cloudflare.com/5b276c9d1dd9d59ec951e55365debd2d/workers/services/view/tu-tien-mo-the-gioi/production/builds',
    },
  ];

  const copyText = async (txt, label) => {
    try {
      await navigator.clipboard.writeText(txt);
      toast(`✦ Đã copy ${label}!`);
    } catch {
      prompt(`Copy ${label}:`, txt);
    }
  };

  hubGrid.innerHTML = '';
  for (const item of links) {
    const el = document.createElement('div');
    el.className = 'hub-item';
    el.innerHTML = `
      <div>
        <b>${item.title}</b>
        <small>${item.desc}</small>
        <div class="hub-url">${item.url}</div>
      </div>
      <div class="hub-actions">
        <a href="${item.url}" target="_blank" rel="noopener"><button class="primary">Mở trang ↗</button></a>
        <button type="button" class="copy-btn">Copy</button>
      </div>`;
    el.querySelector('.copy-btn').onclick = () => copyText(item.url, item.title);
    hubGrid.append(el);
  }

  const copyAllBtn = $('copyAllLinksBtn');
  if (copyAllBtn) {
    copyAllBtn.onclick = () => {
      const txt = links.map((l) => `${l.title}: ${l.url}`).join('\n');
      copyText(txt, 'toàn bộ danh sách link');
    };
  }
}
