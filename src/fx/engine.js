// Skill effects, drawn in code. A family is a list of particle layers (see families.js).
// sample(family, tau, out) is a pure function of the time since the effect started: the same tau always gives the same picture.
// The scene only receives the result; nothing here reads a clock or Math.random.
import * as THREE from 'three';
import { FX } from '../timing.js';

const TAU = Math.PI * 2;
/** Deterministic hash in [0, 1): the same (a, b, c) always gives the same number. */
export function hash(a, b = 0, c = 0) {
  let h = Math.imul(a + 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15, 0xc2b2ae35) ^ Math.imul(c + 0x165667b1, 0x27d4eb2f);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
const rgb = (hex) => [parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255];
const SHAPE = { spark: 1, star: 1.3, mist: 3.5, shard: 1.6, dust: 0.8, petal: 1.8 };
const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const ease = (p) => 1 - (1 - p) * (1 - p);

/** Count of particles in a family. */
export const countOf = (family) => family.layers.reduce((s, L) => s + L.count, 0);

// Where one particle is, in metres from the effect's origin, or null when it is not alive at tau.
function place(L, li, i, tau, out) {
  const delay = L.delay ?? 0, R = L.radius / 100, H = L.height / 100, G = (L.gravity ?? 0) / 100;
  const life = L.life, flick = L.motion === 'bolt' || L.motion === 'arc';
  let a, p, bucket = 0;
  if (flick) {
    // Re-drawn FX.flicker times a second; each draw depends only on its time bucket.
    const local = tau - delay;
    if (local < 0 || local > life) return null;
    bucket = Math.floor(local * FX.flicker);
    a = local - bucket / FX.flicker; p = local / life;
  } else {
    const born = hash(li, i, 1) * FX.spawn;
    a = tau - delay - born; if (a < 0) return null;
    const lt = life * (0.7 + 0.6 * hash(li, i, 2));
    if (a > lt) return null;
    p = a / lt;
  }
  const th = TAU * hash(li, i, 3), ph = Math.acos(2 * hash(li, i, 4) - 1), j = hash(li, i, 5);
  switch (L.motion) {
    case 'burst': {
      const r = R * ease(p) * (0.6 + 0.4 * j), x = Math.sin(ph) * Math.cos(th) * r, z = Math.sin(ph) * Math.sin(th) * r;
      out[0] = x; out[1] = Math.cos(ph) * r + H * p - 0.5 * G * a * a; out[2] = z; break;
    }
    case 'fountain': {
      const s = R * (0.25 + 0.5 * j) * p;
      out[0] = Math.cos(th) * s; out[2] = Math.sin(th) * s;
      out[1] = (H / Math.max(life, 0.2)) * a * 1.4 - 0.5 * G * a * a; break;
    }
    case 'ground': case 'nova': {
      const r = R * ease(p) * (0.85 + 0.3 * j);
      out[0] = Math.cos(th) * r; out[2] = Math.sin(th) * r;
      out[1] = L.motion === 'nova' ? H * (0.5 + 0.5 * j) : 0.01 * j; break;
    }
    case 'drift': {
      out[0] = (hash(li, i, 6) - 0.5) * 2 * R * p + Math.sin(a * 2 + j * 6) * 0.2 * R;
      out[2] = (hash(li, i, 7) - 0.5) * 2 * R * p + Math.cos(a * 1.7 + j * 5) * 0.2 * R;
      out[1] = H * p * (0.5 + j); break;
    }
    case 'orbit': {
      const ang = th + a * (1.2 + 1.5 * j), r = R * (0.6 + 0.4 * hash(li, i, 8));
      out[0] = Math.cos(ang) * r; out[2] = Math.sin(ang) * r; out[1] = H * (0.3 + 0.7 * hash(li, i, 9)) + Math.sin(a * 3 + j) * 0.05; break;
    }
    case 'gather': {
      const r = R * Math.pow(1 - p, 1.2);
      out[0] = Math.cos(th) * r; out[2] = Math.sin(th) * r; out[1] = H * 0.5 + Math.sin(ph) * r * 0.5; break;
    }
    case 'wave': {
      const r = R * (0.3 + 0.7 * ease(p));
      out[0] = Math.sin(ph) * Math.cos(th) * r; out[2] = Math.sin(ph) * Math.sin(th) * r; out[1] = H * 0.5 + Math.cos(ph) * r; break;
    }
    case 'rain': {
      out[0] = (hash(li, i, 6) - 0.5) * 2 * R; out[2] = (hash(li, i, 7) - 0.5) * 2 * R;
      out[1] = H * (1 - p) + 0.05 * Math.sin(a * 9 + j * 6); break;
    }
    case 'bolt': {
      // A zig-zag from ground to height; the zig-zag is redrawn every flicker bucket.
      const f = hash(li, i, 10), seg = Math.floor(f * 12);
      out[0] = (hash(li, bucket, seg) - 0.5) * R * 0.7; out[2] = (hash(li, bucket + 991, seg) - 0.5) * R * 0.7;
      out[1] = H * f; break;
    }
    case 'arc': {
      const r = R * (0.3 + 0.7 * hash(li, bucket, i));
      out[0] = Math.cos(TAU * hash(li, bucket, i + 50)) * r; out[2] = Math.sin(TAU * hash(li, bucket, i + 50)) * r;
      out[1] = H * hash(li, bucket, i + 99); break;
    }
    default: out[0] = 0; out[1] = 0; out[2] = 0;
  }
  // Brightness: fades in, then out; glow sets how strong a particle is.
  const fade = clamp(p * 9) * Math.pow(1 - clamp(p), 0.8), flicker = flick ? 0.6 + 0.8 * hash(li, bucket, i + 7) : 1;
  return { alpha: fade * Math.min(1, 0.45 + 0.25 * (L.glow ?? 1)) * flicker * (L.shape === 'mist' ? 0.2 : 0.8), size: (L.motion === 'bolt' || L.motion === 'arc' ? 1.8 : 0.9) * (L.size / 100) * (SHAPE[L.shape] ?? 1) * (1 - 0.4 * clamp(p)), p };
}

/** Fill the arrays for time tau (seconds since the effect started). Returns false when the effect is over. */
export function sample(family, tau, arrays) {
  const { pos, col, alp, siz } = arrays, tmp = [0, 0, 0];
  if (tau > family.duration) return false;
  let k = 0;
  family.layers.forEach((L, li) => {
    const c0 = rgb(L.color), c1 = rgb(L.endColor ?? L.color);
    for (let i = 0; i < L.count; i++, k++) {
      const q = place(L, li, i, tau, tmp);
      if (!q) { alp[k] = 0; continue; }
      pos[3 * k] = tmp[0]; pos[3 * k + 1] = tmp[1]; pos[3 * k + 2] = tmp[2];
      for (let c = 0; c < 3; c++) col[3 * k + c] = Math.min(1, 1.4 * (c0[c] + (c1[c] - c0[c]) * q.p));
      alp[k] = q.alpha; siz[k] = q.size;
    }
  });
  return true;
}

const VERT = `
attribute float aAlpha; attribute float aSize; attribute vec3 aColor;
uniform float uScale; varying float vA; varying vec3 vC;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aSize * uScale / max(-mv.z, 0.1);
  vA = aAlpha; vC = aColor;
}`;
const FRAG = `
varying float vA; varying vec3 vC;
void main() {
  vec2 c = gl_PointCoord - 0.5; float d = length(c) * 2.0;
  float f = exp(-d * d * 4.0);
  if (f < 0.01 || vA <= 0.0) discard;
  gl_FragColor = vec4(vC * f, vA * f);
}`;

/** One effect in the scene. update(t) returns false once the effect has finished and can be removed. */
export function makeFx(family, origin, scene, start) {
  const n = countOf(family), arrays = { pos: new Float32Array(3 * n), col: new Float32Array(3 * n), alp: new Float32Array(n), siz: new Float32Array(n) };
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(arrays.pos, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(arrays.col, 3));
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(arrays.alp, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(arrays.siz, 1));
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uScale: { value: 1000 } } });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false; points.visible = false; points.position.set(origin.x, origin.y, origin.z);
  scene.add(points);
  return {
    update(t) {
      const tau = t - start;
      if (tau < 0) { points.visible = false; return true; }
      const alive = sample(family, tau, arrays);
      if (!alive) return false;
      geo.attributes.position.needsUpdate = true; geo.attributes.aColor.needsUpdate = true;
      geo.attributes.aAlpha.needsUpdate = true; geo.attributes.aSize.needsUpdate = true;
      points.visible = true; return true;
    },
    dispose() { scene.remove(points); geo.dispose(); mat.dispose(); },
  };
}
