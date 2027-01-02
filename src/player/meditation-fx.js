// Cinematic Character Presence VFX:
// 1. 3D Meditation Bagua-Lotus Array + Spiraling Qi Ribbons + Converging Spirit Motes (active when sitting/meditating [T])
// 2. Khinh Công Sprint Ground Qi Ripples (subtle golden-sect air rings trailing footsteps at high speed)
// 3. Teleport Golden Arrival Pillar Burst (plays smoothly on every Tele)
// Deterministic single time `t`, lightweight (3 draw calls total, skipped on potato tier).
import * as THREE from 'three';

export function makeCharacterAura({ scene, colorHex = '#e6c268', lite = false }) {
  const root = new THREE.Group();
  root.name = 'player-cinematic-aura';
  if (lite) {
    return {
      root,
      onTeleport() {},
      update() {},
      dispose() {},
    };
  }
  scene.add(root);

  const uTime = { value: 0 };
  const uMed = { value: 0 };      // smooth 0..1 meditation blend
  const uTele = { value: 0 };     // 1..0 teleport arrival flash
  const uCol = { value: new THREE.Color(colorHex) };
  const uGold = { value: new THREE.Color('#f6d884') };

  // 1. Ground Meditation Lotus-Bagua Seal (also bursts on Teleport!)
  const sealMat = new THREE.ShaderMaterial({
    uniforms: { uTime, uMed, uTele, uCol, uGold },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uTime, uMed, uTele;
      uniform vec3 uCol, uGold;
      varying vec2 vUv;
      mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
      void main(){
        float vis = max(uMed, uTele);
        if(vis < 0.01) discard;
        vec2 p = vUv / (0.65 + 0.35 * vis);
        float r = length(p);
        if(r > 1.0) discard;
        vec2 p1 = rot(uTime * 0.38) * p;
        vec2 p2 = rot(-uTime * 0.62) * p;
        float a1 = atan(p1.y, p1.x), a2 = atan(p2.y, p2.x);
        // Outer double ring + 8-petal lotus + inner taiji ring
        float outerR = exp(-pow((r - 0.90) * 32.0, 2.0)) + exp(-pow((r - 0.82) * 38.0, 2.0)) * 0.75;
        float petals = exp(-pow((r - (0.58 + 0.14 * cos(a1 * 8.0))) * 28.0, 2.0));
        float inner  = exp(-pow((r - 0.34) * 34.0, 2.0)) * 0.85;
        float ticks  = exp(-pow((r - 0.86) * 26.0, 2.0)) * smoothstep(0.1, 0.9, sin(a2 * 24.0)) * 0.7;
        float teleRing = exp(-pow((r - (1.0 - uTele) * 1.05) * 14.0, 2.0)) * uTele * 1.8;
        float softFill = smoothstep(0.92, 0.15, r) * 0.16 * vis;
        float sig = outerR + petals * 1.1 + inner + ticks + teleRing;
        vec3 col = mix(uCol, uGold, clamp(0.45 + 0.45 * sin(a1 * 4.0 + uTime) + teleRing * 0.5, 0.0, 1.0));
        float alpha = clamp((sig * 0.72 + softFill) * vis, 0.0, 0.95);
        if(alpha < 0.015) discard;
        gl_FragColor = vec4(col * (1.25 + teleRing * 0.9), alpha);
      }`,
  });
  const sealMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), sealMat);
  sealMesh.rotation.x = -Math.PI * 0.5;
  sealMesh.position.y = 0.06;
  root.add(sealMesh);

  // 2. Spiraling Qi Ribbon Cylinder around Meditating / Teleporting Character
  const ribbonMat = new THREE.ShaderMaterial({
    uniforms: { uTime, uMed, uTele, uCol, uGold },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uTime, uMed, uTele;
      uniform vec3 uCol, uGold;
      varying vec2 vUv;
      void main(){
        float vis = max(uMed, uTele);
        if(vis < 0.01) discard;
        float s1 = pow(0.5 + 0.5 * sin(vUv.x * 12.566 + vUv.y * 9.0 - uTime * 3.4), 5.0);
        float s2 = pow(0.5 + 0.5 * sin(vUv.x * 18.849 - vUv.y * 12.0 - uTime * 2.2), 6.0);
        float vFade = smoothstep(0.0, 0.16, vUv.y) * smoothstep(1.0, 0.18, vUv.y);
        float a = (s1 * 0.42 + s2 * 0.32 + uTele * 0.28) * vFade * vis;
        if(a < 0.015) discard;
        vec3 col = mix(uCol, uGold, 0.55);
        gl_FragColor = vec4(col * (1.35 + uTele * 1.1), clamp(a, 0.0, 0.78));
      }`,
  });
  const ribbonMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.48, 2.8, 24, 1, true), ribbonMat);
  ribbonMesh.position.y = 1.42;
  root.add(ribbonMesh);

  // 3. 32 Converging Cultivation Qi Motes + Sprint Footstep Sparkles
  const MOTE_N = 32;
  const mPos = new Float32Array(MOTE_N * 3);
  const mSeed = new Float32Array(MOTE_N * 3);
  for (let i = 0; i < MOTE_N; i++) {
    mSeed[i * 3]     = (i * 1.6180339) % 1;
    mSeed[i * 3 + 1] = (i * 2.7182818) % 1;
    mSeed[i * 3 + 2] = (i * 3.1415926) % 1;
  }
  const mGeo = new THREE.BufferGeometry();
  mGeo.setAttribute('position', new THREE.BufferAttribute(mPos, 3));
  mGeo.setAttribute('aSeed', new THREE.BufferAttribute(mSeed, 3));
  const uSprint = { value: 0 };
  const mMat = new THREE.ShaderMaterial({
    uniforms: { uTime, uMed, uTele, uSprint, uCol, uGold },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 aSeed;
      uniform float uTime, uMed, uTele, uSprint;
      varying float vA, vMix;
      void main(){
        float act = max(max(uMed, uTele), uSprint * 0.75);
        float cyc = fract(aSeed.z + uTime * (0.28 + aSeed.x * 0.25 + uSprint * 0.35));
        float ang = aSeed.x * 6.283185 + uTime * (0.9 + aSeed.y * 0.8);
        // During meditation, motes spiral inward & upward; during sprint they trail low around feet
        float rad = mix(1.85 * (1.0 - cyc * 0.72), 0.55 + aSeed.y * 0.85, uSprint * (1.0 - uMed));
        float py = mix(0.15 + cyc * 2.35, 0.12 + cyc * 0.85, uSprint * (1.0 - uMed));
        vec3 p = vec3(cos(ang) * rad, py, sin(ang) * rad);
        vA = sin(cyc * 3.14159) * act;
        vMix = aSeed.y;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((13.0 + aSeed.y * 10.0) * (5.2 / max(1.2, -mv.z)), 3.0, 22.0);
      }`,
    fragmentShader: `
      uniform vec3 uCol, uGold;
      varying float vA, vMix;
      void main(){
        if(vA < 0.02) discard;
        vec2 q = gl_PointCoord - 0.5;
        float r = length(q) * 2.0;
        if(r > 1.0) discard;
        float core = exp(-r * r * 10.0);
        vec3 col = mix(uCol, uGold, 0.45 + 0.45 * vMix);
        gl_FragColor = vec4(col * 1.45, core * vA);
      }`,
  });
  const motes = new THREE.Points(mGeo, mMat);
  motes.frustumCulled = false;
  root.add(motes);

  let lastT = null;
  function onTeleport() {
    uTele.value = 1.0;
  }

  function update(t, x, y, z, { meditating = false, speed = 0 } = {}) {
    const dt = lastT === null ? 0.016 : Math.min(0.1, Math.max(0, t - lastT));
    lastT = t;
    uTime.value = t;
    root.position.set(x, y, z);

    const medTarget = meditating ? 1.0 : 0.0;
    uMed.value += (medTarget - uMed.value) * Math.min(1, dt * 3.2);
    if (uTele.value > 0.001) uTele.value = Math.max(0, uTele.value - dt * 1.35);
    const spTarget = !meditating && speed > 2.2 ? Math.min(1, (speed - 2.2) / 3.0) : 0;
    uSprint.value += (spTarget - uSprint.value) * Math.min(1, dt * 4.5);

    const active = uMed.value > 0.01 || uTele.value > 0.01 || uSprint.value > 0.01;
    root.visible = active;
  }

  function dispose() {
    scene.remove(root);
    sealMesh.geometry.dispose(); sealMat.dispose();
    ribbonMesh.geometry.dispose(); ribbonMat.dispose();
    mGeo.dispose(); mMat.dispose();
  }

  return { root, onTeleport, update, dispose };
}
