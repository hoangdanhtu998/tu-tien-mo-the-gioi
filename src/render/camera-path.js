import * as THREE from 'three';
import { CAMERA, LOOP } from '../timing.js';
import { riverX, heightAt } from '../world/terrain-height.js';

const K = CAMERA.map((k) => ({ t: k.t, fov: k.fov, p: new THREE.Vector3(riverX(k.pos[2]) + k.pos[0], k.pos[1], k.pos[2]), l: new THREE.Vector3(riverX(k.look[2]) + k.look[0], k.look[1], k.look[2]) }));

/** Closed path that rests at each composed view and eases between them. */
function sample(t, key) {
  t = ((t % LOOP) + LOOP) % LOOP; const n = K.length;
  let i = n - 1; while (K[i].t > t) i--;
  const a = K[i], b = K[(i + 1) % n], end = i + 1 < n ? b.t : LOOP, u = (t - a.t) / (end - a.t);
  const e = u * u * u * (u * (u * 6 - 15) + 10) * 0.7 + u * 0.3;
  if (key === 'fov') return a.fov + (b.fov - a.fov) * e;
  const p0 = K[(i + n - 1) % n][key], p3 = K[(i + 2) % n][key], p1 = a[key], p2 = b[key], T = 0.22, e2 = e * e, e3 = e2 * e;
  const f = (c) => (2 * e3 - 3 * e2 + 1) * p1[c] + (e3 - 2 * e2 + e) * (p2[c] - p0[c]) * T + (3 * e2 - 2 * e3) * p2[c] + (e3 - e2) * (p3[c] - p1[c]) * T;
  return new THREE.Vector3(f('x'), f('y'), f('z'));
}
export function eyeAt(t) {
  const p = sample(t, 'p');
  // Stay clear of the ground, looking a little around so the lift is smooth.
  let g = -9; for (const [a, b] of [[0, 0], [6, 0], [-6, 0], [0, 6], [0, -6]]) g = Math.max(g, heightAt(p.x + a, p.z + b));
  p.y = Math.max(p.y, g + 3); return p;
}
export function poseCamera(cam, t) {
  cam.position.copy(eyeAt(t)); cam.lookAt(sample(t, 'l'));
  // Portrait phones get a wider vertical angle, so the shot keeps its width.
  const f = sample(t, 'fov'); cam.fov = cam.aspect < 1.2 ? Math.min(72, f * Math.sqrt(1.5 / cam.aspect)) : f;
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
const TRACK = Array.from({ length: 180 }, (_, i) => eyeAt(i / 180 * LOOP));
/** True where a tree would block the camera's way or stand in its face. */
export function onTrack(x, z, ground) {
  for (const p of TRACK) if (p.y - ground < 26 && Math.hypot(p.x - x, p.z - z) < 9) return true;
  for (const k of K) {
    const dx = k.l.x - k.p.x, dz = k.l.z - k.p.z, l = Math.hypot(dx, dz), a = ((x - k.p.x) * dx + (z - k.p.z) * dz) / l, b = Math.abs((x - k.p.x) * dz - (z - k.p.z) * dx) / l;
    if (a > -4 && a < 46 && b < 6 + a * 0.45 && k.p.y - ground < 24) return true;
  }
  return false;
}
