// Pure Drifting Peach-Blossom Petals (Hoa Đào Rơi) — ZERO blocky primitive dodecahedron trees!
// Keeps the existing handcrafted world forests, stone gates, and lantern trees 100% clean.
import * as THREE from 'three';
import { U } from './air.js';

export function makeXianxiaScenery(low = false) {
  const root = new THREE.Group();
  root.name = 'xianxia-petals';

  const PETAL_N = low ? 64 : 150;
  const petPos = new Float32Array(PETAL_N * 3);
  const petSeed = new Float32Array(PETAL_N * 3);
  for (let i = 0; i < PETAL_N; i++) {
    petSeed[i * 3]     = (i * 1.6180339) % 1;
    petSeed[i * 3 + 1] = (i * 2.7182818) % 1;
    petSeed[i * 3 + 2] = (i * 3.1415926) % 1;
  }
  const petGeo = new THREE.BufferGeometry();
  petGeo.setAttribute('position', new THREE.BufferAttribute(petPos, 3));
  petGeo.setAttribute('aSeed', new THREE.BufferAttribute(petSeed, 3));
  const uCamCenter = { value: new THREE.Vector3() };
  const petMat = new THREE.ShaderMaterial({
    uniforms: { uTime: U.uTime, uCenter: uCamCenter },
    transparent: true, depthWrite: false,
    vertexShader: `
      attribute vec3 aSeed;
      uniform float uTime;
      uniform vec3 uCenter;
      varying float vRot;
      varying float vTint;
      void main() {
        float ang = aSeed.x * 6.2831853 + uTime * 0.08;
        float rad = 1.8 + aSeed.y * 22.0;
        float fall = mod(aSeed.z * 11.0 - uTime * (0.48 + aSeed.x * 0.35), 11.0);
        vec3 p = vec3(
          uCenter.x + cos(ang) * rad + sin(uTime * 1.1 + aSeed.y * 24.0) * 1.2,
          uCenter.y - 1.5 + fall,
          uCenter.z + sin(ang) * rad + cos(uTime * 0.9 + aSeed.x * 24.0) * 1.2
        );
        vRot = uTime * (1.8 + aSeed.y * 2.4) + aSeed.x * 12.0;
        vTint = aSeed.z;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((12.0 + aSeed.y * 8.0) * (7.0 / max(1.8, -mv.z)), 4.0, 20.0);
      }`,
    fragmentShader: `
      varying float vRot;
      varying float vTint;
      void main() {
        vec2 q = gl_PointCoord - 0.5;
        float c = cos(vRot), s = sin(vRot);
        q = mat2(c, -s, s, c) * q;
        float d = length(vec2(q.x * 1.45, q.y * 2.25 - abs(q.x) * 0.45));
        float alpha = smoothstep(0.52, 0.24, d) * 0.85;
        if (alpha < 0.02) discard;
        vec3 col = mix(vec3(0.98, 0.72, 0.78), vec3(1.0, 0.91, 0.94), vTint);
        gl_FragColor = vec4(col, alpha);
      }`,
  });
  const fallingPetals = new THREE.Points(petGeo, petMat);
  fallingPetals.frustumCulled = false;
  root.add(fallingPetals);

  return {
    root,
    update(_t, cx, cy, cz) { uCamCenter.value.set(cx, cy, cz); },
  };
}
