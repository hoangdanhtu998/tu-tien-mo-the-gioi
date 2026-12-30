import * as T from 'three';
import { U } from '../world/air.js';
import { rng } from '../world/noise.js';
import { TAU, tonemap } from './kit.js';

/**
 * 4A Arena Atmosphere:
 * 1. Instanced floating spirit-qi motes & glowing maple embers that react deterministically
 *    to `uTime` and combat impact `wind` shockwaves (1 draw call).
 * 2. Subtle volumetric silver-blue moonlight shafts slanting through the mountain mist (1 draw call).
 */
export function makeAtmosphere(low, wind) {
  const group = new T.Group();
  const count = low ? 90 : 280;
  const rand = rng(4049);

  // --- 1. Floating Spirit-Qi Motes & Lantern Embers ---
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.instanceCount = count;

  const base = new Float32Array(count * 4);
  const props = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const a = rand() * TAU;
    const r = 2.8 + Math.sqrt(rand()) * 11.8;
    const y = 0.25 + rand() * 7.8;
    base.set([Math.cos(a) * r, y, Math.sin(a) * r, rand()], i * 4);
    // x: size, y: speed, z: hue selector (0=jade spirit, 1=warm lantern ember), w: phase
    props.set([0.028 + rand() * 0.055, 0.14 + rand() * 0.28, rand() > 0.45 ? 1.0 : 0.0, rand() * TAU], i * 4);
  }
  g.setAttribute('aBase', new T.InstancedBufferAttribute(base, 4));
  g.setAttribute('aProp', new T.InstancedBufferAttribute(props, 4));

  const uRealm = { value: 0 };
  const moteMat = new T.ShaderMaterial({
    uniforms: { ...U, wind, uRealm },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      attribute vec4 aBase, aProp;
      uniform float uTime, uRain, uRealm;
      uniform vec4 wind;
      varying vec2 vUv;
      varying vec3 vCol;
      varying float vAlpha;
      void main() {
        float t = uTime;
        float cycle = fract(aBase.w + t * aProp.y * 0.12);
        vec3 p = aBase.xyz;
        p.y = 0.2 + cycle * 7.8;
        float sway = t * (0.65 + aProp.y) + aProp.w;
        p.x += sin(sway) * 0.42 + cos(sway * 0.63) * 0.22;
        p.z += cos(sway * 0.87) * 0.42;

        // Combat shockwave gust pushes spirit motes outward & upward deterministically!
        float age = t - wind.z;
        if (age > 0.0 && age < 1.35) {
          vec2 d = p.xz - wind.xy;
          float dist = length(d) + 0.001;
          float wave = exp(-dist * 0.24) * sin(clamp(age / 1.35, 0.0, 1.0) * 3.14159) * wind.w;
          p.xz += (d / dist) * wave * 1.45;
          p.y += wave * 0.95;
        }

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float twinkle = 0.55 + 0.45 * sin(t * (2.6 + aProp.y * 4.5) + aProp.w * 3.1);
        float sz = aProp.x * (0.75 + 0.55 * twinkle);
        mv.xy += position.xy * sz;
        gl_Position = projectionMatrix * mv;

        vUv = position.xy;
        // Warm Moonlit Ivory-Gold & Autumn Crimson Petals (zero neon cyan-green AI slop!)
        vec3 spirit = mix(vec3(1.05, 0.92, 0.68), vec3(1.55, 0.52, 0.22), uRealm);
        vec3 crimson = mix(vec3(1.38, 0.48, 0.18), vec3(1.65, 1.18, 0.42), uRealm);
        vCol = mix(spirit, crimson, aProp.z);
        float env = smoothstep(0.0, 0.15, cycle) * (1.0 - smoothstep(0.78, 1.0, cycle));
        vAlpha = env * twinkle * (0.66 + 0.28 * uRealm - 0.24 * uRain);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vCol;
      varying float vAlpha;
      void main() {
        float r2 = dot(vUv, vUv);
        if (r2 > 1.0) discard;
        float core = exp(-r2 * 7.5);
        float halo = exp(-r2 * 2.4) * 0.42;
        vec3 c = vCol * (core * 1.65 + halo);
        gl_FragColor = vec4(c * vAlpha, 0.0);
        ${tonemap}
      }
    `,
  });
  const motes = new T.Mesh(g, moteMat);
  motes.frustumCulled = false;
  motes.renderOrder = 3;
  group.add(motes);

  // --- 2. Subtle Volumetric Silver-Blue Moonlight Shafts ---
  if (!low) {
    const shaftGeo = new T.ConeGeometry(3.8, 22, 16, 1, true);
    const shaftMat = new T.ShaderMaterial({
      uniforms: { ...U, uRealm },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      vertexShader: `
        uniform vec3 uEye;
        varying vec2 vUv;
        varying vec3 vN, vV;
        void main() {
          vUv = uv;
          vec4 w = modelMatrix * vec4(position, 1.0);
          vN = normalize(mat3(modelMatrix) * normal);
          vV = normalize(uEye - w.xyz);
          gl_Position = projectionMatrix * viewMatrix * w;
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        varying vec3 vN, vV;
        uniform float uTime, uRain, uRealm;
        void main() {
          float edge = pow(abs(dot(vN, vV)), 1.65);
          float vert = smoothstep(0.0, 0.35, vUv.y) * (1.0 - smoothstep(0.68, 1.0, vUv.y));
          float shimmer = 0.85 + 0.15 * sin(uTime * 0.45 + vUv.x * 12.56);
          float a = edge * vert * shimmer * (0.042 + 0.036 * uRealm - 0.015 * uRain);
          vec3 c = mix(vec3(0.52, 0.74, 0.96), vec3(1.05, 0.64, 0.32), uRealm);
          gl_FragColor = vec4(c * a, 0.0);
        }
      `,
    });
    const placements = [
      [-6.5, 9.5, -9.5, 0.24, -0.34, 1.0],
      [2.0, 10.2, -11.5, 0.22, -0.32, 1.25],
      [8.2, 9.2, -8.0, 0.26, -0.30, 0.95],
    ];
    for (const [x, y, z, rx, rz, s] of placements) {
      const m = new T.Mesh(shaftGeo, shaftMat);
      m.position.set(x, y, z);
      m.rotation.set(rx, 0, rz);
      m.scale.setScalar(s);
      m.renderOrder = 2;
      group.add(m);
    }
  }

  return {
    group,
    setRealm(r) {
      uRealm.value = r ? 1 : 0;
    },
    dispose() {
      g.dispose();
      moteMat.dispose();
    },
  };
}
