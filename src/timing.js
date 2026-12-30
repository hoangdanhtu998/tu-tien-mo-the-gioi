// Every timing in the project lives here. Seconds unless noted.
export const FOLEY = {
  wind:.32, edge:.5, iron:.42, hide:.24, grit:.51, jade:.64, fire:.46, arc:.22, well:.62,
  gust:.18, sampleHit:.175, stale:.18, tail:.12, 
};
export const LOOP = 360;

// Hour of the day at each moment of the loop (hours may run past 24).
export const HOURS = [
  [0, 6.25], [60, 8.6], [120, 14.6], [180, 17.1], [240, 18.55], [300, 21.6], [360, 30.25],
];

// Scenic camera. x is metres east of the river centre line, y metres above the water,
// z metres south. `look` uses the same axes.
export const CAMERA = [
  { t: 0,   pos: [-4, 13, 330],    look: [30, 46, -160],  fov: 40 },
  { t: 60,  pos: [-6, 6.5, 148],   look: [52, 12, 0],     fov: 42 },
  { t: 120, pos: [300, 92, 120],   look: [20, 8, -90],    fov: 46 },
  { t: 180, pos: [-120, 34, 200],  look: [110, 40, -170], fov: 40 },
  { t: 240, pos: [150, 40, -190],  look: [-120, 34, 40],  fov: 46 },
  { t: 300, pos: [-14, 4.2, 92],   look: [62, 11, -24],   fov: 44 },
];

export const WATER_DRIFT = 0.55;   // metres per second
export const CLOUD_DRIFT = 5.0;    // metres per second at cloud height
export const WIND_PERIOD = 3.4;    // one sway of a mature tree
export const MIST_DRIFT = 1.1;     // metres per second

// Character. Speeds in metres per second, times in seconds.
export const GAIT = { walk: 1.65, run: 4.9, speedUp: 8.5, slowDown: 11.5, turn: 12.5, breath: 3.6, deepBreath: 7.2, sitDown: 0.85, standUp: 0.68, tick: 1 / 60 };
// Camera that follows the character. `lag` values are the time to close about two thirds of a gap.
export const FOLLOW = { distance: 5.4, near: 3.0, far: 11, fov: 50, lag: 0.068, pullIn: 0.065, liftUp: 0.12, letOut: 0.42, settle: 1.5, waitAfterDrag: 2.0 };
// Faces. A blink falls once in every `blinkEvery` seconds, at a moment that depends only on t and the person.
export const FACE = { blinkEvery: 3.7, blink: 0.17, change: 0.32, glanceEvery: 2.9, glance: 0.12, syllable: 0.15 };
// Cloth and hair: gusts of wind, and how long a still picture lets them settle first.
export const SOFT = { gust: 4.3, flutter: 1.45, settle: 1.6 };
// Hoàng Diệp Phiến, the fan of Hoàng Phong Cốc. flutter: seconds for one flap of the blades; ripple: seconds for a slow wave to run across the fan.
export const FAN = { flutter: 2.6, ripple: 4.1 };

// Skill effects. spawn: seconds over which particles are born. flicker: redraws per second of a bolt.
export const FX = { spawn: 0.3, flicker: 18 };
// Thổ Bật (earth rise), built from a solid rock mesh. rise: seconds for the rock to come out of the ground;
// cracks: seconds for the ground cracks to spread; shards: seconds before the flying stones are gone; life: total.
export const THO_RISE = { rise: 0.6, cracks: 0.5, shardStart: 0.15, shards: 1.4, ring: 0.6, life: 2.4 };
// Thổ Bật from the TsubuNova flipbook (public/fx/tho-bat/atlas.png, 6 × 6 frames of 256 px, 16.36 fps, 2.2 s).
// size: metres across the sprite. lift: metres from the feet to its centre.
export const THO_SHEET = { cols: 6, rows: 6, frames: 36, fps: 16.363636363636363, life: 2.2, size: 3.6, lift: 1.2 };
// Spell cues are absolute ages from the cast. Freeze the telegraph from lock until hit.
export const CAST = {
  quick: { build: 0.13, lock: 0.24, hit: 0.30, peak: 0.32, open: 0.45, cool: 0.86, life: 1.48 },
  full:  { build: 0.22, lock: 0.32, hit: 0.40, peak: 0.42, open: 0.58, cool: 1.32, life: 2.02 },
  final: { build: 0.29, lock: 0.51, hit: 0.61, peak: 0.63, open: 0.85, cool: 1.78, life: 2.58 },
  shock: 0.38, flash: 0.03, ink: 0.52,
  emberSpread: 0.38, emberFlight: 0.62, // fractions of hit-to-end duration
};
// Đài Vọng Nguyệt. Combat runs on the same fixed tick as the player's feet.
export const SCALING = { sample: 1.25, slow: 1/36, good: 1/54, stable: 5, cap: .25 };
export const ARENA = {
  groundDrag:4.65, airDrag:1.32, wetDrag:3.63, iceDrag:2.56, rootDrag:15, rebound:.18, restSpeed:4.1,
  sway:1.79, wake:.86, impactWave:12.5, skid:.27, flutter:1.33,
  step: GAIT.tick, gravity: 18, stun: .32, root: 1.65, shock: .95, ice: 2.15, slow: 2.7, blind: 2.45,
  burn: 2.55, dot: .6, ward: 5, regen: .74, pull: 1.12, drain: 1.7, nextHit: .152, drop: .43,
  fade: .69, respawn: 3, summon: .52, flash: .19, label: .95, merge:.31, mark: 1.32, ripple: .7, stepRipple: .49,
  settle: .44, home: 2.5, cool: .33, queue: .27, aim: .19, lead: .64, dodge: .19, evade: .28, recover: 1.3,
  warn: [.92,.69,1.15], rest: [2.24,1.84,2.64], ready: [1.3,2.6,3.7], stagger: .4, safe: .38,
  flinch: .26, strike: .34, burst: .56, shake: .30, fxTrail: .92, spin: 1.5, stride: .58,
  wind: 4.6, wing: 1.22, breath: 2.25, snow: 7.8, mist: 19, waterfall: 2.3, ember: 3.5, shimmer: 1.9,
};
// Directional evade: compress, glide, absorb and return to the normal gait.
export const EVADE = { compress:.046, release:.72, absorb:.105, settle:.24, stamp:.032, markLife:.72 };
// The Nham vệ's impact is emitted by the combat strike, even on an evade.
export const STONE_SLAM = {
  cracks:.22, marks:2.25, dust:1.08, flight:1.38, gravity:9.8, gather:.68
};
export const HUNTER_FX = { bite:.46, gust:.68, launch:.22, embers:.59 };
// Lôi Vũ Tam Trảm. Lock, flights and recoil live on the battle clock.
// Align nominal contact times to the fixed tick used by confirm().
export const THUNDER = {
  id:'cu-kiem-mon-jjj', hold:.066, flight:.074, linger:[.025,.033,.05],
  settle:.082, tail:.265, bolt:.33, fall:.76, glint:.046, echo:.075,
};
export function thunderBeat(i){
  return Math.ceil((CAST.full.hit+i*ARENA.nextHit-1e-7)/ARENA.step)*ARENA.step;
}
// Stop only the arm and the outgoing edge. The player, simulation and sparks
// keep their original time. Recover the delay before the next release.
export function thunderTime(age,contacts){
  for(let i=2;i>=0;i--){
    const elapsed=age-contacts[i];
    if(!(elapsed>=0))continue;
    const pause=THUNDER.linger[i],k=Math.min(1,Math.max(0,(elapsed-pause)/(THUNDER.settle-pause)));
    return age-Math.min(elapsed,pause)*(1-k*k*(3-2*k));
  }
  return age;
}
// Shared fixed-tick choreography for single and multi-strike forms.
export const ART={
  hold:[0,.054,.064,.073,.084,.096], travel:[0,.066,.077,.086,.102,.12],
  pause:[0,.022,.026,.032,.039,.046], catchUp:.081, swing:.074,
  plume:.64, trace:.305, snap:.044, ring:.11, spark:.54, stagger:.07, recover:.095,
};
export function scoreTiming(rule){
  const {timing:c,hits,power}=rule,travel=ART.travel[power];
  const dates=Array.from({length:hits},(_,i)=>Math.ceil((c.hit+i*ARENA.nextHit-1e-7)/ARENA.step)*ARENA.step);
  const launch=dates[0]-travel;
  return {dates,launch,lock:launch-ART.hold[power],last:dates.at(-1),travel,pause:ART.pause[power]};
}
export function scoreTime(age,action){
  const {hits,timing}=action;
  for(let i=hits.length-1;i>=0;i--){
    const d=age-hits[i];
    if(!(d>=0))continue;
    const pause=i===timing.dates.length-1?timing.pause:Math.min(.5*ART.swing,timing.pause*.73);
    const k=Math.min(1,Math.max(0,(d-pause)/(ART.catchUp-pause)));
    return age-Math.min(d,pause)*(1-k*k*(3-2*k));
  }
  return age;
}
export const RAIN = {
  showers: [[85,110,138,165],[215,240,268,292]],
  fall: 11.6, gust: 5.8, ripple: .91, drift: 1.48,
};
export const SILK={wave:2.27,prayer:3.63,fireflies:9.4,falling:7.2};
export const SURFACE = {
  soak:3.6, metal:2.2, dry:8, runoff:1.35, splash:.155,
  breakTime:.86, fractureWave:19, flutter:.71, drift:1.43, settle:.9,
};
export const CAST_POSE = { strike:.042, recoil:.14, recover:.32, release: .072, follow: .28, overlap: .11, billow: .55 };
export const castTiming = (power) => power>=4 ? CAST.final : power>=2 ? CAST.full : CAST.quick;
export const THO_WIRE = {
  ...CAST.full, coarse: CAST.full.build, ramp: CAST.full.hit, solid: 0.95,
  cool: 1.84, life: 2.4, cracks: 0.34, fall: 1.96,
  gravity: 7, flight: 1.4, launchSpread: 0.36, moteSpread: 0.52,
};
// Băng Thứ (ice spikes, test): buildup: cold mist draws in; telegraph: frost rails mark the spike ring;
// hold: a still 70 ms before the strike; hit: spikes shoot up; life: total, embers fade to the end.
export const BANG = { buildup: 0.25, telegraph: 0.55, hold: 0.625, hit: 0.75, life: 2.6, shardsFall: 1.1 };

// Lướt Sóng Quét follows the combat score's launch and hit dates. These
// seconds and metres describe only the water left behind by the sweep.
export const RIVER = {
  gravity:9.81, settle:.54, runout:.39, lip:.37, height:1.52,
  width:2.05, tail:1.72, sprayLife:.72, sprayRise:3.30,
  sprayCount:184, sprayLow:72, poseLag:.07
};
export const SPIRIT = {tail:1.85, plume:3.25, wave:2.4, flap:4.2, hover:2.15, prepare:.35, warn:1.15, rest:2.6, respawn:40, recovery:6};
