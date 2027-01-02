import * as THREE from 'three';
import {performanceFor} from './combat/performance.js';
import {RULES} from './arena/rules.js';
import { createScene } from './render/scene.js';
import { play, renderAt, setDraw, setMaxFps } from './render/clock.js';
import { TIERS, detectDefaultTier } from './quality.js';
import { makePlayer, findSpot } from './player/player.js';
import { fetchPerson, PEOPLE } from './player/person.js';
import { wornFace } from './player/face-store.js';
import { makeInput } from './player/input.js';
import { makeTrungKyTier } from './player/trung-ky.js';
import { makeWeaponHolder, DEFAULT_WEAPON_BY_PERSON } from './player/weapons.js';
import { makeMountSystem, MOUNTS, COMPANIONS } from './player/mounts.js';
import { makeCharacterAura } from './player/meditation-fx.js';
import { CULTIVATION_REALMS, getSectTheme } from './data/cultivation.js';
import { makeHud, nameOf } from './ui/hud.js';
import { makeSpellPreview } from './ui/spell-preview.js';
import { makeSpellbook } from './ui/spellbook.js';
import { PLACES } from './world/place-list.js';
import { makeFight, makeFightView, sectOfPerson } from './combat/fight.js';
import { makeFx } from './fx/engine.js';
import { makeSheetFx } from './fx/tho-sheet.js';
import { makeRockRise } from './fx/tho-rock.js';
import { makeSpellPass } from './fx/pass.js';
import { SPELLS } from './fx/spells.js';
import { MOVES } from './combat/moves.js';
import { makeIceSpikes } from './fx/bang-spikes.js';
import { makeSpectacle } from './fx/spectacle.js';
import { makeGameRpg } from './world/game-rpg.js';
import { STYLES } from './combat/styles.js';
import { effectFor } from './fx/families.js';
import { attachAdminClient } from './data/admin-store.js';

const params = new URLSearchParams(location.search), canvas = document.getElementById('view');
const kept = (store, k) => { try { return store.getItem(k); } catch { return null; } }, keep = (store, k, v) => { try { store.setItem(k, v); } catch { /* private mode: play on without saving */ } };
const autoTier = detectDefaultTier();
const tier = [params.get('q'), kept(localStorage, 'quality'), autoTier].find((q) => q && TIERS[q]);
setMaxFps(TIERS[tier]?.maxFps || 0);
const still = params.has('t'), who = params.get('who'), walking = who !== null || (!still && !params.has('tour') && !params.has('place'));
const person = [params.get('p'), kept(localStorage, 'person'), 'lang-tieu'].find((id) => PEOPLE.some(([k]) => k === id)), coming = walking ? Promise.all([fetchPerson(person), wornFace(person)]) : null;
if(walking&&!who&&params.has('arena')){
  const [{enterArena},[body,face]]=await Promise.all([import('./arena/game.js'),coming]);
  enterArena({canvas,body,face,person,tier,params});
}else{
const world = createScene(canvas, tier, params.get('place'), walking, params.get('weather'));

if (!walking) {                                              // scenery only: the camera path, or one frame of it
  setDraw(world.draw);
  if (still) { const t = Number(params.get('t')) || 0; renderAt(t); addEventListener('resize', () => { world.resize(); renderAt(t); }); } else { addEventListener('resize', world.resize); play(0); }
} else {
  const [body, face] = await coming, saved = JSON.parse(kept(sessionStorage, 'at') ?? 'null'), startT = saved?.t ?? 0; try { sessionStorage.removeItem('at'); } catch { /* nothing kept */ }
  const start = who ? findSpot(who).at : saved ?? findSpot('square/spawn').at, me = makePlayer(world, start, body), look = (at) => (cam) => { me.follow.pose(cam); return at; }; if (face) me.body.wear(face);
  if (still) {
    const t = Number(params.get('t')) || 0, n = (k, d) => (params.has(k) ? Number(params.get(k)) : d);
    setDraw((s) => { const at = me.still({ t: s, id: who, pose: params.get('pose') ?? 'stand', phase: n('ph', 0.1), yaw: n('yaw', 0.6), pitch: n('pitch', 0.12), reach: n('reach', 5.4), look: params.get('mood') }); world.draw(s, look(at)); }); renderAt(t);
  } else {
    let now = 0, target = null, rpg = null, charAura = null;
    // Instant Teleport ("Bấm là Tele đi!") to any Open World landmark with cinematic camera swoop & golden seal!
    const teleportTo = (p) => {
      const dest = findSpot(p.id).at;
      const st = me.mover.state;
      if (st.seat) me.mover.stand();
      st.x = dest.x; st.z = dest.z; st.y = world.walk.groundAt(dest.x, dest.z); st.face = dest.face; st.v = 0;
      me.follow.state.yaw = dest.face;
      me.follow.swoop();
      me.body.soft.reset();
      charAura?.onTeleport();
      target = null;
      hud.menu(false);
      hud.say(`✦ Đã truyền tống tới ${nameOf(p)}`, now);
      rpg?.onTeleport(p.id, now);
    };
    const travel = (p) => teleportTo(p);
    const act = () => { if (mountSys.getMountId()!=='none') return; if (me.mover.state.seat) me.mover.stand(); else { const s = me.seatNear(); if (s) me.mover.sitOn(s); } };
    const keepPlace = () => { const s = me.mover.state, at = s.seat?.back ?? s; keep(sessionStorage, 'at', JSON.stringify({ x: at.x, z: at.z, face: at.face, t: now })); };
    const hud = makeHud({ travel, act, tier, mood: me.setMood, talk: () => { const f = me.body.face; f.talk(!f.talking); return f.talking; }, workshop: () => { keepPlace(); location.href = `./nhan-vat.html?p=${person}`; }, sects: () => { keepPlace(); location.href = `./mon-phai.html?p=${person}`; }, fpsOn: params.has('fps'), setTier(q) {
      if (q === tier) return; const u = new URL(location.href); keep(localStorage, 'quality', q); keepPlace();
      u.searchParams.delete('q'); u.searchParams.delete('who'); history.replaceState(null, '', u); location.reload();
    } });
    const arena=document.createElement('button');
    arena.textContent='Đấu trường · Tiên Cảnh';
    arena.onclick=()=>{keepPlace();const url=new URL(location.href);url.searchParams.set('arena','1');url.searchParams.set('p',person);location.href=url.href;};
    const adminBtn=document.createElement('button');
    adminBtn.textContent='Admin';
    adminBtn.onclick=()=>{window.open('./admin.html','_blank');};
    const assetsBtn=document.createElement('button');
    assetsBtn.textContent='Kho Assets';
    assetsBtn.onclick=()=>{keepPlace();location.href='./assets.html';};
    const top=document.querySelector('.hud .top');
    top.append(arena,assetsBtn,adminBtn);
    attachAdminClient({
      getTelemetry:()=>({
        name:person,sect:sectOfPerson(person),mode:'Thế Giới Mở',
        location:`(${Math.round(me.mover.state.x)}, ${Math.round(me.mover.state.z)})`,
        realm:'Du Hành',hp:160,maxHp:160,damage:0,kills:0,
      }),
      onConfig(cfg){if(cfg.weather)world.setWeather(cfg.weather);},
      onCommand(cmd){
        if(cmd.type==='tele-world'){const p=PLACES.find(x=>x.id===cmd.placeId);if(p)teleportTo(p);}
        else if(cmd.type==='tele-arena'){keepPlace();const url=new URL(location.href);url.searchParams.set('arena','1');url.searchParams.set('p',person);location.href=url.href;}
        else if(cmd.type==='announce'&&cmd.text){hud.say('✦ Thiên Đạo: '+cmd.text,now);}
      },
    });
    // ?mon= lets the player try a sect that does not have its own character yet.
    const sect = Object.hasOwn(SPELLS, params.get('mon')) ? params.get('mon') : sectOfPerson(person);
    let realmLevel = Math.max(0, Math.min(CULTIVATION_REALMS.length - 1, Number(kept(localStorage, 'rpg_realm')) || 0));
    const trungKy = makeTrungKyTier(me.body.world, sect, person);
    world.scene.add(trungKy.root);
    charAura = makeCharacterAura({ scene: world.scene, colorHex: getSectTheme(sect).primary, lite: tier === 'potato' });
    const weaponFx = makeWeaponHolder(me.body.world);
    weaponFx.setWeapon(kept(localStorage, 'weaponId') || DEFAULT_WEAPON_BY_PERSON[person] || 'mac-van-but');
    weaponFx.setStance(kept(localStorage, 'weaponStance') || 'hand');
    world.scene.add(weaponFx.root);

    // Pháp Bảo, Thú Cưỡi (Blender-Sculpted Dragon & Phoenix) & Linh Thú Đồng Hành + Free 3D Flight (Space/C)!
    const mountSys = makeMountSystem(world.scene);
    const flightDock = document.createElement('div');
    flightDock.style.cssText = 'position:fixed;right:14px;bottom:max(106px,calc(env(safe-area-inset-bottom) + 92px));z-index:16;display:none;flex-direction:column;align-items:flex-end;gap:6px';
    flightDock.innerHTML = `
      <div id="fly-alt" style="background:rgba(13,18,27,.82);border:1px solid rgba(226,201,143,.45);border-radius:99px;padding:3px 11px;color:#ffe49c;font:600 11.5px system-ui,sans-serif;backdrop-filter:blur(6px)">☁ Độ cao: 0m</div>
      <div style="display:flex;gap:6px">
        <button id="fly-up" type="button" class="rpg-btn" style="padding:7px 11px">⬆ Bay lên (Space)</button>
        <button id="fly-dn" type="button" class="rpg-btn" style="padding:7px 11px">⬇ Hạ xuống (C)</button>
      </div>`;
    document.body.append(flightDock);
    const flyAltEl = flightDock.querySelector('#fly-alt');
    const flyKeys = { up: false, dn: false };
    const syncClimb = () => me.mover.setFlight({ climb: (flyKeys.up ? 1 : 0) - (flyKeys.dn ? 1 : 0) });
    for (const [sel, k] of [['#fly-up', 'up'], ['#fly-dn', 'dn']]) {
      const b = flightDock.querySelector(sel);
      b.onpointerdown = () => { flyKeys[k] = true; syncClimb(); };
      b.onpointerup = b.onpointerleave = b.onpointercancel = () => { flyKeys[k] = false; syncClimb(); };
    }
    addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
      if (mountSys.getMountId() === 'none') return;
      if (e.code === 'Space' || e.code === 'KeyE') { e.preventDefault(); flyKeys.up = true; syncClimb(); }
      if (e.code === 'KeyC' || e.code === 'ControlLeft') { flyKeys.dn = true; syncClimb(); }
    });
    addEventListener('keyup', (e) => {
      if (e.code === 'Space' || e.code === 'KeyE') { flyKeys.up = false; syncClimb(); }
      if (e.code === 'KeyC' || e.code === 'ControlLeft') { flyKeys.dn = false; syncClimb(); }
    });

    addEventListener('blur',()=>{
      flyKeys.up=flyKeys.dn=false;
      syncClimb();
    });
    const syncFlightState = (m) => {
      const flying = m.id !== 'none';
      if(flying && me.mover.state.seat)me.mover.stand();
      const large = m.kind === 'thu-cuoi';
      if (large !== !!me.follow.state.flight) me.follow.state.pitch = large ? .43 : .17;
      me.follow.state.flight = large;
      document.body.classList.toggle('sky-riding',large);
      flyKeys.up=flyKeys.dn=false;
      me.mover.setFlight({ active:flying, speedMult:m.speedMult || 1, climb:0, span:large?m.camReach*.47:0 });
      flightDock.style.display = flying ? 'flex' : 'none';
    };
    const applyMount = (id) => {
      const m = mountSys.setMount(id);
      keep(localStorage, 'mountId', m.id);
      me.setMountLift(m.lift);
      me.follow.state.reach = m.camReach || 5.4;
      syncFlightState(m);
      if (m.id !== 'none') hud.say(`🐉 Triệu hồi ${m.name} · Giữ Space bay lên / C hạ xuống!`, now);
      else hud.say('✦ Thu hồi Pháp Bảo / Thú Cưỡi', now);
    };
    const applyCompanion = (id) => {
      const c = mountSys.setCompanion(id);
      keep(localStorage, 'companionId', c.id);
      if (c.id !== 'none') hud.say(`🦊 Linh Thú đồng hành: ${c.name}`, now);
      else hud.say('✦ Thu hồi Linh Thú', now);
    };
    const initM = mountSys.setMount(kept(localStorage, 'mountId') || 'none');
    me.setMountLift(initM.lift);
    syncFlightState(initM);
    if (initM.lift > 0) me.follow.state.reach = initM.camReach;
    mountSys.setCompanion(kept(localStorage, 'companionId') || 'none');

    // Sleek Pháp Bảo · Thú Cưỡi · Linh Thú Selector Button & Modal (Hotkey: V)
    const mountBtn = document.createElement('button');
    mountBtn.textContent = '🐉 Pháp Bảo · Thú Cưỡi (V)';
    top.append(mountBtn);
    const mountModal = document.createElement('div');
    mountModal.className = 'rpg-modal';
    mountModal.hidden = true;
    const renderMountModal = () => {
      const curM = mountSys.getMountId(), curC = mountSys.getCompanionId();
      mountModal.innerHTML = `<div class="rpg-box" style="width:min(540px,94vw);max-height:86vh;overflow:auto">
        <div class="rpg-box-head"><h3>🐉 Pháp Bảo · Thú Cưỡi · Linh Thú</h3><button class="rpg-btn" id="m-close" type="button">Đóng</button></div>
        <div style="font-size:12px;color:#f4d68c;margin-bottom:6px;font-weight:600">PHÁP BẢO & THÚ CƯỠI (Ngự không · Tăng tốc)</div>
        <div id="m-list" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:7px;margin-bottom:14px"></div>
        <div style="font-size:12px;color:#8ef0d2;margin-bottom:6px;font-weight:600">LINH THÚ ĐỒNG HÀNH (Bay lượn bên vai)</div>
        <div id="c-list" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:7px"></div>
      </div>`;
      mountModal.querySelector('#m-close').onclick = () => { mountModal.hidden = true; };
      const mList = mountModal.querySelector('#m-list');
      for (const m of MOUNTS) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'rpg-btn';
        b.style.cssText = `text-align:left;padding:9px 10px;border-color:${curM === m.id ? '#ffdf86' : 'rgba(226,201,143,.28)'};background:${curM === m.id ? 'rgba(226,201,143,.22)' : 'rgba(20,26,38,.9)'}`;
        b.innerHTML = `<div style="font-weight:700;color:#ffe6a2">${m.name}</div><div style="font-size:11px;color:#b8c4d4;margin-top:2px">${m.desc}</div>`;
        b.onclick = () => { applyMount(m.id); renderMountModal(); };
        mList.append(b);
      }
      const cList = mountModal.querySelector('#c-list');
      for (const c of COMPANIONS) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'rpg-btn';
        b.style.cssText = `text-align:left;padding:9px 10px;border-color:${curC === c.id ? '#8ef0d2' : 'rgba(226,201,143,.28)'};background:${curC === c.id ? 'rgba(88,226,196,.18)' : 'rgba(20,26,38,.9)'}`;
        b.innerHTML = `<div style="font-weight:700;color:#9ef6df">${c.name}</div><div style="font-size:11px;color:#b8c4d4;margin-top:2px">${c.desc}</div>`;
        b.onclick = () => { applyCompanion(c.id); renderMountModal(); };
        cList.append(b);
      }
    };
    mountBtn.onclick = () => { mountModal.hidden = !mountModal.hidden; if (!mountModal.hidden) renderMountModal(); };
    mountModal.onclick = (e) => { if (e.target === mountModal) mountModal.hidden = true; };
    document.body.append(mountModal);
    const scenic = document.createElement('style');
    scenic.textContent = `
      body.scenic > :not(#view):not(.cine-bar){visibility:hidden!important}
      .cine-bar{position:fixed;left:0;right:0;height:0;background:#050608;z-index:40;pointer-events:none;transition:height .42s cubic-bezier(.22,1,.36,1)}
      .cine-bar.top{top:0}.cine-bar.bot{bottom:0}
      body.scenic .cine-bar{height:clamp(34px,6.5vh,72px)}
    `;
    document.head.append(scenic);
    const barTop = document.createElement('div'); barTop.className = 'cine-bar top';
    const barBot = document.createElement('div'); barBot.className = 'cine-bar bot';
    document.body.append(barTop, barBot);
    const scenicButton = document.createElement('button');
    scenicButton.textContent = 'Ngắm cảnh (H)';
    scenicButton.title = 'Nhấn H, Esc hoặc chạm hai lần để hiện lại giao diện';
    top.append(scenicButton);
    function scenery(on) {
      document.body.classList.toggle('scenic',on);
      if (on) mountModal.hidden = true;
    }
    scenicButton.onclick = () => scenery(true);
    canvas.addEventListener('dblclick',()=>scenery(false));
    canvas.addEventListener('pointerup',e=>{
      if(e.pointerType==='touch' && document.body.classList.contains('scenic'))scenery(false);
    });
    addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
      if (e.code === 'KeyH' && !e.repeat) scenery(!document.body.classList.contains('scenic'));
      if (e.code === 'Escape' || e.code === 'KeyV') scenery(false);
      if (e.code === 'KeyV') { mountModal.hidden = !mountModal.hidden; if (!mountModal.hidden) renderMountModal(); }
      if (e.code === 'Escape' && !mountModal.hidden) mountModal.hidden = true;
    });
    me.body.setOutfitDye(kept(localStorage, 'outfitDye') || 'original');
    const applyWorldRealm = (lvl) => {
      realmLevel = Math.max(0, Math.min(CULTIVATION_REALMS.length - 1, lvl | 0));
      keep(localStorage, 'rpg_realm', String(realmLevel));
      trungKy.setRealmLevel(realmLevel);
      me.body.setRealm(realmLevel, getSectTheme(sect).primary);
    };
    applyWorldRealm(realmLevel);

    let skyTimeOffset = 60;
    // Real Playable Xianxia RPG Gameplay Loop (HP/Linh Lực/Tu Vi, Collectibles, Meditation, Quests, Alchemy, Mini-Map, 3D Breakthrough!)
    rpg = makeGameRpg({
      scene: world.scene, walk: world.walk, low: tier === 'low' || tier === 'potato',
      personId: person,
      sectId: sect,
      getRealm: () => realmLevel,
      setRealm: (lvl) => applyWorldRealm(lvl),
      isMeditating: () => !!me.mover.state.seat,
      toggleMeditate: () => {
        if(mountSys.getMountId()!=='none'){hud.say('Hãy đáp xuống và thu hồi thú cưỡi trước khi tọa thiền', now);return;}
        const st = me.mover.state;
        if (st.seat) { me.mover.stand(); hud.say('✦ Kết thúc tọa thiền', now); }
        else {
          const y = world.walk.groundAt(st.x, st.z);
          me.mover.sitOn({ x: st.x, y, z: st.z, face: st.face, kind: 'meditate', back: { x: st.x, z: st.z, face: st.face } });
          hud.say('🧘 Tọa thiền hấp thụ linh khí thiên địa...', now);
        }
      },
      onBreakthroughFx: () => {
        const st = me.mover.state;
        if (!pass.status.reduced) me.follow.impulse(0.32);
        spectacle.onCast({ ox: st.x, oz: st.z, tx: st.x, tz: st.z, face: st.face, power: 6, vfxScale: 1.85, color: '#f6d478', t: now });
        spectacle.onImpact({ x: st.x, z: st.z, face: st.face, power: 6, vfxScale: 1.85, color: '#f6d478', t: now });
      },
      onCycleSky: (mode) => {
        if (mode === 'day') { skyTimeOffset = 60 - now; world.setWeather('clear'); }
        else if (mode === 'sunset') { skyTimeOffset = 185 - now; world.setWeather('clear'); }
        else if (mode === 'night') { skyTimeOffset = 305 - now; world.setWeather('clear'); }
        else if (mode === 'rain') { skyTimeOffset = 115 - now; world.setWeather('rain'); }
      },
      onEquipMount: (id) => applyMount(id),
      onEquipWeapon: (id) => { weaponFx.setWeapon(id); keep(localStorage, 'weaponId', id); },
      onChooseSect: (newSectId) => {
        const u = new URL(location.href);
        u.searchParams.set('mon', newSectId);
        keepPlace();
        location.href = u.href;
      },
      say: (msg, t) => hud.say(msg, t ?? now),
    });

    // Luminous 4-Point Twinkling Spirit Fireflies & Golden Blossom Sparkles in Open World (deterministic time t)
    const MOTE_N = tier === 'potato' ? 0 : tier === 'low' ? 32 : 112;
    let updateWorldMotes = () => {};
    if (MOTE_N > 0) {
      const motePos = new Float32Array(MOTE_N * 3);
      const moteSeed = new Float32Array(MOTE_N * 3);
      for (let i = 0; i < MOTE_N; i++) {
        moteSeed[i * 3]     = (i * 1.6180339) % 1;
        moteSeed[i * 3 + 1] = (i * 2.7182818) % 1;
        moteSeed[i * 3 + 2] = (i * 3.1415926) % 1;
      }
      const moteGeo = new THREE.BufferGeometry();
      moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
      moteGeo.setAttribute('aSeed', new THREE.BufferAttribute(moteSeed, 3));
      const uMoteCenter = { value: new THREE.Vector3() };
      const uMoteCol = { value: new THREE.Color(getSectTheme(sect).primary).lerp(new THREE.Color('#f6d488'), 0.55) };
      const moteMat = new THREE.ShaderMaterial({
        uniforms: { uTime: world.U.uTime, uCenter: uMoteCenter, uCol: uMoteCol },
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: `
          attribute vec3 aSeed;
          uniform float uTime;
          uniform vec3 uCenter;
          varying float vTw, vKind, vRot;
          void main() {
            vKind = step(0.54, aSeed.y); // 0 = twinkling 4-point spirit crystal, 1 = drifting peach blossom petal
            float ang = aSeed.x * 6.2831853 + uTime * (0.04 + aSeed.z * 0.05);
            float rad = 1.6 + aSeed.y * 14.5;
            float sway = sin(uTime * (0.7 + aSeed.z * 0.6) + aSeed.x * 18.0) * (0.55 + vKind * 0.65);
            float px = uCenter.x + cos(ang) * rad + sway;
            float pz = uCenter.z + sin(ang) * rad + cos(uTime * 0.5 + aSeed.y * 18.0) * (0.55 + vKind * 0.5);
            float fallSpeed = vKind > 0.5 ? -0.34 : (aSeed.y > 0.25 ? 0.18 : -0.14);
            float py = uCenter.y + 0.35 + mod(aSeed.z * 5.8 + uTime * fallSpeed, 5.8);
            vTw = 0.28 + 0.72 * pow(0.5 + 0.5 * sin(uTime * (2.6 + aSeed.y * 3.8) + aSeed.x * 31.4), 2.0);
            vRot = uTime * (1.4 + aSeed.x * 2.2) + aSeed.z * 6.28;
            vec4 mv = modelViewMatrix * vec4(px, py, pz, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = clamp((17.0 + aSeed.y * 16.0) * (6.8 / max(1.5, -mv.z)), 4.5, 36.0);
          }`,
        fragmentShader: `
          uniform vec3 uCol;
          varying float vTw, vKind, vRot;
          void main() {
            vec2 q = gl_PointCoord - 0.5;
            if (vKind > 0.5) {
              // Delicate fluttering peach-blossom / golden spirit petal
              float c = cos(vRot), s = sin(vRot);
              vec2 p = mat2(c, -s, s, c) * q * vec2(1.4, 2.3);
              float d = length(p);
              if (d > 0.48) discard;
              float edge = smoothstep(0.48, 0.16, d);
              vec3 petalCol = mix(vec3(0.98, 0.72, 0.76), vec3(1.0, 0.94, 0.84), smoothstep(-0.25, 0.32, p.y));
              gl_FragColor = vec4(petalCol, edge * 0.62);
              return;
            }
            float r = length(q) * 2.0;
            if (r > 1.0) discard;
            float core = exp(-r * r * 14.0);
            float rays = exp(-abs(q.x) * 22.0) * exp(-abs(q.y) * 5.0) + exp(-abs(q.y) * 22.0) * exp(-abs(q.x) * 5.0);
            float a = (core * 1.15 + rays * 0.95 + pow(max(0.0, 1.0 - r), 2.5) * 0.42) * vTw;
            vec3 col = mix(uCol, vec3(1.0, 0.98, 0.92), clamp(core * 0.8 + rays * 0.4, 0.0, 1.0));
            gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
          }`,
      });
      const worldMotes = new THREE.Points(moteGeo, moteMat);
      worldMotes.frustumCulled = false;
      world.scene.add(worldMotes);
      updateWorldMotes = (_t, cx, cy, cz) => { uMoteCenter.value.set(cx, cy, cz); };
    }

    const fight = makeFight(sect), fightView = makeFightView(), effects = [];
    const pass = makeSpellPass(world.renderer, {
      mobile: navigator.userAgentData?.mobile || /Android|iPhone|iPad|iPod/.test(navigator.userAgent) ||
        (navigator.maxTouchPoints > 0 && Math.min(innerWidth,innerHeight) <= 540),
      reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
      low: tier === 'low' || tier === 'potato',
      bloom: params.get('bloom') !== '0',
    });
    const spectacle = makeSpectacle(tier === 'low' || tier === 'potato');
    pass.scene.add(spectacle.group);
    let feet = { x: 0, y: 0, z: 0 };
    function fxFor(id, move) {
      if (move.vfx === 'bang') return makeIceSpikes(feet, world.scene, now);
      if (move.vfx === 'tho') {
        if (params.get('tho') === 'sheet') return makeSheetFx(feet, world.scene, world.camera, now);
        if (params.get('tho') === 'code') return makeRockRise(feet, world.scene, now);
        id = 'hoang-phong-coc';
      }
      const school = SPELLS[id];
      if (school && Object.hasOwn(school.forms, move.vfx)) {
        const spec = MOVES[id].find(m => m.vfx === move.vfx);
        const action=performanceFor(RULES[move.vfx]);
        me.cast(spec, school.forms[move.vfx], now, action);
        const face = me.mover.state.face;
        const rm = CULTIVATION_REALMS[realmLevel] || CULTIVATION_REALMS[0];
        const spellColor = STYLES[move.vfx]?.body ?? school.palette[0];
        rpg?.onCast(spec?.dmg || 2, now);
        if (!pass.status.reduced && (spec?.dmg || 0) >= 3) me.follow.impulse(Math.min(0.28, (spec.dmg - 1.5) * 0.055));
        spectacle.onCast({
          ox: feet.x, oz: feet.z,
          tx: feet.x + Math.sin(face) * 4.5, tz: feet.z + Math.cos(face) * 4.5,
          face, power: (spec?.dmg || 2) + (rm.powerBonus || 0),
          vfxScale: rm.vfxScale || 1.0, color: spellColor, t: now,
        });
        return school.make({ ...feet, action, reduced:pass.status.reduced, move: spec, bones: me.body.world, face }, pass.scene, now);
      }
      return makeFx(effectFor(id, move), feet, world.scene, now);
    }
    function spawn(id, move) {
      // Retire only old visuals when casts overlap. Combat and damage are unchanged.
      if (effects.length >= pass.maxCasts) effects.shift().dispose();
      effects.push(fxFor(id, move));
    }
    const launch = fired => {
      for (const move of fired) {
        if (mountSys.getMountId()==='none') rpg?.attack(RULES[move.vfx],feet,me.mover.state.face,now);
        spawn(sect,move);
      }
    };
    makeSpellPreview({ sect, spawn, weather: params.get('weather'), chooseWeather: world.setWeather, closeTravel: () => hud.menu(false) });

    // Bảng Ấn Thức (Spellbook UI for J/K/L/U/I/O combos — Hotkey: N)
    const spellbook = makeSpellbook({ getSect: () => sect, onCastMove: (m) => spawn(sect, m) });
    const sbBtn = document.createElement('button');
    sbBtn.textContent = '📜 Ấn Thức (N)';
    sbBtn.onclick = () => spellbook.toggle();
    top.append(sbBtn);
    addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
      if (e.code === 'KeyN' && !e.repeat) spellbook.toggle();
      if (e.code === 'Escape' && spellbook.isOpen()) spellbook.toggle(false);
    });

    // Sleek Clickable J K L U I O Combo Dock at bottom-center (positioned above contextual sit/meditate button!)
    const comboDock = document.createElement('div');
    comboDock.className='world-combos';
    comboDock.style.cssText = 'position:fixed;left:50%;bottom:max(66px,calc(env(safe-area-inset-bottom) + 54px));transform:translateX(-50%);display:flex;gap:6px;z-index:16;pointer-events:auto';
    for (const [k, lbl] of [['J', 'Đánh'], ['K', 'Trọng'], ['L', 'Kỹ'], ['U', 'Hất'], ['I', 'Lướt'], ['O', 'Kết']]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = `<b style="color:#f4d68c">${k}</b> <span style="font-size:11px;opacity:.85">${lbl}</span>`;
      b.style.cssText = 'background:rgba(16,20,28,.76);color:#f1ece0;border:1px solid rgba(226,201,143,.45);border-radius:4px;padding:7px 11px;font:13px system-ui,sans-serif;cursor:pointer;backdrop-filter:blur(4px)';
      b.onclick = () => launch(fight.press(k, now));
      comboDock.append(b);
    }
    document.body.append(comboDock);
    const read = makeInput(canvas, { drag: me.follow.drag, zoom: me.follow.zoom, act, menu: () => hud.menu(), fps: () => hud.fps(), combo: (k) => launch(fight.press(k, now)) }), dir = { x: 0, z: 0 };
    const want = () => { const i = read(), y = me.follow.state.yaw; if (!i.x && !i.y) return null; dir.x = Math.sin(y) * i.y - Math.cos(y) * i.x; dir.z = Math.cos(y) * i.y + Math.sin(y) * i.x; return dir; };
    setDraw((t) => {
      now = t; const at = me.update(t, want); feet = { x: at.x, y: at.y, z: at.z };
      me.body.uniforms.uDrench.value.z = t;
      trungKy.update(t, me.mover.state.v > 0.25);
      charAura?.update(t, at.x, at.groundY, at.z, { meditating: me.mover.state.seat?.kind === 'meditate', speed: me.mover.state.v });
      weaponFx.update(t);
      mountSys.update(t, at.x, at.groundY, at.z, at.face, at.pitch, at.turn);
      if (mountSys.getMountId() !== 'none') flyAltEl.textContent = `☁ Độ cao: ${Math.round(me.mover.state.flyAlt + mountSys.getLift())}m`;
      spectacle.update(t, me.body.world, effects.length > 0);
      rpg?.update(t, at.x, at.y, at.z, me.mover.state.face);
      updateWorldMotes(t, at.x, at.y, at.z);
      for (let k = effects.length - 1; k >= 0; k--) if (!effects[k].update(t)) { effects[k].dispose(); effects.splice(k, 1); }
      if (target && !me.mover.travelling) target = null;
      launch(fight.update(t)); fightView.draw(fight.view(t));
      world.draw(t + skyTimeOffset, look(at), pass);
      hud.frame(t, { target, action: me.mover.state.seat ? 'Đứng dậy' : me.mover.travelling ? null : me.seatNear()?.label });
    });
    addEventListener('resize', world.resize);
    window.__play = { me, travel, PLACES, frame: renderAt, effects, feetOf: () => feet, scene: world.scene, pass, spawn };
    if (!params.has('hold')) play(startT);
  }
}
if (params.has('probe')) window.__world = world;   // for tests/probe.mjs
}
window.__ready = true;
