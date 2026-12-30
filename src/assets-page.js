// Interactive 3D Assets Hub: inspect all 11 sculpted Characters, 8 Divine Weapons, 14 Sects / 193 Skills, and Wardrobe Presets & Silk Dyes.
import * as THREE from 'three';
import './render/tone.js';
import { U } from './world/air.js';
import { PEOPLE, fetchPerson, makePerson } from './player/person.js';
import { newPose, stride } from './player/gait.js';
import { WEAPONS, buildWeaponPreview } from './player/weapons.js';
import { MOUNTS, COMPANIONS, buildMountModel, buildCompanionModel } from './player/mounts.js';
import { OUTFIT_DYES, WARDROBE_PRESETS } from './player/wardrobe.js';
import { SECTS } from './data/sects.js';
import { MOVES } from './combat/moves.js';

const canvas = document.getElementById('asset-view');
const titleEl = document.getElementById('inspect-title');
const metaEl = document.getElementById('inspect-meta');
const openStudioBtn = document.getElementById('btn-open-studio');
const spinBtn = document.getElementById('btn-spin');
const tabsEl = document.getElementById('tabs');
const contentEl = document.getElementById('content');

// --- Live 3D Turntable Renderer ---
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.CustomToneMapping;
renderer.toneMappingExposure = 1.12;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#111826');
const cam = new THREE.PerspectiveCamera(32, 1, 0.05, 40);

const keyLight = new THREE.DirectionalLight('#ffefd8', 2.85);
keyLight.position.set(2.4, 3.8, 3.2);
const fillLight = new THREE.HemisphereLight('#96bce8', '#262230', 1.15);
const rimLight = new THREE.DirectionalLight('#7ec2ff', 2.55);
rimLight.position.set(-2.6, 2.8, -2.8);
scene.add(keyLight, fillLight, rimLight);

U.uSunCol.value.set('#ffefd8').multiplyScalar(0.95);
U.uHorizon.value.set('#587aa8').multiplyScalar(0.65);
U.uZenith.value.set('#223456').multiplyScalar(0.55);
U.uNight.value = 0.20;
U.uSun.value.copy(keyLight.position).normalize();

// Pedestal disc
const pedestal = new THREE.Mesh(
  new THREE.CylinderGeometry(0.68, 0.74, 0.05, 36),
  new THREE.MeshStandardMaterial({ color: '#1e2638', metalness: 0.45, roughness: 0.42 })
);
pedestal.position.y = -0.025;
scene.add(pedestal);
const pedestalRim = new THREE.Mesh(
  new THREE.TorusGeometry(0.69, 0.008, 8, 48),
  new THREE.MeshStandardMaterial({ color: '#d8b464', metalness: 0.58, roughness: 0.25, emissive: '#6a4c14', emissiveIntensity: 0.35 })
);
pedestalRim.rotation.x = Math.PI / 2;
pedestalRim.position.y = 0.002;
scene.add(pedestalRim);

let autoSpin = true;
const view = { yaw: 0.42, pitch: 0.14, reach: 3.6, targetY: 0.92 };
let currentMode = 'character'; // 'character' | 'weapon'
let activePerson = null;
let activeWeapon = null;
let activeMount = null;
const pose = newPose();
const flat = () => 0;

function clearStage() {
  if (activePerson) {
    activePerson.drop();
    activePerson = null;
  }
  if (activeWeapon) {
    scene.remove(activeWeapon.group);
    activeWeapon.group.traverse((o) => {
      if (o.isMesh) { o.geometry?.dispose(); o.material?.dispose?.(); }
    });
    activeWeapon = null;
  }
  if (activeMount) {
    scene.remove(activeMount.root);
    activeMount = null;
  }
}

async function inspectCharacter(id, dyeId = 'original') {
  clearStage();
  currentMode = 'character';
  pedestal.visible = pedestalRim.visible = true;
  view.reach = 4.15;
  view.targetY = 0.94;
  const label = PEOPLE.find(([k]) => k === id)?.[1] || id;
  titleEl.textContent = label;
  metaEl.textContent = 'Đang tải mô hình 3D...';
  openStudioBtn.href = `./nhan-vat.html?p=${id}`;
  const data = await fetchPerson(id);
  const p = makePerson(data, { fine: true, studio: true });
  p.setOutfitDye(dyeId);
  scene.add(p.mesh);
  p.soft.reset();
  activePerson = p;
  const tris = Math.round((data.geo.full.index?.count || 0) / 3);
  const softN = data.head.soft?.length || 0;
  metaEl.textContent = `ID: ${id} · ${tris.toLocaleString()} tam giác · ${softN} điểm vải/tóc mềm`;
}

function inspectWeapon(id) {
  clearStage();
  currentMode = 'weapon';
  pedestal.visible = pedestalRim.visible = false;
  view.reach = 2.75;
  view.targetY = 0.52;
  const label = WEAPONS.find(([k]) => k === id)?.[1] || id;
  titleEl.textContent = label;
  metaEl.textContent = `Thần Binh 3D · ID: ${id} · Kéo để xoay cận cảnh`;
  openStudioBtn.href = `./nhan-vat.html`;
  const built = buildWeaponPreview(id);
  if (!built) return;
  built.group.position.y = id === 'that-huyen-cam' ? 0.42 : 0.05;
  scene.add(built.group);
  activeWeapon = built;
}

// Pointer orbit & zoom
const held = new Map();
canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); held.set(e.pointerId, [e.clientX, e.clientY]); });
canvas.addEventListener('pointermove', (e) => {
  const p = held.get(e.pointerId);
  if (!p) return;
  const dx = e.clientX - p[0], dy = e.clientY - p[1];
  held.set(e.pointerId, [e.clientX, e.clientY]);
  view.yaw -= dx * 0.009;
  view.pitch = Math.max(-0.4, Math.min(1.1, view.pitch + dy * 0.006));
});
for (const ev of ['pointerup', 'pointercancel']) canvas.addEventListener(ev, (e) => held.delete(e.pointerId));
canvas.addEventListener('wheel', (e) => { e.preventDefault(); view.reach = Math.max(0.95, Math.min(6.5, view.reach * Math.exp(e.deltaY * 0.001))); }, { passive: false });
spinBtn.onclick = () => { autoSpin = !autoSpin; spinBtn.classList.toggle('on', autoSpin); };

function resize() {
  const w = canvas.clientWidth || 480, h = canvas.clientHeight || 480;
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  renderer.setSize(w, h, false);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

// Animation loop (deterministic elapsed seconds)
const startMs = performance.now();
function tick(nowMs) {
  requestAnimationFrame(tick);
  const t = (nowMs - startMs) * 0.001;
  U.uTime.value = t;
  if (autoSpin && held.size === 0) view.yaw += 0.006;

  if (activePerson) {
    activePerson.uniforms.uDrench.value.z = t;
    stride(pose, { phase: 0.1, v: 0, t, turnRate: 0, mount: false }, flat);
    pose.root.identity();
    activePerson.apply(pose);
    activePerson.soft.advance(1, t, { floor: 0, blow: 1.2, fold: 0 });
    activePerson.face.draw(t);
  }
  if (activeWeapon) {
    for (const fn of activeWeapon.anims) fn(t);
  }
  if (activeMount) activeMount.update(t);

  const ex = Math.sin(view.yaw) * Math.cos(view.pitch) * view.reach;
  const ey = Math.max(0.15, view.targetY + Math.sin(view.pitch) * view.reach);
  const ez = Math.cos(view.yaw) * Math.cos(view.pitch) * view.reach;
  cam.position.set(ex, ey, ez);
  cam.lookAt(0, view.targetY, 0);
  U.uEye.value.copy(cam.position);
  renderer.render(scene, cam);
}
requestAnimationFrame(tick);

// --- Tabs & Asset Catalog UI ---
const totalSkills = Object.values(MOVES).reduce((s, a) => s + a.length, 0);
const totalMounts = MOUNTS.filter((m) => m.id !== 'none').length + COMPANIONS.filter((c) => c.id !== 'none').length;
const TABS = [
  ['chars', `Nhân Vật 3D (${PEOPLE.length})`],
  ['weapons', `Thần Binh 3D (${WEAPONS.length - 1})`],
  ['mounts', `🐉 Pháp Bảo & Linh Thú (${totalMounts})`],
  ['skills', `Chiêu Thức (${SECTS.length} phái · ${totalSkills})`],
  ['wardrobe', `Bộ Preset (${WARDROBE_PRESETS.length}) & Nhuộm (${OUTFIT_DYES.length})`],
];
let activeTab = 'chars';
let selectedCardId = PEOPLE[0][0];

function renderTabs() {
  tabsEl.innerHTML = '';
  for (const [k, label] of TABS) {
    const b = document.createElement('button');
    b.className = 'btn' + (k === activeTab ? ' on' : '');
    b.textContent = label;
    b.onclick = () => { activeTab = k; renderTabs(); renderContent(); };
    tabsEl.append(b);
  }
}

function renderContent() {
  contentEl.innerHTML = '';
  if (activeTab === 'chars') {
    const grid = document.createElement('div');
    grid.className = 'grid';
    for (const [id, name] of PEOPLE) {
      const card = document.createElement('div');
      card.className = 'card' + (selectedCardId === id ? ' on' : '');
      card.innerHTML = `
        <div class="card-head">
          <img class="thumb" src="./people/${id}-face.webp" alt="${name}" loading="lazy" />
          <div><h3>${name}</h3><p>ID: ${id}</p></div>
        </div>`;
      card.onclick = () => {
        selectedCardId = id;
        renderContent();
        inspectCharacter(id);
      };
      grid.append(card);
    }
    contentEl.append(grid);
  } else if (activeTab === 'weapons') {
    const grid = document.createElement('div');
    grid.className = 'grid';
    for (const [id, name] of WEAPONS) {
      if (id === 'none') continue;
      const card = document.createElement('div');
      card.className = 'card' + (selectedCardId === id ? ' on' : '');
      card.innerHTML = `<h3>⚔ ${name}</h3><p>ID: ${id}</p><p>Bấm để xem 3D cận cảnh</p>`;
      card.onclick = () => {
        selectedCardId = id;
        renderContent();
        inspectWeapon(id);
      };
      grid.append(card);
    }
    contentEl.append(grid);
  } else if (activeTab === 'mounts') {
    const inspectMountOrComp = (isComp, item) => {
      clearStage();
      currentMode = 'mount';
      activeMount = isComp ? buildCompanionModel(item.id, true) : buildMountModel(item.id, true);
      if (activeMount) {
        activeMount.root.position.y = isComp ? 0.82 : (item.kind === 'thu-cuoi' ? 1.15 : 0.72);
        scene.add(activeMount.root);
      }
      view.reach = item.id === 'than-long' ? 8.6 : item.id === 'linh-phuong' ? 7.6 : isComp ? 2.1 : 3.4;
      view.targetY = isComp ? 0.82 : (item.kind === 'thu-cuoi' ? 0.90 : 0.65);
      view.yaw = 0.78;
      view.pitch = 0.20;
      titleEl.textContent = item.name;
      metaEl.textContent = `${item.desc} · Kéo chuột xoay 360°`;
      openStudioBtn.textContent = 'Triệu hồi vào Thế Giới Mở ↗';
      openStudioBtn.href = './index.html';
      openStudioBtn.onclick = () => {
        try { localStorage.setItem(isComp ? 'companionId' : 'mountId', item.id); } catch {}
      };
    };

    const h1 = document.createElement('h3');
    h1.textContent = '🐉 Pháp Bảo & Thú Cưỡi 3D (Blender Sculpted)';
    h1.style.cssText = 'color:#f4d68c;margin:0 0 10px;font-size:14px';
    const g1 = document.createElement('div');
    g1.className = 'grid';
    for (const m of MOUNTS) {
      if (m.id === 'none') continue;
      const card = document.createElement('div');
      card.className = 'card' + (selectedCardId === m.id ? ' on' : '');
      card.innerHTML = `<h3>${m.kind === 'thu-cuoi' ? '🐉' : '✨'} ${m.name}</h3><p>${m.desc}</p><p style="color:#8ef0d2">Tốc độ ×${m.speedMult.toFixed(2)}</p>`;
      card.onclick = () => { selectedCardId = m.id; renderContent(); inspectMountOrComp(false, m); };
      g1.append(card);
    }

    const h2 = document.createElement('h3');
    h2.textContent = '🦊 Linh Thú Đồng Hành (Bay bên vai)';
    h2.style.cssText = 'color:#f4d68c;margin:18px 0 10px;font-size:14px';
    const g2 = document.createElement('div');
    g2.className = 'grid';
    for (const c of COMPANIONS) {
      if (c.id === 'none') continue;
      const card = document.createElement('div');
      card.className = 'card' + (selectedCardId === c.id ? ' on' : '');
      card.innerHTML = `<h3>🦊 ${c.name}</h3><p>${c.desc}</p>`;
      card.onclick = () => { selectedCardId = c.id; renderContent(); inspectMountOrComp(true, c); };
      g2.append(card);
    }
    contentEl.append(h1, g1, h2, g2);
  } else if (activeTab === 'skills') {
    const bar = document.createElement('div');
    bar.className = 'filter-bar';
    const sel = document.createElement('select');
    sel.add(new Option(`Tất cả ${SECTS.length} Môn Phái (${totalSkills} chiêu)`, 'all'));
    for (const s of SECTS) sel.add(new Option(`${s.name} (${(MOVES[s.id] || []).length} chiêu)`, s.id));
    const q = document.createElement('input');
    q.type = 'search';
    q.placeholder = 'Tìm tên chiêu hoặc phím (VD: JKLO, Phượng)...';
    q.style.flex = '1';
    bar.append(sel, q);
    const listWrap = document.createElement('div');
    listWrap.className = 'skill-list';

    const drawSkills = () => {
      listWrap.innerHTML = '';
      const sectVal = sel.value;
      const kw = q.value.trim().toLowerCase();
      for (const s of SECTS) {
        if (sectVal !== 'all' && s.id !== sectVal) continue;
        const arr = MOVES[s.id] || [];
        for (const m of arr) {
          const seq = m.seq || m.keys || '';
          const hay = `${s.name} ${m.name} ${seq} ${m.desc || ''}`.toLowerCase();
          if (kw && !hay.includes(kw)) continue;
          const row = document.createElement('div');
          row.className = 'skill-row';
          row.innerHTML = `
            <div class="keys">${seq}</div>
            <div><div class="skill-name">${m.name}</div><div class="skill-desc">${m.desc || ''}</div></div>
            <a class="sect-tag" href="./index.html?arena=1&mon=${s.id}" style="text-decoration:none">${s.name} ↗</a>`;
          listWrap.append(row);
        }
      }
    };
    sel.onchange = drawSkills;
    q.oninput = drawSkills;
    drawSkills();
    contentEl.append(bar, listWrap);
  } else if (activeTab === 'wardrobe') {
    const h1 = document.createElement('h3');
    h1.textContent = '✦ Bộ Trang Phục & Thần Binh Thiết Kế Sẵn';
    h1.style.cssText = 'color:#f4d68c;margin-bottom:10px;font-size:14px';
    const grid = document.createElement('div');
    grid.className = 'grid';
    for (const p of WARDROBE_PRESETS) {
      const card = document.createElement('div');
      card.className = 'card' + (selectedCardId === p.id ? ' on' : '');
      card.innerHTML = `<h3>${p.name}</h3><p>${p.sub}</p>`;
      const eq = document.createElement('button');
      eq.className = 'btn primary';
      eq.style.marginTop = '4px';
      eq.textContent = 'Mặc & Mở Xưởng';
      eq.onclick = (e) => {
        e.stopPropagation();
        try {
          localStorage.setItem('person', p.person);
          localStorage.setItem('outfitDye', p.dye);
          localStorage.setItem('weaponId', p.weapon);
          localStorage.setItem('weaponStance', p.stance);
          localStorage.setItem('realmLevel', String(p.realm));
        } catch { /* ignore */ }
        location.href = `./nhan-vat.html?p=${p.person}`;
      };
      card.append(eq);
      card.onclick = () => {
        selectedCardId = p.id;
        renderContent();
        inspectCharacter(p.person, p.dye);
      };
      grid.append(card);
    }

    const h2 = document.createElement('h3');
    h2.textContent = '🎨 8 Bảng Nhuộm Lụa Cổ Trang';
    h2.style.cssText = 'color:#f4d68c;margin:18px 0 10px;font-size:14px';
    const dyeGrid = document.createElement('div');
    dyeGrid.className = 'grid';
    for (const d of OUTFIT_DYES) {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `<h3>${d.name}</h3><div class="swatch"><span class="dot" style="background:${d.main}"></span><span class="dot" style="background:${d.trim}"></span><span style="font-size:11px;color:#9aa6b8">${d.id}</span></div>`;
      card.onclick = () => {
        if (activePerson) activePerson.setOutfitDye(d.id);
        else inspectCharacter('lang-tieu', d.id);
      };
      dyeGrid.append(card);
    }
    contentEl.append(h1, grid, h2, dyeGrid);
  }
}

renderTabs();
renderContent();
inspectCharacter(PEOPLE[0][0]);
window.__assetsReady = true;
