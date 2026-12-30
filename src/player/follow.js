// Camera behind the character. It never looks through a wall, a roof or the ground.
import * as THREE from 'three';
import { FOLLOW } from '../timing.js';
import { clamp, mix, smooth } from '../world/noise.js';

/** Which half-metre cells hold a wall or a roof. Thin posts and rails are left out, or the view would twitch. */
export function solidCells(geometry, walk) {
  const p = geometry.attributes.position.array, ix = geometry.index.array, set = new Set(), v = (i) => new THREE.Vector3(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]), a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < ix.length; i += 3) {
    const o = v(ix[i]); a.copy(v(ix[i + 1])).sub(o); b.copy(v(ix[i + 2])).sub(o); const long = Math.max(a.length(), b.length(), a.distanceTo(b)); if (n.crossVectors(a, b).length() / long < 0.42) continue;
    const s = Math.ceil(long / 0.35); for (let j = 0; j <= s; j++) for (let k = 0; j + k <= s; k++) set.add(cellOf(o.x + (a.x * j + b.x * k) / s, o.y + (a.y * j + b.y * k) / s, o.z + (a.z * j + b.z * k) / s));
  }
  // Steps, kerbs and low walls never stand between the camera and a head: leave out what is under a metre high.
  for (const k of set) { const y = k % 256, r = (k - y) / 256, z = r % 4096, X = ((r - z) / 4096 - 2048) / 2 + 0.25, Z = (z - 2048) / 2 + 0.25; let g = walk.groundAt(X, Z); for (const [a, b] of [[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]]) g = Math.max(g, walk.groundAt(X + a, Z + b)); if ((y - 20) / 2 < g + 1) set.delete(k); }
  return set;
}
const cellOf = (x, y, z) => ((Math.floor(x * 2) + 2048) * 4096 + Math.floor(z * 2) + 2048) * 256 + clamp(Math.floor(y * 2) + 20, 0, 255);

export function makeFollow(walk, solid) {
  const c = { yaw: 0, pitch: 0.17, reach: FOLLOW.distance, now: FOLLOW.distance, x: 0, y: 0, z: 0, rest: 9, lift: 0 }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), eye = new THREE.Vector3(), look = new THREE.Vector3();
  const ray = (o = 0, p = c.pitch + c.lift) => [-Math.sin(c.yaw + o) * Math.cos(p), Math.sin(p), -Math.cos(c.yaw + o) * Math.cos(p)];
  function clear(want, o = 0) {
    const [dx, dy, dz] = ray(o); for (let d = 0.5; d <= want + 0.3; d += 0.2) { const x = c.x + dx * d, y = c.y + dy * d, z = c.z + dz * d; if (y < walk.groundAt(x, z) + 0.1 || solid.has(cellOf(x, y, z))) return Math.max(0.6, d - 0.45); } return want;
  }
  /** Extra pitch that lifts the view over a ledge or a slope behind the character. */
  function rise() {
    for (let p = 0; p < 0.62; p += 0.04) { const [dx, dy, dz] = ray(0, c.pitch + p); let ok = true; for (let d = 0.6; ok && d <= c.reach; d += 0.4) ok = c.y + dy * d > walk.groundAt(c.x + dx * d, c.z + dz * d) + 0.45; if (ok) return p; } return 0.62;
  }
  const drag = (dx, dy) => { c.yaw = wrap(c.yaw - dx); c.pitch = clamp(c.pitch + dy, -0.22, 1.15); c.rest = 0; }, zoom = (k) => { c.reach = clamp(c.reach * k, FOLLOW.near, Math.max(FOLLOW.far, c.flight ? 42 : 28)); };
  /** dt = 0 puts the camera in place at once. */
  function update(dt, who, height, guided) {
    const e = (lag) => (dt ? 1 - Math.exp(-dt / lag) : 1), k = e(FOLLOW.lag); c.x += (who.x - c.x) * k; c.y += (who.y + height - c.y) * k; c.z += (who.z - c.z) * k; c.rest += dt;
    if (dt && c.rest > FOLLOW.waitAfterDrag && who.v > 0.4) { const d = wrap(who.face - c.yaw); c.yaw = wrap(c.yaw + d * (1 - Math.exp(-dt / FOLLOW.settle * (guided ? 1.4 : 0.55 * (1 + Math.cos(d)) / 2)))); c.pitch += ((c.flight ? .43 : .17) - c.pitch) * (1 - Math.exp(-dt / 5)); }
    const p = rise(); c.lift += (p - c.lift) * e(p > c.lift ? FOLLOW.liftUp : FOLLOW.letOut);
    // Rays to both sides see a wall coming, so the camera eases in before it has to.
    const free = clear(c.reach); let want = free; for (const o of [0.14, -0.14, 0.28, -0.28]) want = Math.min(want, mix(clear(c.reach, o), c.reach, Math.abs(o) / 0.42));
    c.now += (want - c.now) * e(want < c.now ? FOLLOW.pullIn : FOLLOW.letOut); if (free < c.reach) c.now = Math.min(c.now, free + 0.3);
  }
  function pose(cam) {
    const [dx, dy, dz] = ray(); eye.set(c.x + dx * c.now, c.y + dy * c.now, c.z + dz * c.now); eye.y = Math.max(eye.y, walk.feetAt(eye.x, eye.z) + 0.3); look.set(c.x, c.y + 0.10, c.z);
    cam.position.copy(eye); cam.up.set(0, 1, 0); cam.lookAt(look); cam.fov = cam.aspect < 1 ? mix(FOLLOW.fov, 68, smooth(1, 0.5, cam.aspect)) : FOLLOW.fov; if(c.flight)cam.fov=Math.max(cam.fov,cam.aspect<1?78:63); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  return { state: c, drag, zoom, update, pose, get tooClose() { return c.now < 1.2; } };
}
