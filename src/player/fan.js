// Hoàng Diệp Phiến (quạt lá vàng), the fan of Hoàng Phong Cốc, held in the right hand.
// A folding fan: eight jade leaf-blades with gold inlay and a cutting edge, on bright steel ribs, a bronze rivet at the palm,
// and a short yellow silk tassel. Built from formulas in bind space, like regalia.js. The vertex shader carries the fan on the
// forearm bone (B.foreR), so it follows the arm. Motion reads only the shared time t (through `flow`); timings are in FAN.
import * as T from 'three';
import { B, BONES } from './bones.js';
import { U } from '../world/air.js';
import { FAN } from '../timing.js';

const N = BONES.length, TAU = Math.PI * 2;
const LEAVES = 8;                       // blades in the fan
const OPEN = [0.10, 1.95];              // rib angles, radians: 0 points straight down, + swings outward (away from the body)
const RIB = 0.32;                       // pivot to leaf tip, metres (a stylised guess, not a measured size)
const HALF = 0.056;                     // half width of the widest leaf: wide enough that neighbouring leaves overlap and read as leaves
const BOW = 0.012;                      // how far a leaf cups out of the plane (worked metal, not a flat sheet)
const RIDGE = 0.0045;                   // the raised midrib along each leaf, under the rib
const STACK = 0.0035;                   // each later leaf sits in front of the one before; rib and leaf never share a surface (no flicker)
const PIVOT = [-0.205, 0.875, 0.050];   // the rivet, inside the closed right hand
const STRANDS = 2;                      // silk strands of the tassel, behind the fan

const angle = (i) => OPEN[0] + (OPEN[1] - OPEN[0]) * i / (LEAVES - 1);
const along = (f) => new T.Vector3(-Math.sin(f), -Math.cos(f), 0);   // from the pivot out along a rib
const across = (f) => new T.Vector3(-Math.cos(f), Math.sin(f), 0);   // across a leaf, perpendicular to its rib

/** Point on leaf i: s from pivot (0) to tip (1), a across from one edge (-1) to the other (+1). */
function leafPoint(i, s, a) {
  // Leaves differ a little in length and width, so the fan is not one shape copied eight times.
  const f = angle(i), len = RIB * (0.9 + 0.1 * Math.sin(1.7 * i + 0.6)), wid = HALF * (0.92 + 0.08 * Math.cos(2.3 * i));
  const shape = Math.sin(Math.PI * Math.pow(s, 0.8)), w = wid * Math.pow(shape, 0.9);
  const bow = shape * (BOW * (1 - a * a) + RIDGE * Math.exp(-a * a / 0.05));
  return new T.Vector3(PIVOT[0], PIVOT[1], PIVOT[2] + i * STACK + bow).addScaledVector(along(f), len * s).addScaledVector(across(f), a * w);
}
/** Steel rib i: a tapering tube on the midline of its leaf, bronze at the pivot. */
function ribPoint(i, s, theta) {
  const r = 0.0044 * (1 - 0.55 * s) + 0.0007, c = leafPoint(i, s, 0).add(new T.Vector3(0, 0, 0.005)), z = new T.Vector3(0, 0, 1);
  return c.addScaledVector(across(angle(i)), r * Math.cos(theta)).addScaledVector(z, r * Math.sin(theta));
}
/** Silk strand k of the tassel: hangs from the back of the pivot, a little sideways and back. */
function strandPoint(k, s, theta) {
  const x = (k - (STRANDS - 1) / 2) * 0.014, r = 0.0040 * (1 - 0.35 * s) + 0.0008;
  const c = new T.Vector3(PIVOT[0] + x + 0.02 * s * s, PIVOT[1] - 0.02 - 0.19 * s, PIVOT[2] - 0.02 - 0.01 * s);
  return c.addScaledVector(new T.Vector3(1, 0, 0), r * Math.cos(theta)).addScaledVector(new T.Vector3(0, 0, 1), r * Math.sin(theta));
}
/** Bronze rivet at the pivot. */
function rivetPoint(lon, lat) {
  const R = 0.02;
  return new T.Vector3(PIVOT[0] + R * Math.cos(lat) * Math.cos(lon), PIVOT[1] + R * Math.sin(lat), PIVOT[2] + 0.006 + R * Math.cos(lat) * Math.sin(lon));
}

/** Normal of a parametric sheet, from two small differences. Clamped away from the poles and the tip, where it degenerates. */
function normalAt(point, u, v) {
  const e = 0.004, vv = Math.min(Math.max(v, 0.02), 0.98);
  const pu = point(Math.min(u + e, 1), vv).sub(point(Math.max(u - e, 0), vv)), pv = point(u, Math.min(vv + e, 1)).sub(point(u, Math.max(vv - e, 0)));
  const n = new T.Vector3().crossVectors(pu, pv);
  return n.lengthSq() < 1e-14 ? new T.Vector3(0, 0, 1) : n.normalize();
}

/** Add one grid of (nu+1) × (nv+1) points. meta(u, v) gives the attribute `detail`: [s, a, kind, leaf]. */
function sheet(point, meta, nu, nv, out) {
  const base = out.pos.length / 3;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, p = point(u, v), n = normalAt(point, u, v), d = meta(u, v);
    out.pos.push(p.x, p.y, p.z); out.nor.push(n.x, n.y, n.z); out.det.push(...d);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = base + j * (nu + 1) + i, c = a + nu + 1;
    out.idx.push(a, c, a + 1, a + 1, c, c + 1);
  }
}

/** Build the fan and hang it on the right forearm. rig is the person's uniforms (uBones). fine: the Medium and High tiers. */
export function makeFan(mesh, rig, { fine = true } = {}) {
  const out = { pos: [], nor: [], det: [], idx: [] };
  // Triangles, Medium: leaves 8 × 2·4·10 = 640, ribs 8 × 2·4·2 = 128, rivet 2·8·4 = 64, tassel 2 × 2·4·6 = 96; total 928.
  // The body alone is 12,022 of the 13,100 allowed (CLAUDE.md). Low: 160 + 128 + 36 + 24 = 348 of the 514 left after the body (3,786 of 4,300).
  const leafU = fine ? 4 : 2, leafV = fine ? 10 : 5, ribU = 4, ribV = 2, lon = fine ? 8 : 6, lat = fine ? 4 : 3, tassU = fine ? 4 : 2, tassV = fine ? 6 : 3;
  // Cosine spacing along the leaf: more points near the pivot and the tip, where the outline bends.
  const spread = (v) => 0.5 - 0.5 * Math.cos(Math.PI * v);
  for (let i = 0; i < LEAVES; i++) {
    sheet((u, v) => leafPoint(i, spread(v), 2 * u - 1), (u, v) => [spread(v), 2 * u - 1, 0, i], leafU, leafV, out);
    sheet((u, v) => ribPoint(i, v, TAU * u), (u, v) => [v, 0, 1, i], ribU, ribV, out);
  }
  for (let k = 0; k < STRANDS; k++) sheet((u, v) => strandPoint(k, v, TAU * u), (u, v) => [v, 0, 3, k], tassU, tassV, out);
  sheet((u, v) => rivetPoint(TAU * u, -Math.PI / 2 + Math.PI * v), () => [0, 0, 2, 0], lon, lat, out);

  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(out.pos, 3));
  geo.setAttribute('normal', new T.Float32BufferAttribute(out.nor, 3));
  geo.setAttribute('detail', new T.Float32BufferAttribute(out.det, 4));
  geo.setIndex(out.idx);

  // flow: x = t in seconds, y = speed (0 to 1), z = wind (0 to 1). Only these three values drive the motion.
  const flow = new T.Vector3();
  // Hex colours are the sRGB values seen on screen. THREE.Color turns them into the linear values the shader works in.
  const tint = (h) => ({ value: new T.Color(h) });
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { uBones: rig.uBones, flow: { value: flow }, uEye: U.uEye, uSun: U.uSun, uSunCol: U.uSunCol, uNight: U.uNight, uHorizon: U.uHorizon, uZenith: U.uZenith,
      jadeDark: tint('#1f4a3b'), jadeGlaze: tint('#3f8a68'), gold: tint('#d6a84f'), dark: tint('#2a3134'), silver: tint('#b9c2c0'), bronze: tint('#a06a2b'), silk: tint('#e2b24e') },
    vertexShader: `
    uniform mat4 uBones[${N}];
    uniform vec3 flow;
    attribute vec4 detail;
    varying vec4 st;varying vec3 w,nw;
    void main(){
      vec3 p=position;
      float s=detail.x,k=detail.z,i=detail.w;
      if(k<1.5){                                                                   // leaves and ribs flutter; the rivet stays put
        float ph=flow.x*${TAU / FAN.flutter}+.9*i+2.2*s, sw=flow.x*${TAU / FAN.ripple}+1.3*i-3.*s;
        float amp=(.0022+.0048*flow.y+.0115*flow.z)*s*s;
        p.z+=amp*(sin(ph)+.45*cos(sw));
      }else if(k>2.5&&k<3.5){                                                      // silk strands sway more than the blades
        float ph=flow.x*${TAU / FAN.flutter}+1.7*i;
        float amp=(.004+.012*flow.z+.006*flow.y)*s*s;
        p.x+=amp*sin(ph+2.*s);p.z+=amp*.6*cos(.7*ph+s);
      }
      mat4 bm=uBones[${B.foreR}];
      vec4 q=bm*vec4(p,1.);
      w=q.xyz;nw=mat3(bm)*normal;st=detail;
      gl_Position=projectionMatrix*viewMatrix*q;
    }`,
    fragmentShader: `
    uniform vec3 uEye,uSun,uSunCol,uHorizon,uZenith,jadeDark,jadeGlaze,gold,dark,silver,bronze,silk;uniform float uNight;
    varying vec4 st;varying vec3 w,nw;
    void main(){
      vec3 d=normalize(uEye-w);
      vec3 N=normalize(nw+vec3(1e-6));if(dot(N,d)<0.)N=-N;                         // steel and silk are seen from both sides
      vec3 R=reflect(-d,N);
      float fres=.05+.95*pow(1.-max(dot(N,d),0.),5.);                              // metal reflects more at grazing angles
      vec3 env=mix(uHorizon,uZenith,clamp(R.y*.5+.5,0.,1.))*.5;                    // the sky, kept low so the metal does not wash out
      float facing=max(dot(N,uSun),0.),gleam=pow(max(dot(R,uSun),0.),8.);          // broad gleam only: a sharp one breaks into dots on thin parts
      float s=st.x,a=st.y,k=st.z;vec3 col;
      if(k<.5){                                                                    // leaf: jade lacquer over steel, gold inlay, gold cutting edge
        float edge=smoothstep(.86,.98,abs(a));
        float mott=.5+.5*sin(s*21.+a*5.3)*sin(s*9.-a*7.1), spot=smoothstep(.45,.9,mott);
        float glaze=clamp(.55*(1.-smoothstep(0.,.7,abs(a)))+.35*spot+.2*smoothstep(.2,.6,s),0.,1.);
        vec3 base=mix(jadeDark,jadeGlaze,glaze);
        float inlay=(1.-smoothstep(.02,.034+fwidth(a)*2.,abs(a)))*smoothstep(.10,.24,s)*(1.-smoothstep(.92,1.,s));
        float lines=(1.-smoothstep(.010,.018+fwidth(s)*2.,abs(abs(a)-.5)))*smoothstep(.22,.36,s)*(1.-smoothstep(.85,.95,s));
        col=mix(base,gold,clamp(inlay*.95+lines*.35,0.,1.));
        col=mix(col,gold,edge*.9);
        col=col*(.26+.60*facing)+env*(.04+.20*fres)+uSunCol*.35*gleam;
      }else if(k<1.5){                                                             // rib: blackened steel, bronze collar at the pivot, silver tip; no gleam
        col=mix(dark,bronze,1.-smoothstep(0.,.16,s));
        col=mix(col,silver,smoothstep(.93,.99,s));
        col=col*(.40+.60*facing)+env*(.05+.20*fres);
      }else if(k<2.5){                                                             // rivet
        col=bronze*(.5+.5*facing)+env*.12*fres;
      }else{                                                                       // silk strand: yellow, darker toward the end
        col=silk*(.42+.58*facing)*(1.-.25*s)+env*.04;
      }
      gl_FragColor=vec4(col*(1.-.37*uNight),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  const item = new T.Mesh(geo, material); item.name = 'Hoàng Diệp Phiến'; item.frustumCulled = false; mesh.add(item);
  return {
    step(t, speed, wind) { flow.set(t, Math.min(1, speed / 5), Math.max(0, Math.min(1, (wind - 1.4) / 3.6))); },
    dispose() { item.removeFromParent(); geo.dispose(); material.dispose(); },
  };
}
