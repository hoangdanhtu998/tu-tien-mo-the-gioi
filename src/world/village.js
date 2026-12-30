import * as THREE from 'three';
import { Geo } from './geo.js';
import { HOUSES, BRIDGE } from './layout.js';
import { getSites, heightAt } from './terrain-height.js';
import { RAIN } from '../timing.js';
import { rng, clamp } from './noise.js';
import { litMaterial } from './air.js';
import { buildPlaces, makeSolids } from './place-build.js';

// materials: 0 plaster, 1 tile, 2 timber, 3 stone, 4 window
const M = { plaster: 0, tile: 1, wood: 2, stone: 3, window: 4, soil: 5, slab: 6 };

export function makeVillage() {
  const g = new Geo(), r = rng(2024), solids = makeSolids();
  /** Work in a turned, shifted frame. */
  const frame = (ox, oy, oz, a) => { const c = Math.cos(a), s = Math.sin(a); return (x, y, z) => [ox + x * c + z * s, oy + y, oz - x * s + z * c]; };
  const face = (T, a, b, c, d, m, id, uv) => g.quad(T(...a), T(...b), T(...c), T(...d), null, uv, [m === M.window ? id : 0.5 + id * 0.5, m, a[1]]);
  const box = (T, x0, x1, y0, y1, z0, z1, m, id = 0.5) => {
    const U = (w, h, o = 0) => [[o, y0], [o + w, y0], [o + w, y0 + h], [o, y0 + h]], w = x1 - x0, d = z1 - z0, h = y1 - y0;
    face(T, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], m, id, U(w, h));
    face(T, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], m, id, U(w, h, 3.1));
    face(T, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], m, id, U(d, h, 7.7));
    face(T, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], m, id, U(d, h, 12.3));
    face(T, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], m, id, [[0, 0], [w, 0], [w, d], [0, d]]);
  };
  /** Sagging tiled roof, ridge along local z. */
  const roof = (T, w, d, y, rise, over, id) => {
    const n = 7, hw = w / 2 + over, prof = Array.from({ length: n + 1 }, (_, k) => { const u = k / n; return [hw * u, y + rise * Math.pow(1 - u, 1.28) - 0.12 - over * 0.30 * u]; });
    const len = d / 2 - 0.12;
    for (const s of [1, -1]) for (let k = 0; k < n; k++) {
      const [x0, y0] = prof[k], [x1, y1] = prof[k + 1], L = Math.hypot(hw, rise), uv = [[-len, k / n * L], [len, k / n * L], [len, (k + 1) / n * L], [-len, (k + 1) / n * L]];
      if (s > 0) face(T, [x0, y0, len], [x1, y1, len], [x1, y1, -len], [x0, y0, -len], M.tile, id, [uv[1], uv[2], uv[3], uv[0]]);
      else face(T, [-x0, y0, -len], [-x1, y1, -len], [-x1, y1, len], [-x0, y0, len], M.tile, id, [uv[1], uv[2], uv[3], uv[0]]);
    }
    for (const s of [1, -1]) {                                   // eave edge and rafters
      const [x, yy] = prof[n]; box(T, s > 0 ? x - 0.10 : -x, s > 0 ? x : -x + 0.10, yy - 0.16, yy + 0.02, -len, len, M.wood, 0.3);
      const xw = w / 2 - 0.05; face(T, s > 0 ? [xw, yy + 0.02, -len] : [-x, yy - 0.02, -len], s > 0 ? [x, yy - 0.02, -len] : [-xw, yy + 0.02, -len], s > 0 ? [x, yy - 0.02, len] : [-xw, yy + 0.02, len], s > 0 ? [xw, yy + 0.02, len] : [-x, yy - 0.02, len], M.wood, 0.2, [[0, 0], [1, 0], [1, 8], [0, 8]]);
    }
    // Round over the main ridge, then sweep its two tips up like a swallow tail.
    const ridge=(z,a)=>{
      const k=Math.max(0,Math.abs(z)-len+.79)/1.04;
      return [.168*Math.cos(a),y+rise-.025+.486*k*k+.187*Math.sin(a),z];
    };
    const stations=[-len-.25,-len,-len+.34,-len+.79,len-.79,len-.34,len,len+.25];
    for(let j=1;j<stations.length;j++)for(let i=0;i<5;i++){
      const a=-.25+i*.728,b=a+.728,z0=stations[j-1],z1=stations[j];
      face(T,ridge(z0,a),ridge(z0,b),ridge(z1,b),ridge(z1,a),M.tile,id,[[z0,a],[z0,b],[z1,b],[z1,a]]);
    }
    for(const s of [-1,1]){
      const z=s*(len+.25);
      for(let i=0;i<5;i++){
        const a=-.25+i*.728,b=a+.728;
        const arc=[ridge(z,a),ridge(z,b),[0,y+rise+.391,z],[0,y+rise+.391,z]];
        if(s<0)[arc[0],arc[1]]=[arc[1],arc[0]];
        face(T,...arc,M.tile,id,[[0,0],[.18,0],[.09,.16],[.09,.16]]);
      }
    }
  };
  /** Stepped gable wall that rises above the roof, capped with tile. */
  const gable = (T, w, y, rise, z, t, id) => {
    const steps = 3, hw = w / 2 + 0.25;
    for (const s of [1, -1]) for (let k = 0; k < steps; k++) {
      const x0 = hw * k / steps, x1 = hw * (k + 1) / steps, top = y + rise * Math.pow(1 - k / steps, 1.12) * 0.94 + 0.42, a = s > 0 ? x0 : -x1, b = s > 0 ? x1 : -x0;
      box(T, a, b, y - 0.6, top, z - t / 2, z + t / 2, M.plaster, id);
      box(T, a - 0.20, b + 0.20, top, top + 0.24, z - t / 2 - 0.30, z + t / 2 + 0.30, M.tile, 0.5);
      box(T, a - 0.05, b + 0.05, top + 0.24, top + 0.46, z - 0.13, z + 0.13, M.tile, 0.4);
      const ex = s > 0 ? b + 0.05 : a - 0.05; box(T, ex - 0.13 + s * 0.12, ex + 0.13 + s * 0.12, top + 0.20, top + 0.68, z - 0.15, z + 0.15, M.tile, 0.4);
    }
  };

  const lights = [];
  HOUSES.forEach((h, n) => {
    const base = Math.min(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => heightAt(h.x + a * h.d / 2, h.z + b * h.w / 2)));
    const T = frame(h.x, h.y + 0.35, h.z, h.turn), S = solids.frame(h.x, h.y + 0.35, h.z, h.turn), w = h.d, d = h.w, wall = h.floors === 2 ? 5.7 : 3.2, rise = w * 0.30, id = r();
    box(T, -w / 2 - 0.35, w / 2 + 0.35, base - h.y - 1.6, 0.0, -d / 2 - 0.35, d / 2 + 0.35, M.stone, id);
    box(T, -w / 2, w / 2, 0, wall, -d / 2, d / 2, M.plaster, id);
    roof(T, w, d + (h.floors === 2 ? 0 : 1.3), wall, rise, 0.75, id);
    if (h.floors === 2) { gable(T, w, wall, rise, d / 2, 0.34, id); gable(T, w, wall, rise, -d / 2, 0.34, id); }
    else for (const s of [1, -1]) {                               // plain gable under an overhanging roof
      const z = s * d / 2, P = [[-w / 2, wall, z], [w / 2, wall, z], [0.2, wall + rise * 0.96, z], [-0.2, wall + rise * 0.96, z]]; if (s < 0) P.reverse();
      face(T, ...P, M.plaster, id, P.map((p) => [p[0], p[1]]));
    }
    // front (toward the river) and back openings
    const X = -w / 2;
    const lit = () => (r() < 0.62 ? 0.55 + 0.45 * r() : 0.0);
    const window = (s, z, y, ww, hh, on) => {
      const x = s * w / 2, a = s < 0 ? x - 0.05 : x, b = s < 0 ? x : x + 0.05;
      const q = s < 0 ? [[a, y, z - ww / 2], [a, y, z + ww / 2], [a, y + hh, z + ww / 2], [a, y + hh, z - ww / 2]] : [[b, y, z + ww / 2], [b, y, z - ww / 2], [b, y + hh, z - ww / 2], [b, y + hh, z + ww / 2]];
      face(T, ...q, M.window, on, [[0, 0], [ww, 0], [ww, hh], [0, hh]]);
      box(T, a - 0.05, b + 0.05, y + hh, y + hh + 0.12, z - ww / 2 - 0.1, z + ww / 2 + 0.1, M.wood, 0.3); box(T, a - 0.05, b + 0.05, y - 0.1, y, z - ww / 2 - 0.1, z + ww / 2 + 0.1, M.wood, 0.3);
      for (const e of [-1, 1]) box(T, a - 0.05, b + 0.05, y, y + hh, z + e * ww / 2 - 0.06, z + e * ww / 2 + 0.06, M.wood, 0.3);
      box(T, a - (s < 0 ? 0.32 : 0), b + (s > 0 ? 0.32 : 0), y + hh + 0.22, y + hh + 0.32, z - ww / 2 - 0.25, z + ww / 2 + 0.25, M.tile, 0.4);
    };
    // one or two small high windows in the gable ends
    for (const s of [-1, 1]) for (const [wx, wy2] of h.floors === 2 ? [[w * 0.18, 4.1], [-w * 0.20, 1.6]] : [[w * 0.12, 1.7]]) {
      const zz = s * (d / 2 + 0.17 + 0.04), on = lit(), p = s > 0 ? [[wx - 0.33, wy2, zz], [wx + 0.33, wy2, zz], [wx + 0.33, wy2 + 0.6, zz], [wx - 0.33, wy2 + 0.6, zz]] : [[wx + 0.33, wy2, zz], [wx - 0.33, wy2, zz], [wx - 0.33, wy2 + 0.6, zz], [wx + 0.33, wy2 + 0.6, zz]];
      face(T, ...p, M.window, on, [[0, 0], [0.66, 0], [0.66, 0.6], [0, 0.6]]);
      box(T, wx - 0.52, wx + 0.52, wy2 + 0.70, wy2 + 0.82, Math.min(zz, zz + s * 0.26), Math.max(zz, zz + s * 0.26), M.tile, 0.4);
    }
    // door: dark recess, stone frame, tiled hood
    const dz = (n % 3 - 1) * d * 0.12;
    box(T, X - 0.10, X, 0, 2.55, dz - 1.05, dz + 1.05, M.stone, 0.8); box(T, X - 0.14, X - 0.02, 0.05, 2.15, dz - 0.62, dz + 0.62, M.wood, 0.05);
    box(T, X - 0.75, X, 2.75, 2.92, dz - 1.45, dz + 1.45, M.tile, 0.5); box(T, X - 0.62, X, 2.60, 2.75, dz - 1.3, dz + 1.3, M.wood, 0.3);
    box(T, X - 1.0, X - 0.35, -0.32, -0.12, dz - 1.2, dz + 1.2, M.stone, 0.7);
    for (const s of [-1, 1]) {
      window(-1, dz + s * (d * 0.30), 1.15, 1.0, 0.95, lit());
      if (h.floors === 2) { window(-1, dz + s * (d * 0.27), 3.75, 1.35, 1.05, lit()); window(1, s * d * 0.25, 3.8, 0.9, 0.8, lit()); } 
      window(1, s * d * 0.28, 1.4, 0.75, 0.7, lit());
    }
    if (h.floors === 2) {                                       // timber balcony band under the upper windows
      box(T, X - 0.10, X, 3.05, 3.28, -d / 2 + 0.3, d / 2 - 0.3, M.wood, 0.4); window(-1, dz, 3.75, 1.5, 1.05, lit());
    }
    // yard wall on the lane side, open at the door
    const yx = X - 3.4, wy = 1.75;
    if (n % 2 === 0) for (const [z0, z1] of [[-d / 2 - 0.2, dz - 0.95], [dz + 0.95, d / 2 + 0.2]]) { box(T, yx - 0.15, yx + 0.15, -1.6, wy, z0, z1, M.plaster, r()); box(T, yx - 0.34, yx + 0.34, wy, wy + 0.16, z0 - 0.1, z1 + 0.1, M.tile, 0.4); }
    if (n % 2 === 0) for (const s of [-1, 1]) box(T, yx, X, -1.6, wy - 0.15, s * (d / 2 + 0.05) - 0.14, s * (d / 2 + 0.05) + 0.14, M.plaster, r());
    S.wall(-w / 2 - 0.35, w / 2 + 0.35, -d / 2 - 0.35, d / 2 + 0.35);
    if (n % 2 === 0) { for (const [z0, z1] of [[-d / 2 - 0.2, dz - 0.95], [dz + 0.95, d / 2 + 0.2]]) S.wall(yx - 0.2, yx + 0.2, z0, z1); for (const e of [-1, 1]) S.wall(yx, X, e * (d / 2 + 0.05) - 0.14, e * (d / 2 + 0.05) + 0.14); }
    lights.push([h.x, h.y + 3, h.z]);
  });

  // stone bridge: three arches, walls written as strips between the arch curve and the deck
  {
    const { x0, x1, z, w } = BRIDGE, L = x1 - x0, n = 72, spans = 3, end = 0.13, y0 = heightAt(x0, z) - 0.1, y1 = heightAt(x1, z) - 0.1;
    const deck = (u) => y0 + (y1 - y0) * u + 2.9 * Math.sin(Math.PI * clamp(u)) ** 0.9 * 0.85;
    const under = (u) => {
      const k = (u - end) / (1 - 2 * end) * spans; if (k <= 0 || k >= spans) return -4;
      const f = k - Math.floor(k), a = (f - 0.5) / 0.43; if (Math.abs(a) >= 1) return -4;
      return Math.min(deck(u) - 0.75, 0.15 + Math.sqrt(1 - a * a) * (Math.floor(k) === 1 ? 3.6 : 2.7));
    };
    const T = frame(0, 0, 0, 0), S = solids.frame(x0 + L / 2, 0, z, 0);
    S.floor(-L / 2, L / 2, -w / 2, w / 2, (x) => deck(x / L + 0.5)); for (const e of [-1, 1]) S.wall(-L / 2, L / 2, e * (w / 2 - 0.14) - 0.14, e * (w / 2 - 0.14) + 0.14);
    for (let k = 0; k < n; k++) {
      const a = k / n, b = (k + 1) / n, xa = x0 + a * L, xb = x0 + b * L, da = deck(a), db = deck(b), ua = Math.max(under(a), -4), ub = Math.max(under(b), -4);
      const zz = w / 2;
      face(T, [xa, ua, z + zz], [xb, ub, z + zz], [xb, db + 0.85, z + zz], [xa, da + 0.85, z + zz], M.stone, 0.75, [[xa, ua], [xb, ub], [xb, db], [xa, da]]);
      face(T, [xb, ub, z - zz], [xa, ua, z - zz], [xa, da + 0.85, z - zz], [xb, db + 0.85, z - zz], M.stone, 0.75, [[xb, ub], [xa, ua], [xa, da], [xb, db]]);
      const zi = zz - 0.28;
      face(T, [xb, db, z + zi], [xa, da, z + zi], [xa, da + 0.85, z + zi], [xb, db + 0.85, z + zi], M.stone, 0.6, [[xb, db], [xa, da], [xa, da + 1], [xb, db + 1]]);
      face(T, [xa, da, z - zi], [xb, db, z - zi], [xb, db + 0.85, z - zi], [xa, da + 0.85, z - zi], M.stone, 0.6, [[xa, da], [xb, db], [xb, db + 1], [xa, da + 1]]);
      for (const s of [1, -1]) { const p = s > 0 ? zi : -zz, q = s > 0 ? zz : -zi; face(T, [xa, da + 0.85, z + q], [xb, db + 0.85, z + q], [xb, db + 0.85, z + p], [xa, da + 0.85, z + p], M.stone, 0.9, [[xa, 0], [xb, 0], [xb, 0.3], [xa, 0.3]]); }
      face(T, [xa, da, z + zi], [xb, db, z + zi], [xb, db, z - zi], [xa, da, z - zi], M.stone, 0.7, [[xa, 0], [xb, 0], [xb, 3], [xa, 3]]);
      if (ua > -4 && ub > -4) face(T, [xa, ua, z - zz], [xb, ub, z - zz], [xb, ub, z + zz], [xa, ua, z + zz], M.stone, 0.35, [[xa, 0], [xb, 0], [xb, 3], [xa, 3]]);
    }
  }
  const { herbs, boulders } = buildPlaces({ frame, face, box, roof, M }, solids);

  const square = getSites().pads.find(s => s.id === 'square');
  const mat = litMaterial({
    uniforms: { squareAt: { value: new THREE.Vector2(square.x,square.z) } },
    fragPars: 'uniform vec2 squareAt;',
    key: 'village', side: THREE.DoubleSide, varyings: 'varying vec3 vN, vT; varying vec2 vUv2;', vertPars: 'attribute vec3 tint;', vert: 'vN = normal; vT = tint; vUv2 = uv;',
    surf: /* glsl */`
      float m = floor(vT.y + 0.5), id = vT.x; wn = normalize(vN); if (dot(wn, vW-uEye) > 0.0) wn = -wn; float far = length(vW-uEye); float nearK = 1.0 - smoothstep(25.0, 120.0, far);
      vec4 a = texture2D(tNoise, vUv2*0.043 + id), b = texture2D(tNoise, vUv2*0.21 + id*3.0), d = texture2D(tNoise, vUv2*0.9);
      vec4 run = texture2D(tNoise, vec2(vUv2.x*0.31 + id, vUv2.y*0.028));
      vec3 c;
      if (m < 0.5) {                                   // lime plaster, stained
        c = mix(vec3(0.55,0.53,0.48), vec3(0.40,0.375,0.325), smoothstep(0.35,0.70,a.r*0.7+b.r*0.3));
        float up = vUv2.y; float damp = 1.0 - smoothstep(-0.1, max(0.1, 1.7 + 2.6*(a.g-0.5) + 1.6*(b.r-0.5)), up);
        c = mix(c, vec3(0.200,0.190,0.150), damp*0.85);
        c = mix(c, vec3(0.235,0.225,0.200), smoothstep(0.46,0.74,run.r)*0.72);
        float peel = smoothstep(0.74,0.80,a.a*0.50+b.g*0.5)*0.6; c = mix(c, vec3(0.255,0.200,0.150)*(0.7+0.5*b.b), peel*0.85);
        float fracture=(1.-smoothstep(.01,.057,b.b)) * smoothstep(.36,.74,d.r);
        c *= .86+.25*d.g-.22*fracture*nearK;
        c*=1.-uRain*(.094+.18*damp+.11*run.r); wn.xz += (texture2D(tBump, vUv2*0.35).rg-0.5)*0.10*nearK;
      } else if (m < 1.5) {                            // fired grey tile
        float col = vUv2.x*4.4, rowv = vUv2.y*3.6; float cu = sin(col*6.2832); float lap = fract(rowv);
        float hashv = texture2D(tNoise, floor(vec2(col,rowv))*vec2(0.137,0.071)).g;
        c = vec3(0.062,0.064,0.068)*(0.62+0.85*hashv)*(0.85+0.35*a.r);
        c = mix(c, vec3(0.075,0.082,0.040), smoothstep(0.58,0.80,b.r+0.15*(a.g-0.5))*0.55);
        float det = 1.0 - smoothstep(45.0, 190.0, far);
        c *= mix(1.0, (0.55+0.45*smoothstep(-0.9,0.3,cu))*mix(0.55,1.1,smoothstep(0.0,0.35,lap)), det);
        vec3 along = normalize(cross(wn, abs(wn.y) > 0.95 ? vec3(1.0,0.0,0.0) : vec3(0.0,1.0,0.0)));
        c*=1.-.34*uRain;
        c*=.86+.24*d.g+.066*smoothstep(.87,.99,lap)*det;
        if (abs(vN.y) > 0.3) wn = normalize(wn + along*cos(col*6.2832)*0.55*det);
      } else if (m < 2.5) {                            // weathered timber
        c = mix(vec3(0.040,0.028,0.020), vec3(0.150,0.108,0.070), id-0.4)*(0.55+0.9*texture2D(tNoise, vec2(vUv2.x*0.09,vUv2.y*1.4)).g);
        vec2 grainUV=vec2(vUv2.x*.23,vUv2.y*2.84)+.072*a.r;
        vec4 fibers=texture2D(tNoise,grainUV);
        float growth=abs(fract(grainUV.y*5.+2.*fibers.r+.41*fibers.g)-.5);
        c*=.81+.36*fibers.g-.17*(1.-smoothstep(.017,.114,growth))*nearK;
        c*=1.-.31*uRain;
        c+=nearK*vec3(.017,.011,.006)*smoothstep(.60,.92,fibers.r);
      } else if (m < 3.5) {                            // dressed stone
        vec2 bl = vUv2*vec2(1.25,2.5); bl.x += .27*mod(floor(bl.y),3.)+.19*mod(floor(bl.y),2.); vec2 f = abs(fract(bl)-0.5); float joint = smoothstep(0.42,0.49,max(f.x,f.y));
        float bh = texture2D(tNoise, floor(bl)*vec2(0.173,0.091)).g;
        c = mix(vec3(0.165,0.155,0.135), vec3(0.290,0.275,0.240), bh)*(0.65+0.7*b.g); c *= mix(1.0,0.45,joint*mix(0.3,1.0,nearK));
        c = mix(c, vec3(0.070,0.085,0.035), smoothstep(0.55,0.78,b.r)*0.6); c = mix(c, c*0.42, (1.0-smoothstep(0.0,0.7,vW.y)));
        // Worn pavers. Fade the joints before they alias in the distance.
        if (wn.y>.86) {
          vec2 cell=fract(bl)-.5;
          float seam=max(abs(cell.x),abs(cell.y));
          vec2 footprint=fwidth(vUv2)*vec2(1.25,2.50);
          float aa=max(.008,max(footprint.x,footprint.y)*.45);
          float edge=smoothstep(.477-aa,.477+aa,seam+.019*(d.g-.5));
          float bevel=smoothstep(.407,.474,seam)*(1.-edge);
          float fine=1.-smoothstep(.034,.17,aa);
          vec2 rel=vW.xz-squareAt;
          float rad=length(rel);
          float local=1.-smoothstep(10.55,11.,rad);
          // Local paving varies by quarried block, with slate, worn ash and
          // warm limestone pigments. Keep the pattern aligned to each stone.
          float mineral=bh*.53+a.r*.23+b.g*.16+d.g*.08;
          float warm=smoothstep(.53,.79,mineral);
          vec3 coolSlate=vec3(.083,.112,.122), ashStone=vec3(.149,.158,.151), warmLime=vec3(.242,.209,.164);
          vec3 slab=mix(coolSlate,ashStone,smoothstep(.16,.65,mineral));
          slab=mix(slab,warmLime,warm*.67);
          float stain=smoothstep(.31,.75,a.g*.43+b.r*.29+d.r*.28);
          slab*=.88+.20*(.42*a.r+.30*b.g+.28*d.g);
          slab=mix(slab,vec3(.075,.099,.077),stain*.105);
          float moss=smoothstep(.53,.75,a.g*.64+b.r*.36+seam*.15);
          slab=mix(slab,vec3(.076,.098,.043),moss*(.24+edge*.54));
          c=slab*(1.-.36*fine*edge);
          c+=vec3(.060,.048,.029)*bevel*fine*(.47+.94*cell.x);
          vec2 chip=texture2D(tBump,vW.xz*.52).rg-.5;
          wn.xz+=nearK*(chip*.119+cell*.24*bevel);
          float band=abs(rad-3.02);
          // Broken lantern light from the four suspension cables above.
          vec2 axes=vec2(rel.x*.72+rel.y*.695,rel.x*.695-rel.y*.72);
          float crossCord=abs(rel.y+rel.x*(rel.y>.0?.596:-.34));
          float lampDist=min(abs(axes.y),rel.x<.0?crossCord:9.);
          float poolLight=exp(-lampDist*lampDist*.69)*smoothstep(1.5,3.7,rad)*(1.-smoothstep(7.5,9.8,rad));
          float halo=exp(-abs(rad-2.74)*1.28);
          c*=1.-.34*local*(1.-smoothstep(2.14,3.4,rad));
          glow+=vec3(.27,.097,.028)*(.29+.71*uNight)*(halo+poolLight)*(.52+.75*b.g-.38*edge);
          glow+=vec3(.038,.061,.076)*local*(.29+.57*a.g)*(.45+.55*max(wn.y,0.));
          float trim=1.-smoothstep(.017,.040,abs(band-.194));
          float inlay=step(.82,cos(atan(rel.x,rel.y+.0001)*48.))*(1.-smoothstep(.028,.073,band));
          // Keep the ritual inlay as a quiet architectural accent; broad
          // uninterrupted stone should carry the playable floor composition.
          c=mix(c,vec3(.34,.195,.082),local*(trim*.36+inlay*.23));
          float shade=smoothstep(.34,.65,texture2D(tNoise,rel*.135).g);
          c*=1.-local*(.14+.23*shade)*(1.-smoothstep(2.,7.9,rad));
          // A dark worn curb breaks the wet highlight at the edge of the plaza.
          float verge=local*smoothstep(9.65,10.83,rad+.43*(a.g-.5));
          c=mix(c,c*vec3(.45,.61,.39),verge);
          float pool=min(length(rel-vec2(9.2,-1.5)),length(rel-vec2(-9.4,rel.y<1.2?-3.2:5.6)));
          glow+=vec3(.25,.079,.013)*local*exp(-pool*pool*.57)*(.62+.51*b.g-.41*edge)*(.32+uNight);
          // Puddles collect in the lower stones. Two offset droplet grids
          // keep overlapping rings independent of the paving pattern.
          if(uRain>.001){
            vec2 rip=vec2(0.);
            float glint=0.;
            for(int j=0;j<2;j++){
              vec2 grid=vW.xz*1.73+float(j)*vec2(.42,.71);
              vec2 seed=texture2D(tNoise,(floor(grid)+float(j)*8.2)*.129).rg;
              vec2 delta=fract(grid)-.5-(seed-.5)*.41;
              float age=fract(uTime/${RAIN.ripple.toFixed(4)}+seed.x*8.+seed.y*7.);
              float rr=length(delta), wave=rr-.292*age;
              float pulse=sin(wave*147.)*exp(-abs(wave)*34.)*(1.-age)*smoothstep(.02,.19,age);
              glint+=max(0.,pulse);
              rip+=pulse*delta/max(rr,.001);
            }
            float shelter=local*(1.-smoothstep(1.6,5.4,rad+.87*(b.r-.5)));
            float wet=uRain*smoothstep(.32,.77,a.r*.50+b.g*.36+d.r*.14+.105*uRain-.27*edge);
            wet*=1.-.66*verge-.71*shelter;
            wn.xz+=wet*rip*.15;
            vec3 ray=reflect(normalize(vW-uEye),normalize(wn+vec3(chip.x*.15,0.,chip.y*.15)));
            float fres=1.-max(.0,ray.y);
            c*=1.-wet*.61;
            float closeRipple=1.-smoothstep(6.,24.,far);
            glow+=wet*((.072+.36*fres*fres)*skyBase(ray)+vec3(.095,.138,.17)*glint*(.09+.91*closeRipple));
          }
        }
      } else if (m > 5.5) {                            // dark smooth stone door
        c = mix(vec3(0.046,0.048,0.050), vec3(0.092,0.092,0.088), a.r*0.6+b.g*0.4)*(0.75+0.4*d.g);
        c = mix(c, vec3(0.060,0.074,0.032), smoothstep(0.50,0.75,run.r)*0.5);
      } else if (m > 4.5) {                            // turned garden soil
        vec4 loam=texture2D(tNoise,vW.xz*.115+vec2(id*.21));
        vec4 clay=texture2D(tNoise,vW.xz*.37+vec2(.31,-.17));
        float organic=loam.g*.52+clay.r*.30+a.g*.18;
        float iron=smoothstep(.49,.75,loam.r*.48+clay.g*.32+b.r*.20);
        vec3 cinder=mix(vec3(.036,.027,.021),vec3(.096,.054,.030),smoothstep(.22,.72,organic));
        vec3 ochre=mix(vec3(.108,.064,.034),vec3(.156,.099,.053),smoothstep(.22,.78,clay.a));
        c=mix(cinder,ochre,iron*.53);
        float grit=texture2D(tNoise,vW.xz*1.15).r;
        c*=.86+.22*loam.b+.11*grit;
        c=mix(c,vec3(.202,.140,.074),smoothstep(.89,.98,grit)*.105);
        c*=1.0-.095*uRain*(.4+.6*loam.a);
      } else {                                         // paper window with a lattice
        vec2 q = abs(fract(vUv2*vec2(5.0,5.0))-0.5); float bar = smoothstep(0.36,0.42,max(q.x,q.y));
        c = mix(vec3(0.165,0.150,0.118), vec3(0.040,0.028,0.020), bar);
        float on = vT.x*smoothstep(0.18,0.75,uNight); glow = vec3(1.0,0.50,0.17)*on*0.95*(1.0-0.80*bar)*(0.75+0.35*b.r);
      }
      // AAA Architectural Chiseled Micro-Relief & Weathering (skipped on uLite weak-PC mode for max FPS!)
      if (uLite < 0.5 && m < 3.5) {
        vec3 vEye = normalize(uEye - vW);
        vec3 vHalf = normalize(uSun + vEye);
        float archNear = 1.0 - smoothstep(10.0, 62.0, far);
        vec4 microN = texture2D(tNoise, vUv2 * 6.5 + vW.xz * 0.48);
        vec2 archBump = (texture2D(tBump, vUv2 * 3.8 + vW.xz * 0.35).rg - 0.5) + (texture2D(tBump, vUv2 * 11.5).rg - 0.5) * 0.65;
        vec3 aTx = abs(wn.y) > 0.85 ? vec3(1.0, 0.0, 0.0) : normalize(cross(vec3(0.0, 1.0, 0.0), wn));
        vec3 aTy = normalize(cross(wn, aTx));
        float bStr = (m < 0.5) ? 0.28 : ((m > 2.5) ? 0.68 : 0.42);
        wn = normalize(wn + (aTx * archBump.x + aTy * archBump.y) * bStr * archNear);
        float crack = smoothstep(0.06, 0.34, microN.b);
        c *= mix(1.0, (0.72 + 0.46 * microN.g) * (0.78 + 0.22 * crack), archNear * (m < 0.5 ? 0.55 : 1.0));
        if (m > 0.5) {
          float vNdh = max(0.0, dot(wn, vHalf));
          float tileGlaze = (m < 1.5) ? pow(vNdh, 36.0) * 0.32 : (m < 2.5 ? pow(vNdh, 18.0) * 0.12 : pow(vNdh, 24.0) * 0.16);
          glow += uSunCol * tileGlaze * (0.55 + 0.45 * microN.g) * hillSun(vW.xz) * (1.0 - 0.6 * uNight);
        }
      }
      diffuseColor.rgb = c; vec4 nm = texture2D(tNormal, mapUv(vW.xz)); ao = nm.b*mix(0.62,1.0,smoothstep(0.0,1.6,vT.z+1.0))*(0.75+0.25*max(wn.y,0.0)+0.12);`,
  });
  const mesh = new THREE.Mesh(g.build(), mat); mesh.castShadow = mesh.receiveShadow = true;
  return { mesh, lights, herbs, boulders, floors: solids.floors, blocks: solids.blocks };
}
