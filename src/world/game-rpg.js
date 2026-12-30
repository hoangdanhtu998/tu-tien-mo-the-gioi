// Real Xianxia Cultivation, Gathering, Alchemy (Luyện Đan), Bát Quái Mini-Map,
// Pentatonic Chime Audio, Floating +Tu Vi Popups & 3D Breakthrough Progression Loop.
// Deterministic single time `t`; persists progress in localStorage (`rpg_*`).
import { makeWardens } from './wardens.js';
import * as THREE from 'three';
import { getSites, riverX } from './terrain-height.js';
import { CULTIVATION_REALMS } from '../data/cultivation.js';
import { STAGES, getStage, formatTuVi, computeBackgroundMeditation, BASE_MEDITATION_PER_SEC } from '../data/stages.js';
import { makeSanctuary, SPIRIT_PLANTS, SPIRIT_CREATURES } from './sanctuary.js';
import { makeRetreats, BUILDINGS } from './retreats.js';
import { makeDaoMarket, MARKET_PILLS, MARKET_TREASURES, MARKET_WEAPONS } from './dao-market.js';
import { makeTribulation } from './tribulation.js';
import { SECTS } from '../data/sects.js';
import { PEOPLE } from '../player/person.js';

const PILL_RECIPES = [
  { id: 'tu-khi-dan',   name: 'Tụ Khí Đan',        herbs: 2, stones: 1, xp: 1800,  desc: 'Tăng ngay +1.800 Tu Vi & hồi đầy Linh Lực.' },
  { id: 'truc-co-dan',  name: 'Trúc Cơ Đan',       herbs: 3, stones: 2, xp: 5200,  desc: 'Tăng ngay +5.200 Tu Vi, trợ lực đột phá tiểu cảnh giới.' },
  { id: 'ket-dan-dich', name: 'Kết Đan Linh Dịch', herbs: 4, stones: 3, xp: 14000, desc: 'Tăng ngay +14.000 Tu Vi & hồi toàn bộ Sinh/Linh Lực.' },
];

const QUESTS = [
  { id: 'cast',      title: 'Nhập Môn Luyện Võ',     desc: 'Thi triển 3 chiêu thức (J K L U I O)', goal: 3, rewardXp: 80, rewardHerb: 2, rewardStone: 1 },
  { id: 'collect',   title: 'Hái Thảo & Nhặt Thạch', desc: 'Thu thập 2 Linh Thảo hoặc Linh Thạch trên bản đồ', goal: 2, rewardXp: 100, rewardHerb: 2, rewardStone: 1 },
  { id: 'alchemy',   title: 'Khai Lò Luyện Đan',     desc: 'Mở ⚗ Luyện Đan (phím B) luyện 1 viên đan dược', goal: 1, rewardXp: 120, rewardHerb: 1, rewardStone: 2 },
  { id: 'meditate',  title: 'Tọa Thiền Tụ Linh',     desc: 'Nhấn phím T ngồi thiền hấp thụ linh khí 4 giây', goal: 4, rewardXp: 140, rewardHerb: 2, rewardStone: 1 },
  { id: 'break',     title: 'Đột Phá Cảnh Giới',     desc: 'Tích đủ Tu Vi và bấm ⚡ Đột Phá lên bậc mới', goal: 1, rewardXp: 200, rewardHerb: 3, rewardStone: 3 },
];

// Subtle Pentatonic Xianxia Bell / Guqin Web Audio Synth (zero external files, fails silently if muted)
let audioCtx = null;
function playChime(notes = [523.25, 659.25, 783.99], vol = 0.08, dur = 0.45) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    const t0 = audioCtx.currentTime;
    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t0 + i * 0.07);
      gain.gain.setValueAtTime(0.0001, t0 + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + i * 0.07 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.07 + dur);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(t0 + i * 0.07);
      osc.stop(t0 + i * 0.07 + dur + 0.04);
    });
  } catch { /* audio blocked */ }
}

export function makeGameRpg({ scene, walk, low, personId, sectId, setRealm, toggleMeditate, isMeditating, onBreakthroughFx, onCycleSky, onEquipMount, onEquipWeapon, onChooseSect, say }) {
  const padsList = getSites().pads;
  const pads = Object.fromEntries(padsList.map((p) => [p.id, p]));
  const loadNum = (k, def) => { try { const v = Number(localStorage.getItem(k)); return Number.isFinite(v) ? v : def; } catch { return def; } };
  const save = (k, v) => { try { localStorage.setItem(k, String(v)); } catch { /* ignore */ } };

  const hasSavedStage = (() => { try { return localStorage.getItem('rpg_stage') !== null; } catch { return false; } })();
  const initStage = hasSavedStage
    ? Math.max(0, Math.min(STAGES.length - 1, loadNum('rpg_stage', 0) | 0))
    : (loadNum('rpg_realm', 0) > 0 ? Math.min(STAGES.length - 1, 1 + (loadNum('rpg_realm', 0) | 0) * 4) : 0);

  const st = {
    stage: initStage,
    realm: getStage(initStage).visualLevel,
    tuVi: loadNum('rpg_tuVi', 0),
    herbs: loadNum('rpg_herbs', 2),
    stones: loadNum('rpg_stones', 6),
    pills: {
      'tu-khi-dan': loadNum('rpg_pill_tu-khi-dan', 0),
      'truc-co-dan': loadNum('rpg_pill_truc-co-dan', 0),
      'ket-dan-dich': loadNum('rpg_pill_ket-dan-dich', 0),
    },
    hp: 100, maxHp: 100,
    mp: 40, maxMp: 40,
    qIdx: Math.min(QUESTS.length, loadNum('rpg_qIdx', 0)),
    qProg: loadNum('rpg_qProg', 0),
    lastT: -1,
    medAccum: 0,
    craftingId: null,
  };

  let retreats = null;
  function syncStatsForStage(idx) {
    st.stage = Math.max(0, Math.min(STAGES.length - 1, idx | 0));
    const sg = getStage(st.stage);
    st.realm = sg.visualLevel;
    setRealm(st.realm);
    save('rpg_stage', st.stage);
    save('rpg_realm', st.realm);
    const shieldMult = retreats ? retreats.getModifiers().hpShieldMult : 1.0;
    st.maxHp = Math.round(sg.maxHp * shieldMult);
    st.maxMp = sg.maxMp;
    st.hp = Math.min(st.maxHp, Math.max(st.hp, st.maxHp));
    st.mp = Math.min(st.maxMp, st.mp);
  }
  syncStatsForStage(st.stage);

  // --- 1. 16 Floating 3D Collectible Spirit Herbs & Spirit Stones ---
  const orbGroup = new THREE.Group();
  orbGroup.name = 'rpg-collectibles';
  scene.add(orbGroup);

  // Procedural carved-jade & faceted mineral bump texture for collectible crystals (zero smooth plastic!)
  const cBump = document.createElement('canvas'); cBump.width = cBump.height = 64;
  const cg = cBump.getContext('2d'), ci = cg.createImageData(64, 64);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
    const v = Math.max(0, Math.min(255, Math.round(128 + (Math.sin(x * 0.65 + Math.sin(y * 0.4) * 2.0) * Math.cos(y * 0.55) * 75))));
    const k = (y * 64 + x) * 4; ci.data[k] = ci.data[k + 1] = ci.data[k + 2] = v; ci.data[k + 3] = 255;
  }
  cg.putImageData(ci, 0, 0);
  const crysBump = new THREE.CanvasTexture(cBump); crysBump.wrapS = crysBump.wrapT = THREE.RepeatWrapping;

  // Natural rough-cut Nephrite Jade Ore & Warm Amber Spirit Herbs (ZERO cheap neon 3.2m laser cones!)
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#58665e', metalness: 0.12, roughness: 0.60, bumpMap: crysBump, bumpScale: 0.045, emissive: '#121a16', emissiveIntensity: 0.18 });
  const herbMat  = new THREE.MeshStandardMaterial({ color: '#8a7242', metalness: 0.10, roughness: 0.62, bumpMap: crysBump, bumpScale: 0.045, emissive: '#221808', emissiveIntensity: 0.18 });
  const ringMat  = new THREE.MeshBasicMaterial({ color: '#e6d4a4', transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });

  const SPOTS = [
    ['square', -5.5, 6.2, 'Tiên Thảo Sơ Cấp', 40, 'herb'],
    ['square', 7.2, 2.2, 'Linh Thạch Thanh Ngọc', 50, 'stone'],
    ['square', -7.2, -4.2, 'Tiên Thảo Sơ Cấp', 40, 'herb'],
    ['herbs', -2.5, 4.8, 'Bách Niên Linh Chi', 55, 'herb'],
    ['herbs', 4.8, -1.2, 'Cửu Diệp Tiên Thảo', 60, 'herb'],
    ['herbs', -6.2, -3.8, 'Bách Niên Linh Chi', 55, 'herb'],
    ['array', 5.2, 5.2, 'Tụ Linh Tinh Thạch', 70, 'stone'],
    ['array', -5.2, -5.2, 'Tụ Linh Tinh Thạch', 70, 'stone'],
    ['landing', -8.0, 2.8, 'Thủy Linh Thảo', 50, 'herb'],
    ['landing', -3.2, -3.4, 'Thủy Linh Châu', 60, 'stone'],
    ['pavilion', -2.8, -2.5, 'Vọng Sơn Linh Thảo', 60, 'herb'],
    ['pavilion', 3.4, 2.6, 'Vọng Sơn Đạo Tinh', 70, 'stone'],
    ['gate', -5.5, 4.0, 'Sơn Môn Kiếm Tinh', 80, 'stone'],
    ['gate', 5.5, 4.0, 'Sơn Môn Tiên Thảo', 65, 'herb'],
    ['cave', 6.8, -1.6, 'Thái Cổ Đạo Ngọc', 90, 'stone'],
    ['cave', -4.8, 5.2, 'Thái Cổ Linh Chi', 75, 'herb'],
  ];

  const orbs = [];
  for (let i = 0; i < SPOTS.length; i++) {
    const [padId, ox, oz, label, xp, kind] = SPOTS[i];
    const pad = pads[padId];
    if (!pad) continue;
    const g = new THREE.Group();
    const crystal = new THREE.Mesh(new THREE.DodecahedronGeometry(0.20, 0), kind === 'herb' ? herbMat : stoneMat);
    crystal.scale.set(0.92, 1.32, 0.86);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.015, 6, 20), ringMat);
    halo.rotation.x = Math.PI / 2;
    g.add(crystal, halo);
    const wx = pad.x + ox, wy = pad.y + 0.52, wz = pad.z + oz;
    g.position.set(wx, wy, wz);
    orbGroup.add(g);
    orbs.push({ g, crystal, halo, x: wx, y: wy, z: wz, label, xp, kind, collectedAt: -999, phase: i * 1.13 });
  }

  // --- 2. Xianxia RPG HUD + Bát Quái Mini-Map + Floating Popups + Đan Lô Modal ---
  const style = document.createElement('style');
  style.textContent = `
    @media(max-width:1060px), (max-height:585px){
      body .hud .top { gap:3px; top:6px; left:7px; }
      body .hud .top button { min-height:26px; padding:4px 7px; font-size:11px; }
      body .rpg-card { left:7px; bottom:7px; width:204px; padding:6px; }
      body .rpg-card button { padding:4px 5px; font-size:10px; }
      body .rpg-quest { display:none; }
      body .rpg-banner { top:10px; max-width:46vw; }
      body .rpg-banner h3 { font-size:14px; }
      body .rpg-banner p { font-size:10px; }
      .world-combos button span { display:none; }
      body .world-combos { gap:3px!important; }
      body .world-combos button { min-width:34px; }
      body #warden { top:20%!important; font-size:11px!important; }
    }
    @media(max-width:690px){
      body .world-combos { bottom:8px!important; }
      body .rpg-card { bottom:52px; }
      body .rpg-banner { display:none; }
      body #warden { top:8px!important; left:auto!important; right:6px; transform:none!important; white-space:normal!important; max-width:44vw; }
    }
    @media(max-height:410px){
      body .hud .top { flex-flow:row wrap; max-width:66vw; }
      body .rpg-head,body .rpg-mats,body .rpg-banner { display:none; }
      body .rpg-card { bottom:6px; }
      body .world-combos { left:63%!important; bottom:10px!important; }
    }
    .rpg-card { position:fixed; left:14px; bottom:max(14px,env(safe-area-inset-bottom)); z-index:16; width:284px;
      background:rgba(13,18,27,.86); border:1px solid rgba(226,201,143,.45); border-radius:8px; padding:10px 12px;
      color:#f1ece0; font:12.5px/1.35 system-ui,"Segoe UI",sans-serif; backdrop-filter:blur(8px); box-shadow:0 8px 26px rgba(0,0,0,.45); }
    .rpg-head { display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; gap:6px; }
    .rpg-name { font-weight:700; color:#f4d68c; font-size:13.5px; }
    .rpg-realm { font-size:11px; padding:2px 7px; border-radius:99px; background:rgba(226,201,143,.16); border:1px solid rgba(226,201,143,.4); color:#ffe49c; white-space:nowrap; }
    .rpg-bar { position:relative; height:14px; background:rgba(255,255,255,.08); border-radius:99px; overflow:hidden; margin:4px 0; border:1px solid rgba(255,255,255,.1); }
    .rpg-bar i { position:absolute; inset:0 auto 0 0; border-radius:99px; transition:width .25s ease; }
    .rpg-bar span { position:relative; z-index:1; display:flex; justify-content:space-between; padding:0 7px; font-size:10.5px; font-weight:600; line-height:13px; text-shadow:0 1px 2px #000; }
    .rpg-hp i { background:linear-gradient(90deg,#9c2224,#d9483b); }
    .rpg-mp i { background:linear-gradient(90deg,#245c8a,#4aa6dc); }
    .rpg-xp i { background:linear-gradient(90deg,#9a7224,#f2cb68); }
    .rpg-mats { display:flex; gap:10px; font-size:11.5px; margin:6px 0; color:#d8e2ee; }
    .rpg-foot { display:flex; flex-wrap:wrap; gap:5px; }
    .rpg-btn { background:rgba(28,36,52,.92); color:#f1ece0; border:1px solid rgba(226,201,143,.45); border-radius:5px; padding:5px 8px; font:600 11.5px system-ui,sans-serif; cursor:pointer; }
    .rpg-btn:hover { background:rgba(226,201,143,.22); }
    .rpg-btn:disabled { opacity:.45; cursor:not-allowed; }
    .rpg-btn.break { background:linear-gradient(135deg,#e2b24a,#ffdf86); color:#18140c; border-color:#fff2c2; animation:rpgPulse 1.4s infinite; }
    @keyframes rpgPulse { 0%,100%{box-shadow:0 0 0 0 rgba(244,214,140,.55)} 50%{box-shadow:0 0 14px 3px rgba(244,214,140,.85)} }

    .rpg-right-col { position:fixed; right:14px; top:14px; z-index:16; display:flex; flex-direction:column; align-items:flex-end; gap:10px; pointer-events:none; }
    .rpg-minimap { width:132px; height:132px; border-radius:50%; background:rgba(12,17,26,.82); border:1.5px solid rgba(226,201,143,.58);
      box-shadow:0 6px 24px rgba(0,0,0,.5), inset 0 0 18px rgba(226,201,143,.14); position:relative; overflow:hidden; pointer-events:auto; }
    .rpg-minimap canvas { width:100%; height:100%; display:block; }
    .rpg-minimap-lbl { position:absolute; bottom:4px; left:50%; transform:translateX(-50%); font:600 9.5px system-ui,sans-serif; color:#f4d68c; letter-spacing:.08em; text-shadow:0 1px 3px #000; pointer-events:none; }

    .rpg-quest { width:266px; background:rgba(13,18,27,.82); border:1px solid rgba(226,201,143,.38); border-radius:8px; padding:10px 12px;
      color:#f1ece0; font:12.5px/1.38 system-ui,"Segoe UI",sans-serif; backdrop-filter:blur(8px); pointer-events:auto; }
    .rpg-quest h4 { font-size:12px; text-transform:uppercase; letter-spacing:.06em; color:#e2c98f; margin-bottom:4px; }
    .rpg-quest .qt { font-weight:700; color:#fff; font-size:13.5px; }
    .rpg-quest .qd { color:#bcc6d6; font-size:12px; margin:2px 0 6px; }
    .rpg-quest .qp { display:flex; justify-content:space-between; font-size:11.5px; color:#8ef0d2; font-weight:600; }
    .sky-riding .rpg-keys-hint,.sky-riding .rpg-quest { display:none; }
    @media(max-width:1280px){.rpg-keys-hint { display:none; }}
    .rpg-keys-hint { position:fixed; right:14px; bottom:max(60px,calc(env(safe-area-inset-bottom) + 46px)); z-index:15;
      background:rgba(13,18,27,.68); border:1px solid rgba(226,201,143,.25); border-radius:6px; padding:5px 10px;
      color:#cfd7e3; font:11px/1.4 system-ui,sans-serif; pointer-events:none; }

    .rpg-toasts { position:fixed; left:50%; top:18px; transform:translateX(-50%); z-index:25; display:flex; flex-direction:column; align-items:center; gap:5px; pointer-events:none; }
    .rpg-toast { background:linear-gradient(135deg,rgba(24,20,16,.92),rgba(14,20,30,.92)); border:1px solid rgba(244,214,140,.65); border-radius:999px;
      padding:6px 16px; color:#ffe9b0; font:600 13px system-ui,sans-serif; box-shadow:0 6px 20px rgba(0,0,0,.45); animation:rpgToastIn .22s ease; }
    @keyframes rpgToastIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:none} }

    .rpg-banner { position:fixed; left:50%; top:76px; transform:translateX(-50%); z-index:22; text-align:center; pointer-events:none;
      opacity:0; transition:opacity .55s ease, transform .55s ease; }
    .rpg-banner.show { opacity:1; transform:translateX(-50%) translateY(0); }
    .rpg-banner h3 { margin:0; font:700 20px/1.2 "Noto Serif",Georgia,serif; letter-spacing:.14em; color:#fae09e;
      text-shadow:0 2px 14px rgba(0,0,0,.85), 0 0 22px rgba(244,196,90,.42); }
    .rpg-banner p { margin:4px 0 0; font:500 12.5px/1.3 system-ui,sans-serif; color:#e6dfd0; letter-spacing:.06em; text-shadow:0 1px 6px rgba(0,0,0,.9); }
    .rpg-banner i { display:block; width:168px; height:1px; margin:6px auto 0; background:linear-gradient(90deg,transparent,rgba(244,214,140,.85),transparent); }

    .rpg-combo { position:fixed; right:18px; bottom:112px; z-index:20; pointer-events:none; text-align:right; opacity:0; transform:scale(.88); transition:opacity .2s, transform .18s; }
    .rpg-combo.on { opacity:1; transform:scale(1); }
    .rpg-combo b { display:block; font:800 26px/1 "Noto Serif",Georgia,serif; color:#ffdf86; text-shadow:0 2px 12px rgba(0,0,0,.9), 0 0 18px rgba(242,184,70,.55); }
    .rpg-combo span { font:600 11px system-ui,sans-serif; color:#dce6f4; letter-spacing:.12em; text-transform:uppercase; text-shadow:0 1px 4px #000; }

    .rpg-modal { position:fixed; inset:0; z-index:30; display:flex; align-items:center; justify-content:center; background:rgba(6,9,14,.62); backdrop-filter:blur(4px); }
    .rpg-modal[hidden] { display:none; }
    .rpg-box { width:min(460px,92vw); background:#121824; border:1px solid rgba(226,201,143,.55); border-radius:10px; padding:16px; color:#f1ece0; font:13px/1.4 system-ui,sans-serif; box-shadow:0 16px 48px rgba(0,0,0,.65); }
    .rpg-box-head { display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; border-bottom:1px solid rgba(226,201,143,.2); padding-bottom:8px; }
    .rpg-box-head h3 { color:#f4d68c; font-size:16px; }
    .pill-row { display:grid; grid-template-columns:1fr auto; gap:8px; align-items:center; background:rgba(24,32,46,.85); border:1px solid rgba(226,201,143,.18); border-radius:7px; padding:10px; margin-bottom:8px; }
    .pill-row h4 { color:#ffe49c; font-size:13.5px; margin-bottom:2px; }
    .pill-row p { font-size:11.5px; color:#b4c0d2; }
    .pill-acts { display:flex; gap:5px; }
    .hud .say { bottom:116px !important; } /* Lift legacy toast cleanly above J K L U I O combo dock! */
    @media (max-width:720px) { .rpg-right-col, .rpg-keys-hint { display:none; } .rpg-card { width:236px; } }
  `;
  document.head.append(style);

  const personLabel = (PEOPLE.find(([id]) => id === personId)?.[1] || personId).split('·')[0].trim();
  const sectLabel = SECTS.find((s) => s.id === sectId)?.name || 'Tu Tiên';

  const toastWrap = document.createElement('div');
  toastWrap.className = 'rpg-toasts';
  document.body.append(toastWrap);
  function showToast(msg) {
    const el = document.createElement('div');
    el.className = 'rpg-toast';
    el.textContent = msg;
    toastWrap.append(el);
    setTimeout(() => el.remove(), 3400);
  }

  const card = document.createElement('div');
  card.className = 'rpg-card';
  card.innerHTML = `
    <div class="rpg-head">
      <div><div class="rpg-name">${personLabel}</div><div style="font-size:11px;color:#aeb9ca">${sectLabel}</div></div>
      <span class="rpg-realm" id="rpg-realm"></span>
    </div>
    <div class="rpg-bar rpg-hp"><i id="rpg-hp-i"></i><span><b>Sinh Lực</b><em id="rpg-hp-t"></em></span></div>
    <div class="rpg-bar rpg-mp"><i id="rpg-mp-i"></i><span><b>Linh Lực</b><em id="rpg-mp-t"></em></span></div>
    <div class="rpg-bar rpg-xp"><i id="rpg-xp-i"></i><span><b>Tu Vi</b><em id="rpg-xp-t"></em></span></div>
    <div class="rpg-mats"><span id="rpg-herb">🌿 0 Linh Thảo</span><span id="rpg-stone">◈ 0 Linh Thạch</span></div>
    <div class="rpg-foot">
      <button class="rpg-btn" id="rpg-med" type="button">🧘 Thiền (T)</button>
      <button class="rpg-btn" id="rpg-alch" type="button">⚗ Luyện Đan (B)</button>
      <button class="rpg-btn" id="rpg-estate" type="button">🏡 Tiên Phủ (M)</button>
      <button class="rpg-btn" id="rpg-sky" type="button">☀ Trời Quang</button>
      <button class="rpg-btn" id="rpg-qpill" type="button" hidden>💊 Uống (Q)</button>
      <button class="rpg-btn break" id="rpg-trib" type="button">⚡ Độ Kiếp</button>
      <button class="rpg-btn break" id="rpg-join" type="button" hidden>✦ Nhập Môn</button>
      <button class="rpg-btn break" id="rpg-break" type="button" hidden>⚡ Đột Phá</button>
    </div>`;
  document.body.append(card);

  // Cinematic Genshin/Wuxia Landmark Arrival Banner + Open-World Combo Counter
  const LANDMARK_POETRY = {
    square:   ['✦ SÂN LÀNG · MẶC VÂN CÁC ✦',    'Hồng đăng rợp bóng · Đào hoa phiêu linh'],
    tea:      ['✦ QUÁN TRÀ · THANH PHONG HIÊN ✦', 'Hương trà nghi ngút · Luận đạo giang hồ'],
    landing:  ['✦ BẾN ĐÒ · BÍCH BA ĐÀM ✦',       'Thuyền nan gác bến · Thác đổ mây vờn'],
    herbs:    ['✦ VƯỜN LINH DƯỢC · BÁCH THẢO ✦',  'Linh khí tụ thảo · Đan hương thoang thoảng'],
    array:    ['✦ TRẬN TỤ LINH · BÁT QUÁI ĐÀI ✦', 'Tụ linh tốc độ 3× · Thiên địa cộng hưởng'],
    cave:     ['✦ ĐỘNG PHỦ · THÁI CỔ BÍ CẢNH ✦',  'Tĩnh tọa bế quan · Tụ linh tốc độ 2.5×'],
    pavilion: ['✦ ĐÌNH NGẮM CẢNH · VỌNG SƠN ✦',   'Đứng cao trông xa · Sơn hà thu trọn'],
    gate:     ['✦ CỔNG SƠN MÔN · VÂN ĐỈNH ✦',     'Tiên môn khai mở · Vạn kiếm quy tông'],
  };
  const bannerEl = document.createElement('div');
  bannerEl.className = 'rpg-banner';
  bannerEl.innerHTML = '<h3></h3><i></i><p></p>';
  document.body.append(bannerEl);
  let bannerTimer = null, lastZoneId = '';
  function showLandmarkBanner(id) {
    const info = LANDMARK_POETRY[id];
    if (!info || id === lastZoneId) return;
    lastZoneId = id;
    bannerEl.querySelector('h3').textContent = info[0];
    bannerEl.querySelector('p').textContent = info[1];
    bannerEl.classList.add('show');
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => bannerEl.classList.remove('show'), 3200);
  }

  const comboEl = document.createElement('div');
  comboEl.className = 'rpg-combo';
  comboEl.innerHTML = '<b>×1</b><span>✦ Liên Kích</span>';
  document.body.append(comboEl);
  let comboCount = 0, lastCastT = -99, comboTimer = null;

  const SKY_MODES = [
    { id: 'day',    label: '☀ Trời Quang' },
    { id: 'sunset', label: '🌇 Hoàng Hôn' },
    { id: 'night',  label: '🌙 Đêm Trăng' },
    { id: 'rain',   label: '🌧 Mưa Bụi' },
  ];
  let skyIdx = 0;
  const btnSky = card.querySelector('#rpg-sky');
  btnSky.onclick = () => {
    skyIdx = (skyIdx + 1) % SKY_MODES.length;
    const m = SKY_MODES[skyIdx];
    btnSky.textContent = m.label;
    onCycleSky?.(m.id);
    showToast(`✦ Thiên tượng chuyển: ${m.label}`);
  };

  // Right column: Bát Quái Mini-Map + Main Quest Tracker
  const rightCol = document.createElement('div');
  rightCol.className = 'rpg-right-col';
  const mmWrap = document.createElement('div');
  mmWrap.className = 'rpg-minimap';
  const mmCanvas = document.createElement('canvas');
  mmCanvas.width = mmCanvas.height = 132;
  const mmCtx = mmCanvas.getContext('2d');
  mmWrap.append(mmCanvas);
  const mmLbl = document.createElement('div');
  mmLbl.className = 'rpg-minimap-lbl';
  mmLbl.textContent = 'LA BÀN';
  mmWrap.append(mmLbl);
  const questBox = document.createElement('div');
  questBox.className = 'rpg-quest';
  rightCol.append(mmWrap, questBox);
  document.body.append(rightCol);

  const hint = document.createElement('div');
  hint.className = 'rpg-keys-hint';
  hint.innerHTML = '<b style="color:#f4d68c">WASD</b> Di chuyển · <b style="color:#f4d68c">Shift</b> Khinh công · <b style="color:#f4d68c">T</b> Thiền · <b style="color:#f4d68c">B</b> Luyện Đan · <b style="color:#f4d68c">Q</b> Uống Đan';
  document.body.append(hint);

  // Alchemy & Bag Modal
  const modal = document.createElement('div');
  modal.className = 'rpg-modal';
  modal.hidden = true;
  modal.innerHTML = `
    <div class="rpg-box">
      <div class="rpg-box-head">
        <h3>⚗ Đan Lô Tu Luyện & Túi Đan Dược</h3>
        <button class="rpg-btn" id="rpg-mclose" type="button">✕ Đóng</button>
      </div>
      <div id="rpg-mstats" style="margin-bottom:10px;color:#8ef0d2;font-size:12.5px"></div>
      <div id="rpg-mlist"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;padding-top:8px;border-top:1px solid rgba(255,255,255,.1)">
        <span style="font-size:11.5px;color:#9aa6b8">Xem La Bàn góc phải để tìm 🌿 Linh Thảo & ◈ Linh Thạch!</span>
        <button class="rpg-btn" id="rpg-reset" type="button" style="border-color:rgba(220,90,90,.5);color:#f4a2a2">Tu luyện lại từ đầu</button>
      </div>
    </div>`;
  document.body.append(modal);

  const elRealm = card.querySelector('#rpg-realm');
  const elHpI = card.querySelector('#rpg-hp-i'), elHpT = card.querySelector('#rpg-hp-t');
  const elMpI = card.querySelector('#rpg-mp-i'), elMpT = card.querySelector('#rpg-mp-t');
  const elXpI = card.querySelector('#rpg-xp-i'), elXpT = card.querySelector('#rpg-xp-t');
  const elHerb = card.querySelector('#rpg-herb'), elStone = card.querySelector('#rpg-stone');
  const btnMed = card.querySelector('#rpg-med'), btnAlch = card.querySelector('#rpg-alch'), btnEstate = card.querySelector('#rpg-estate'), btnQPill = card.querySelector('#rpg-qpill'), btnJoin = card.querySelector('#rpg-join'), btnBreak = card.querySelector('#rpg-break');
  const mStats = modal.querySelector('#rpg-mstats'), mList = modal.querySelector('#rpg-mlist');

  // Initialize Linh Viên, 6 Công Trình / Trận Pháp / Hồn Ngục & Thương Hội
  const sanctuary = makeSanctuary({ scene, pads, onToast: showToast });
  retreats = makeRetreats({ scene, pads, onToast: showToast });
  const daoMarket = makeDaoMarket({ onToast: showToast, onEquipMount, onEquipWeapon });
  syncStatsForStage(st.stage);

  const spendStones = (cost) => {
    if (st.stones < cost) return false;
    st.stones -= cost;
    save('rpg_stones', st.stones);
    renderUI();
    return true;
  };

  // --- Background / Offline Meditation Calculation (visibilitychange + reload!) ---
  function currentMedRate() {
    const mods = retreats.getModifiers();
    const cBonus = sanctuary.getCreatureBonuses().tuViPerSec;
    return BASE_MEDITATION_PER_SEC * mods.meditationMult + cBonus;
  }
  function applyBackgroundMeditation() {
    if (st.stage === 0) return; // Phàm Nhân must Nhập Môn first
    const lastTs = loadNum('rpg_med_ts', 0);
    const nowTs = Date.now();
    const mods = retreats.getModifiers();
    const gain = computeBackgroundMeditation(lastTs, nowTs, currentMedRate(), mods.offlineMaxHours);
    save('rpg_med_ts', nowTs);
    if (gain.tuVi > 0 && gain.seconds >= 5) {
      st.tuVi += gain.tuVi;
      save('rpg_tuVi', Math.floor(st.tuVi));
      showToast(`🧘 Tọa thiền nền (${gain.seconds}s): +${formatTuVi(gain.tuVi)} Tu Vi!`);
      renderUI();
    }
  }
  applyBackgroundMeditation();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') save('rpg_med_ts', Date.now());
    else applyBackgroundMeditation();
  });
  addEventListener('pagehide', () => save('rpg_med_ts', Date.now()));

  // --- Unified 4-Tab Tiên Phủ Modal (Linh Viên · Công Trình & Trận Pháp · Hồn Ngục · Thương Hội) ---
  const estateModal = document.createElement('div');
  estateModal.className = 'rpg-modal';
  estateModal.hidden = true;
  document.body.append(estateModal);
  let estateTab = 'garden', selectedSeed = SPIRIT_PLANTS[0].id;

  function renderEstateModal() {
    if (estateModal.hidden) return;
    const mods = retreats.getModifiers();
    const rSt = retreats.getState();
    const sSt = sanctuary.getState();
    estateModal.innerHTML = `
      <div class="rpg-box" style="width:min(660px,95vw);max-height:86vh;overflow:auto">
        <div class="rpg-box-head">
          <h3>🏡 Tiên Phủ Tu Luyện · ◈ ${st.stones} Linh Thạch · 🌿 ${st.herbs} Thảo · 💎 ${rSt.soulEssence} Hồn Tinh</h3>
          <button class="rpg-btn" id="es-close" type="button">✕ Đóng</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px">
          <button class="rpg-btn ${estateTab === 'garden' ? 'break' : ''}" style="animation:none" data-tab="garden">🌱 Linh Viên (6 cây · 6 linh vật)</button>
          <button class="rpg-btn ${estateTab === 'build' ? 'break' : ''}" style="animation:none" data-tab="build">⛰️ 6 Công Trình & 3 Trận Pháp</button>
          <button class="rpg-btn ${estateTab === 'prison' ? 'break' : ''}" style="animation:none" data-tab="prison">⛓️ Hồn Ngục (${rSt.souls.length})</button>
          <button class="rpg-btn ${estateTab === 'market' ? 'break' : ''}" style="animation:none" data-tab="market">🏮 Thương Hội</button>
        </div>
        <div id="es-body"></div>
      </div>`;
    estateModal.querySelector('#es-close').onclick = () => { estateModal.hidden = true; };
    estateModal.querySelectorAll('[data-tab]').forEach((b) => {
      b.onclick = () => { estateTab = b.dataset.tab; renderEstateModal(); };
    });
    const body = estateModal.querySelector('#es-body');

    if (estateTab === 'garden') {
      const seedBar = document.createElement('div');
      seedBar.style.cssText = 'display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px';
      for (const pl of SPIRIT_PLANTS) {
        const sb = document.createElement('button');
        sb.type = 'button';
        sb.className = 'rpg-btn';
        sb.style.borderColor = selectedSeed === pl.id ? '#ffdf86' : 'rgba(226,201,143,.28)';
        sb.textContent = `${pl.name} (${pl.seedCost}◈)`;
        sb.onclick = () => { selectedSeed = pl.id; renderEstateModal(); };
        seedBar.append(sb);
      }
      const plotsGrid = document.createElement('div');
      plotsGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(185px,1fr));gap:8px;margin-bottom:14px';
      for (let i = 0; i < 6; i++) {
        const info = sanctuary.plotProgress(i, mods.growSpeedMult);
        const cardEl = document.createElement('div');
        cardEl.className = 'pill-row';
        cardEl.style.display = 'block';
        cardEl.innerHTML = info.state === 'empty'
          ? `<h4>Ô đất #${i + 1} · Trống</h4><p>Chọn hạt giống phía trên để gieo.</p><button class="rpg-btn" style="margin-top:6px" type="button">🌱 Gieo hạt</button>`
          : info.state === 'ready'
            ? `<h4 style="color:#8ef0d2">Ô #${i + 1} · ${info.plant.name} (Chín!)</h4><p>+${info.plant.herbs} Thảo · +${info.plant.tuVi} Tu Vi</p><button class="rpg-btn break" style="animation:none;margin-top:6px" type="button">✨ Thu hoạch</button>`
            : `<h4>Ô #${i + 1} · ${info.plant.name}</h4><p>Đang lớn: ${Math.round(info.pct * 100)}% (còn ${info.remainSec}s)</p>`;
        const btn = cardEl.querySelector('button');
        if (btn) {
          btn.onclick = () => {
            if (info.state === 'empty') sanctuary.plantSeed(i, selectedSeed, spendStones);
            else {
              const res = sanctuary.harvestPlot(i, mods.growSpeedMult, mods.rareDropMult);
              if (res) {
                st.herbs += res.herbs; st.stones += res.stones; st.tuVi += res.tuVi;
                save('rpg_herbs', st.herbs); save('rpg_stones', st.stones); save('rpg_tuVi', Math.floor(st.tuVi));
                renderUI();
              }
            }
            renderEstateModal();
          };
        }
        plotsGrid.append(cardEl);
      }
      const cTitle = document.createElement('div');
      cTitle.style.cssText = 'color:#f4d68c;font-weight:700;margin-bottom:6px';
      cTitle.textContent = `🦋 6 Sinh Vật Linh Viên (${sSt.creatures.length}/6 · Tốc độ phụ trợ +${sanctuary.getCreatureBonuses().tuViPerSec.toFixed(1)} Tu Vi/s)`;
      const cGrid = document.createElement('div');
      cGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:8px';
      for (const cr of SPIRIT_CREATURES) {
        const has = sSt.creatures.includes(cr.id);
        const row = document.createElement('div');
        row.className = 'pill-row';
        row.innerHTML = `<div><h4>${cr.name} ${has ? '<span style="color:#8ef0d2">(Đã nuôi)</span>' : ''}</h4><p>${cr.desc}</p></div>
          <div class="pill-acts"><button class="rpg-btn" ${has ? 'disabled' : ''}>${has ? '✓ Đang nuôi' : `Nuôi (${cr.cost}◈)`}</button></div>`;
        row.querySelector('button').onclick = () => { sanctuary.adoptCreature(cr.id, spendStones); renderEstateModal(); };
        cGrid.append(row);
      }
      body.append(seedBar, plotsGrid, cTitle, cGrid);
    } else if (estateTab === 'build') {
      for (const b of BUILDINGS) {
        const lv = retreats.lvOf(b.id);
        const cost = retreats.upgradeCost(b.id);
        const row = document.createElement('div');
        row.className = 'pill-row';
        row.innerHTML = `
          <div>
            <h4>${b.icon} ${b.name} <span style="color:#8ef0d2">(Cấp ${lv}/${b.maxLv})</span></h4>
            <p>${b.desc}</p>
            <p style="color:#f4d68c;margin-top:3px">Hiệu lực: ${b.effectText(lv)}</p>
          </div>
          <div class="pill-acts"><button class="rpg-btn" ${lv >= b.maxLv ? 'disabled' : ''}>${lv >= b.maxLv ? 'Tối đa' : `Nâng (${cost}◈)`}</button></div>`;
        row.querySelector('button').onclick = () => {
          if (retreats.upgrade(b.id, spendStones)) { syncStatsForStage(st.stage); renderUI(); }
          renderEstateModal();
        };
        body.append(row);
      }
    } else if (estateTab === 'prison') {
      const hLv = retreats.lvOf('hon-nguc');
      const info = document.createElement('div');
      info.className = 'pill-row';
      info.innerHTML = `
        <div>
          <h4>⛓️ Hồn Ngục Cấp ${hLv} · Đang giam: ${rSt.souls.length} tàn hồn · Hồn Tinh: ${rSt.soulEssence}</h4>
          <p>${hLv ? 'Hạ Hộ Pháp trên bản đồ hoặc để Hộ Phủ Trận đẩy lùi Yêu Thú để bắt tàn hồn vào Hồn Ngục.' : 'Hãy xây Hồn Ngục trong tab Công Trình để bắt & luyện tàn hồn Yêu Thú!'}</p>
        </div>
        <div class="pill-acts"><button class="rpg-btn break" style="animation:none" id="es-refine" ${!rSt.souls.length ? 'disabled' : ''}>🔥 Luyện Hồn Ngay</button></div>`;
      info.querySelector('#es-refine').onclick = () => {
        const res = retreats.refineAllSouls();
        if (res) { st.tuVi += res.tuVi; save('rpg_tuVi', Math.floor(st.tuVi)); renderUI(); }
        renderEstateModal();
      };
      body.append(info);
      for (const s of rSt.souls) {
        const row = document.createElement('div');
        row.className = 'pill-row';
        row.innerHTML = `<div><h4>👻 ${s.name}</h4><p>Lực hồn ×${(s.power || 1).toFixed(1)} · Đang tự động rút Tu Vi...</p></div>`;
        body.append(row);
      }
    } else if (estateTab === 'market') {
      const sellRow = document.createElement('div');
      sellRow.className = 'pill-row';
      sellRow.innerHTML = `
        <div><h4>💰 Giao Thương Thu Mua</h4><p>Bán Linh Thảo dư (2 Thảo → 1 Linh Thạch) hoặc Hồn Tinh (1 Hồn Tinh → 3 Linh Thạch).</p></div>
        <div class="pill-acts">
          <button class="rpg-btn" id="mk-sell-h" ${st.herbs < 2 ? 'disabled' : ''}>Bán 2 Thảo (+1◈)</button>
          <button class="rpg-btn" id="mk-sell-s" ${rSt.soulEssence < 1 ? 'disabled' : ''}>Bán 1 Hồn Tinh (+3◈)</button>
        </div>`;
      sellRow.querySelector('#mk-sell-h').onclick = () => {
        if (st.herbs < 2) return;
        st.herbs -= 2; st.stones += 1; save('rpg_herbs', st.herbs); save('rpg_stones', st.stones);
        showToast('💰 Bán 2 Linh Thảo nhận +1 Linh Thạch!'); renderUI(); renderEstateModal();
      };
      sellRow.querySelector('#mk-sell-s').onclick = () => {
        if (!retreats.spendEssence(1)) return;
        st.stones += 3; save('rpg_stones', st.stones);
        showToast('💰 Bán 1 Hồn Tinh nhận +3 Linh Thạch!'); renderUI(); renderEstateModal();
      };
      body.append(sellRow);

      for (const p of MARKET_PILLS) {
        const row = document.createElement('div');
        row.className = 'pill-row';
        row.innerHTML = `<div><h4>🩸 ${p.name}</h4><p>${p.desc}</p></div>
          <div class="pill-acts"><button class="rpg-btn break" style="animation:none">Mua (${p.cost}◈)</button></div>`;
        row.querySelector('button').onclick = () => {
          daoMarket.buyPill(p.id, spendStones, (xp) => {
            st.tuVi += xp; st.hp = st.maxHp; st.mp = st.maxMp;
            save('rpg_tuVi', Math.floor(st.tuVi)); renderUI();
          });
          renderEstateModal();
        };
        body.append(row);
      }

      const owned = daoMarket.getOwned();
      for (const t of MARKET_TREASURES) {
        const has = owned.treasures.includes(t.id);
        const row = document.createElement('div');
        row.className = 'pill-row';
        row.innerHTML = `<div><h4>${t.kind === 'thu-cuoi' ? '🐉' : '✨'} ${t.name}</h4><p>${t.desc}</p></div>
          <div class="pill-acts"><button class="rpg-btn">${has ? 'Triệu hồi' : `Mua (${t.cost}◈)`}</button></div>`;
        row.querySelector('button').onclick = () => { daoMarket.buyTreasure(t.id, spendStones); renderEstateModal(); };
        body.append(row);
      }
      for (const w of MARKET_WEAPONS) {
        const has = owned.weapons.includes(w.id);
        const row = document.createElement('div');
        row.className = 'pill-row';
        row.innerHTML = `<div><h4>⚔ ${w.name}</h4><p>${w.desc}</p></div>
          <div class="pill-acts"><button class="rpg-btn">${has ? 'Trang bị' : `Mua (${w.cost}◈)`}</button></div>`;
        row.querySelector('button').onclick = () => { daoMarket.buyWeapon(w.id, spendStones); renderEstateModal(); };
        body.append(row);
      }
    }
  }
  estateModal.onclick = (e) => { if (e.target === estateModal) estateModal.hidden = true; };

  // --- Sect Initiation Modal (Phàm Nhân -> Nhập Môn -> Luyện Khí Sơ kỳ) ---
  const sectModal = document.createElement('div');
  sectModal.className = 'rpg-modal';
  sectModal.hidden = true;
  document.body.append(sectModal);
  function openSectInitiation() {
    sectModal.hidden = false;
    sectModal.innerHTML = `
      <div class="rpg-box" style="width:min(560px,94vw);max-height:84vh;overflow:auto">
        <div class="rpg-box-head">
          <h3>✦ Nhập Môn Thức Tỉnh Linh Căn</h3>
          <button class="rpg-btn" id="sm-close" type="button">✕ Đóng</button>
        </div>
        <p style="font-size:12.5px;color:#c2cde0;margin:0 0 10px">Bạn hiện là <b>Phàm Nhân</b> chưa có linh căn. Chọn một trong 14 Môn Phái bên dưới để bái sư nhập môn, thức tỉnh linh căn và bước vào <b>Luyện Khí Sơ kỳ</b>!</p>
        <div id="sm-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px"></div>
      </div>`;
    sectModal.querySelector('#sm-close').onclick = () => { sectModal.hidden = true; };
    const g = sectModal.querySelector('#sm-grid');
    for (const s of SECTS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'rpg-btn';
      b.style.cssText = 'text-align:left;padding:9px 11px';
      b.innerHTML = `<div style="font-weight:700;color:#ffe6a2">${s.name}</div><div style="font-size:11px;color:#aeb9ca;margin-top:2px">${s.tag || s.desc || 'Tông môn chính đạo / ma đạo thượng cổ'}</div>`;
      b.onclick = () => {
        sectModal.hidden = true;
        if (st.stage === 0) syncStatsForStage(1);
        save('rpg_med_ts', Date.now());
        playChime([392.0, 523.25, 659.25, 783.99, 1046.5], 0.10, 0.85);
        onBreakthroughFx?.();
        showToast(`✦ Nhập môn [${s.name}] thành công! Bước vào Luyện Khí Sơ kỳ!`);
        onChooseSect?.(s.id);
        renderUI();
      };
      g.append(b);
    }
  }
  sectModal.onclick = (e) => { if (e.target === sectModal) sectModal.hidden = true; };

  function totalPills() {
    return PILL_RECIPES.reduce((s, r) => s + (st.pills[r.id] || 0), 0);
  }

  function drinkBestPill() {
    const r = PILL_RECIPES.find((x) => (st.pills[x.id] || 0) > 0);
    if (!r) return;
    st.pills[r.id] -= 1;
    st.tuVi += r.xp;
    st.mp = st.maxMp;
    if (r.id === 'ket-dan-dich') st.hp = st.maxHp;
    save(`rpg_pill_${r.id}`, st.pills[r.id]); save('rpg_tuVi', Math.floor(st.tuVi));
    playChime([587.33, 783.99, 1046.5], 0.08, 0.5);
    showToast(`💊 Uống ${r.name}: +${r.xp} Tu Vi, hồi đầy Linh Lực!`);
    renderUI(); renderModal();
  }

  function renderModal() {
    if (modal.hidden) return;
    mStats.textContent = `Nguyên liệu hiện có: 🌿 ${st.herbs} Linh Thảo · ◈ ${st.stones} Linh Thạch · Tu Vi: ${Math.floor(st.tuVi)}`;
    mList.innerHTML = '';
    for (const r of PILL_RECIPES) {
      const owned = st.pills[r.id] || 0;
      const canCraft = st.herbs >= r.herbs && st.stones >= r.stones && !st.craftingId;
      const row = document.createElement('div');
      row.className = 'pill-row';
      row.innerHTML = `
        <div>
          <h4>${r.name} <span style="color:#8ef0d2;font-weight:500">(Có: ${owned})</span></h4>
          <p>${r.desc}</p>
          <p style="color:#e2c98f">Cần: 🌿 ${r.herbs} Linh Thảo · ◈ ${r.stones} Linh Thạch</p>
        </div>
        <div class="pill-acts"></div>`;
      const acts = row.querySelector('.pill-acts');
      const bCraft = document.createElement('button');
      bCraft.className = 'rpg-btn';
      bCraft.textContent = st.craftingId === r.id ? '🔥 Đang luyện...' : '⚗ Luyện';
      bCraft.disabled = !canCraft;
      bCraft.onclick = () => {
        if (st.herbs < r.herbs || st.stones < r.stones || st.craftingId) return;
        st.herbs -= r.herbs; st.stones -= r.stones;
        st.craftingId = r.id;
        save('rpg_herbs', st.herbs); save('rpg_stones', st.stones);
        renderUI(); renderModal();
        setTimeout(() => {
          st.craftingId = null;
          const dbl = retreats.getModifiers().doublePillChance > 0 && ((Math.floor(Date.now() / 100) % 100) < retreats.getModifiers().doublePillChance * 100) ? 2 : 1;
          st.pills[r.id] = (st.pills[r.id] || 0) + dbl;
          save(`rpg_pill_${r.id}`, st.pills[r.id]);
          playChime([523.25, 659.25, 783.99, 1046.5], 0.08, 0.55);
          showToast(dbl > 1 ? `⚗ Đan Phòng xuất đan kép! Nhận 2 viên ${r.name}!` : `⚗ Luyện thành công 1 viên ${r.name}!`);
          advanceQuest('alchemy', 1, Math.max(0, st.lastT));
          renderUI(); renderModal();
        }, 900);
      };
      const bUse = document.createElement('button');
      bUse.className = 'rpg-btn break';
      bUse.style.animation = 'none';
      bUse.textContent = 'Uống';
      bUse.disabled = owned <= 0;
      bUse.onclick = () => {
        if ((st.pills[r.id] || 0) <= 0) return;
        st.pills[r.id] -= 1;
        st.tuVi += r.xp;
        st.mp = st.maxMp;
        if (r.id === 'ket-dan-dich') st.hp = st.maxHp;
        save(`rpg_pill_${r.id}`, st.pills[r.id]); save('rpg_tuVi', Math.floor(st.tuVi));
        playChime([587.33, 783.99, 1046.5], 0.08, 0.5);
        showToast(`💊 Uống ${r.name}: +${r.xp} Tu Vi!`);
        renderUI(); renderModal();
      };
      acts.append(bCraft, bUse);
      mList.append(row);
    }
  }

  function renderUI() {
    const sg = getStage(st.stage);
    const need = sg.tuViNeed;
    const isMax = st.stage >= STAGES.length - 1;
    elRealm.textContent = sg.short;
    elHpI.style.width = `${Math.round((st.hp / st.maxHp) * 100)}%`;
    elHpT.textContent = `${Math.round(st.hp)} / ${st.maxHp}`;
    elMpI.style.width = `${Math.round((st.mp / st.maxMp) * 100)}%`;
    elMpT.textContent = `${Math.round(st.mp)} / ${st.maxMp}`;
    elXpI.style.width = sg.isMortal ? '0%' : isMax ? '100%' : `${Math.min(100, Math.round((st.tuVi / Math.max(1, need)) * 100))}%`;
    elXpT.textContent = sg.isMortal ? 'Chưa có Linh Căn' : isMax ? 'Đỉnh Phong' : `${formatTuVi(st.tuVi)} / ${formatTuVi(need)}`;
    elHerb.textContent = `🌿 ${st.herbs} Linh Thảo`;
    elStone.textContent = `◈ ${st.stones} Linh Thạch`;
    const pCount = totalPills();
    btnQPill.hidden = pCount <= 0;
    btnQPill.textContent = `💊 Uống (${pCount})`;
    btnJoin.hidden = !sg.isMortal;
    btnBreak.hidden = sg.isMortal || isMax || st.tuVi < need;
    btnMed.textContent = isMeditating() ? '⏹ Dừng Thiền' : '🧘 Thiền (T)';

    if (st.qIdx < QUESTS.length) {
      const q = QUESTS[st.qIdx];
      questBox.innerHTML = `
        <h4>✦ Nhiệm Vụ Tu Luyện (${st.qIdx + 1}/${QUESTS.length})</h4>
        <div class="qt">${q.title}</div>
        <div class="qd">${q.desc}</div>
        <div class="qp"><span>Tiến độ: ${Math.min(q.goal, Math.floor(st.qProg))} / ${q.goal}</span><span>+${q.rewardXp} Tu Vi</span></div>`;
    } else {
      questBox.innerHTML = `
        <h4>✦ Đại Đạo Tu Luyện</h4>
        <div class="qt">Tiếp tục cày Tu Vi & Luyện Đan!</div>
        <div class="qd">Theo dõi La Bàn để hái Linh Thảo, Luyện Đan (B) & Đột Phá lên Đại Thừa Đỉnh!</div>`;
    }
  }

  const wardens=makeWardens({scene,pads,walk,low,st,notify:showToast,win(m){
    const xp=m.index===0?2400:1100;
    const stGain=m.index===0?3:2;
    st.tuVi+=xp;st.stones+=stGain;
    save('rpg_tuVi',Math.floor(st.tuVi));save('rpg_stones',st.stones);
    retreats.captureSoul(m.name, m.index===0?3:1.8);
    showToast('⚔ Hạ '+m.name+' · +'+formatTuVi(xp)+' Tu Vi · +'+stGain+' Linh Thạch');
    renderUI();
  }});
  function drawMinimap(px, pz, face) {
    const W = 132, R = 64, cx = 66, cy = 66, scale = 0.28; // ~220m radius visible
    mmCtx.clearRect(0, 0, W, W);
    // Subtle Bagua compass crosshairs & concentric rings
    mmCtx.strokeStyle = 'rgba(226,201,143,0.18)';
    mmCtx.lineWidth = 1;
    mmCtx.beginPath(); mmCtx.arc(cx, cy, 42, 0, Math.PI * 2); mmCtx.stroke();
    mmCtx.beginPath(); mmCtx.arc(cx, cy, 20, 0, Math.PI * 2); mmCtx.stroke();
    mmCtx.beginPath(); mmCtx.moveTo(cx, 6); mmCtx.lineTo(cx, W - 6); mmCtx.moveTo(6, cy); mmCtx.lineTo(W - 6, cy); mmCtx.stroke();

    // River ribbon
    mmCtx.strokeStyle = 'rgba(84,168,184,0.45)';
    mmCtx.lineWidth = 4;
    mmCtx.beginPath();
    let started = false;
    for (let dz = -240; dz <= 240; dz += 20) {
      const wz = pz + dz, wx = riverX(wz);
      const sx = cx + (wx - px) * scale, sy = cy + (wz - pz) * scale;
      if (!started) { mmCtx.moveTo(sx, sy); started = true; } else mmCtx.lineTo(sx, sy);
    }
    mmCtx.stroke();

    // Landmark pins
    for (const p of padsList) {
      const sx = cx + (p.x - px) * scale, sy = cy + (p.z - pz) * scale;
      if (Math.hypot(sx - cx, sy - cy) > R - 6) continue;
      mmCtx.fillStyle = '#e8c474';
      mmCtx.beginPath(); mmCtx.arc(sx, sy, 3.2, 0, Math.PI * 2); mmCtx.fill();
    }

    for(const m of wardens.mobs){
      const dx=(m.x-px)*scale,dz=(m.z-pz)*scale;
      if(!m.hp||Math.hypot(dx,dz)>R-6)continue;
      mmCtx.fillStyle='#ff7562';
      mmCtx.fillRect(cx+dx-2,cy+dz-2,4,4);
    }
    // Collectible herbs (gold) & stones (jade)
    for (const o of orbs) {
      if (!o.g.visible) continue;
      const sx = cx + (o.x - px) * scale, sy = cy + (o.z - pz) * scale;
      if (Math.hypot(sx - cx, sy - cy) > R - 5) continue;
      mmCtx.fillStyle = o.kind === 'herb' ? '#ffd966' : '#64f0cc';
      mmCtx.beginPath(); mmCtx.arc(sx, sy, 2.3, 0, Math.PI * 2); mmCtx.fill();
    }

    // Player directional triangle at center
    mmCtx.save();
    mmCtx.translate(cx, cy);
    mmCtx.rotate(-face + Math.PI);
    mmCtx.fillStyle = '#ffffff';
    mmCtx.beginPath(); mmCtx.moveTo(0, -6.5); mmCtx.lineTo(4.5, 5); mmCtx.lineTo(0, 2.5); mmCtx.lineTo(-4.5, 5); mmCtx.closePath();
    mmCtx.fill();
    mmCtx.restore();
  }

  function advanceQuest(kind, amount, t) {
    if (st.qIdx >= QUESTS.length) return;
    const q = QUESTS[st.qIdx];
    if (q.id !== kind) return;
    st.qProg += amount;
    if (st.qProg >= q.goal) {
      st.tuVi += q.rewardXp;
      st.herbs += q.rewardHerb || 0;
      st.stones += q.rewardStone || 0;
      st.qIdx++;
      st.qProg = 0;
      save('rpg_qIdx', st.qIdx); save('rpg_qProg', 0);
      save('rpg_tuVi', Math.floor(st.tuVi)); save('rpg_herbs', st.herbs); save('rpg_stones', st.stones);
      playChime([523.25, 659.25, 783.99, 1046.5], 0.09, 0.65);
      showToast(`✦ Hoàn thành "${q.title}"! (+${q.rewardXp} Tu Vi, +${q.rewardHerb} Thảo, +${q.rewardStone} Thạch)`);
    } else {
      save('rpg_qProg', Math.floor(st.qProg));
    }
    renderUI();
  }

  btnMed.onclick = () => toggleMeditate();
  btnAlch.onclick = () => { modal.hidden = !modal.hidden; renderModal(); };
  btnEstate.onclick = () => { estateModal.hidden = !estateModal.hidden; renderEstateModal(); };
  btnJoin.onclick = () => openSectInitiation();
  btnQPill.onclick = () => drinkBestPill();
  modal.querySelector('#rpg-mclose').onclick = () => { modal.hidden = true; };
  modal.onclick = (e) => { if (e.target === modal) modal.hidden = true; };
  modal.querySelector('#rpg-reset').onclick = () => {
    wardens.reset();
    st.stage = 0; st.tuVi = 0; st.herbs = 2; st.stones = 6; st.qIdx = 0; st.qProg = 0;
    for (const r of PILL_RECIPES) { st.pills[r.id] = 0; save(`rpg_pill_${r.id}`, 0); }
    save('rpg_stage', 0); save('rpg_realm', 0); save('rpg_tuVi', 0); save('rpg_herbs', 2); save('rpg_stones', 6); save('rpg_qIdx', 0); save('rpg_qProg', 0);
    syncStatsForStage(0);
    showToast('✦ Đã đặt lại tiến độ về Phàm Nhân (chưa có Linh Căn)!');
    renderUI(); renderModal();
  };

  // Signature 3D Heavenly Tribulation (`⚡ Độ Kiếp Lôi Đình 3D`)
  const tribulation = makeTribulation({
    scene,
    onToast: showToast,
    onDamage(pct) {
      const dmg = Math.max(1, Math.round(st.maxHp * pct));
      st.hp = Math.max(0, st.hp - dmg);
      renderUI();
      return st.hp > 0;
    },
    onHeal(mpPct) {
      st.mp = Math.min(st.maxMp, st.mp + Math.round(st.maxMp * mpPct));
      renderUI();
    },
    onVictory({ isRealBreak, parryCount, totalWaves }) {
      const sg = getStage(st.stage);
      if (isRealBreak && !sg.isMortal && st.stage < STAGES.length - 1 && st.tuVi >= sg.tuViNeed && st.stones >= sg.stoneCost) {
        st.tuVi -= sg.tuViNeed;
        st.stones -= sg.stoneCost;
        syncStatsForStage(st.stage + 1);
        st.hp = st.maxHp; st.mp = st.maxMp;
        save('rpg_tuVi', Math.floor(st.tuVi)); save('rpg_stones', st.stones);
        playChime([392.0, 523.25, 659.25, 783.99, 1046.5], 0.12, 1.0);
        onBreakthroughFx?.();
        showToast(`⚡ VƯỢT KIẾP THÀNH CÔNG (${parryCount}/${totalWaves} Phản Lôi): THĂNG ${getStage(st.stage).name.toUpperCase()}!`);
        advanceQuest('break', 1, Math.max(0, st.lastT));
      } else {
        const bonusXp = 2200 + parryCount * 1100;
        const bonusStones = 3 + parryCount;
        st.tuVi += bonusXp;
        st.stones += bonusStones;
        st.hp = st.maxHp; st.mp = st.maxMp;
        save('rpg_tuVi', Math.floor(st.tuVi)); save('rpg_stones', st.stones);
        playChime([392.0, 523.25, 659.25, 783.99, 1046.5], 0.11, 0.9);
        onBreakthroughFx?.();
        showToast(`⚡ VƯỢT THIÊN KIẾP (${parryCount}/${totalWaves} Phản Lôi): +${bonusXp.toLocaleString('vi-VN')} Tu Vi, +${bonusStones} Linh Thạch!`);
      }
      renderUI();
    },
    onDefeat({ isRealBreak }) {
      st.hp = Math.max(1, Math.round(st.maxHp * 0.15));
      if (isRealBreak) {
        st.tuVi = Math.floor(st.tuVi * 0.85);
        save('rpg_tuVi', st.tuVi);
      }
      showToast('💥 ĐỘ KIẾP THẤT BẠI — TRỌNG THƯƠNG! Hãy uống Đan Dược (Q) & nâng Hộ Phủ Trận rồi thử lại!');
      renderUI();
    },
  });

  const btnTrib = card.querySelector('#rpg-trib');
  btnTrib.onclick = () => {
    const sg = getStage(st.stage);
    const canRealBreak = !sg.isMortal && st.stage < STAGES.length - 1 && st.tuVi >= sg.tuViNeed && st.stones >= sg.stoneCost;
    const nextName = st.stage < STAGES.length - 1 ? getStage(st.stage + 1).name : sg.name;
    const waves = canRealBreak ? Math.min(5, 3 + Math.floor(st.stage / 8)) : 3;
    tribulation.start({
      isRealBreak: canRealBreak,
      targetStageName: nextName,
      waves,
      hpShieldMult: retreats.getModifiers().hpShieldMult,
    });
  };

  btnBreak.onclick = () => {
    const sg = getStage(st.stage);
    if (sg.isMortal || st.stage >= STAGES.length - 1 || st.tuVi < sg.tuViNeed) return;
    if (st.stones < sg.stoneCost) {
      showToast(`⚠ Cần ${sg.stoneCost} Linh Thạch để hộ pháp Đột Phá!`);
      return;
    }
    const nextName = getStage(st.stage + 1).name;
    const waves = Math.min(5, 3 + Math.floor(st.stage / 8));
    tribulation.start({
      isRealBreak: true,
      targetStageName: nextName,
      waves,
      hpShieldMult: retreats.getModifiers().hpShieldMult,
    });
  };

  addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
    if (e.code === 'KeyG' && tribulation.isActive()) { e.preventDefault(); tribulation.triggerParry(Math.max(0, st.lastT)); return; }
    if (e.code === 'KeyT') toggleMeditate();
    if (e.code === 'KeyB') { modal.hidden = !modal.hidden; renderModal(); }
    if (e.code === 'KeyM') { estateModal.hidden = !estateModal.hidden; renderEstateModal(); }
    if (e.code === 'KeyQ') drinkBestPill();
    if (e.code === 'Escape') {
      if (!modal.hidden) modal.hidden = true;
      if (!estateModal.hidden) estateModal.hidden = true;
      if (!sectModal.hidden) sectModal.hidden = true;
    }
  });

  renderUI();

  return {
    attack:wardens.cast,
    onCast(dmg, t) {
      tribulation.onPlayerCast(dmg);
      const cost = 6 + (dmg || 1) * 3;
      st.mp = Math.max(0, st.mp - cost);
      st.tuVi += 10 + (dmg || 1) * 3;
      save('rpg_tuVi', Math.floor(st.tuVi));
      comboCount = (t - lastCastT < 4.2) ? comboCount + 1 : 1;
      lastCastT = t;
      if (comboCount >= 2) {
        comboEl.querySelector('b').textContent = `×${comboCount}`;
        comboEl.classList.add('on');
        clearTimeout(comboTimer);
        comboTimer = setTimeout(() => comboEl.classList.remove('on'), 2800);
      }
      advanceQuest('cast', 1, t);
      renderUI();
    },
    onTeleport(placeId) {
      wardens.reset();
      if (placeId) { lastZoneId = ''; showLandmarkBanner(placeId); }
      renderUI();
    },
    update(t, px, py, pz, face = 0) {
      const dt = st.lastT < 0 ? 0 : Math.min(0.2, Math.max(0, t - st.lastT));
      st.lastT = t;
      wardens.update(t,px,py,pz);
      tribulation.update(t, dt, px, py, pz);

      // Auto-trigger Landmark Arrival Banner when walking into a new zone
      for (const [id, p] of Object.entries(pads)) {
        if ((px - p.x) ** 2 + (pz - p.z) ** 2 < 11 * 11) {
          if (id !== lastZoneId) showLandmarkBanner(id);
          break;
        }
      }

      const med = isMeditating();
      const nearArray = pads.array && Math.hypot(px - pads.array.x, pz - pads.array.z) < 14;
      const nearCave = pads.cave && Math.hypot(px - pads.cave.x, pz - pads.cave.z) < 14;
      const mods = retreats.getModifiers();
      const mult = (nearArray ? 3.0 : nearCave ? 2.5 : 1.0) * mods.meditationMult;

      // Passive Linh Viên (creatures + 3D plants) & 6 Công Trình (with distance-culling on weak PCs!)
      const sancTick = sanctuary.update(t, dt, mods.growSpeedMult, px, pz, low);
      const retTick = retreats.update(t, dt, px, pz, low);
      if (sancTick.tuVi > 0 || retTick.tuVi > 0) st.tuVi += sancTick.tuVi + retTick.tuVi;
      if (sancTick.stones > 0) { st.stones += sancTick.stones; save('rpg_stones', st.stones); }
      if (retTick.autoBrewedPills > 0) {
        st.pills['tu-khi-dan'] = (st.pills['tu-khi-dan'] || 0) + retTick.autoBrewedPills;
        save('rpg_pill_tu-khi-dan', st.pills['tu-khi-dan']);
      }

      st.mp = Math.min(st.maxMp, st.mp + dt * (med ? 28 : 9));
      st.hp = Math.min(st.maxHp, st.hp + dt * (med ? 14 : 3));
      if (med && st.stage > 0) {
        st.tuVi += dt * (BASE_MEDITATION_PER_SEC * 16 * mult);
        st.medAccum += dt;
        if (st.medAccum >= 1) {
          advanceQuest('meditate', Math.floor(st.medAccum), t);
          st.medAccum %= 1;
          save('rpg_tuVi', Math.floor(st.tuVi));
          save('rpg_med_ts', Date.now());
        }
      }

      const orbCullSq = low ? 48 * 48 : 999999;
      for (const o of orbs) {
        const respawned = t - o.collectedAt > 45;
        const dSq = (px - o.x) ** 2 + (pz - o.z) ** 2;
        o.g.visible = respawned && dSq < orbCullSq;
        if (!o.g.visible) continue;
        o.g.position.y = o.y + Math.sin(t * 2.2 + o.phase) * 0.22;
        o.crystal.rotation.y = t * 1.4 + o.phase;
        o.halo.rotation.z = t * 1.1;
        if (dSq < 2.5 * 2.5) {
          o.collectedAt = t;
          o.g.visible = false;
          if (o.kind === 'herb') { st.herbs += 1; save('rpg_herbs', st.herbs); }
          else { st.stones += 1; save('rpg_stones', st.stones); }
          st.tuVi += o.xp; save('rpg_tuVi', Math.floor(st.tuVi));
          playChime(o.kind === 'herb' ? [659.25, 880] : [587.33, 783.99], 0.06, 0.32);
          showToast(`${o.kind === 'herb' ? '🌿' : '◈'} Thu thập ${o.label} (+${o.xp} Tu Vi)`);
          advanceQuest('collect', 1, t);
        }
      }

      const uiHz = low ? 2 : 6;
      if (Math.floor(t * uiHz) !== Math.floor((t - dt) * uiHz)) {
        drawMinimap(px, pz, face);
        renderUI();
      }
    },
  };
}
