// ⚡ ĐỘ KIẾP LÔI ĐÌNH 3D SINH TỬ (Signature 3D Heavenly Tribulation & Parry System)
// Spawns a 35m swirling storm vortex overhead, jagged 3D lightning bolts, shrinking ground telegraph,
// Sekiro-style [G] Golden Bagua Parry counter-deflection, Web Audio thunder/clang, and Ascension Light Pillar!
import * as THREE from 'three';

let sfxCtx = null;
function getAudio() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!sfxCtx) sfxCtx = new AC();
    if (sfxCtx.state === 'suspended') sfxCtx.resume().catch(() => {});
    return sfxCtx;
  } catch { return null; }
}

function playThunder(heavy = true) {
  const ctx = getAudio();
  if (!ctx) return;
  try {
    const dur = heavy ? 1.55 : 0.85;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, heavy ? 1.4 : 2.0);
      d[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(heavy ? 360 : 520, ctx.currentTime);
    lp.frequency.exponentialRampToValueAtTime(65, ctx.currentTime + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(heavy ? 0.32 : 0.16, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    src.connect(lp); lp.connect(gain); gain.connect(ctx.destination);
    src.start();
  } catch { /* ignore */ }
}

function playParryClang() {
  const ctx = getAudio();
  if (!ctx) return;
  try {
    const t0 = ctx.currentTime;
    for (const [f, v, dur] of [[880, 0.16, 0.55], [1318.5, 0.12, 0.48], [1760, 0.08, 0.40]]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t0);
      osc.frequency.exponentialRampToValueAtTime(f * 0.96, t0 + dur);
      g.gain.setValueAtTime(v, t0);
      g.gain.exponentialRampToValueAtTime(0.0005, t0 + dur);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(t0); osc.stop(t0 + dur + 0.03);
    }
  } catch { /* ignore */ }
}

// Build a jagged, multi-branched 3D lightning bolt mesh from (0, h, 0) down to (0, 0, 0)
function buildBoltSegments(height = 24, jitter = 1.45, seed = 1) {
  const pts = [];
  const steps = 16;
  const rand = (n) => {
    const x = Math.sin(seed * 91.7 + n * 17.3) * 43758.5453;
    return (x - Math.floor(x)) * 2 - 1;
  };
  let px = 0, py = height, pz = 0;
  for (let i = 1; i <= steps; i++) {
    const u = i / steps;
    const spread = Math.sin(u * Math.PI) * jitter;
    const nx = i === steps ? 0 : rand(i * 3) * spread;
    const ny = height * (1 - u);
    const nz = i === steps ? 0 : rand(i * 3 + 1) * spread;
    pts.push(px, py, pz, nx, ny, nz);
    // Side fork branches
    if (i > 2 && i < steps - 2 && i % 3 === 0) {
      let bx = nx, by = ny, bz = nz;
      for (let b = 1; b <= 4; b++) {
        const bnx = bx + rand(i * 11 + b * 2) * 1.15;
        const bny = by - height / steps * 0.82;
        const bnz = bz + rand(i * 11 + b * 2 + 1) * 1.15;
        pts.push(bx, by, bz, bnx, bny, bnz);
        bx = bnx; by = bny; bz = bnz;
      }
    }
    px = nx; py = ny; pz = nz;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return geo;
}

export function makeTribulation({ scene, onToast, onDamage, onHeal, onVictory, onDefeat }) {
  const root = new THREE.Group();
  root.name = 'heavenly-tribulation-3d';
  root.visible = false;
  scene.add(root);

  // 1. 35m Swirling Dark Thundercloud Vortex Overhead (Custom GLSL Shader)
  const uTime = { value: 0 };
  const uFlash = { value: 0 };
  const cloudMat = new THREE.ShaderMaterial({
    uniforms: { uTime, uFlash },
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      uniform float uTime, uFlash;
      varying vec2 vUv;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float vn(vec2 p){
        vec2 i = floor(p), f = fract(p);
        f = f*f*(3.0-2.0*f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
      }
      float fbm(vec2 p){
        float s = 0.0, a = 0.5;
        for(int i=0;i<4;i++){ s += a*vn(p); p = p*2.04 + vec2(13.2, 7.8); a *= 0.5; }
        return s;
      }
      void main(){
        vec2 c = vUv - 0.5;
        float r = length(c) * 2.0;
        if(r > 1.0) discard;
        float ang = atan(c.y, c.x) + uTime * 0.42 - r * 2.6;
        vec2 sp = vec2(cos(ang), sin(ang)) * r * 3.8;
        float n = fbm(sp + vec2(uTime * 0.12, -uTime * 0.08));
        float edge = smoothstep(1.0, 0.28, r);
        float eye = smoothstep(0.06, 0.26, r);
        float crack = pow(smoothstep(0.58, 0.86, n), 3.0) * (0.45 + uFlash * 2.8);
        vec3 darkCloud = mix(vec3(0.04, 0.045, 0.065), vec3(0.14, 0.15, 0.20), n);
        vec3 boltCol = vec3(0.95, 0.86, 0.62) * crack;
        vec3 col = darkCloud + boltCol;
        float a = clamp(edge * (0.58 + 0.38 * n) * (0.45 + 0.55 * eye), 0.0, 0.94);
        gl_FragColor = vec4(col, a);
      }`,
  });
  const vortexMesh = new THREE.Mesh(new THREE.PlaneGeometry(46, 46), cloudMat);
  vortexMesh.rotation.x = Math.PI * 0.5;
  vortexMesh.position.y = 24;
  root.add(vortexMesh);

  // 2. Ground Shrinking Telegraph Target Ring + Warning Glow
  const teleMat = new THREE.MeshBasicMaterial({ color: '#e8c474', transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const teleOuter = new THREE.Mesh(new THREE.RingGeometry(2.6, 2.85, 36), teleMat);
  teleOuter.rotation.x = -Math.PI * 0.5; teleOuter.position.y = 0.16;
  const teleShrink = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.35, 36), new THREE.MeshBasicMaterial({
    color: '#ffdf92', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  }));
  teleShrink.rotation.x = -Math.PI * 0.5; teleShrink.position.y = 0.18;
  root.add(teleOuter, teleShrink);

  // 3. Jagged 3D Multi-Branch Lightning Bolts + GLSL Plasma Core Pillar
  const boltGroup = new THREE.Group();
  boltGroup.visible = false;
  const boltLineMat = new THREE.LineBasicMaterial({ color: '#fff4cc', transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending });
  let boltLines = new THREE.LineSegments(buildBoltSegments(24, 1.5, 1), boltLineMat);
  const uBoltCol = { value: new THREE.Color('#ffe49c') };
  const uBoltAlpha = { value: 0.9 };
  const boltCoreMat = new THREE.ShaderMaterial({
    uniforms: { uTime, uCol: uBoltCol, uAlpha: uBoltAlpha },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      uniform float uTime, uAlpha;
      uniform vec3 uCol;
      varying vec2 vUv;
      float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){
        vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y);
      }
      void main(){
        float twist = vUv.x * 6.0 + vUv.y * 5.0 - uTime * 22.0;
        float arc = vn(vec2(twist, vUv.y * 12.0 + uTime * 18.0));
        float core = exp(-pow((abs(vUv.x - 0.5) * 2.0), 1.4) * 2.2);
        float ribbon = smoothstep(0.32, 0.85, arc);
        float vFade = smoothstep(0.0, 0.06, vUv.y) * smoothstep(1.0, 0.78, vUv.y);
        float flicker = 0.82 + 0.36 * sin(uTime * 55.0 + vUv.y * 14.0);
        vec3 col = mix(uCol * 1.6, vec3(1.0, 0.99, 0.94) * 2.6, clamp(core * 0.8 + ribbon * 0.4, 0.0, 1.0));
        float a = (core * 0.65 + ribbon * 0.55) * vFade * flicker * uAlpha;
        if(a < 0.015) discard;
        gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
      }`,
  });
  const boltCore = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.58, 24, 14, 1, true), boltCoreMat);
  boltCore.position.y = 12;
  const shockRing = new THREE.Mesh(
    new THREE.RingGeometry(0.35, 1.35, 42),
    new THREE.MeshBasicMaterial({ color: '#ffe69c', transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
  );
  shockRing.rotation.x = -Math.PI * 0.5; shockRing.position.y = 0.22;
  boltGroup.add(boltLines, boltCore, shockRing);
  root.add(boltGroup);

  // 4. 3D Golden Bagua Hex-Honeycomb Fresnel Parry Dome (erupts when Player Parries [G]!)
  const shieldGrp = new THREE.Group();
  shieldGrp.visible = false;
  const shieldRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.75, 0.075, 8, 24),
    new THREE.MeshBasicMaterial({ color: '#ffe89c', transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  shieldRing.rotation.x = Math.PI * 0.5; shieldRing.position.y = 1.4;
  const shieldDomeMat = new THREE.ShaderMaterial({
    uniforms: { uTime },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `
      varying vec3 vN, vV; varying vec2 vUv;
      void main(){
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uTime;
      varying vec3 vN, vV; varying vec2 vUv;
      void main(){
        float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.1);
        vec2 g = vec2(vUv.x * 18.0 + uTime * 0.8, vUv.y * 9.0);
        float hex = smoothstep(0.76, 0.94, max(abs(sin(g.x * 3.14159)), abs(sin((g.y + 0.5 * floor(g.x)) * 3.14159))));
        float sweep = exp(-pow((vUv.y - fract(uTime * 1.4)) * 6.0, 2.0));
        vec3 col = mix(vec3(0.95, 0.72, 0.24), vec3(1.0, 0.96, 0.78), clamp(fres + sweep * 0.6, 0.0, 1.0));
        float a = clamp((fres * 0.78 + hex * 0.34 + sweep * 0.32) * smoothstep(0.0, 0.14, vUv.y), 0.0, 0.92);
        if(a < 0.02) discard;
        gl_FragColor = vec4(col * 1.65, a);
      }`,
  });
  const shieldDome = new THREE.Mesh(
    new THREE.SphereGeometry(1.92, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.68),
    shieldDomeMat
  );
  shieldDome.position.y = 0.42;
  shieldGrp.add(shieldRing, shieldDome);
  root.add(shieldGrp);

  // 5. Ascension Golden Pillar of Light (GLSL Spiraling Silk Ribbons + Rising Golden Motes on Victory!)
  const uAscAlpha = { value: 0 };
  const ascMat = new THREE.ShaderMaterial({
    uniforms: { uTime, uAlpha: uAscAlpha },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      uniform float uTime, uAlpha;
      varying vec2 vUv;
      void main(){
        float s1 = pow(0.5 + 0.5 * sin(vUv.x * 18.85 + vUv.y * 10.0 - uTime * 6.5), 3.0);
        float s2 = pow(0.5 + 0.5 * sin(vUv.x * 12.56 - vUv.y * 14.0 - uTime * 4.5), 3.0);
        float vFade = smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.18, vUv.y);
        vec3 col = mix(vec3(0.95, 0.72, 0.22), vec3(1.0, 0.97, 0.84), clamp(s1 * 0.7 + s2 * 0.5, 0.0, 1.0));
        float a = (0.24 + s1 * 0.52 + s2 * 0.36) * vFade * uAlpha;
        if(a < 0.01) discard;
        gl_FragColor = vec4(col * 1.85, clamp(a, 0.0, 0.92));
      }`,
  });
  const ascPillar = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 3.4, 34, 24, 1, true), ascMat);
  ascPillar.position.y = 17;
  ascPillar.visible = false;
  root.add(ascPillar);

  // 6. Cinematic Tribulation Boss HUD Overlay (clean, centered, zero clutter when inactive)
  const hud = document.createElement('div');
  hud.style.cssText = 'position:fixed;top:86px;left:50%;transform:translateX(-50%);z-index:26;display:none;flex-direction:column;align-items:center;gap:8px;pointer-events:none;width:min(460px,92vw)';
  hud.innerHTML = `
    <div style="width:100%;background:rgba(10,12,18,.86);border:1px solid rgba(232,196,116,.55);border-radius:10px;padding:10px 16px;backdrop-filter:blur(10px);box-shadow:0 8px 32px rgba(0,0,0,.65);text-align:center;color:#f5ebd4;font-family:system-ui,sans-serif">
      <div id="tr-title" style="font-size:14px;font-weight:700;letter-spacing:.08em;color:#ffe08a">⚡ THIÊN KIẾP GIÁNG LÂM ⚡</div>
      <div id="tr-sub" style="font-size:12px;color:#cfc4a8;margin-top:2px">Đạo Lôi 1 / 3 · Tụ Lôi...</div>
      <div style="height:6px;background:rgba(255,255,255,.12);border-radius:99px;overflow:hidden;margin-top:7px">
        <div id="tr-bar" style="height:100%;width:0%;background:linear-gradient(90deg,#d8a848,#fff0b8);transition:width .08s linear"></div>
      </div>
    </div>
    <button id="tr-parry-btn" type="button" style="pointer-events:auto;padding:10px 24px;border-radius:99px;border:1px solid rgba(255,224,138,.75);background:rgba(18,22,32,.88);color:#ffe8a4;font:700 13.5px system-ui,sans-serif;cursor:pointer;box-shadow:0 0 24px rgba(255,212,104,.32);transition:transform .1s,background .15s">🛡️ PHẢN LÔI [NHẤN G]</button>
  `;
  document.body.append(hud);
  const titleEl = hud.querySelector('#tr-title');
  const subEl = hud.querySelector('#tr-sub');
  const barEl = hud.querySelector('#tr-bar');
  const parryBtn = hud.querySelector('#tr-parry-btn');

  // Screen flash element for thunder impact
  const flashEl = document.createElement('div');
  flashEl.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:25;opacity:0;transition:opacity .12s ease-out;background:#fff4d8';
  document.body.append(flashEl);

  const st = {
    active: false,
    isRealBreak: false,
    targetStageName: '',
    totalWaves: 3,
    wave: 0,
    phase: 'idle', // 'charge' | 'strike' | 'ascend'
    phaseT: 0,
    chargeDur: 1.85,
    parryArmedUntil: -1,
    parryCdUntil: -1,
    parriedThisWave: false,
    comboMitigation: 0,
    parryCount: 0,
    hpShieldMult: 1.0,
    boltSeed: 1,
    flashTimer: null,
  };

  function screenFlash(col = '#fff4d8', peak = 0.45) {
    clearTimeout(st.flashTimer);
    flashEl.style.background = col;
    flashEl.style.opacity = String(peak);
    st.flashTimer = setTimeout(() => { flashEl.style.opacity = '0'; }, 95);
  }

  function triggerParry(now) {
    if (!st.active || st.phase !== 'charge') return false;
    if (now < st.parryCdUntil) return false;
    st.parryCdUntil = now + 0.62;
    st.parryArmedUntil = now + 0.48; // 0.48s Sekiro parry window
    shieldGrp.visible = true;
    shieldGrp.scale.setScalar(1.0);
    const remain = st.chargeDur - st.phaseT;
    if (remain <= 0.55) {
      st.parriedThisWave = true;
      playParryClang();
      onToast?.('🛡️ THẾ BÁT QUÁI ĐÃ KHÓA — CHUẨN BỊ PHẢN LÔI!');
    } else {
      onToast?.('🛡️ Đỡ hơi sớm! Chờ vòng sáng thu nhỏ gần tâm rồi nhấn [G]!');
    }
    return true;
  }

  parryBtn.onclick = () => triggerParry(uTime.value);

  function start({ isRealBreak = false, targetStageName = 'Trúc Cơ', waves = 3, hpShieldMult = 1.0 } = {}) {
    if (st.active) return false;
    st.active = true;
    st.isRealBreak = isRealBreak;
    st.targetStageName = targetStageName;
    st.totalWaves = waves;
    st.wave = 1;
    st.phase = 'charge';
    st.phaseT = 0;
    st.chargeDur = 1.95;
    st.parryArmedUntil = -1;
    st.parriedThisWave = false;
    st.comboMitigation = 0;
    st.parryCount = 0;
    st.hpShieldMult = hpShieldMult;

    root.visible = true;
    vortexMesh.visible = true;
    teleOuter.visible = true;
    teleShrink.visible = true;
    boltGroup.visible = false;
    shieldGrp.visible = false;
    ascPillar.visible = false;
    hud.style.display = 'flex';
    titleEl.textContent = isRealBreak
      ? `⚡ ĐỘ KIẾP ĐỘT PHÁ · ${targetStageName.toUpperCase()} ⚡`
      : `⚡ THỬ LỬA THIÊN KIẾP · LÔI ĐÌNH ĐỘ KIẾP ⚡`;
    playThunder(false);
    onToast?.('⚡ Mây đen vần vũ! Căn lúc vòng sáng thu nhỏ nhấn [G] để PHẢN LÔI!');
    return true;
  }

  function finish(won) {
    st.active = false;
    if (won) {
      st.phase = 'ascend';
      st.phaseT = 0;
      vortexMesh.visible = false;
      teleOuter.visible = false;
      teleShrink.visible = false;
      boltGroup.visible = false;
      shieldGrp.visible = false;
      ascPillar.visible = true;
      hud.style.display = 'none';
      screenFlash('#ffe8a0', 0.55);
      onVictory?.({ isRealBreak: st.isRealBreak, parryCount: st.parryCount, totalWaves: st.totalWaves });
    } else {
      root.visible = false;
      hud.style.display = 'none';
      screenFlash('#a81c18', 0.5);
      onDefeat?.({ isRealBreak: st.isRealBreak });
    }
  }

  function onPlayerCast(dmg = 1) {
    if (!st.active || st.phase !== 'charge') return;
    st.comboMitigation = Math.min(0.45, st.comboMitigation + 0.16 + dmg * 0.02);
  }

  function update(t, dt, px, py, pz) {
    uTime.value = t;
    if (st.phase === 'ascend') {
      root.position.set(px, py, pz);
      st.phaseT += dt;
      ascPillar.rotation.y = t * 1.2;
      uAscAlpha.value = Math.max(0, 1.0 - st.phaseT / 2.6);
      if (st.phaseT >= 2.6) {
        st.phase = 'idle';
        ascPillar.visible = false;
        root.visible = false;
      }
      return;
    }
    if (!st.active) return;

    root.position.set(px, py, pz);
    st.phaseT += dt;
    uFlash.value = Math.max(0, uFlash.value - dt * 2.5);
    shieldGrp.visible = t < st.parryArmedUntil || (st.phase === 'strike' && st.parriedThisWave);
    if (shieldGrp.visible) shieldRing.rotation.z = t * 2.8;

    if (st.phase === 'charge') {
      const pct = Math.min(1, st.phaseT / st.chargeDur);
      const remain = Math.max(0, st.chargeDur - st.phaseT);
      // Shrinking ground telegraph ring!
      const s = Math.max(0.18, 2.75 * (1 - pct));
      teleShrink.scale.setScalar(s / 0.35);
      barEl.style.width = `${Math.round(pct * 100)}%`;

      const inWindow = remain <= 0.52;
      if (inWindow) {
        subEl.textContent = `⚡ Đạo Lôi ${st.wave}/${st.totalWaves} — SÉT SẮP GIÁNG! NHẤN [G] PHẢN LÔI NGAY!`;
        subEl.style.color = '#ffe894';
        parryBtn.style.background = 'rgba(184,124,24,.92)';
        parryBtn.style.transform = 'scale(1.06)';
        teleShrink.material.color.set('#fff4b8');
      } else {
        subEl.textContent = `Đạo Lôi ${st.wave}/${st.totalWaves} · Tụ Lôi (${remain.toFixed(1)}s) · Tung chiêu J/K/L giảm sát thương`;
        subEl.style.color = '#cfc4a8';
        parryBtn.style.background = 'rgba(18,22,32,.88)';
        parryBtn.style.transform = 'scale(1)';
        teleShrink.material.color.set('#d8a848');
      }

      if (st.phaseT >= st.chargeDur) {
        // STRIKE!
        const parried = st.parriedThisWave || t <= st.parryArmedUntil;
        st.phase = 'strike';
        st.phaseT = 0;
        uFlash.value = 1.0;

        // Rebuild fresh jagged 3D lightning geometry!
        boltGroup.remove(boltLines);
        boltLines.geometry.dispose();
        boltLines = new THREE.LineSegments(buildBoltSegments(24, parried ? 1.0 : 1.75, ++st.boltSeed), boltLineMat);
        boltGroup.add(boltLines);
        boltGroup.visible = true;
        teleOuter.visible = false;
        teleShrink.visible = false;

        if (parried) {
          st.parryCount += 1;
          boltLineMat.color.set('#ffe07a');
          uBoltCol.value.set('#ffd25a');
          playParryClang();
          playThunder(false);
          screenFlash('#ffe8a0', 0.42);
          onHeal?.(0.18);
          onToast?.(`✦ NGHỊCH THIÊN PHẢN LÔI ×${st.parryCount}! (0 sát thương · +18% Linh Lực)`);
        } else {
          boltLineMat.color.set('#e8f2ff');
          uBoltCol.value.set('#b8d4ff');
          playThunder(true);
          screenFlash('#c83428', 0.46);
          const rawPct = (0.36 + st.wave * 0.05) * (1 - st.comboMitigation) / Math.max(1, st.hpShieldMult);
          const alive = onDamage ? onDamage(rawPct) : true;
          if (!alive) {
            finish(false);
            return;
          }
          onToast?.(`⚡ Trúng Đạo Lôi ${st.wave}/${st.totalWaves}! (-${Math.round(rawPct * 100)}% Sinh Lực — nhớ nhấn [G] khi vòng thu nhỏ!)`);
        }
      }
    } else if (st.phase === 'strike') {
      const k = Math.min(1, st.phaseT / 0.72);
      uBoltAlpha.value = (1 - k) * 0.95;
      boltLineMat.opacity = (1 - k) * 0.96;
      shockRing.scale.setScalar(1 + k * 6.0);
      shockRing.material.opacity = (1 - k) * 0.92;
      if (st.phaseT >= 0.75) {
        boltGroup.visible = false;
        if (st.wave >= st.totalWaves) {
          finish(true);
        } else {
          st.wave += 1;
          st.phase = 'charge';
          st.phaseT = 0;
          st.chargeDur = Math.max(1.25, 1.95 - (st.wave - 1) * 0.22);
          st.parriedThisWave = false;
          st.comboMitigation = 0;
          teleOuter.visible = true;
          teleShrink.visible = true;
        }
      }
    }
  }

  return {
    isActive: () => st.active,
    start,
    triggerParry,
    onPlayerCast,
    update,
  };
}
