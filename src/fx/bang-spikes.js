// Băng Thứ (ice spikes): a 5-beat choreography, built as its own silhouette: a ring of frost spikes that
// rise straight up out of the ground. Beats: buildup (cold mist draws in), telegraph (frost rails mark
// where the spikes will stand), hold (a still beat, about 75 ms), hit (spikes strike up, a flat flash),
// cooling (spikes dim, frost shards fall back, mist drifts). Deterministic: the picture at a given tau is
// fixed; nothing here reads a clock or Math.random. Draw calls: 5 (spikes, rails, flash, mist, shards).
import * as THREE from 'three';
import { hash } from './engine.js';
import { BANG as B } from '../timing.js';

const TAU = Math.PI * 2;
const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const easeOut = (p) => 1 - Math.pow(1 - p, 3);
const easeIn = (p) => p * p * p;

// Six outer spikes on a ring, three inner ones between them.
const SPIKES = [
  ...[0, 1, 2, 3, 4, 5].map((i) => ({ th: (TAU * i) / 6 + 0.25 * (hash(i, 21, 3) - 0.5), r: 1.5 + 0.2 * hash(i, 21, 4), h: 1.5 + 0.7 * hash(i, 21, 1), lean: 0.06 + 0.12 * hash(i, 21, 2) })),
  ...[0, 1, 2].map((i) => ({ th: (TAU * i) / 3 + TAU / 12, r: 0.7, h: 1.0 + 0.4 * hash(i, 22, 1), lean: 0.1 + 0.1 * hash(i, 22, 2) })),
];
const N = SPIKES.length;
const SHARDS = 14, MOTES = 40;
const SPIKE_H = 1; // unit height; scaled per spike
const WHITE = '#e8fbff', ICE = '#9fe6ff', DEEP = '#2a7fb8';

/** One Băng Thứ at origin {x, y, z}. update(t) returns false once it has finished. */
export function makeIceSpikes(origin, scene, start) {
  const group = new THREE.Group();
  group.position.set(origin.x, origin.y, origin.z);
  group.userData.fx = 'bang';
  group.visible = false;
  scene.add(group);

  // 1. Spikes: one instanced mesh, one draw call.
  const spikeGeo = new THREE.ConeGeometry(0.16, SPIKE_H, 4);
  spikeGeo.translate(0, SPIKE_H / 2, 0);
  const spikeMat = new THREE.MeshStandardMaterial({ color: '#bfeeff', emissive: DEEP, emissiveIntensity: 0.5, roughness: 0.25, metalness: 0.1, flatShading: true, transparent: true, opacity: 1 });
  const spikes = new THREE.InstancedMesh(spikeGeo, spikeMat, N);
  spikes.frustumCulled = false;
  group.add(spikes);

  // 2. Rails: six radial lines and a hexagon on the ground, drawn during the telegraph.
  const railPts = [];
  for (let i = 0; i < 6; i++) {
    const a = SPIKES[i], b = SPIKES[(i + 1) % 6];
    railPts.push(0, 0.02, 0, Math.cos(a.th) * a.r, 0.02, Math.sin(a.th) * a.r);
    railPts.push(Math.cos(a.th) * a.r, 0.02, Math.sin(a.th) * a.r, Math.cos(b.th) * b.r, 0.02, Math.sin(b.th) * b.r);
  }
  const railGeo = new THREE.BufferGeometry();
  railGeo.setAttribute('position', new THREE.Float32BufferAttribute(railPts, 3));
  const railMat = new THREE.LineBasicMaterial({ color: ICE, transparent: true, opacity: 0, depthWrite: false });
  const rails = new THREE.LineSegments(railGeo, railMat);
  group.add(rails);

  // 3. Flash: a flat ring that opens on the ground at the strike.
  const flashGeo = new THREE.RingGeometry(0.2, 0.28, 48);
  flashGeo.rotateX(-Math.PI / 2);
  const flashMat = new THREE.MeshBasicMaterial({ color: WHITE, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const flash = new THREE.Mesh(flashGeo, flashMat);
  flash.position.y = 0.03;
  group.add(flash);

  // 4. Cold mist: points that draw in during the buildup, then drift up and fade.
  const motePos = new Float32Array(MOTES * 3), moteBase = [];
  for (let i = 0; i < MOTES; i++) {
    moteBase.push({ th: TAU * hash(i, 31, 1), r: 2.4 + 1.2 * hash(i, 31, 2), y: 0.4 + 1.6 * hash(i, 31, 3), rise: 0.3 + 0.5 * hash(i, 31, 4) });
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const moteMat = new THREE.PointsMaterial({ color: ICE, size: 0.12, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
  const motes = new THREE.Points(moteGeo, moteMat);
  group.add(motes);

  // 5. Frost shards that fall back from the spike tips.
  const shardGeo = new THREE.ConeGeometry(0.05, 0.22, 4);
  const shardMat = new THREE.MeshStandardMaterial({ color: '#e0f6ff', roughness: 0.2, metalness: 0, flatShading: true, transparent: true, opacity: 1 });
  const shards = new THREE.InstancedMesh(shardGeo, shardMat, SHARDS);
  shards.frustumCulled = false;
  group.add(shards);
  const shardInit = [];
  for (let i = 0; i < SHARDS; i++) {
    const s = SPIKES[i % N];
    shardInit.push({
      x: Math.cos(s.th) * s.r, y: s.h, z: Math.sin(s.th) * s.r,
      vx: (hash(i, 41, 1) - 0.5) * 1.6, vy: 1.2 + 1.2 * hash(i, 41, 2), vz: (hash(i, 41, 3) - 0.5) * 1.6,
      spin: 3 + 4 * hash(i, 41, 4),
    });
  }

  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s3 = new THREE.Vector3(), p3 = new THREE.Vector3(), e = new THREE.Euler(), AXIS = new THREE.Vector3();
  const GRAV = 6;

  return {
    update(t) {
      const tau = t - start;
      if (tau < 0) { group.visible = false; return true; }
      if (tau > B.life) return false;
      group.visible = true;

      // Spikes: nothing before the strike; then each rises with an ease, and the whole set dims in the cooling beat.
      const strike = tau - B.hold;
      const cool = clamp((tau - B.hit) / (B.life - B.hit));
      const dim = 1 - 0.55 * easeIn(cool);
      spikeMat.opacity = dim;
      // A white-hot flash on the tips at the strike, then the glow settles.
      spikeMat.emissiveIntensity = 0.5 * (1 - 0.6 * cool) + (strike > 0 ? 1.5 * clamp(1 - strike / 0.15) : 0);
      for (let i = 0; i < N; i++) {
        const sp = SPIKES[i];
        // Inner spikes lead the outer ring by 20 ms, so the strike reads as a ripple, not one pop.
        const lead = i < 6 ? 0 : 0.02;
        const g = strike + lead <= 0 ? 0 : easeOut(clamp((strike + lead) / 0.13));
        if (g <= 0) { m.makeScale(0, 0, 0); spikes.setMatrixAt(i, m); continue; }
        const h = sp.h * g;
        // Each spike leans outward from the centre (its own lean), so the ring reads as thrust, not a fence.
        q.setFromAxisAngle(AXIS.set(Math.sin(sp.th), 0, -Math.cos(sp.th)), sp.lean);
        s3.set(1, h / SPIKE_H, 1);
        p3.set(Math.cos(sp.th) * sp.r, 0, Math.sin(sp.th) * sp.r);
        m.compose(p3, q, s3);
        spikes.setMatrixAt(i, m);
      }
      spikes.instanceMatrix.needsUpdate = true;

      // Rails: fade in during the telegraph, fade out at the strike.
      const tele = clamp((tau - B.buildup) / 0.15);
      railMat.opacity = tau < B.telegraph ? 0.9 * tele : 0.9 * clamp(1 - strike / 0.12);

      // Flash: a ring opens fast and fades.
      if (strike > 0 && strike < 0.25) {
        const f = strike / 0.25;
        const rad = 0.6 + 2.6 * easeOut(f);
        flash.scale.set(rad, 1, rad);
        flashMat.opacity = 0.9 * (1 - f);
      } else flashMat.opacity = 0;

      // Mist: draws in during the buildup (radius shrinks), then rises and fades over the cooling beat.
      const build = clamp(tau / B.buildup);
      const after = clamp((tau - B.hit) / (B.life - B.hit));
      for (let i = 0; i < MOTES; i++) {
        const b = moteBase[i];
        const radius = tau < B.hit ? b.r * (1 - 0.8 * easeOut(build)) : b.r * 0.2 + 0.4 * after;
        const y = tau < B.hit ? b.y * (1 - 0.5 * build) : b.y + b.rise * (tau - B.hit);
        const th = b.th + (tau < B.hit ? 2 * build : 2 + 1.2 * after);
        motePos[i * 3] = Math.cos(th) * radius;
        motePos[i * 3 + 1] = y;
        motePos[i * 3 + 2] = Math.sin(th) * radius;
      }
      moteGeo.attributes.position.needsUpdate = true;
      moteMat.opacity = Math.min(0.9, 0.15 + 0.9 * build) * (1 - 0.8 * after);

      // Shards: launch at the strike and fall back under gravity, then stop at the ground.
      for (let i = 0; i < SHARDS; i++) {
        const sh = shardInit[i];
        const a = strike - 0.05 * (i % 3);
        if (a <= 0) { m.makeScale(0, 0, 0); shards.setMatrixAt(i, m); continue; }
        let x = sh.x + sh.vx * a, y = sh.y + sh.vy * a - 0.5 * GRAV * a * a, z = sh.z + sh.vz * a;
        if (y <= 0.02) { m.makeScale(0, 0, 0); shards.setMatrixAt(i, m); continue; }
        e.set(sh.spin * a, sh.spin * a * 0.7, 0, 'XYZ');
        q.setFromEuler(e);
        p3.set(x, y, z); s3.set(1, 1, 1);
        m.compose(p3, q, s3);
        shards.setMatrixAt(i, m);
      }
      shards.instanceMatrix.needsUpdate = true;
      shardMat.opacity = 1 - 0.7 * clamp((tau - B.shardsFall) / (B.life - B.shardsFall));
      return true;
    },
    dispose() {
      scene.remove(group);
      spikeGeo.dispose(); spikeMat.dispose(); railGeo.dispose(); railMat.dispose();
      flashGeo.dispose(); flashMat.dispose(); moteGeo.dispose(); moteMat.dispose();
      shardGeo.dispose(); shardMat.dispose();
    },
  };
}
