// The room the figure stands in: one sun, one sky, a floor that never ends. The figure really walks, so cloth and hair feel real speed.
import * as THREE from 'three';
import '../render/tone.js';
import { U } from '../world/air.js';
import { GAIT, SOFT } from '../timing.js';
import { newPose, stride, seated, blend, strideOf } from '../player/gait.js';
import { fetchPerson, makePerson } from '../player/person.js';
import { makeTrungKyTier } from '../player/trung-ky.js';
import { makeFlyingSword } from '../player/flying-sword.js';
import { makeWeaponHolder } from '../player/weapons.js';
import { sectOfPerson } from '../combat/fight.js';
import { getSectTheme } from '../data/cultivation.js';
import { smooth, mix } from '../world/noise.js';

export function makeStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.05, 60);
  renderer.toneMapping = THREE.CustomToneMapping; renderer.toneMappingExposure = 1.08; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const back = new THREE.Color('#141c2c'); scene.background = back; scene.fog = new THREE.Fog(back, 5.8, 18);
  // Sculptural Wuxia 3-Point Studio Lighting: Crisp Warm Key + Controlled Cool Fill (preserves deep cloth folds & metal engraving!) + Rim
  const sun = new THREE.DirectionalLight('#ffecd6', 2.85), sky = new THREE.HemisphereLight('#8cb4e8', '#221f2c', 0.92), rim = new THREE.DirectionalLight('#6eb4ff', 2.75); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -1.6, right: 1.6, top: 2.2, bottom: -1.2, near: 0.5, far: 12 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.012; scene.add(sun, sun.target, sky, rim, rim.target);
  U.uSunCol.value.set('#ffecd6').multiplyScalar(0.95); U.uHorizon.value.set('#4c6e9c').multiplyScalar(0.62); U.uZenith.value.set('#1f3254').multiplyScalar(0.55); U.uNight.value = 0.24;
  // Luminous 4-Point Twinkling Spirit-Stardust & Shimmering Light-Motes (replaces flat matte confetti rectangles!)
  const SPARKLE_N = 96;
  const spPos = new Float32Array(SPARKLE_N * 3);
  const spSeed = new Float32Array(SPARKLE_N * 3);
  for (let i = 0; i < SPARKLE_N; i++) {
    spSeed[i * 3]     = (i * 1.6180339) % 1;
    spSeed[i * 3 + 1] = (i * 2.7182818) % 1;
    spSeed[i * 3 + 2] = (i * 3.1415926) % 1;
  }
  const spGeo = new THREE.BufferGeometry();
  spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
  spGeo.setAttribute('aSeed', new THREE.BufferAttribute(spSeed, 3));
  const uSparkleCol = { value: new THREE.Color('#f4d284') };
  const spMat = new THREE.ShaderMaterial({
    uniforms: { uTime: U.uTime, uCol: uSparkleCol, uCenter: { value: new THREE.Vector3() } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 aSeed;
      uniform float uTime;
      uniform vec3 uCenter;
      varying float vTwinkle;
      varying float vKind;
      void main() {
        float ang = aSeed.x * 6.2831853 + uTime * (0.12 + aSeed.z * 0.18) * (aSeed.y > 0.5 ? 1.0 : -1.0);
        float rad = 0.72 + aSeed.y * 1.85 + sin(uTime * 0.9 + aSeed.x * 12.0) * 0.14;
        float rise = mod(aSeed.z * 2.6 + uTime * (0.14 + aSeed.x * 0.16), 2.65);
        vec3 p = vec3(uCenter.x + cos(ang) * rad, rise + 0.08, uCenter.z + sin(ang) * rad * 0.85 - 0.15);
        vTwinkle = 0.25 + 0.75 * pow(0.5 + 0.5 * sin(uTime * (2.6 + aSeed.y * 4.2) + aSeed.x * 31.4), 2.0);
        vKind = aSeed.y;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float baseSz = (aSeed.y > 0.65 ? 26.0 : 15.0) * (0.65 + 0.55 * vTwinkle);
        gl_PointSize = clamp(baseSz * (4.2 / max(1.2, -mv.z)), 4.0, 38.0);
      }`,
    fragmentShader: `
      uniform vec3 uCol;
      varying float vTwinkle;
      varying float vKind;
      void main() {
        vec2 q = gl_PointCoord - 0.5;
        float r = length(q) * 2.0;
        if (r > 1.0) discard;
        // Crisp 4-point diamond star-glint + soft bokeh halo
        float core = exp(-r * r * 14.0);
        float rays = exp(-abs(q.x) * 22.0) * exp(-abs(q.y) * 5.2) + exp(-abs(q.y) * 22.0) * exp(-abs(q.x) * 5.2);
        float halo = pow(max(0.0, 1.0 - r), 2.6) * 0.45;
        float alpha = (core * 1.15 + rays * (vKind > 0.45 ? 0.95 : 0.35) + halo) * vTwinkle;
        vec3 col = mix(uCol, vec3(1.0, 0.98, 0.92), clamp(core * 0.85 + rays * 0.45, 0.0, 1.0));
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
      }`,
  });
  const sparkles = new THREE.Points(spGeo, spMat);
  sparkles.frustumCulled = false;
  scene.add(sparkles);
  function updatePetals() {
    spMat.uniforms.uCenter.value.set(s.x, 0, s.z);
  }
  const LIGHTING_MODES = {
    wwm:     { bg: '#141c2c', sun: '#ffecd6', sunI: 2.35, sky: '#8cb4e8', gnd: '#2a2836', skyI: 1.45, rim: '#6eb4ff', rimI: 2.65, hor: '#4c6e9c', zen: '#1f3254', night: 0.24 },
    noon:    { bg: '#2c3544', sun: '#fff8ec', sunI: 2.65, sky: '#d8e6f8', gnd: '#5c5248', skyI: 1.75, rim: '#ffe0a8', rimI: 1.85, hor: '#8aa2be', zen: '#4a6486', night: 0.04 },
    sunset:  { bg: '#261a24', sun: '#ffb878', sunI: 2.55, sky: '#d89888', gnd: '#3a2424', skyI: 1.40, rim: '#ff8a5c', rimI: 2.40, hor: '#a8685a', zen: '#3d2842', night: 0.18 },
    lantern: { bg: '#16141a', sun: '#ffd08e', sunI: 2.40, sky: '#88685c', gnd: '#241c18', skyI: 1.20, rim: '#ffaa58', rimI: 2.55, hor: '#7a523e', zen: '#201828', night: 0.36 },
  };
  function setLighting(key) {
    const L = LIGHTING_MODES[key] || LIGHTING_MODES.wwm;
    back.set(L.bg); scene.fog.color.copy(back);
    sun.color.set(L.sun); sun.intensity = L.sunI;
    sky.color.set(L.sky); sky.groundColor.set(L.gnd); sky.intensity = L.skyI;
    rim.color.set(L.rim); rim.intensity = L.rimI;
    U.uSunCol.value.set(L.sun).multiplyScalar(0.95);
    U.uHorizon.value.set(L.hor).multiplyScalar(0.62);
    U.uZenith.value.set(L.zen).multiplyScalar(0.55);
    U.uNight.value = L.night;
  }
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#393d45' })); floor.receiveShadow = true; scene.add(floor);
  floor.material.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = (modelMatrix*vec4(position,1.0)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <color_fragment>', '#include <color_fragment>\nvec2 g = abs(fract(vP.xz) - 0.5), w = fwidth(vP.xz); vec2 l = smoothstep(vec2(0.0), w*1.2, 0.5 - g - 0.006); diffuseColor.rgb *= mix(0.80, 1.0, min(l.x, l.y));'); };

  const A = newPose(), Z = newPose(), P = newPose(), s = { x: 0, z: 0, face: 0, phase: 0.1, v: 0, sit: 0, turn: 0, turnRate: 0 }, view = { yaw: 0.45, pitch: 0.06, reach: 4.6, y: 0.88 };
  let who = null, tierFx = null, flySword = null, weaponFx = null, realmLevel = 0, flightMode = null, weaponId = 'none', weaponStance = 'hand', outfitDye = 'original', last = null, owed = 0, want = 'stand', wind = 1.4, left = 0, folded = 0, near = 0;
  const flat = () => 0;
  function step() {
    const goal = { walk: GAIT.walk, run: GAIT.run }[want] ?? 0, dt = GAIT.tick; s.v += Math.max(-9 * dt, Math.min(6 * dt, goal - s.v)); s.sit = Math.min(1, Math.max(0, s.sit + (want === 'seat' && s.v < 0.05 ? dt : -dt) / 0.9));
    const rate = left ? Math.sign(left) * Math.min(6.5, Math.abs(left) * 9 + 0.4) : 0, d = Math.abs(rate * dt) > Math.abs(left) ? left : rate * dt; left -= d; s.face += d; s.turnRate = d / dt; s.x += Math.sin(s.face) * s.v * dt; s.z += Math.cos(s.face) * s.v * dt; s.phase += s.v * dt / strideOf(s.v);
  }
  let curSect = 'hoang-phong-coc', hoverY = 0, bodyProfile = { age: 1, gender: 'auto' };
  function applyRealmVisuals() {
    const th = getSectTheme(curSect);
    who?.setRealm(realmLevel, th.primary);
    who?.setBodyProfile(bodyProfile);
    who?.setOutfitDye(outfitDye);
    tierFx?.setRealmLevel(realmLevel);
    // Shift studio rim light & sparkling stardust toward elemental aura as cultivator ascends (lvl 0 -> 6)
    const k = Math.min(1, realmLevel / 6);
    rim.color.set('#6eb4ff').lerp(new THREE.Color(th.primary), k * 0.85);
    rim.intensity = 2.45 + k * 2.15;
    uSparkleCol.value.set('#f4d284').lerp(new THREE.Color(th.primary), 0.35 + k * 0.55);
  }
  function put(t) {
    const holdingWeapon = weaponId !== 'none' && weaponId !== 'that-huyen-cam' && weaponStance === 'hand';
    stride(A, { phase: s.phase, v: s.v, t, turnRate: s.turnRate, mount: flightMode && flightMode !== 'none', holdingWeapon }, flat);
    let pose = A;
    if (s.sit > 0) { seated(Z, 'meditate', t); pose = blend(P, Z, A, smooth(0, 1, s.sit)); }
    // Sovereign Levitation from Nguyên Anh (lvl 3+) -> Đại Thừa Đỉnh (lvl 6: +0.28m floating!)
    const targetHover = realmLevel >= 3 ? (realmLevel - 2) * 0.068 + Math.sin(t * 1.85) * 0.026 : 0;
    hoverY += (targetHover - hoverY) * 0.12;
    pose.root.makeRotationY(s.face).setPosition(s.x, hoverY, s.z);
    who.apply(pose);
    folded = pose.fold;
  }
  function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setPixelRatio(Math.min(2, window.devicePixelRatio)); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  const eye = new THREE.Vector3(), head = new THREE.Vector3();
  function look() {
    head.set(0, 1.64, 0).applyMatrix4(who.uniforms.uBones.value[3]); const y = mix(mix(view.y, 0.45, s.sit), head.y - 0.01, near), a = view.yaw, r = mix(view.reach, 1.05 + view.reach * 0.04, near) * Math.max(1, 0.72 / cam.aspect), x = mix(s.x, head.x, near), z = mix(s.z, head.z, near);
    eye.set(x + Math.sin(a) * Math.cos(view.pitch) * r, Math.max(0.12, y + Math.sin(view.pitch) * r), z + Math.cos(a) * Math.cos(view.pitch) * r); cam.position.copy(eye); cam.lookAt(x, y, z);
    U.uEye.value.copy(eye); const b = 0.62; sun.position.set(s.x + Math.sin(b) * 3.4, 4.4, s.z + Math.cos(b) * 3.4); sun.target.position.set(s.x, 0.8, s.z); rim.position.set(s.x - 2.6, 3.0, s.z - 3.0); rim.target.position.set(s.x, 1.2, s.z); U.uSun.value.copy(sun.position).sub(sun.target.position).normalize(); floor.position.set(Math.round(s.x), 0, Math.round(s.z));
  }
  return {
    view, state: s, get who() { return who; }, resize, renderer,
    async load(id) {
      const p = makePerson(await fetchPerson(id), { fine: true, studio: true });
      who?.drop();
      if (tierFx) { scene.remove(tierFx.root); tierFx.dispose(); }
      if (flySword) { scene.remove(flySword.root); flySword.dispose(); }
      if (weaponFx) { scene.remove(weaponFx.root); weaponFx.dispose(); }
      who = p; scene.add(p.mesh); p.soft.reset();
      curSect = sectOfPerson(id);
      tierFx = makeTrungKyTier(p.world, curSect, id);
      scene.add(tierFx.root);
      flySword = makeFlyingSword(curSect);
      if (flightMode) flySword.setArtifact(flightMode);
      scene.add(flySword.root);
      weaponFx = makeWeaponHolder(p.world);
      weaponFx.setWeapon(weaponId);
      weaponFx.setStance(weaponStance);
      scene.add(weaponFx.root);
      applyRealmVisuals();
      return p;
    },
    setRealm(lvl) { realmLevel = lvl | 0; applyRealmVisuals(); },
    setSect(sectId) { if (!sectId) return; curSect = sectId; tierFx?.setSect(sectId, who?.id, true); applyRealmVisuals(); },
    setBodyProfile(p) { bodyProfile = { ...bodyProfile, ...p }; who?.setBodyProfile(bodyProfile); },
    setOutfitDye(dyeId) { outfitDye = dyeId || 'original'; who?.setOutfitDye(outfitDye); },
    setWeapon(wId) { weaponId = wId || 'none'; weaponFx?.setWeapon(weaponId); },
    setWeaponStance(st) { weaponStance = st || 'hand'; weaponFx?.setStance(weaponStance); },
    setArtifact(m) { flightMode = m; flySword?.setArtifact(m); },
    setLighting,
    pose(p) { want = p; }, wind(v) { wind = v; }, spin(a = Math.PI) { left += a; }, close(k) { near = k; },
    draw(t) {
      if (!who) return; if (last === null) last = t; const dt = Math.min(0.25, Math.max(0, t - last)); last = t; owed += dt; let n = 0; while (owed >= GAIT.tick) { step(); owed -= GAIT.tick; n++; }
      U.uTime.value = t;
      who.uniforms.uDrench.value.z = t;
      updatePetals(t);
      // Spirit-pressure wind naturally rises with realm so hair & sleeves billow at Hóa Thần / Đại Thừa!
      const realmWind = wind + (realmLevel >= 2 ? (realmLevel - 1) * 0.58 : 0);
      put(t); who.soft.advance(n, t, { floor: 0, blow: realmWind, fold: folded }); who.face.draw(t); tierFx?.update(t, want === 'run'); weaponFx?.update(t); flySword?.update({ x: s.x, y: hoverY, z: s.z, face: s.face, v: s.v, turnRate: s.turnRate, t }); look(); renderer.render(scene, cam);
    },
    /** One finished frame that depends only on t: the last stretch is walked again from rest. */
    still(t, { spin = 0 } = {}) { const n = Math.round(SOFT.settle / GAIT.tick); s.v = { walk: GAIT.walk, run: GAIT.run }[want] ?? 0; s.sit = want === 'seat' ? 1 : 0; if (spin) left = spin; who.soft.reset(); for (let k = n; k >= 0; k--) { if (k < n) step(); put(t - k * GAIT.tick); who.soft.advance(k === n ? 0 : 1, t - k * GAIT.tick, { floor: 0, blow: wind, fold: folded }); } who.face.draw(t); weaponFx?.update(t); look(); renderer.render(scene, cam); },
  };
}
