// Poses as pure functions: same phase, speed and time give the same pose. Angles in radians.
// Turning about +x by a positive angle swings a hanging limb backward and leans the trunk forward.
import * as THREE from 'three';
import { BONES, B } from './bones.js';
import { GAIT } from '../timing.js';
import { smooth, mix, clamp } from '../world/noise.js';

const TAU = Math.PI * 2, L1 = 0.41, L2 = 0.405, ANKLE = 0.085, HIP = 0.90, REACH = L1 + L2 - 0.004;
const E = new THREE.Euler(), rot = (q, x, y = 0, z = 0) => q.setFromEuler(E.set(x, y, z, 'YXZ'));
const rollAxis=new THREE.Vector3(0,0,1),rollQ=new THREE.Quaternion();
/** Ground covered by one full cycle (two steps) at speed v. */
export const strideOf = (v) => mix(mix(0.75, 1.24, clamp(v / GAIT.walk)), 2.8, smooth(GAIT.walk, GAIT.run, v));
export const newPose = () => ({ root: new THREE.Matrix4(), turn: BONES.map(() => new THREE.Quaternion()), lift: 0, shift: 0, fold: 0 });

/** Where one foot is in its cycle. Returns the sole's centre ahead of the body, its lift, its pitch and whether it bears weight. */
export function footAt(phase, v) {
  const w = smooth(0.05, 0.9, v), r = smooth(2.0, 4.0, v), duty = mix(0.60, 0.30, r), L = strideOf(v), a = L * duty / 2, p = phase - Math.floor(phase);
  if (p < duty) {
    const u = p / duty;
    // Crisp heel-strike -> full-sole roll -> energetic toe-off
    return { z: (a - 2 * a * u - 0.055 * r) * w, up: 0, pitch: w * (mix(-0.34, 0.04, r) * smooth(0.20, 0, u) + mix(0.68, 0.92, r) * smooth(0.58, 1, u)), down: true, a, L, duty, w, r };
  }
  const q = (p - duty) / (1 - duty), e = q * q * (3 - 2 * q);
  return { z: (mix(-a, a, e) - 0.055 * r) * w, up: w * mix(0.105, 0.31, r) * Math.sin(Math.PI * Math.pow(q, mix(0.78, 0.68, r))), pitch: w * (mix(0.68, 1.12, r) * smooth(0.72, 0, q) + mix(-0.34, 0.04, r) * smooth(0.52, 1, q)), down: false, q, a, L, duty, w, r };
}

/** Standing, Xianxia Bối Thủ walking, and grounded Khinh Công running (optional mount levitation only when mountActive=true). */
export function stride(pose, { phase, v, t, turnRate = 0, mount = false, holdingWeapon = false }, ground, crouch = 0, evade = null) {
  const T = pose.turn, w = smooth(0.05, 0.9, v), r = smooth(2.0, 3.8, v), breath = Math.sin(t * TAU / GAIT.breath), feet = [];
  const idle = 1 - w, walkOnly = w * (1 - r), fly = mount ? r : 0;
  const hover = 0.44 * fly + Math.sin(t * 5.2) * 0.035 * fly;

  for (const [side, ph] of [[1, phase], [-1, phase + 0.5]]) {
    const f = footAt(ph, v), slide=evade?.slide??0;
    const leading=side*(Math.abs(evade?.x??0)>.25?evade.x:(evade?.z??0))>0;
    const x = side * mix(0.105, 0.068, w)+side*.085*slide+(evade?.x??0)*.045*slide;
    f.z+=(evade?.z??0)*(leading?.17:-.15)*slide;
    f.up+=leading?0:.035*slide;
    f.pitch+=(leading?-.12:.24)*slide;
    const rest = side * 0.052 * idle + 0.018 * idle; let g;
    if (f.down) g = ground(f.z + rest, x);
    else { const free = (1 - f.duty) * f.L, from = ground(-f.a - f.q * free, x), to = ground(f.a + (1 - f.q) * free, x); g = mix(from, to, smooth(0.05, 0.7, f.q)) + 0.11 * Math.min(1, Math.abs(to - from) * 4) * Math.sin(Math.PI * f.q); }
    const s = Math.sin(f.pitch), c = 1 - Math.cos(f.pitch);
    const walkY = g + f.up + ANKLE + (s > 0 ? 0.13 * s - ANKLE * c : 0.06 * -s - ANKLE * c);
    const walkZ = f.z + rest + (s > 0 ? 0.13 * c + ANKLE * s : ANKLE * s);
    const swordZ = side > 0 ? 0.24 : -0.22;
    const swordX = side * 0.04;
    const swordY = g + hover + ANKLE + (side > 0 ? 0.02 : 0.0);
    feet.push({
      x: mix(x - side * mix(0.105, 0.068, w), swordX, fly),
      y: mix(walkY, swordY, fly),
      z: mix(walkZ, swordZ, fly),
      pitch: mix(f.pitch, side > 0 ? -0.06 : 0.10, fly),
      down: f.down || fly > 0.5,
      side,
    });
  }
  // Grounded athletic run spring when mount=false; smooth hover when mount=true
  let hip = HIP - 0.010 - 0.024 * walkOnly - 0.072 * r * (1 - fly) + hover - 0.085 * fly + walkOnly * -0.018 * Math.cos(TAU * 2 * phase) - r * (1 - fly) * 0.042 * Math.cos(TAU * 2 * (phase - 0.15)) + 0.006 * breath * idle;
  hip -= crouch;
  for (const f of feet) if (f.down) hip = Math.min(hip, f.y + Math.sqrt(Math.max(0.01, REACH * REACH - f.z * f.z - f.x * f.x)));
  pose.lift = hip - HIP; pose.shift = 0; pose.fold = 0;

  const swing = Math.cos(TAU * phase), swingLag = Math.cos(TAU * (phase - 0.065)), hipDrop = Math.sin(TAU * phase);
  const idleSway = Math.sin(t * 0.85) * 0.022 * idle;
  const runGround = r * (1 - fly);
  const yaw = -0.11 * (walkOnly + runGround * 1.35) * swing + 0.26 * fly + idleSway * 0.9;
  const chestCounter = -0.11 * (walkOnly + runGround * 1.35) * swingLag;
  const hipRoll = -0.048 * (walkOnly + runGround * 0.65) * hipDrop + idleSway * 1.1;
  const lean = 0.026 * walkOnly + 0.22 * r;
  const bank = clamp(turnRate * 0.08, -0.26, 0.26) * w;

  rot(T[B.hips], 0.01 * walkOnly + 0.04 * fly, yaw, hipRoll - bank * (0.52 + 0.45 * fly));
  rot(T[B.spine], lean * 0.52 + 0.010 * breath, -chestCounter * 1.08 - 0.14 * fly, -hipRoll * 0.65 - bank * 0.34);
  rot(T[B.chest], lean * 0.48 + 0.015 * breath - 0.016, -chestCounter * 0.90 - 0.14 * fly - idleSway * 0.6, -hipRoll * 0.35);
  rot(T[B.head], -lean * 0.80 - 0.014 * breath, idle * (0.11 * Math.sin(t * 0.41) * Math.sin(t * 0.13 + 1.1)) + clamp(turnRate * 0.15, -0.35, 0.35), bank * 0.60 - hipRoll * 0.25);

  for (const f of feet) {
    const i = f.side > 0 ? B.thighL : B.thighR, dy = f.y - hip, d = Math.min(REACH, Math.hypot(dy, f.z, f.x)), al = Math.atan2(f.z, Math.hypot(dy, f.x));
    const be = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), kn = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
    rot(T[i], -(al + be), -yaw * 0.85, -hipRoll * 0.65);
    if(evade?.slide){
      T[i].premultiply(rollQ.setFromAxisAngle(rollAxis,Math.atan2(f.x,-dy)));
    }
    rot(T[i + 1], kn); rot(T[i + 2], f.pitch + al + be - kn, f.side * (0.10 + 0.18 * fly));
  }

  // Arms: Bối Thủ serene walk, athletic Khinh Công sprint on foot, or Sword-Seal on mount
  const armLag = Math.cos(TAU * (phase - 0.085));
  const armLPitch = mix(0.04 + 0.018 * breath, 0.44 + 0.06 * swing, walkOnly) + runGround * (0.76 * swing + 0.18) + fly * 0.56;
  const armLRoll  = mix(0.115, 0.08, walkOnly) + runGround * 0.18 + fly * 0.18;
  const foreLPitch = -(mix(0.22, 0.92, walkOnly) + runGround * (1.32 + 0.22 * Math.max(0, -armLag)) + fly * 0.62);
  const foreLYaw   = -(0.08 * idle + 0.48 * walkOnly + 0.14 * runGround + 0.32 * fly);
  rot(T[B.armL], armLPitch, -0.22 * walkOnly - 0.18 * fly, armLRoll);
  rot(T[B.foreL], foreLPitch, foreLYaw, 0);

  const hold = holdingWeapon && !mount ? (1 - r * 0.55) : 0;
  const armRPitch = mix(0.04 - 0.018 * breath, -0.24 * swing + 0.05, walkOnly) + runGround * (-0.76 * swing + 0.18) - fly * 1.18 - hold * 0.24;
  const armRRoll  = -(mix(0.115, 0.13, walkOnly) + runGround * 0.18 + fly * 0.22 + hold * 0.24);
  const foreRPitch = -(mix(0.22, 0.34 + 0.16 * Math.max(0, armLag), walkOnly) + runGround * (1.32 + 0.22 * Math.max(0, armLag)) + fly * 0.42 + hold * 0.42);
  rot(T[B.armR], armRPitch, 0.14 * fly + hold * 0.18, armRRoll);
  rot(T[B.foreR], foreRPitch, 0.08 * idle + 0.14 * runGround + 0.22 * fly, 0);

  const flow = 0.08 * walkOnly + 0.60 * runGround + 0.78 * fly;
  rot(T[B.hair1], flow * 0.80 - lean * 0.45 + 0.05 * w * Math.sin(TAU * 2 * phase + 0.6) + 0.04 * Math.sin(t * (1.8 + 4.0 * r)), 0, 0.04 * Math.sin(t * 2.2) + bank * 1.15 + 0.05 * w * swing);
  rot(T[B.hair2], flow * 0.78 + 0.09 * Math.sin(t * (2.6 + 5.5 * r)), 0, 0.045 * Math.sin(t * 2.1 - 0.8) + 0.07 * w * swingLag);
  rot(T[B.sash], -0.05 + 0.16 * walkOnly * Math.sin(TAU * 2 * phase) + 0.28 * runGround + 0.48 * fly + 0.05 * Math.sin(t * (2.0 + 4.5 * r)), 0, 0.065 * Math.sin(t * 2.2) + 0.09 * w * swing + bank * 0.8);
  return pose;
}

// A planted martial stance in deck space. The rider counters a bank with the
// spine, while both ankles stay in the same positions throughout the turn.
export const flightBank = turn => clamp(-turn*.14,-.35,.35);
export function ride(pose,{v,t,flyPitch,turnRate},crouch=0){
  const speed=clamp(v/9), roll=flightBank(turnRate);
  const breath=Math.sin(t*TAU/GAIT.breath);
  const hip=.864-.047*speed-.025*Math.abs(roll)-clamp(crouch,0,.14)+.004*breath;
  pose.lift=hip-HIP;pose.shift=0;pose.fold=0;
  const T=pose.turn;
  T[B.hips].identity();
  for(const side of [-1,1]){
    const i=side>0?B.thighL:B.thighR;
    const z=.145*side, dy=hip-ANKLE, d=Math.hypot(dy,z);
    const thigh=-Math.atan2(z,dy)-Math.acos(clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1));
    const knee=Math.PI-Math.acos(clamp((L1*L1+L2*L2-d*d)/(2*L1*L2),-1,1));
    rot(T[i],thigh);rot(T[i+1],knee);T[i+2].setFromEuler(E.set(-thigh-knee,.12*side,0,'XYZ'));
  }
  const lean=.055+.17*speed+.48*flyPitch;
  rot(T[B.spine],lean*.55,.10,-roll*.42);
  rot(T[B.chest],lean*.45+.009*breath,.08,-roll*.24);
  rot(T[B.head],flyPitch*.86-lean,-.18+clamp(turnRate*.14,-.32,.32),-roll*.24);
  rot(T[B.armL],-.28-speed*.12,-.21,.29+roll*.45);
  rot(T[B.foreL],-.78,-.54,.06);
  rot(T[B.armR],.16+.19*speed,.12,-.31+roll*.45);
  rot(T[B.foreR],-.48,.2,0);
  const wind=.11+.46*speed;
  rot(T[B.hair1],wind+.045*breath,0,roll*.64);
  rot(T[B.hair2],wind*.74+.09*Math.sin(t*TAU/GAIT.breath-.8),0,roll*.7);
  rot(T[B.sash],wind*.77,0,.08*breath+roll);
  return pose;
}

const DOWN = new THREE.Vector3(0, -1, 0), V = new THREE.Vector3(), Q = new THREE.Quaternion();
const aim = (q, x, y, z, parent) => { q.setFromUnitVectors(DOWN, V.set(x, y, z).normalize()); if (parent) q.premultiply(Q.copy(parent).invert()); return q; };
/** Sitting on a bench or stool ('sit'), or cross-legged ('meditate'). The root is on the seat's top. */
export function seated(pose, kind, t) {
  const T = pose.turn, breath = Math.sin(t * TAU / (kind === 'meditate' ? GAIT.deepBreath : GAIT.breath)); pose.shift = 0;
  T.forEach((q) => q.identity());
  if (kind === 'meditate') {
    pose.lift = 0.10 - 0.94 + 0.04; pose.fold = 1;
    for (const s of [1, -1]) { const i = s > 0 ? B.thighL : B.thighR, k = aim(T[i], s * 0.78, -0.10, 0.62); aim(T[i + 1], -s * 0.92, -0.04, s > 0 ? 0.24 : 0.02, k); rot(T[i + 2], 0.6); }
    rot(T[B.spine], 0.02 + 0.008 * breath); rot(T[B.chest], 0.01 + 0.016 * breath); rot(T[B.head], 0.10 - 0.012 * breath);
    for (const s of [1, -1]) { const i = s > 0 ? B.armL : B.armR, u = aim(T[i], s * 0.30, -0.93, 0.20); aim(T[i + 1], -s * 0.50, -0.42, 0.76, u); }
    rot(T[B.hair1], 0.02); rot(T[B.sash], -0.95);
  } else {
    pose.lift = 0.085 - 0.90; pose.fold = 0;
    for (const s of [1, -1]) { const i = s > 0 ? B.thighL : B.thighR; rot(T[i], -1.50, s * 0.10); rot(T[i + 1], 1.46); rot(T[i + 2], 0.04); const u = aim(T[s > 0 ? B.armL : B.armR], s * 0.20, -0.95, 0.22); aim(T[s > 0 ? B.foreL : B.foreR], -s * 0.22, -0.42, 0.88, u); }
    rot(T[B.spine], 0.05 + 0.008 * breath); rot(T[B.chest], 0.01 + 0.010 * breath); rot(T[B.head], -0.02, 0.10 * Math.sin(t * 0.31)); rot(T[B.sash], -1.15);
  }
  return pose;
}
/** Blend a into out by k (out = b at k = 0, a at k = 1). */
export function blend(out, a, b, k) {
  out.turn.forEach((q, i) => q.slerpQuaternions(b.turn[i], a.turn[i], k)); out.lift = mix(b.lift, a.lift, k); out.shift = mix(b.shift, a.shift, k); out.fold = mix(b.fold, a.fold, k); return out;
}

