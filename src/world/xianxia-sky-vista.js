// Pure Painterly Immortal Realm Atmosphere ("Tiên Cảnh")
// Biển Mây Vân Hải nhiều tầng · Đàn Tiên Hạc vỗ cánh thật · Tiên Quang Chiếu Rọi · Nhật Vựng Tiên Hà · Đèn Khổng Minh Đêm!
// Zero blocky floating cones or neon plastic — blends seamlessly with the valley painting & day/night cycle.
import * as THREE from 'three';
import { U } from './air.js';

export function makeXianxiaVista(low = false) {
  const root = new THREE.Group();
  root.name = 'xianxia-vista';

  // --- 1. Multi-Tier Drifting Sea of Clouds & Valley Mist Ribbons (Biển Mây Vân Hải) ---
  const cloudMat = new THREE.ShaderMaterial({
    uniforms: { uTime: U.uTime, uSunCol: U.uSunCol, uHorizon: U.uHorizon, uNight: U.uNight, uDisc: U.uDisc },
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldDir;
      varying float vDist;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(wp.xyz - cameraPosition);
        vec4 mv = viewMatrix * wp;
        vDist = length(mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uTime, uNight;
      uniform vec3 uSunCol, uHorizon, uDisc;
      varying vec2 vUv;
      varying vec3 vWorldDir;
      varying float vDist;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float vn(vec2 p){
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
      }
      float fbm(vec2 p){
        float s = 0.0, a = 0.5;
        for(int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.03 + vec2(17.1, 9.4); a *= 0.5; }
        return s;
      }
      void main() {
        float drift = uTime * 0.012;
        float n = fbm(vec2(vUv.x * 10.0 + drift, vUv.y * 3.4 - drift * 0.35));
        float wisp = fbm(vec2(vUv.x * 22.0 - drift * 1.4, vUv.y * 6.5));
        float edgeV = smoothstep(0.0, 0.30, vUv.y) * smoothstep(1.0, 0.68, vUv.y);
        float cloud = smoothstep(0.32, 0.78, n * 0.76 + wisp * 0.24) * edgeV;
        if (cloud < 0.01) discard;
        // Golden sun-kissed silver-lining along cloud ridges!
        float sunAlign = pow(max(0.0, dot(normalize(vWorldDir), normalize(uDisc + vec3(0.0, 0.001, 0.0)))), 5.0);
        vec3 baseDay = mix(uHorizon * 1.08, vec3(1.0, 0.96, 0.89), smoothstep(0.42, 0.86, n));
        vec3 goldRim = vec3(1.0, 0.88, 0.62) * (0.28 + 0.65 * sunAlign) * smoothstep(0.48, 0.82, wisp);
        vec3 dayCol = baseDay + goldRim * (0.6 + 0.4 * length(uSunCol));
        vec3 nightCol = mix(vec3(0.16, 0.24, 0.38), vec3(0.36, 0.46, 0.64), n);
        vec3 col = mix(dayCol, nightCol, clamp(uNight, 0.0, 1.0));
        float alpha = cloud * mix(0.52, 0.32, clamp(uNight, 0.0, 1.0)) * smoothstep(55.0, 170.0, vDist);
        gl_FragColor = vec4(col, alpha);
      }`,
  });

  // 4 nested cloud-sea belts: lower valley mist hugging mountain feet + upper sea of clouds!
  const CLOUD_TIERS = low
    ? [{ r: 240, h: 32, y: 24 }, { r: 460, h: 56, y: 54 }]
    : [{ r: 195, h: 26, y: 18 }, { r: 340, h: 46, y: 42 }, { r: 540, h: 68, y: 70 }, { r: 780, h: 88, y: 102 }];
  for (let i = 0; i < CLOUD_TIERS.length; i++) {
    const ct = CLOUD_TIERS[i];
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(ct.r, ct.r * 1.08, ct.h, 52, 1, true), cloudMat);
    mesh.position.y = ct.y;
    mesh.rotation.y = i * 1.9;
    mesh.frustumCulled = false;
    root.add(mesh);
  }

  // --- 2. 18 Flapping Immortal White Cranes (Tiên Hạc Vỗ Cánh) soaring across the valley ---
  const CRANE_N = low ? 8 : 18;
  // Build articulated wing-span geometry where |x| > 0.35 bends smoothly in vertex shader!
  const cranePos = new Float32Array([
    // Body & slender neck/head (z = +1.45 beak to -1.25 tail)
     0.0, 0.0,  1.45,  -0.26, 0.0,  0.30,   0.26, 0.0,  0.30,
    -0.26, 0.0, 0.30,   0.0,  0.0, -1.25,   0.26, 0.0,  0.30,
    // Left inner wing
    -0.22, 0.0,  0.35, -1.25, 0.0,  0.10,  -0.24, 0.0, -0.32,
    -1.25, 0.0,  0.10, -1.18, 0.0, -0.45,  -0.24, 0.0, -0.32,
    // Left outer wingtip (flaps higher!)
    -1.25, 0.0,  0.10, -2.55, 0.0, -0.38,  -1.18, 0.0, -0.45,
    // Right inner wing
     0.22, 0.0,  0.35,  0.24, 0.0, -0.32,   1.25, 0.0,  0.10,
     1.25, 0.0,  0.10,  0.24, 0.0, -0.32,   1.18, 0.0, -0.45,
    // Right outer wingtip
     1.25, 0.0,  0.10,  1.18, 0.0, -0.45,   2.55, 0.0, -0.38,
  ]);
  const craneGeo = new THREE.BufferGeometry();
  craneGeo.setAttribute('position', new THREE.BufferAttribute(cranePos, 3));
  const cranePhase = new Float32Array(CRANE_N);
  for (let i = 0; i < CRANE_N; i++) cranePhase[i] = i * 1.37;
  craneGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(cranePhase, 1));

  const craneMat = new THREE.ShaderMaterial({
    uniforms: { uTime: U.uTime, uNight: U.uNight },
    side: THREE.DoubleSide, transparent: true,
    vertexShader: `
      attribute float aPhase;
      uniform float uTime;
      varying float vTip;
      void main() {
        vec3 p = position;
        float span = max(0.0, abs(p.x) - 0.22);
        vTip = clamp(span / 2.3, 0.0, 1.0);
        // Realistic graceful crane wingbeat (delayed phase at wingtips!)
        float beat = sin(uTime * 3.6 + aPhase - vTip * 0.9);
        p.y += beat * (0.42 * span + 0.16 * span * span);
        vec4 mv = modelViewMatrix * instanceMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uNight;
      varying float vTip;
      void main() {
        // Pure ivory-white plumage with classic Chinese black ink wingtips!
        vec3 col = mix(vec3(0.98, 0.96, 0.90), vec3(0.14, 0.16, 0.19), smoothstep(0.66, 0.95, vTip));
        col *= mix(1.0, 0.72, clamp(uNight, 0.0, 1.0));
        gl_FragColor = vec4(col, 0.92);
      }`,
  });
  const cranes = new THREE.InstancedMesh(craneGeo, craneMat, CRANE_N);
  cranes.frustumCulled = false;
  root.add(cranes);
  const dummy = new THREE.Object3D();

  // --- 3. Golden Volumetric Sunbeam God-Rays (Tiên Quang Chiếu Rọi) ---
  const rayMat = new THREE.ShaderMaterial({
    uniforms: { uTime: U.uTime, uSunCol: U.uSunCol, uNight: U.uNight },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      varying float vFres;
      void main() {
        vUv = uv;
        vec3 n = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vFres = pow(abs(dot(n, normalize(-mv.xyz))), 1.35);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uTime, uNight;
      uniform vec3 uSunCol;
      varying vec2 vUv;
      varying float vFres;
      void main() {
        float vFade = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.10, vUv.y);
        float streak1 = 0.65 + 0.35 * sin(vUv.x * 18.8495 + uTime * 0.35);
        float streak2 = 0.70 + 0.30 * sin(vUv.x * 31.4159 - uTime * 0.25 + vUv.y * 4.0);
        float day = 1.0 - smoothstep(0.18, 0.75, uNight);
        float a = vFade * vFres * streak1 * streak2 * 0.21 * day;
        if (a < 0.004) discard;
        vec3 col = mix(vec3(1.0, 0.90, 0.66), uSunCol * 1.30, 0.40);
        gl_FragColor = vec4(col, a);
      }`,
  });
  const RAY_SPECS = [
    { x: 135, z: -180, rTop: 14, rBot: 56, h: 280, tilt: 0.24 },
    { x: -175, z: -145, rTop: 18, rBot: 68, h: 320, tilt: 0.22 },
    { x: 240, z: 160, rTop: 20, rBot: 74, h: 340, tilt: 0.26 },
    { x: -90, z: -260, rTop: 16, rBot: 62, h: 300, tilt: 0.20 },
    { x: 45, z: 220, rTop: 18, rBot: 66, h: 310, tilt: 0.25 },
  ];
  for (let i = 0; i < (low ? 2 : RAY_SPECS.length); i++) {
    const sp = RAY_SPECS[i];
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(sp.rTop, sp.rBot, sp.h, 16, 1, true), rayMat);
    shaft.position.set(sp.x, sp.h * 0.44, sp.z);
    shaft.rotation.z = sp.tilt;
    shaft.frustumCulled = false;
    root.add(shaft);
  }

  // --- 4. Ethereal Celestial Aurora / Star-River & Floating Sky Lanterns (Tiên Hà & Đèn Khổng Minh) ---
  const LANTERN_N = low ? 18 : 48;
  const lanPos = new Float32Array(LANTERN_N * 3);
  const lanSeed = new Float32Array(LANTERN_N * 3);
  for (let i = 0; i < LANTERN_N; i++) {
    lanSeed[i * 3]     = (i * 1.6180339) % 1;
    lanSeed[i * 3 + 1] = (i * 2.7182818) % 1;
    lanSeed[i * 3 + 2] = (i * 3.1415926) % 1;
  }
  const lanGeo = new THREE.BufferGeometry();
  lanGeo.setAttribute('position', new THREE.BufferAttribute(lanPos, 3));
  lanGeo.setAttribute('aSeed', new THREE.BufferAttribute(lanSeed, 3));
  const uCamXZ = { value: new THREE.Vector2() };
  const lanMat = new THREE.ShaderMaterial({
    uniforms: { uTime: U.uTime, uNight: U.uNight, uCamXZ },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 aSeed;
      uniform float uTime, uNight;
      uniform vec2 uCamXZ;
      varying float vFlicker, vVis;
      void main() {
        float ang = aSeed.x * 6.2831853 + uTime * (0.008 + aSeed.z * 0.01);
        float rad = 42.0 + aSeed.y * 165.0;
        float px = uCamXZ.x + cos(ang) * rad + sin(uTime * 0.3 + aSeed.x * 12.0) * 6.0;
        float pz = uCamXZ.y + sin(ang) * rad + cos(uTime * 0.25 + aSeed.y * 12.0) * 6.0;
        float py = 16.0 + mod(aSeed.z * 78.0 + uTime * (0.65 + aSeed.x * 0.55), 78.0);
        vFlicker = 0.78 + 0.22 * sin(uTime * (3.2 + aSeed.y * 2.5) + aSeed.x * 20.0);
        // Subtle warm glow at dusk/night, gentle golden spirit wisps by day
        vVis = mix(0.26, 0.96, smoothstep(0.05, 0.65, uNight));
        vec4 mv = modelViewMatrix * vec4(px, py, pz, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((24.0 + aSeed.y * 18.0) * (18.0 / max(12.0, -mv.z)), 4.0, 22.0);
      }`,
    fragmentShader: `
      varying float vFlicker, vVis;
      void main() {
        vec2 q = gl_PointCoord - 0.5;
        // Soft glowing paper sky-lantern silhouette + warm aura
        float body = smoothstep(0.32, 0.12, length(q * vec2(1.45, 1.05)));
        float aura = exp(-dot(q, q) * 14.0);
        float a = (body * 0.85 + aura * 0.65) * vFlicker * vVis;
        if (a < 0.015) discard;
        vec3 col = mix(vec3(1.0, 0.56, 0.18), vec3(1.0, 0.92, 0.68), clamp(body * 0.85 + aura * 0.3, 0.0, 1.0));
        gl_FragColor = vec4(col * 1.25, clamp(a, 0.0, 1.0));
      }`,
  });
  const skyLanterns = new THREE.Points(lanGeo, lanMat);
  skyLanterns.frustumCulled = false;
  root.add(skyLanterns);

  function update(t, cx = 0, cz = 0) {
    uCamXZ.value.set(cx, cz);
    for (let i = 0; i < CRANE_N; i++) {
      // Group cranes into graceful V-flocks circling the valley peaks!
      const flock = i % 3;
      const rank = Math.floor(i / 3);
      const spd = 0.052 + flock * 0.010;
      const a = (flock / 3) * Math.PI * 2 + t * spd - rank * 0.065;
      const rad = 68 + flock * 32 + (rank % 2 ? 1 : -1) * rank * 3.8;
      const x = cx + Math.cos(a) * rad;
      const z = cz + Math.sin(a) * rad;
      const y = 26 + flock * 12 + rank * 1.6 + Math.sin(t * 0.95 + i * 1.7) * 2.4;
      dummy.position.set(x, y, z);
      dummy.rotation.set(Math.sin(t * 1.2 + i) * 0.08, -a, Math.cos(t * 0.9 + i) * 0.14);
      dummy.scale.setScalar(0.95 + (i % 3) * 0.18);
      dummy.updateMatrix();
      cranes.setMatrixAt(i, dummy.matrix);
    }
    cranes.instanceMatrix.needsUpdate = true;
  }

  return { root, update };
}
