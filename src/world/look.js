// Light and air by hour of day. Colours are sRGB hex; numbers are linear strengths.
import * as THREE from 'three';
import { HOURS, LOOP } from '../timing.js';

//  hour  zenith     horizon    glow       sun        sunI hemiSky   hemiGnd   hemiI haze    mist  night exp
const ROWS = [
  [5.2,  '#122446', '#7e6a88', '#d47c4c', '#ffb67a', 0.6, '#5c78a8', '#253238', 0.95, 0.00018, 0.52, 0.48, 1.56],
  [6.25, '#164482', '#f2bd84', '#ffc46e', '#ffd48e', 5.6, '#84b8ea', '#3e4e4a', 1.38, 0.00013, 0.30, 0.00, 1.46],
  [8.6,  '#1b58ae', '#bfe0dc', '#ffe6b4', '#ffe2b6', 6.4, '#92c4ec', '#3e544e', 1.32, 0.00013, 0.26, 0.00, 1.40],
  [12.8, '#1a56a8', '#b6dcd8', '#fff0d2', '#ffefd2', 6.2, '#9ecae8', '#445850', 1.42, 0.00014, 0.22, 0.00, 1.36],
  [15.8, '#225ea8', '#d2dcd4', '#ffe2ae', '#ffdaa4', 6.0, '#9ac0e2', '#4c564a', 1.42, 0.00015, 0.24, 0.00, 1.40],
  [17.1, '#2c5b9e', '#efc68a', '#ffb254', '#ffb868', 6.2, '#94b2d8', '#564c3e', 1.85, 0.00018, 0.28, 0.00, 1.46],
  [18.1, '#244680', '#e09e78', '#ff8038', '#ff8e4c', 2.4, '#7d96c4', '#463e42', 1.30, 0.00019, 0.34, 0.06, 1.60],
  [18.55,'#203f78', '#ae8e9a', '#f8783e', '#ff7e4e', 0.2, '#7892c6', '#3d3e4a', 1.72, 0.00019, 0.40, 0.28, 1.74],
  [19.6, '#102046', '#3e4e78', '#5e4c64', '#94b0e4', 0.2, '#4c669c', '#242c3c', 0.98, 0.00017, 0.48, 0.85, 1.80],
  [21.6, '#0a1634', '#243a62', '#2e4266', '#b0c8f4', 1.9, '#425888', '#242e3e', 0.90, 0.00015, 0.54, 1.00, 1.74],
  [28.2, '#0a1634', '#263a5e', '#32405c', '#b0c8f4', 1.6, '#425888', '#242e3e', 0.90, 0.00020, 0.72, 1.00, 1.74],
  [29.2, '#182a4a', '#6a7694', '#b47250', '#ffb880', 0.2, '#6e84b0', '#2e343a', 1.05, 0.00025, 0.80, 0.55, 1.70],
].map(([hour, ...r]) => ({ hour, zenith: new THREE.Color(r[0]), horizon: new THREE.Color(r[1]), glow: new THREE.Color(r[2]), sun: new THREE.Color(r[3]), sunI: r[4],
  hemiSky: new THREE.Color(r[5]), hemiGround: new THREE.Color(r[6]), hemiI: r[7], haze: r[8], mist: r[9], night: r[10], exposure: r[11] }));

export function hourAt(t) {
  t = ((t % LOOP) + LOOP) % LOOP;
  let i = 0; while (i < HOURS.length - 2 && t >= HOURS[i + 1][0]) i++;
  const [a, b] = [HOURS[i], HOURS[i + 1]];
  return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]);
}

const TILT = 0.58;   // the sun leans south at noon
/** Everything the light needs at time t. `dir` points toward the sun, or the moon at night. */
export function lookAt(t) {
  let h = hourAt(t); if (h < 5.2) h += 24; if (h >= 29.2) h -= 24;
  let i = 0; while (i < ROWS.length - 2 && h >= ROWS[i + 1].hour) i++;
  const a = ROWS[i], b = ROWS[i + 1], k = Math.min(1, Math.max(0, (h - a.hour) / (b.hour - a.hour)));
  const o = { hour: h };
  for (const key of ['zenith', 'horizon', 'glow', 'sun', 'hemiSky', 'hemiGround']) o[key] = a[key].clone().lerp(b[key], k);
  for (const key of ['sunI', 'hemiI', 'haze', 'mist', 'night', 'exposure']) o[key] = a[key] + (b[key] - a[key]) * k;
  const arc = (x) => new THREE.Vector3(Math.cos(x), Math.sin(x) * Math.cos(TILT), Math.sin(x) * Math.sin(TILT)).normalize();
  o.sunDir = arc((h - 5.85) / 12.5 * Math.PI);
  o.moonDir = arc(((h - 17.4) / 12.2) * Math.PI);
  o.dir = h > 19 && h < 28.9 ? o.moonDir : o.sunDir;
  return o;
}
