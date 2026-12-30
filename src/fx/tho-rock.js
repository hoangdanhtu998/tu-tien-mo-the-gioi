// Thổ Bật (earth rise) as solid geometry: a lumpy grey rock comes out of the ground, dark cracks
// spread across the stone, and small stones fly off and fall back. Deterministic: the picture at a
// given tau never changes, and nothing here reads a clock or Math.random.
import * as THREE from 'three';
import { hash } from './engine.js';
import { THO_RISE as T } from '../timing.js';

const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const easeOut = (p) => 1 - Math.pow(1 - p, 3);
const easeBack = (p) => { const c = 1.4; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
const TAU = Math.PI * 2;
const RADIUS = 0.7;
const CRACKS = 11, SEGS = 4, REACH = 1.2;
const SHARDS = 18, GRAVITY = 7;

// A lumpy icosphere. The lumps depend on each vertex's position, so the seams stay closed.
export function makeRockGeometry(detail = 4) {
  const g = new THREE.IcosahedronGeometry(RADIUS, detail);
  const p = g.attributes.position, q = (v) => Math.round(v * 1000) + 1000;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), len = Math.hypot(x, y, z) || 1;
    const kx = q(x), ky = q(y), kz = q(z);
    const lump = 0.22 * (hash(kx, ky, kz) - 0.5) + 0.09 * (hash(kx * 3 + 1, ky, kz * 5) - 0.5);
    const s = (RADIUS + lump * RADIUS) / len;
    p.setXYZ(i, x * s, y * s * 0.86, z * s);
  }
  g.computeVertexNormals();
  return g.toNonIndexed();
}

// Dark cracks fanning out from the rock's foot. Each crack is a jagged line of SEGS segments.
export function makeCracks() {
  const pos = [];
  for (let c = 0; c < CRACKS; c++) {
    const a0 = TAU * (c + 0.3 * hash(c, 1, 9)) / CRACKS;
    let r = 0.25, a = a0;
    for (let s = 0; s < SEGS; s++) {
      const r1 = r + REACH / SEGS * (0.8 + 0.4 * hash(c, s, 2));
      const a1 = a + 0.5 * (hash(c, s, 3) - 0.5);
      pos.push(Math.cos(a) * r, 0.012, Math.sin(a) * r, Math.cos(a1) * r1, 0.012, Math.sin(a1) * r1);
      r = r1; a = a1;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  return g;
}

/** One Thổ Bật effect at origin {x, y, z}. update(t) returns false once it has finished. */
export function makeRockRise(origin, scene, start) {
  const group = new THREE.Group();
  group.position.set(origin.x, origin.y, origin.z);
  group.visible = false;

  const rockGeo = makeRockGeometry();
  const rockMat = new THREE.MeshStandardMaterial({ color: '#6b6259', roughness: 0.95, metalness: 0, flatShading: true });
  const rock = new THREE.Mesh(rockGeo, rockMat);
  rock.rotation.y = TAU * hash(7, 7, 7);
  group.add(rock);

  const crackGeo = makeCracks();
  const crackMat = new THREE.LineBasicMaterial({ color: '#2b2219', transparent: true, opacity: 0.85 });
  const cracks = new THREE.LineSegments(crackGeo, crackMat);
  group.add(cracks);

  const shardGeo = new THREE.ConeGeometry(0.09, 0.32, 4);
  const shardMat = new THREE.MeshStandardMaterial({ color: '#6f767e', roughness: 0.9, metalness: 0, flatShading: true });
  const shards = new THREE.InstancedMesh(shardGeo, shardMat, SHARDS);
  const dummy = new THREE.Object3D();
  group.add(shards);

  // A thin pale ring of light that runs out from the foot as the stone breaks the ground.
  const ringGeo = new THREE.RingGeometry(0.2, 0.26, 72).rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({ color: '#bfefff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.position.y = 0.02; ring.visible = false;
  group.add(ring);

  scene.add(group);

  // Per-shard launch direction and speed, fixed for the whole effect.
  const launch = [];
  for (let i = 0; i < SHARDS; i++) {
    const th = TAU * hash(i, 11, 1), up = 0.9 + 0.8 * hash(i, 11, 2), sp = 1.1 + 1.1 * hash(i, 11, 3);
    launch.push({ dx: Math.cos(th) * sp, dy: up * 1.6, dz: Math.sin(th) * sp, t0: T.shardStart + 0.12 * hash(i, 11, 4), spin: 4 + 6 * hash(i, 11, 5), ax: hash(i, 11, 6), az: hash(i, 11, 7) });
  }

  return {
    update(t) {
      const tau = t - start;
      if (tau < 0) { group.visible = false; return true; }
      if (tau > T.life) return false;
      group.visible = true;

      // The rock rises out of the ground, overshooting a little, and settles.
      const pr = clamp(tau / T.rise), er = easeBack(pr);
      rock.position.y = -0.45 + 0.7 * er;
      rock.scale.setScalar(0.55 + 0.45 * easeOut(pr));
      rock.rotation.x = 0.22 * (1 - easeOut(pr));

      // Cracks spread outward from the foot.
      const pc = clamp(tau / T.cracks), ec = easeOut(pc);
      crackGeo.setDrawRange(0, Math.floor(CRACKS * SEGS * 2 * ec));

      // The light ring: grows and fades within T.ring seconds.
      const pq = clamp(tau / T.ring);
      ring.visible = pq < 1;
      ring.scale.setScalar(0.5 + 2.6 * easeOut(pq));
      ringMat.opacity = 0.85 * (1 - pq);

      // Stones fly off and fall back, then vanish.
      for (let i = 0; i < SHARDS; i++) {
        const L = launch[i], a = tau - L.t0;
        if (a < 0 || a > T.shards) { dummy.scale.setScalar(0); }
        else {
          dummy.position.set(L.dx * a, L.dy * a - 0.5 * GRAVITY * a * a + 0.1, L.dz * a);
          dummy.rotation.set(L.spin * a * L.ax, L.spin * a * 0.7, L.spin * a * L.az);
          dummy.scale.setScalar(1);
        }
        dummy.updateMatrix();
        shards.setMatrixAt(i, dummy.matrix);
      }
      shards.instanceMatrix.needsUpdate = true;
      return true;
    },
    dispose() {
      scene.remove(group);
      ringGeo.dispose(); ringMat.dispose(); rockGeo.dispose(); rockMat.dispose(); crackGeo.dispose(); crackMat.dispose(); shardGeo.dispose(); shardMat.dispose(); shards.dispose();
    },
  };
}
