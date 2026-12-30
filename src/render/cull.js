// Fewer draws and triangles for the same picture: only what lies outside the view is left out.
import * as THREE from 'three';

/** Place of cell (x, y) along a Hilbert curve over an n x n grid (n a power of two): neighbours stay close in the order. */
export function hilbert(n, x, y) {
  let d = 0; for (let s = n >> 1; s > 0; s >>= 1) { const rx = x & s ? 1 : 0, ry = y & s ? 1 : 0; d += s * s * ((3 * rx) ^ ry); if (!ry) { if (rx) { x = s - 1 - (x & (s - 1)); y = s - 1 - (y & (s - 1)); } else { x &= s - 1; y &= s - 1; } [x, y] = [y, x]; } else { x &= s - 1; y &= s - 1; } } return d;
}
const M = new THREE.Matrix4(), F = new THREE.Frustum();
const frustumOf = (cam) => F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), cam.coordinateSystem, cam.reversedDepth);

/** Groups for the chunks a camera sees. Chunks that follow each other in the index become one draw. chunks = [{ start, count, sphere }] */
export function runs(chunks, cam, out) {
  const f = frustumOf(cam), e = cam.matrixWorld.elements; let run = null; out.length = 0;
  for (const c of chunks) {
    if (!f.intersectsSphere(c.sphere)) { run = null; continue; } const s = c.sphere.center, d = Math.hypot(s.x - e[12], s.z - e[14]) - c.sphere.radius;
    if (run) { run.count += c.count; run.d = Math.min(run.d, d); } else out.push(run = { start: c.start, count: c.count, materialIndex: 0, d });
  }
  return out.sort((a, b) => a.d - b.d);
}

/** Sort a wide mesh by area, then draw only the stretch of its index that holds everything in view (also in the shadow pass). */
export function spanCull(mesh, cell = 32) {
  const g = mesh.geometry, P = g.attributes.position.array, I = g.index?.array ?? Uint32Array.from({ length: P.length / 3 }, (_, i) => i), bins = new Map(), v = new THREE.Vector3();
  for (let i = 0; i < I.length; i += 3) { let x = 0, z = 0; for (let k = 0; k < 3; k++) { x += P[I[i + k] * 3] / 3; z += P[I[i + k] * 3 + 2] / 3; } const h = hilbert(128, Math.floor(x / cell) + 64 & 127, Math.floor(z / cell) + 64 & 127); if (!bins.has(h)) bins.set(h, []); bins.get(h).push(i); }
  const next = new I.constructor(I.length), parts = []; let n = 0;
  for (const [, list] of [...bins].sort((a, b) => a[0] - b[0])) { const box = new THREE.Box3(), start = n; for (const i of list) for (let k = 0; k < 3; k++) { next[n++] = I[i + k]; box.expandByPoint(v.fromArray(P, I[i + k] * 3)); } const sphere = box.getBoundingSphere(new THREE.Sphere()); sphere.radius += 0.5; parts.push({ start, end: n, sphere }); }
  g.setIndex(new THREE.BufferAttribute(next, 1));
  const cut = (cam) => { const f = frustumOf(cam); let a = -1, b = 0; for (const p of parts) if (f.intersectsSphere(p.sphere)) { if (a < 0) a = p.start; b = p.end; } g.setDrawRange(a < 0 ? 0 : a, a < 0 ? 0 : b - a); };
  mesh.onBeforeRender = (r, s, cam) => cut(cam); mesh.onBeforeShadow = (r, o, cam, shadowCam) => cut(shadowCam); return mesh;
}
