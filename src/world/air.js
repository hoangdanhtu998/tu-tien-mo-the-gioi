// Shared air: one sky colour and one haze for every material, so the horizon never shows a seam.
import * as THREE from 'three';

export const U = {
  uRain: { value: 0 }, uLite: { value: 0 },
  uTime: { value: 0 }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() },
  uDisc: { value: new THREE.Vector3(0, 1, 0) }, uMoon: { value: new THREE.Vector3(0, 1, 0) },
  uZenith: { value: new THREE.Color() }, uHorizon: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() },
  uHaze: { value: 0 }, uMist: { value: 0 }, uNight: { value: 0 }, uEye: { value: new THREE.Vector3() },
  uHorA: { value: new THREE.Vector4() }, uHorB: { value: new THREE.Vector4() }, uSunElev: { value: 0 },
  tNoise: { value: null }, tBump: { value: null }, tNormal: { value: null }, tHeight: { value: null },
  tHor0: { value: null }, tHor1: { value: null }, tLocal: { value: null }, tLeaf: { value: null }, tImp: { value: null }, uMirror: { value: 0 },
  uWho: { value: new THREE.Vector4() }, uWhoTop: { value: 0 },      // character: feet and 1 when present; height of its shadow where there is no shadow map
};

export const AIR = /* glsl */`
uniform float uTime, uHaze, uMist, uNight, uSunElev, uRain, uLite;
uniform vec3 uSun, uSunCol, uDisc, uZenith, uHorizon, uGlow, uEye;
uniform vec4 uHorA, uHorB;
uniform sampler2D tNoise, tBump, tNormal, tHor0, tHor1;
uniform highp sampler2D tHeight;
const float MAP_HALF = 1280.0;

vec3 skyBase(vec3 d) {
  float h = max(d.y, 0.0), mu = max(dot(d, uDisc), 0.0);
  vec3 c = mix(uHorizon, uZenith, 1.0 - exp(-h * 3.6));
  float low = exp(-h * 3.0);
  c += uGlow * (0.42 * pow(mu, 5.0) * low + 0.55 * pow(mu, 48.0)) * (1.0 - 0.75 * uNight);
  return mix(c,mix(uZenith*.73,uHorizon*.62,1.-h)*vec3(.68,.85,1.01),.79*uRain);
}
/** Height haze, integrated along the view ray, with a separate low mist. */
vec3 throughAir(vec3 col, vec3 wp) {
  vec3 v = wp - uEye; float dist = length(v); vec3 d = v / max(dist, 0.001);
  float dy = v.y;
  float wide = uHaze * dist * exp(-max(min(uEye.y, wp.y), 0.0) / 900.0);
  const float K = 1.0 / 26.0;
  float a = exp(-max(uEye.y, 0.0) * K), e = dy * K;
  float layer = a * (abs(e) < 0.001 ? 1.0 : (1.0 - exp(-e)) / e) * dist;
  float low = min(uMist * 0.00105 * layer, 1.5);
  vec3 tr = exp(-(wide * vec3(0.78, 1.0, 1.32) + low));
  vec3 fd = normalize(vec3(d.x, max(d.y, 0.0) * 0.5 + 0.02, d.z));
  vec3 sky = mix(skyBase(fd), mix(uHorizon, uZenith, 0.45), 0.45 * (1.0 - 0.6 * smoothstep(0.2, 1.0, dot(fd, uDisc))));
  float valley=(1.0-smoothstep(6.,62.,wp.y))*smoothstep(36.,310.,dist);
  vec3 veil=mix(vec3(.101,.183,.235),vec3(.025,.052,.088),uNight);
  float farBand=smoothstep(48.,420.,dist);
    float glint=pow(max(.0001,dot(uDisc,d)),12.);
    vec3 scatter=mix(sky,mix(veil*1.42,sky,.59+.3*glint),farBand*.59);
    vec3 mist=col*tr+scatter*(1.0-tr);
    float dawn=1.-smoothstep(.0,.33,abs(uSun.y));
    mist+=vec3(.085,.044,.013)*dawn*glint*farBand*(1.-uNight);
  float sheets=uRain*smoothstep(19.,164.,dist);
  return mix(mist,veil+.19*uHorizon,min(.78,valley*.34+sheets*.52));
}
vec2 mapUv(vec2 p) { return p / (2.0 * MAP_HALF) + 0.5; }
float inMap(vec2 p) { vec2 q = abs(p) / MAP_HALF; return 1.0 - smoothstep(0.90, 0.99, max(q.x, q.y)); }
/** Height (radians) of the skyline seen from p toward dir. */
float skyline(vec2 p, vec2 dir) {
  vec2 uv = mapUv(p); vec4 a = texture2D(tHor0, uv), b = texture2D(tHor1, uv);
  float k = mod(atan(dir.y, dir.x) / 0.785398 + 8.0, 8.0);
  vec4 wa = max(vec4(0.0), 1.0 - abs(vec4(0.0,1.0,2.0,3.0) - k)), wb = max(vec4(0.0), 1.0 - abs(vec4(4.0,5.0,6.0,7.0) - k));
  wa.x += max(0.0, k - 7.0);
  return (dot(a, wa) + dot(b, wb)) * 1.5708;
}
/** Still water in a field: sky above the skyline, dark hill below it. */
vec3 pond(vec2 p, vec3 w, vec2 wave, float n) {
  vec3 vd = normalize(w - uEye), rd = reflect(vd, normalize(vec3(wave.x * 0.05, 1.0, wave.y * 0.05)));
  float fr = 0.03 + 0.97 * pow(1.0 - max(-vd.y, 0.0), 5.0);
  rd = normalize(vec3(rd.x, abs(rd.y), rd.z)); float el = asin(rd.y), sk = skyline(p, rd.xz) + 0.05;
  vec3 hill = (uSunCol * 0.045 + uZenith * 0.05 + uHorizon * 0.10) * (0.55 + 0.5 * n);
  return mix(hill, skyBase(rd), smoothstep(sk - 0.05, sk + 0.03, el)) * fr;
}
uniform vec4 uWho; uniform float uWhoTop;
/** Shade a character gives its surroundings: x where the feet touch, y the sun's shadow of an upright capsule. */
vec2 whoShade(vec3 w) {
  vec3 o = w - uWho.xyz; float r = length(o.xz), touch = (1.0 - smoothstep(0.05, 0.50, r)) * (1.0 - smoothstep(0.0, 0.6, abs(o.y))), sh = 1.0;
  if (uWhoTop > 0.0 && r < 14.0) {
    vec3 a = o - vec3(0.0, 0.25, 0.0); float ba = uWhoTop - 0.45, od = dot(a, uSun), bd = uSun.y * ba, ob = a.y * ba, k = max(ba * ba - bd * bd, 1e-4);
    float s = max((ob * bd - od * ba * ba) / k, 0.001), c = clamp((ob + s * bd) / (ba * ba), 0.0, 1.0); s = max(dot(vec3(0.0, c * ba, 0.0) - a, uSun), 0.001);
    float d = length(a + uSun * s - vec3(0.0, c * ba, 0.0)) - 0.17; sh = smoothstep(-0.05, 0.05 + 0.05 * s, d);
  }
  return vec2(touch, sh);
}
/** Shadow of the mountains, from baked horizons. */
float hillSun(vec2 p) {
  vec2 uv = mapUv(p);
  float h = (dot(texture2D(tHor0, uv), uHorA) + dot(texture2D(tHor1, uv), uHorB)) * 1.5708;
  return mix(1.0, smoothstep(h - 0.030, h + 0.045, uSunElev), inMap(p));
}
`;

/** Weights to read the 8 baked directions at the sun's compass bearing. */
export function setSunBearing(dir) {
  const a = ((Math.atan2(dir.z, dir.x) / (Math.PI / 4)) + 8) % 8, i = Math.floor(a), f = a - i, w = new Float32Array(8);
  w[i % 8] = 1 - f; w[(i + 1) % 8] += f;
  U.uHorA.value.set(w[0], w[1], w[2], w[3]); U.uHorB.value.set(w[4], w[5], w[6], w[7]);
  U.uSunElev.value = Math.asin(Math.min(1, Math.max(-1, dir.y)));
}

/**
 * Lit material with shared air.
 * vert: GLSL that may change `transformed` / write varyings (world space, model matrix is identity)
 * surf: GLSL that sets `diffuseColor`, world normal `wn`, `ao`, `glow` (emission), `thin` (light through leaves)
 */
export function litMaterial({ key, self = false, varyings = '', vertPars = '', vert = '', fragPars = '', surf = '', uniforms = {}, ...params }) {
  const m = new THREE.MeshLambertMaterial(params);
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, uniforms);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vW;\n${varyings}\n${vertPars}`)
      .replace('#include <begin_vertex>', `vec3 transformed = position;\n${vert}\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vW;\n${varyings}\n${AIR}\n${fragPars}`)
      .replace('#include <normal_fragment_maps>', `vec3 wn = vec3(0.0, 1.0, 0.0); float ao = 1.0, thin = 0.0; vec3 glow = vec3(0.0); bool gone = false;   // set gone, never discard early: texture reads after a discard are undefined
        ${surf}
        normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz);`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        float hs = hillSun(vW.xz);
        reflectedLight.directDiffuse *= hs;
        // Sunlight thrown back up by the ground, so shaded sides are dim, not black.
        reflectedLight.indirectDiffuse += diffuseColor.rgb * (uSunCol*vec3(0.20,0.18,0.12)*max(uSun.y,0.0)*hs + uHorizon*0.05) * (1.0 - 0.8*max(wn.y, 0.0));
        reflectedLight.indirectDiffuse *= ao;
        if (thin > 0.0) {
          vec3 vd = normalize(vW - uEye);
          reflectedLight.directDiffuse += diffuseColor.rgb * uSunCol * thin * hs * (0.10 + 0.55 * pow(max(dot(vd, uSun), 0.0), 4.0)) * vec3(1.05, 1.15, 0.55);
        }
${self ? '' : `        if (uWho.w > 0.5) { vec2 ws = whoShade(vW); reflectedLight.indirectDiffuse *= 1.0 - 0.55*ws.x; reflectedLight.directDiffuse *= (1.0 - 0.35*ws.x)*ws.y; }
`}        totalEmissiveRadiance += glow;`)
      .replace('#include <opaque_fragment>', `outgoingLight = throughAir(outgoingLight, vW);\nif (gone) discard;\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => key;
  return m;
}
/** Matching depth material, so cut-out and moved geometry casts the right shadow. */
export function shadowMaterial({ key, varyings = '', vertPars = '', vert = '', cut = '', uniforms = {} }) {
  const m = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;\n${varyings}\n${vertPars}`)
      .replace('#include <begin_vertex>', `vec3 transformed = position;\n${vert}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${varyings}\nuniform sampler2D tLeaf;`)
      .replace('#include <alphatest_fragment>', cut);
  };
  m.customProgramCacheKey = () => key;
  return m;
}
