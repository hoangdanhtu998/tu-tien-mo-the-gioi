// The figure workshop: look at a person, move it, change its face from a picture, repaint single pixels, keep the result for the game.
// Pictures are read by this page and stay on this machine.
import { makeStage } from './stage.js';
import { makeEditor } from './editor.js';
import { play, renderAt, setDraw } from '../render/clock.js';
import { PEOPLE } from '../player/person.js';
import { CULTIVATION_REALMS } from '../data/cultivation.js';
import { SECTS } from '../data/sects.js';
import { AGE_GROUPS, getRosterForSect } from '../data/roster.js';
import { FLIGHT_ARTIFACTS } from '../player/flying-sword.js';
import { WEAPONS, WEAPON_STANCES, DEFAULT_WEAPON_BY_PERSON } from '../player/weapons.js';
import { OUTFIT_DYES, WARDROBE_PRESETS } from '../player/wardrobe.js';
import { MOODS } from '../player/face.js';
import { MALE_FACES, FEMALE_FACES, buildCatalogFace } from '../data/face-catalog.js';
import { readFacePreset, writeFacePreset } from '../player/face-store.js';

const params = new URLSearchParams(location.search), kept = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
let id = [params.get('p'), kept('person'), 'lang-tieu'].find((k) => PEOPLE.some(([p]) => p === k)), now = 0;
const stage = makeStage(document.getElementById('view')), panel = document.getElementById('panel');
export const el = (tag, cls, text, to) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; to?.append(e); return e; };
const button = (text, to, go, cls = '') => { const b = el('button', cls, text, to); b.type = 'button'; b.onclick = go; return b; };
const slide = (text, to, min, max, at, go) => { const l = el('label', 'slide', '', to); el('span', '', text, l); const i = el('input', '', '', l), o = el('output', '', '', l); Object.assign(i, { type: 'range', min, max, step: (max - min) / 100 }); i.value = at; const show = () => { o.textContent = Math.round(Number(i.value) * 100) / 100; }; i.oninput = () => { show(); go(Number(i.value)); }; show(); return { set(v) { i.value = v; show(); }, get value() { return Number(i.value); } }; };
const ui = { el, button, slide };

// people
const people = el('div', 'people', '', panel), faces = new Map(); for (const [k, name] of PEOPLE) faces.set(k, button(name, people, () => choose(k)));
const home = el('a', '', 'Vào game', people); home.href = './index.html';
const assetsLink = el('a', '', 'Kho Assets', people); assetsLink.href = './assets.html';
const tabs = el('div', 'tabs', '', panel), pages = {}, tabB = {}; let tab = 'move';
for (const [k, name] of [['move', 'Chuyển động'], ['gallery', '🎭 100 Mặt Á Đông'], ['face', 'Dán mặt'], ['pixel', 'Điểm ảnh']]) { tabB[k] = button(name, tabs, () => open(k)); pages[k] = el('div', 'page', '', panel); }
function open(k) { tab = k; for (const j in pages) { pages[j].classList.toggle('on', j === k); tabB[j].classList.toggle('on', j === k); } stage.close(k === 'move' && !closeUp ? 0 : 1); if (k !== 'move') { stage.view.yaw = stage.state.face; stage.view.pitch = 0.02; pose('stand'); } editor.show(k === 'face' || k === 'pixel' ? k : 'move'); if (footEl) footEl.style.display = (k === 'face' || k === 'pixel') ? '' : 'none'; if (k === 'gallery') renderFaceGallery(); }

// movement and mood
let closeUp = false; const M = pages.move, group = (label, to = M) => { const g = el('div', '', '', to); el('div', 'label', label, g); return el('div', 'row', '', g); };
const radio = (list, to, go) => { const map = new Map(list.map(([k, name]) => [k, button(name, to, () => { set(k); go(k); })])), set = (k) => map.forEach((b, j) => b.classList.toggle('on', j === k)); return set; };
const REALM_OUTFITS = ['lang-tieu', 'bach-huyet-nu', 'kim-dan-de', 'nguyen-anh-ma', 'hoa-than-nu', 'dai-thua-ton', 'dai-thua-ton'];
let autoEvolve = false;

// --- Extensible Sect -> Gender (Nam/Nữ) -> Named Character Roster -> Age Selector ---
let activeSect = kept('activeSect') || 'mac-van-cac';
let genderFilter = kept('genderFilter') || 'all';
let activeRosterId = kept('activeRosterId') || 'han-mac';

const sectSelectWrap = group('🏛 Chọn Môn Phái & Danh Sách Nhân Vật (Mở rộng 5–6+ nhân vật/phái)');
const sectSel = document.createElement('select');
sectSel.setAttribute('aria-label', 'Chọn Môn Phái');
sectSel.style.cssText = 'width:100%;padding:7px 10px;border-radius:4px;background:#1a1d24;color:#f1ece0;border:1px solid rgba(226,201,143,.45);font:13px system-ui,sans-serif;cursor:pointer;margin-bottom:4px';
for (const s of SECTS) sectSel.add(new Option(`${s.name} · ${s.element}`, s.id));
sectSel.value = activeSect;
sectSelectWrap.append(sectSel);

const setGenderFilter = radio([['all', 'Tất cả'], ['nam', '♂ Nam'], ['nu', '♀ Nữ']], group('Lọc Giới Tính theo Môn Phái'), (g) => {
  genderFilter = g;
  try { localStorage.setItem('genderFilter', g); } catch { /* private mode */ }
  renderRosterList();
});
setGenderFilter(genderFilter);

const rosterRow = group('Nhân Vật trong Môn Phái (Tên & Danh Hiệu)');
async function equipRosterChar(ch) {
  activeRosterId = ch.id;
  try { localStorage.setItem('activeRosterId', ch.id); } catch { /* private mode */ }
  if (closeUp) { closeUp = false; nearB.classList.remove('on'); stage.close(0); }
  if (id !== ch.model) await choose(ch.model, { keepWeapon: true, keepDye: true });
  stage.setSect(activeSect);
  setDye(ch.dye); stage.setOutfitDye(ch.dye);
  setWeapon(ch.weapon); stage.setWeapon(ch.weapon);
  setStance(ch.stance); stage.setWeaponStance(ch.stance);
  setRealm(ch.realm); stage.setRealm(ch.realm);
  setAge(ch.age); setGen(ch.gender); stage.setBodyProfile({ age: ch.age, gender: ch.gender });
  try {
    localStorage.setItem('outfitDye', ch.dye);
    localStorage.setItem('weaponId', ch.weapon);
    localStorage.setItem('weaponStance', ch.stance);
    localStorage.setItem('realmLevel', String(ch.realm));
  } catch { /* private mode */ }
  renderRosterList();
}
function renderRosterList() {
  rosterRow.innerHTML = '';
  const list = getRosterForSect(activeSect, genderFilter);
  for (const ch of list) {
    const tag = ch.gender === 'nu' ? '♀' : '♂';
    const ageName = AGE_GROUPS[ch.age]?.label || 'Thanh Niên';
    const b = button(`${tag} ${ch.name} · ${ch.title} (${ageName})`, rosterRow, () => equipRosterChar(ch), ch.id === activeRosterId ? 'on' : '');
    b.style.flex = '1 1 100%';
    b.style.textAlign = 'left';
  }
}
sectSel.onchange = () => {
  activeSect = sectSel.value;
  try { localStorage.setItem('activeSect', activeSect); } catch { /* private mode */ }
  const list = getRosterForSect(activeSect, genderFilter);
  if (list[0]) equipRosterChar(list[0]);
  else renderRosterList();
};
renderRosterList();

// Curated Pre-Made Full Costume + Divine Weapon Presets (1-click equip!)
const presetRow = group('✦ Bộ Trang Phục & Thần Binh Thiết Kế Sẵn');
const setPreset = radio(WARDROBE_PRESETS.map((p) => [p.id, p.name]), presetRow, async (pid) => {
  const p = WARDROBE_PRESETS.find((x) => x.id === pid);
  if (!p) return;
  if (closeUp) { closeUp = false; nearB.classList.remove('on'); stage.close(0); }
  if (id !== p.person) await choose(p.person, { keepWeapon: true, keepDye: true });
  setDye(p.dye); stage.setOutfitDye(p.dye);
  setWeapon(p.weapon); stage.setWeapon(p.weapon);
  setStance(p.stance); stage.setWeaponStance(p.stance);
  setRealm(p.realm); stage.setRealm(p.realm);
  setAge(p.age); setGen(p.gender); stage.setBodyProfile({ age: p.age, gender: p.gender });
  try {
    localStorage.setItem('outfitDye', p.dye);
    localStorage.setItem('weaponId', p.weapon);
    localStorage.setItem('weaponStance', p.stance);
    localStorage.setItem('realmLevel', String(p.realm));
  } catch { /* private mode */ }
});

// 8 Bespoke 3D Divine Weapons + Carry Stance
const savedWeapon = kept('weaponId') || DEFAULT_WEAPON_BY_PERSON[id] || 'mac-van-but';
const savedStance = id.startsWith('hy3d-') ? 'float' : (kept('weaponStance') || 'hand');
const setWeapon = radio(WEAPONS, group('⚔ Thần Binh / Vũ Khí 3D (Mang vào game)'), (wId) => {
  stage.setWeapon(wId);
  try { localStorage.setItem('weaponId', wId); } catch { /* private mode */ }
});
const setStance = radio(WEAPON_STANCES, group('Thế Cầm Vũ Khí'), (st) => {
  stage.setWeaponStance(st);
  try { localStorage.setItem('weaponStance', st); } catch { /* private mode */ }
});
setWeapon(savedWeapon); stage.setWeapon(savedWeapon);
setStance(savedStance); stage.setWeaponStance(savedStance);

// Dynasty Silk Colorways (Nhuộm Lụa Cổ Trang)
const savedDye = kept('outfitDye') || 'original';
const setDye = radio(OUTFIT_DYES.map((d) => [d.id, d.name]), group('🎨 Nhuộm Lụa Cổ Trang (Đổi màu bào phục)'), (dyeId) => {
  stage.setOutfitDye(dyeId);
  try { localStorage.setItem('outfitDye', dyeId); } catch { /* private mode */ }
});
setDye(savedDye); stage.setOutfitDye(savedDye);

const realmRow = group('Cảnh giới Tu Tiên (Xem ngoại hình lên bậc)');
const savedRealm = Math.max(0, Math.min(CULTIVATION_REALMS.length - 1, Number(kept('realmLevel')) || 0));
const setRealm = radio(CULTIVATION_REALMS.map((r) => [r.level, `${r.level + 1}. ${r.short}`]), realmRow, async (lvl) => {
  stage.setRealm(lvl);
  try { localStorage.setItem('realmLevel', String(lvl)); } catch { /* private mode */ }
  if (closeUp) { closeUp = false; nearB.classList.remove('on'); stage.close(0); }
  if (autoEvolve && REALM_OUTFITS[lvl] && id !== REALM_OUTFITS[lvl]) await choose(REALM_OUTFITS[lvl]);
});
const evolveB = button('✦ Tự đổi bộ theo cấp', realmRow, () => { autoEvolve = !autoEvolve; evolveB.classList.toggle('on', autoEvolve); });
setRealm(savedRealm);
stage.setRealm(savedRealm);
const setPose = radio([['stand', 'Đứng'], ['walk', 'Đi (Bối Thủ)'], ['run', 'Chạy Khinh Công'], ['seat', 'Thiền']], group('Dáng'), (k) => pose(k)), pose = (k) => { setPose(k); stage.pose(k); };
const setAge = radio([[0, 'Thiếu Niên'], [1, 'Thanh Niên'], [2, 'Trung Niên'], [3, 'Cao Nhân']], group('Độ tuổi & Thể hình (Sẵn sàng mở rộng)'), (age) => stage.setBodyProfile({ age }));
setAge(1);
const setGen = radio([['auto', 'Mặc định'], ['nam', 'Dáng Nam'], ['nu', 'Dáng Nữ']], group('Giới tính khung xương'), (gender) => stage.setBodyProfile({ gender }));
setGen('auto');
const setArtifact = radio(FLIGHT_ARTIFACTS, group('Slot Thú Cưỡi / Pháp Bảo (Build đẹp bằng Blender sau)'), (m) => { stage.setArtifact(m); if (m !== 'none') pose('run'); });
setArtifact('none');
const more = group('Thử vật lý'); button('Quay người', more, () => stage.spin(Math.PI)); const nearB = button('Nhìn gần mặt', more, () => { closeUp = !closeUp; nearB.classList.toggle('on', closeUp); if (closeUp) { stage.view.yaw = stage.state.face + 0.3; stage.view.pitch = 0.02; } stage.close(closeUp ? 1 : 0); });
slide('Gió (m/s)', M, 0, 9, 1.4, (v) => stage.wind(v));
const setMood = radio(Object.entries(MOODS).map(([k, [name]]) => [k, name]), group('Nét mặt'), (k) => { free(false); stage.who.face.set(k, now); });
const talkB = button('Nói', group('Miệng'), () => { const on = !stage.who.face.talking; stage.who.face.talk(on); talkB.classList.toggle('on', on); }), hold = { smile: 0, open: 0, browUp: 0, browIn: 0, lids: 0, squint: 0, pucker: 0, x: 0, y: 0 }, bars = {};
const own = el('div', '', '', M); el('div', 'label', 'Tự chỉnh từng phần', own); for (const [k, name, a, b] of [['smile', 'Khóe miệng', -1, 1], ['open', 'Mở miệng', 0, 1], ['pucker', 'Chúm môi', 0, 1], ['browUp', 'Nâng mày', -1, 1], ['browIn', 'Buồn / giận', -1, 1], ['lids', 'Nhắm mắt', -0.3, 1], ['squint', 'Nheo mắt', 0, 1], ['x', 'Nhìn ngang', -1, 1], ['y', 'Nhìn dọc', -1, 1]]) bars[k] = slide(name, own, a, b, 0, (v) => { hold[k] = v; free(true); });
function free(on) { if (on) { stage.who.face.pin(hold); setMood(null); } else { for (const k in hold) { hold[k] = 0; bars[k].set(0); } stage.who?.face.pin(null); } }

// 🎭 Kho 100 Khuôn Mặt Á Đông (50 Nam · 50 Nữ — chia rõ giới tính, giữ nguyên Mặt Gốc cho từng nhân vật!)
const FEMALE_MODEL_IDS = new Set(['hy3d-tien-de-nu', 'hy3d-female', 'bach-huyet-nu', 'hoa-than-nu', 'cuu-vi-yeu-co', 'u-minh-nu', 'thuy-vu']);
const G = pages.gallery;
let faceTabGender = FEMALE_MODEL_IDS.has(id) ? 'nu' : 'nam';
let faceSearch = '';
const gHead = el('div', '', '', G);
el('div', 'label', '🎭 Kho 100 Khuôn Mặt Á Đông (50 Nam · 50 Nữ · Không trùng)', gHead);
const gCtrl = el('div', 'row', '', gHead);
const gBtnNam = button('♂ Mặt Nam (50)', gCtrl, () => { faceTabGender = 'nam'; renderFaceGallery(); });
const gBtnNu  = button('♀ Mặt Nữ (50)',  gCtrl, () => { faceTabGender = 'nu';  renderFaceGallery(); });
const gBtnOrig = button('↺ Mặt Gốc', gCtrl, () => {
  writeFacePreset(id, null);
  stage.who?.wear(null);
  renderFaceGallery();
});
const gBtnRand = button('🎲 Ngẫu nhiên', gCtrl, async () => {
  const pool = faceTabGender === 'nu' ? FEMALE_FACES : MALE_FACES;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  if (pick) await applyCatalogFace(pick.id);
});
const gSearch = document.createElement('input');
gSearch.type = 'search';
gSearch.placeholder = 'Tìm theo tên mặt (vd: Kiếm, Tiên Tử, Hồ, Ma Tôn...)';
gSearch.style.cssText = 'width:100%;margin:8px 0;padding:7px 10px;border-radius:4px;background:#161920;color:#f1ece0;border:1px solid rgba(226,201,143,.35);font:12.5px system-ui,sans-serif;box-sizing:border-box';
gSearch.oninput = () => { faceSearch = gSearch.value.trim().toLowerCase(); renderFaceGallery(); };
G.append(gSearch);
const gStatus = el('div', '', '', G);
gStatus.style.cssText = 'font-size:12px;color:#d6c89e;margin-bottom:6px';
const gList = el('div', 'row', '', G);
gList.style.cssText = 'max-height:56vh;overflow-y:auto;gap:5px;padding-right:4px';

async function applyCatalogFace(faceId) {
  writeFacePreset(id, faceId);
  const built = await buildCatalogFace(faceId, 512);
  if (built && stage.who) stage.who.wear(built);
  renderFaceGallery();
}

function renderFaceGallery() {
  const cur = readFacePreset(id);
  const isModelFem = FEMALE_MODEL_IDS.has(id);
  gBtnNam.classList.toggle('on', faceTabGender === 'nam');
  gBtnNu.classList.toggle('on', faceTabGender === 'nu');
  gBtnOrig.classList.toggle('on', !cur);
  gStatus.textContent = cur
    ? `Đang dùng: ${cur.toUpperCase()} · Đã tự lưu cho nhân vật này (vào game áp dụng ngay)`
    : `Đang dùng: Mặt Gốc Á Đông của nhân vật (${isModelFem ? '♀ Nữ' : '♂ Nam'})`;
  const pool = faceTabGender === 'nu' ? FEMALE_FACES : MALE_FACES;
  const filtered = faceSearch ? pool.filter((f) => f.name.toLowerCase().includes(faceSearch) || f.id.includes(faceSearch)) : pool;
  gList.innerHTML = '';
  for (const f of filtered) {
    const num = f.id.split('-')[1];
    const b = button(`${f.gender === 'nu' ? '♀' : '♂'} #${num} · ${f.name}`, gList, () => applyCatalogFace(f.id), cur === f.id ? 'on' : '');
    b.style.cssText = 'flex:1 1 calc(50% - 4px);text-align:left;font-size:12px;padding:6px 8px';
  }
}

// face
const footEl = el('div', 'foot', '', panel);
const editor = makeEditor({ ui, pages, foot: footEl, stage, get id() { return id; } });
async function choose(k, { keepWeapon = false, keepDye = false } = {}) {
  id = k; faces.forEach((b, j) => b.classList.toggle('on', j === k));
  faceTabGender = FEMALE_MODEL_IDS.has(k) ? 'nu' : 'nam';
  try { localStorage.setItem('person', k); } catch { /* private mode */ }
  if (!keepWeapon && DEFAULT_WEAPON_BY_PERSON[k]) {
    const defW = DEFAULT_WEAPON_BY_PERSON[k];
    setWeapon(defW); stage.setWeapon(defW);
    try { localStorage.setItem('weaponId', defW); } catch { /* private mode */ }
  }
  if (!keepDye) {
    setDye('original'); stage.setOutfitDye('original');
    try { localStorage.setItem('outfitDye', 'original'); } catch { /* private mode */ }
  }
  if (k.startsWith('hy3d-')) {
    setStance('float'); stage.setWeaponStance('float');
  }
  await stage.load(k); free(false); setMood('calm'); talkB.classList.remove('on');
  const savedPreset = readFacePreset(k);
  if (savedPreset) {
    const built = await buildCatalogFace(savedPreset, 512);
    if (built) stage.who.wear(built);
  } else {
    await editor.wear();
  }
  if (tab === 'gallery') renderFaceGallery();
  if (still) shoot();
}

// looking around
const view = document.getElementById('view'), held = new Map(); let gap = 0;
view.addEventListener('pointerdown', (e) => { view.setPointerCapture(e.pointerId); held.set(e.pointerId, [e.clientX, e.clientY]); gap = 0; });
view.addEventListener('pointermove', (e) => { const p = held.get(e.pointerId); if (!p) return; const x = e.clientX - p[0], y = e.clientY - p[1]; held.set(e.pointerId, [e.clientX, e.clientY]); if (held.size === 2) { const [a, b] = [...held.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom(gap / d); gap = d; return; } stage.view.yaw -= x * 0.008; stage.view.pitch = Math.min(1.2, Math.max(-0.25, stage.view.pitch + y * 0.005)); });
for (const n of ['pointerup', 'pointercancel']) view.addEventListener(n, (e) => { held.delete(e.pointerId); gap = 0; });
const zoom = (k) => { stage.view.reach = Math.min(9, Math.max(1.6, stage.view.reach * k)); }; view.addEventListener('wheel', (e) => { e.preventDefault(); zoom(Math.exp(e.deltaY * 0.001)); }, { passive: false });

const still = params.has('t'), num = (k, d) => (params.has(k) ? Number(params.get(k)) : d);
function shoot() { const t = num('t', 0), f = stage.who.face; stage.pose(params.get('pose') ?? 'stand'); stage.wind(num('wind', 1.4)); if (params.has('near')) stage.close(1); if (params.get('mood')) f.set(params.get('mood'), t - 5); f.talk(params.has('talk')); if (params.has('pin')) f.pin({ ...hold, ...Object.fromEntries(params.get('pin').split(',').map((s) => { const [k, v] = s.split(':'); return [k, Number(v)]; })) }); setDraw((s) => { stage.state.x = stage.state.z = 0; stage.state.face = 0; stage.state.phase = num('ph', 0.1) - 1; stage.view.yaw = num('yaw', 0.45); stage.view.pitch = num('pitch', 0.06); stage.view.reach = num('reach', 4.6); stage.still(s, { spin: num('spin', 0) }); }); renderAt(t); }
stage.resize(); await choose(id, { keepWeapon: !!kept('weaponId'), keepDye: !!kept('outfitDye') }); open(params.get('tab') ?? 'move'); if (!still) setPose('stand');
addEventListener('resize', () => { stage.resize(); if (still) renderAt(now); });
if (still) shoot(); else { setDraw((t) => { now = t; editor.frame(); stage.draw(t); }); play(0); }
window.__studio = { stage, editor, choose, open }; window.__ready = true;
