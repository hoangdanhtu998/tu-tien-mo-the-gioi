// Pure Painterly Immortal Horizon Atmosphere (Biển Mây Vân Hải · Tiên Hạc · Tiên Quang Chiếu Rọi)
// ZERO blocky floating cone islands or neon rings! Blends seamlessly into the mountain painting.
import * as THREE from 'three';
import { U } from './air.js';

export function makeXianxiaVista(low = false) {
  const root = new THREE.Group();
  root.name = 'xianxia-vista';

  // --- 1. Drifting Mountain Cloud-Sea Ribbons (Biển Mây Vân Hải) ---
  const cloudMat = new THREE.ShaderMaterial({
    uniforms: { uTime: U.uTime, uSunCol: U.uSunCol, uHorizon: U.uHorizon, uNight: U.uNight },
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      varying float vDist;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vDist = length(mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uTime, uNight;
      uniform vec3 uSunCol, uHorizon;
      varying vec2 vUv;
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
        float drift = uTime * 0.011;
        float n = fbm(vec2(vUv.x * 9.0 + drift, vUv.y * 3.2 - drift * 0.4));
        float edgeV = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
        float cloud = smoothstep(0.38, 0.78, n) * edgeV;
        if (cloud < 0.01) discard;
        vec3 dayCol = mix(uHorizon * 1.12, vec3(1.0, 0.96, 0.90) * (0.78 + 0.30 * uSunCol), smoothstep(0.46, 0.86, n));
        vec3 nightCol = vec3(0.24, 0.32, 0.48) * (0.65 + 0.55 * n);
        vec3 col = mix(dayCol, nightCol, clamp(uNight, 0.0, 1.0));
        float alpha = cloud * mix(0.38, 0.24, clamp(uNight, 0.0, 1.0)) * smoothstep(70.0, 220.0, vDist);
        gl_FragColor = vec4(col, alpha);
      }`,
  });

  for (let i = 0; i < (low ? 2 : 3); i++) {
    const r = 380 + i * 240;
    const h = 42 + i * 24;
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.06, h, 48, 1, true), cloudMat);
    mesh.position.y = 44 + i * 24;
    mesh.rotation.y = i * 2.1;
    mesh.frustumCulled = false;
    root.add(mesh);
  }

  // --- 2. 12 Soaring Immortal Spirit-Cranes (Tiên Hạc) circling the peaks ---
  const CRANE_N = low ? 6 : 12;
  const craneShape = new THREE.Shape();
  craneShape.moveTo(0, 1.4);
  craneShape.lineTo(0.35, 0.35);
  craneShape.lineTo(2.4, -0.35);
  craneShape.lineTo(0.45, -0.25);
  craneShape.lineTo(0, -1.2);
  craneShape.lineTo(-0.45, -0.25);
  craneShape.lineTo(-2.4, -0.35);
  craneShape.lineTo(-0.35, 0.35);
  craneShape.closePath();
  const craneGeo = new THREE.ShapeGeometry(craneShape);
  craneGeo.rotateX(-Math.PI / 2);
  const craneMat = new THREE.MeshBasicMaterial({ color: '#fff7e6', side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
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
        vFres = pow(abs(dot(n, normalize(-mv.xyz))), 1.45);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uTime, uNight;
      uniform vec3 uSunCol;
      varying vec2 vUv;
      varying float vFres;
      void main() {
        float vFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.12, vUv.y);
        float shimmer = 0.72 + 0.28 * sin(vUv.x * 18.8495 + uTime * 0.45);
        float day = 1.0 - smoothstep(0.15, 0.75, uNight);
        float a = vFade * vFres * shimmer * 0.11 * day;
        if (a < 0.004) discard;
        vec3 col = mix(vec3(1.0, 0.88, 0.62), uSunCol * 1.25, 0.45);
        gl_FragColor = vec4(col, a);
      }`,
  });
  const RAY_SPECS = [
    { x: 180, z: -260, rTop: 18, rBot: 68, h: 320, tilt: 0.24 },
    { x: -240, z: -190, rTop: 22, rBot: 82, h: 360, tilt: 0.22 },
    { x: 310, z: 210, rTop: 20, rBot: 74, h: 340, tilt: 0.26 },
  ];
  for (let i = 0; i < (low ? 2 : RAY_SPECS.length); i++) {
    const sp = RAY_SPECS[i];
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(sp.rTop, sp.rBot, sp.h, 16, 1, true), rayMat);
    shaft.position.set(sp.x, sp.h * 0.46, sp.z);
    shaft.rotation.z = sp.tilt;
    shaft.frustumCulled = false;
    root.add(shaft);
  }

  function update(t, cx = 0, cz = 0) {
    for (let i = 0; i < CRANE_N; i++) {
      const spd = 0.045 + (i % 4) * 0.012;
      const a = (i / CRANE_N) * Math.PI * 2 + t * spd;
      const rad = 115 + (i % 3) * 58;
      const x = cx + Math.cos(a) * rad;
      const z = cz + Math.sin(a) * rad;
      const y = 46 + (i % 4) * 14 + Math.sin(t * 1.1 + i * 2.3) * 3.5;
      dummy.position.set(x, y, z);
      dummy.rotation.set(Math.sin(t * 4.5 + i) * 0.16, -a, Math.cos(t * 1.2 + i) * 0.14);
      dummy.scale.setScalar(1.1 + (i % 3) * 0.25);
      dummy.updateMatrix();
      cranes.setMatrixAt(i, dummy.matrix);
    }
    cranes.instanceMatrix.needsUpdate = true;
  }

  return { root, update };
}
