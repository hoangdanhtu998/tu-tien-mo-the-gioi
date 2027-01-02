// One person from art/people: a mesh made by formulas, moved by seventeen bones, a few dozen soft points and a face that moves. One draw call.
// Bind pose stands at the origin looking toward +z, metres, the person's left is +x.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { litMaterial, shadowMaterial, U } from '../world/air.js';
import { BONES } from './bones.js';
import { makeSoft } from './soft.js';
import { makeFace } from './face.js';
import { OUTFIT_DYE_MAP } from './wardrobe.js';
import { SURFACE } from '../timing.js';

export const PEOPLE = [
  ['hy3d-han-lap', '✦ Hàn Lập · Thanh Vân Chân Tiên (Bậc Cao Nhất)'],
  ['hy3d-tien-de-nu', '✦ Nam Cung Uyển · Cửu Thiên Tiên Hậu (Bậc Cao Nhất)'],
  ['hy3d-huyen-ton', '✦ Huyền Thiên Đế Tôn · Kim Long Đại Thừa (Bậc Cao Nhất)'],
  ['hy3d-male', '✦ Thanh Vân Tiên Sư (Hunyuan3D)'],
  ['hy3d-female', '✦ Bạch Ngọc Tiên Tử (Hunyuan3D)'],
  ['lang-tieu', 'Hàn Mặc · Bạch Y Kiếm Tiên'],
  ['thanh-lien-kiem', 'Tô Thanh Liên · Trúc Lâm Kiếm Quân'],
  ['loi-de-kiem', 'Lôi Đế · Tử Tiêu Kiếm Hoàng'],
  ['bach-huyet-nu', 'Bạch Tuyết · Băng Liên Tiên Tử'],
  ['cuu-vi-yeu-co', 'Bạch Ly · Cửu Vĩ Yêu Cơ'],
  ['u-minh-nu', 'Hồ U Liên · Quỷ Linh U Nữ'],
  ['kim-dan-de', 'Lý Đan Dương · Hoàng Kim Đạo Tôn'],
  ['nguyen-anh-ma', 'Huyết Nguyệt · Nguyên Anh Ma Tôn'],
  ['hoa-than-nu', 'Phượng Cửu Ca · Hóa Thần Thần Nữ'],
  ['dai-thua-ton', 'Cửu Thiên · Đại Thừa Đế Tôn'],
  ['thuy-vu', 'Vũ Thủy · Thanh Hư Môn'],
];
const HY3D_IDS = new Set(['hy3d-han-lap', 'hy3d-tien-de-nu', 'hy3d-huyen-ton', 'hy3d-male', 'hy3d-female']);
const GLB_VER = '20270102c';
const N = BONES.length, SOFT = 64, url = (id, end) => `${import.meta.env.BASE_URL}people/${id}${end}${end === '.glb' ? `?v=${GLB_VER}` : ''}`;
let _gltfLoader = null;
function gltfLoader() { return _gltfLoader || (_gltfLoader = new GLTFLoader()); }

/** Fetch and unpack one person's files. */
export async function fetchPerson(id) {
  if (HY3D_IDS.has(id)) {
    const gltf = await gltfLoader().loadAsync(url(id, '.glb'));
    const head = {
      span: 2.0,
      plane: [1.60, 0.13],
      skin: [0.94, 0.82, 0.75],
      face: { eye: [0.028, 1.622], half: [0.015, 0.0085, 0.001], mouth: [1.568, 0.019], brow: [0.014, 1.644, 0.028], lip: [0.0055, 0.0065], arch: [0.0, 0.002, -0.001], fem: (id === 'hy3d-female' || id === 'hy3d-tien-de-nu') ? 1 : 0 },
      soft: [],
    };
    return { id, isHy3d: true, gltfScene: gltf.scene, head };
  }
  const tex = new THREE.TextureLoader(), [buf, col, nor, face] = await Promise.all([fetch(url(id, '.bin')).then((r) => { if (!r.ok) throw new Error(`${id}.bin: ${r.status}`); return r.arrayBuffer(); }), ...['-col.webp', '-nor.webp', '-face.webp'].map((e) => tex.loadAsync(url(id, e)))]);
  const size = new Uint32Array(buf, 0, 1)[0], head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, size))), base = 4 + size, geo = {};
  col.colorSpace = face.colorSpace = THREE.SRGBColorSpace; for (const x of [col, nor, face]) { x.anisotropy = 4; x.wrapS = x.wrapT = THREE.ClampToEdgeWrapping; }
  for (const [name, e] of Object.entries(head.lod)) {
    const g = new THREE.BufferGeometry(), arr = (k, T) => new T(buf.slice(base + e[k][0], base + e[k][0] + e[k][1] * T.BYTES_PER_ELEMENT)), pos = arr('pos', Int16Array), alt = arr('alt', Int16Array), P = new Float32Array(e.n * 3), A = new Float32Array(e.n * 4), M = new Uint8Array(e.n), s = head.span / 32767;
    for (let i = 0; i < e.n; i++) { for (let k = 0; k < 3; k++) { P[i * 3 + k] = pos[i * 4 + k] * s; A[i * 4 + k] = alt[i * 4 + k] * s; } M[i] = pos[i * 4 + 3]; A[i * 4 + 3] = alt[i * 4 + 3]; }
    const put = (k, a, n, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, n, norm)); put('position', P, 3); put('alt', A, 4); put('mat', M, 1); put('normal', arr('nrm', Int8Array), 4, true); put('altN', arr('altn', Int8Array), 4, true); put('uv', arr('uv', Uint16Array), 2, true);
    put('bi', arr('bi', Uint8Array), 4); put('bw', arr('bw', Uint8Array), 4, true); put('si', arr('si', Uint8Array), 4); put('sw', arr('sw', Uint8Array), 4, true); g.setIndex(new THREE.BufferAttribute(arr('idx', Uint16Array), 1)); geo[name] = g;
  }
  return { id, head, geo, col, nor, face };
}

const VERT_PARS = /* glsl */`attribute vec4 bi, bw, alt, si, sw; attribute vec3 altN; attribute float mat; uniform mat4 uBones[${N}]; uniform vec4 uSoft[${SOFT}]; uniform float uFold, uGender, uAge; uniform vec4 uExB; uniform vec4 uMouth; uniform vec4 uMorphA; uniform vec4 uMorphB;`;
const VERT = /* glsl */`mat4 bm = uBones[int(bi.x)]*bw.x + uBones[int(bi.y)]*bw.y + uBones[int(bi.z)]*bw.z + uBones[int(bi.w)]*bw.w; float fd = uFold*alt.w*step(mat, 4.5); vec3 p0 = position;
    // Balanced Golden-Ratio Donghua build + Future-Ready Age (0=Youth,1=YoungAdult,2=Mature,3=Elder) & Gender Morphs
    {
      float g = uGender;
      float isYouth = clamp(1.0 - uAge, 0.0, 1.0);
      float isMature = clamp(1.0 - abs(uAge - 2.0), 0.0, 1.0);
      float isElder = clamp(uAge - 2.0, 0.0, 1.0);
      float shoulderBand = exp(-pow((p0.y - 1.36) / 0.14, 2.0));
      float waistBand = exp(-pow((p0.y - 1.06) / 0.12, 2.0));
      float hipBand = exp(-pow((p0.y - 0.86) / 0.14, 2.0));
      float headMask = smoothstep(1.48, 1.58, p0.y);
      p0.x *= (1.00 + g * (0.048 * shoulderBand - 0.016 * hipBand) + max(-g, 0.0) * (-0.068 * waistBand + 0.036 * hipBand)) * (1.0 - 0.055 * isYouth + 0.052 * isMature * shoulderBand - 0.025 * isElder);
      p0.z *= (1.00 + g * (0.026 * shoulderBand) + max(-g, 0.0) * (-0.046 * waistBand + 0.026 * hipBand)) * (1.0 - 0.045 * isYouth + 0.040 * isMature * shoulderBand);
      if (isYouth > 0.01 && headMask > 0.01) {
        // Youthful slightly fuller head-to-body proportion
        p0.xz = mix(p0.xz, p0.xz * (1.0 + 0.065 * isYouth), headMask);
      }
      if (mat > 4.5) {
        // Broad, smooth convex East Asian Donghua oval jawline (NO narrow cheek pinch, NO pear-shaped jaw!)
        float frM = smoothstep(0.0, 0.045, alt.z);
        float ax = abs(alt.x), ay = alt.y, sx = sign(alt.x);
        float jawBand = smoothstep(1.62, 1.54, p0.y);
        float femSlim = clamp(-g, 0.0, 1.0);
        // Smooth broad taper from mid-face down to chin (convex, youthful, balanced!)
        float ovalTaper = pow(smoothstep(1.630, 1.530, p0.y), 1.25);
        p0.x *= (1.0 - (0.095 + 0.025 * femSlim) * ovalTaper);
        p0.x *= (0.985 + max(g, 0.0) * 0.02 * jawBand) * (1.0 - uMorphB.w * 0.055 * jawBand);
        // uMorphA.x: Jaw Width | uMorphA.y: Chin Length/Height | uMorphA.z: Cheekbone Fullness | uMorphA.w: Nose Width
        float mJaw = exp(-dot(vec2((ax - 0.038) / 0.026, (ay - 1.572) / 0.026), vec2((ax - 0.038) / 0.026, (ay - 1.572) / 0.026)));
        p0.x += sx * uMorphA.x * 0.0085 * mJaw;
        float mChin = exp(-dot(vec2(ax / 0.026, (ay - 1.544) / 0.020), vec2(ax / 0.026, (ay - 1.544) / 0.020)));
        p0.y -= uMorphA.y * 0.0080 * mChin;
        p0.z += uMorphA.y * 0.0045 * mChin * frM;
        float mCheek = exp(-dot(vec2((ax - 0.036) / 0.022, (ay - 1.608) / 0.020), vec2((ax - 0.036) / 0.022, (ay - 1.608) / 0.020)));
        p0.x += sx * uMorphA.z * 0.0065 * mCheek;
        p0.z += uMorphA.z * 0.0055 * mCheek * frM;
        float mNoseW = exp(-dot(vec2(ax / 0.015, (ay - 1.602) / 0.014), vec2(ax / 0.015, (ay - 1.602) / 0.014))) * frM;
        p0.x += sx * uMorphA.w * 0.0042 * mNoseW;
        // uMorphB.x: Nose Bridge Height | uMorphB.y: Lip Fullness | uMorphB.z: Brow Ridge Depth
        float mNoseB = exp(-dot(vec2(ax / 0.012, (ay - 1.622) / 0.024), vec2(ax / 0.012, (ay - 1.622) / 0.024))) * frM;
        p0.z += uMorphB.x * 0.0065 * mNoseB;
        float mLip = exp(-dot(vec2(ax / 0.018, (ay - uMouth.x) / 0.012), vec2(ax / 0.018, (ay - uMouth.x) / 0.012))) * frM;
        p0.z += uMorphB.y * 0.0052 * mLip;
        float mBrow = exp(-dot(vec2((ax - 0.024) / 0.022, (ay - 1.648) / 0.013), vec2((ax - 0.024) / 0.022, (ay - 1.648) / 0.013))) * frM;
        p0.z += uMorphB.z * 0.0050 * mBrow;
      }
      p0.y *= (1.0 + g * 0.020) * (1.0 - 0.085 * isYouth + 0.035 * isMature + 0.010 * isElder);
    }
    if (mat > 4.5) {                                                          // chin follows the open mouth, cheeks lift with a smile
      float fr = smoothstep(0.0, 0.05, alt.z); p0.y -= uExB.y*0.0095*smoothstep(uMouth.x+0.004, uMouth.x-0.012, alt.y)*fr;
      vec2 ck = (vec2(abs(alt.x), alt.y) - vec2(0.036, uMouth.x+0.026))/0.016; p0 += vec3(sign(alt.x)*0.0012, 0.0014, 0.0030)*max(uExB.x, 0.0)*exp(-dot(ck, ck))*fr;
    }
    transformed = mix((bm*vec4(p0,1.0)).xyz, (uBones[0]*vec4(alt.xyz,1.0)).xyz, fd) + uSoft[int(si.x)].xyz*sw.x + uSoft[int(si.y)].xyz*sw.y + uSoft[int(si.z)].xyz*sw.z + uSoft[int(si.w)].xyz*sw.w;`;
/** The face picture, bent by the mood. Works backward: for a point of the face, where in the resting picture its colour comes from. */
const FACE_PARS = /* glsl */`
uniform vec3 uDrench;
uniform float uGender, uAge, uRealm, uDyeMode;
uniform vec3 uRealmCol, uDyeMain, uDyeTrim;
uniform sampler2D tCol, tNor, tFace; uniform vec4 uFEye, uMouth, uExA, uExB, uExC, uPlane; uniform vec3 uSkin; uniform float uFaceOn;
vec4 facePix(vec2 p) {
  float s = p.x < 0.0 ? -1.0 : 1.0, my = uMouth.x, lw = uMouth.y, by = uMouth.z; vec2 q = vec2(abs(p.x), p.y), uv0 = (p - vec2(0.0, uPlane.x))/uPlane.y*0.5 + 0.5, gx = dFdx(uv0), gy = dFdy(uv0);
  vec2 k = (q - vec2(lw, my))/vec2(0.0115, 0.0100); q -= vec2(0.0036, 0.0050)*uExB.x*exp(-dot(k, k));                       // corners of the mouth
  k = vec2(q.x, q.y-my)/0.019; q.x *= 1.0 + 0.55*uExC.y*exp(-dot(k, k));                                                     // pursed lips
  float sh = sqrt(max(1.0 - pow(q.x/(lw*0.93), 2.0), 0.0)), up = 0.0014*uExB.y*sh, dn = 0.0112*uExB.y*sh, d = q.y - my, hole = -1.0;
  if (d >= 0.0) { if (d < up) hole = (up-d)/(up+dn); else q.y -= up*exp(-(d-up)/0.006); } else { if (-d < dn) hole = (up-d)/(up+dn); else q.y += dn*exp(-(-d-dn)/0.015); }
  if (hole >= 0.0 && up+dn > 0.0006) {
    vec3 c = mix(vec3(0.105,0.022,0.020), vec3(0.300,0.075,0.070), smoothstep(0.55, 1.0, hole)); float teeth = (1.0-smoothstep(0.24,0.32,hole*(1.0+0.3*pow(q.x/lw,2.0))))*(1.0-smoothstep(0.62,0.80,q.x/lw))*smoothstep(0.10,0.35,uExB.y);
    c = mix(c, vec3(0.700,0.660,0.600), teeth); return vec4(c*(0.55+0.45*smoothstep(0.0,0.22,hole)), 1.0);
  }
  float inner = 1.0 - smoothstep(0.012, 0.046, q.x), wb = exp(-pow((q.y-by-0.003)/0.0105, 2.0))*(1.0-smoothstep(0.056, 0.068, q.x)); q.y -= (0.0048*uExB.z + uExB.w*(0.0022 - 0.0068*inner))*wb; q.x += 0.0020*max(uExB.w, 0.0)*inner*wb;     // brows
  float e = (q.x-uFEye.x)/uFEye.z, h = uFEye.w, line = uFEye.y + uMouth.w*e + 0.0010*pow(max(e, 0.0), 2.0) - 0.0011*smoothstep(-0.55, -1.0, e), y = q.y - line, a = max(1.0 - pow(abs(e), 2.1), 0.0);
  float U = h*pow(a, 0.58)*(1.0-0.1*e), L = -h*uPlane.z*pow(a, 0.72)*(1.0+0.3*e), sq = clamp(uExC.x, 0.0, 1.0)*0.45, C = mix(U, L*0.80, clamp(uExA.x, -0.3, 1.0)), D = mix(L, U*0.35, sq);
  if (abs(e) < 1.0) {
    const float R = 0.0100, R2 = 0.0065;
    if (y > C && y < U+R) y = U + (y-C)*R/(U+R-C); else if (y < D && y > L-R2 && C > D) y = L - (D-y)*R2/(D-L+R2);
    float mid = (U+L)*0.5, o = 1.0 - max(abs(e), abs(y-mid)/max((U-L)*0.5, 1e-5)), m = smoothstep(0.0, 0.55, o); q.x -= s*uExA.z*0.0052*m; y -= uExA.w*0.0026*m; q.y = line + y;                                                // lids, then the direction of the eyes
  }
  return textureGrad(tFace, (vec2(s*q.x, q.y) - vec2(0.0, uPlane.x))/uPlane.y*0.5 + 0.5, gx, gy);
}`;
const SURF = (studio) => /* glsl */`
      float m = floor(vM + 0.5); vec3 vv = normalize(vW - uEye); wn = normalize(vN); if (dot(wn, vv) > 0.0) wn = -wn;
      vec4 base = texture2D(tCol, vT); vec3 nr = texture2D(tNor, vT).rgb, c = base.rgb; float trim = clamp(base.a*2.0-1.0, 0.0, 1.0);
      vec3 tanT = vec3(1.0, 0.0, 0.0), tanS = vec3(0.0, 1.0, 0.0);
      { vec3 a = dFdx(vW), b = dFdy(vW); vec2 g = dFdx(vT), j = dFdy(vT); float det = g.x*j.y - g.y*j.x; if (abs(det) > 1e-12) { tanT = normalize((a*j.y - b*g.y)*sign(det)); tanS = normalize((b*g.x - a*j.x)*sign(det)); vec2 n2 = (nr.rg*2.0-1.0)*1.15; wn = normalize(wn + tanT*n2.x - tanS*n2.y); } }
      // Tactile procedural micro-normal relief for Hair (1), Forged Metal (3), and Woven Silk Brocade (2/4) — kills smooth plastic look!
      if (m > 0.5 && m < 4.5) {
        if (m < 1.5) {
          float hs = sin(320.0 * vT.x + nr.r * 8.0 + sin(vT.y * 24.0) * 2.4);
          wn = normalize(wn + tanT * (hs * 0.20));
        } else if (m > 2.5 && m < 3.5) {
          // Hand-hammered antique metal & engraved cloud-scroll micro-relief
          float h1 = sin(vT.x * 160.0 + sin(vT.y * 120.0) * 2.2) * cos(vT.y * 150.0 - sin(vT.x * 110.0) * 2.0);
          float h2 = sin(vT.x * 380.0 - vT.y * 340.0 + nr.r * 6.0);
          float engrave = sin(vT.x * 64.0 + sin(vT.y * 42.0) * 2.5) * cos(vT.y * 58.0);
          wn = normalize(wn + tanT * (h1 * 0.22 + h2 * 0.10 + engrave * 0.16) + tanS * (h1 * 0.18 - engrave * 0.14));
        } else {
          // Dual-scale slubbed raw-silk twill weave + embossed jacquard cloud-brocade + raised gold bullion trim!
          float thread = 1.0-smoothstep(.004,.021,length(fwidth(vT)));
          float slubX = sin(vT.x * 155.0 + nr.r * 5.0) * 0.55 + sin(vT.x * 310.0 + vT.y * 90.0) * 0.45;
          float slubY = sin(vT.y * 185.0 + nr.g * 5.0) * 0.55 + cos(vT.y * 340.0 - vT.x * 80.0) * 0.45;
          float broc = sin(vT.x * 48.0 + sin(vT.y * 36.0) * 1.9) * cos(vT.y * 44.0 + cos(vT.x * 32.0) * 1.7);
          float embRidge = sin((vT.x + vT.y) * 260.0) * trim;
          wn = normalize(wn + tanT * (slubX * .078 * thread + broc * 0.12 + embRidge * 0.24) + tanS * (slubY * .078 * thread - broc * 0.10 + embRidge * 0.20));
        }
      }
      if (m < 0.5 || m > 4.5) c *= uSkin;
      if (m > 4.5) {
        vec4 f = facePix(vF.xy);
        float fMask = f.a * uFaceOn * smoothstep(0.18, 0.62, vF.w) * smoothstep(0.020, 0.045, vF.z);
        // Keep shadowed lids and the lip line legible as facial texels minify.
        vec2 orbit = (vec2(abs(vF.x),vF.y)-uFEye.xy) / max(uFEye.zw,vec2(.003));
        float socket = exp(-.42*orbit.x*orbit.x-.32*(orbit.y-.38)*(orbit.y-.38));
        vec3 faceInk=clamp(f.rgb*(1.0-.22*socket),0.,1.);
        c = mix(c, faceInk, fMask);
        // Soft luminous Donghua 3D beauty lighting normals (eliminates harsh gaunt cheek shadows!)
        vec3 domeN = normalize(wn + tanT * vF.x * 2.6 + tanS * (vF.y - 1.610) * 1.8);
        wn = normalize(mix(wn, domeN, 0.52 * fMask));
        // Living Corneal Eye Catchlights & Satin Lip Sheen (makes both painted & Image-to-Face eyes sparkle with soul!)
        vec2 eyeRel = vec2(abs(vF.x) - uFEye.x, vF.y - uFEye.y) / max(uFEye.zw, vec2(0.003));
        float eyeMask = (1.0 - smoothstep(0.45, 0.92, length(eyeRel))) * smoothstep(0.025, 0.055, vF.z) * (1.0 - clamp(uExA.x, 0.0, 1.0));
        float glint1 = exp(-dot(eyeRel - vec2(0.24, 0.28), eyeRel - vec2(0.24, 0.28)) * 32.0);
        float glint2 = exp(-dot(eyeRel - vec2(-0.26, -0.18), eyeRel - vec2(-0.26, -0.18)) * 46.0) * 0.35;
        float corneaSpec = pow(max(0.0, dot(reflect(vv, wn), normalize(uSun + vec3(0.0, 0.25, 0.35)))), 64.0);
        glow += (vec3(1.0, 0.97, 0.92) * (glint1 * 0.15 + glint2 * 0.09) + uSunCol * corneaSpec * 0.18) * eyeMask;
        // Tiên Nhãn (Awakened Immortal Eyes from Nguyên Anh lvl 3+) & Forehead Tiên Ấn (from Hóa Thần lvl 4+)
        float eyeAwaken = smoothstep(2.2, 5.5, uRealm);
        glow += uRealmCol * (0.42 * eyeAwaken * (1.0 - smoothstep(0.18, 0.72, length(eyeRel)))) * eyeMask;
        float markOn = smoothstep(3.4, 5.2, uRealm);
        if (markOn > 0.01) {
          vec2 mp = vec2(abs(vF.x), (vF.y - (uMouth.z + 0.016)) * 0.62);
          float diamond = max(mp.x * 1.45 + mp.y, mp.x * 0.65 + abs(mp.y) * 1.35);
          float mark = (1.0 - smoothstep(0.0032, 0.0068, diamond)) * smoothstep(0.032, 0.062, vF.z);
          float haloM = exp(-dot(mp, mp) * 28000.0) * smoothstep(0.032, 0.062, vF.z);
          glow += mix(uRealmCol, vec3(1.0, 0.92, 0.68), 0.45) * (mark * 1.45 + haloM * 0.55) * markOn;
        }
        // Subtle natural lip satin moisture & delicate female peach-rose blush
        vec2 lipRel = vec2(abs(vF.x) / max(uMouth.y, 0.005), (vF.y - uMouth.x) / 0.009);
        float lipMask = (1.0 - smoothstep(0.5, 1.0, length(lipRel))) * smoothstep(0.025, 0.055, vF.z);
        float fem = clamp(-uGender, 0.0, 1.0);
        c = mix(c, c * vec3(1.10, 0.88, 0.90) + vec3(0.04, 0.0, 0.008), lipMask * fem * 0.32);
        vec2 cheekRel = vec2(abs(vF.x) - uFEye.x * 1.08, vF.y - (uFEye.y + uMouth.x) * 0.5) / vec2(0.022, 0.016);
        float cheekMask = exp(-dot(cheekRel, cheekRel) * 1.8) * smoothstep(0.022, 0.052, vF.z);
        c = mix(c, c * vec3(1.05, 0.95, 0.96) + vec3(0.02, 0.0, 0.004), cheekMask * fem * 0.28);
        glow += vec3(0.95, 0.72, 0.68) * pow(max(0.0, dot(reflect(vv, wn), uSun)), 18.0) * (0.18 + 0.14 * fem) * lipMask;
      }
      if (m < 0.5 || m > 4.5) {
        // Natural soft chin-cast occlusion shadow on the neck (eliminates flat cardboard neck look!)
        float neckZone = smoothstep(1.565, 1.535, vF.y) * smoothstep(1.42, 1.49, vF.y);
        c *= (1.0 - 0.18 * neckZone);
        // Pre-integrated warm Skin Subsurface Scattering + Where Winds Meet Cool-Blue Wuxia Rim Light
        float dl = dot(wn, uSun);
        float daylight=clamp(max(uSunCol.r,max(uSunCol.g,uSunCol.b))*max(0.,dl),0.,1.);
        c *= mix(vec3(1.),vec3(.75,.69,.65),daylight);
        float scatter = (dl - .08)*2.2;
        float sssWrap = exp(-scatter*scatter);
        float skinRim = pow(max(0.0, 1.0 - abs(dot(wn, vv))), 2.6);
        glow += c * uSunCol * vec3(0.24, 0.095, 0.062) * (sssWrap * .82) * max(uSun.y + 0.18, 0.12);
        glow += mix(vec3(0.55, 0.74, 1.0), uSunCol, 0.35) * skinRim * (.075 + .105*max(dl,0.)) * nr.b;
      }
      vec3 rv = reflect(vv, wn); float spec = m > 2.5 && m < 3.5 ? 1.0 : trim*0.45;
      if (m > 0.5 && m < 1.5) { float band = pow(1.0 - abs(dot(normalize(vN), normalize(uSun - vv))), 1.0); glow += c*uSunCol*0.35*pow(1.0-band, 6.0)*max(uSun.y, 0.0); }
      if(m>.5&&m<4.5){
        float rim=pow(max(.0,1.-abs(dot(wn,vv))),2.7);
        float key=max(.0,dot(wn,normalize(vec3(-.78,.53,.31))));
        float sheen=pow(max(.00001,dot(rv,uSun)),12.);
        float fibre=clamp(nr.b*.7+.3*nr.r,.0,1.);
        if(m<1.5){
          // 4A Kajiya-Kay Dual-Lobe Anisotropic Hair Shading + Fine Strand Micro-Detail
          float strand = .5 + .5 * sin(420. * vT.x + 6.5 * nr.r + 3.2 * sin(vT.y * 28.));
          float strandFine = .5 + .5 * sin(860. * vT.x - 4.0 * nr.g);
          float strandsVisible=1.-smoothstep(.002,.014,length(fwidth(vT)));
          strand=mix(.5,strand,strandsVisible);
          strandFine=mix(.5,strandFine,strandsVisible*strandsVisible);
          float shift = (strand - .5) * .22 + (nr.g - .5) * .18;
          vec3 Hhair = normalize(uSun - vv);
          vec3 T1 = normalize(vec3(wn.x * .35, 1.0, wn.z * .35) + wn * (shift - .08));
          vec3 T2 = normalize(vec3(wn.x * .35, 1.0, wn.z * .35) + wn * (shift + .14));
          float sinTH1 = sqrt(max(.0001, 1. - dot(T1,Hhair)*dot(T1,Hhair)));
          float sinTH2 = sqrt(max(.0001, 1. - dot(T2,Hhair)*dot(T2,Hhair)));
          float specPrimary = pow(sinTH1, 42.) * .25 * (.52+.48*strand);
          float specSecondary = pow(sinTH2, 16.) * .26;
          float rootDepth = smoothstep(.18, .92, nr.b);
          c *= (.66 + .28 * strand + .14 * strandFine) * (.72 + .28 * rootDepth);
          glow += (vec3(.94, .96, 1.0) * specPrimary * 1.35 + (c * 1.55 + vec3(.16, .20, .26)) * specSecondary) * (.48 + .58 * key) * fibre;
          // Dual-tone cinematic hair rim: warm sun gold on sunlit edge + cool mist silver on shadow edge!
          float sunSide = clamp(dot(wn, uSun) * 0.5 + 0.5, 0.0, 1.0);
          vec3 hairRimCol = mix(vec3(0.42, 0.58, 0.78), vec3(1.0, 0.88, 0.62), sunSide);
          glow += hairRimCol * (0.36 * rim + 0.10 * key) * fibre;
          // Immortal Hair Tip Luster (Nguyên Anh lvl 3 -> Đại Thừa lvl 6) + Elder Silver Frost (uAge > 2)
          float hairAsc = smoothstep(2.2, 6.0, uRealm);
          float elderFrost = clamp(uAge - 2.0, 0.0, 1.0);
          float tipGrad = smoothstep(1.52, 0.95, vF.y);
          c = mix(c, vec3(0.76, 0.79, 0.84), elderFrost * (0.58 + 0.28 * strand));
          c = mix(c, mix(c, vec3(0.84, 0.88, 0.94), 0.36) + uRealmCol * 0.16, hairAsc * tipGrad * 0.58);
          glow += uRealmCol * rim * (0.14 + 0.34 * hairAsc) * fibre;
        }else if(m>2.5&&m<3.5){
          // Hand-Forged Antique Gold / Bronze / Jade Armor — hammered patina + dark engraved recesses + dual-lobe GGX gleam
          if (uDyeMode > 0.5) {
            float mLum = clamp(dot(c, vec3(0.299, 0.587, 0.114)) * 1.45, 0.18, 1.35);
            c = mix(c, uDyeTrim * mLum, 0.72);
          }
          float engrave = 0.5 + 0.5 * sin(vT.x * 64.0 + sin(vT.y * 42.0) * 2.5) * cos(vT.y * 58.0);
          float hammer = 0.5 + 0.5 * sin(vT.x * 160.0 + sin(vT.y * 120.0) * 2.2) * cos(vT.y * 150.0);
          float patina = smoothstep(0.18, 0.72, engrave * 0.65 + nr.b * 0.55);
          vec3 Hmet = normalize(uSun - vv);
          float ndh = max(0.0, dot(wn, Hmet));
          float ggxSharp = pow(ndh, 58.0) * (0.65 + 0.35 * hammer);
          float ggxBroad = pow(ndh, 14.0) * 0.38;
          // Deepen tarnished recesses so gold armor reads like museum-grade forged metalwork, NOT smooth yellow plastic!
          c = mix(c * vec3(0.32, 0.26, 0.20), c * (0.78 + 0.34 * hammer), patina);
          glow += mix(c * 0.85, vec3(1.0, 0.86, 0.54), 0.55) * (ggxSharp * 1.15 + ggxBroad * 0.55 + rim * 0.28) * patina * fibre;
          glow += uRealmCol * (0.08 + 0.42 * smoothstep(1.0, 6.0, uRealm)) * (rim * 0.65 + ggxSharp * 0.45);
        }else{
          // Tactile Woven Imperial Silk & Jacquard Brocade — visible raw-silk slub, damask relief, dark embroidery seam & velvet sheen
          if (uDyeMode > 0.5) {
            float rLum = clamp(dot(c, vec3(0.299, 0.587, 0.114)), 0.04, 1.0);
            vec3 dyedMain = uDyeMain * (0.28 + 1.18 * pow(rLum, 0.85));
            vec3 dyedTrim = uDyeTrim * (0.42 + 1.05 * pow(rLum, 0.82));
            c = mix(dyedMain, dyedTrim, smoothstep(0.18, 0.72, trim));
          }
          float slub = 0.5 + 0.5 * sin(155.0 * vT.x + 4.0 * nr.r) * sin(185.0 * vT.y + 4.0 * nr.g);
          float fineTwill = 0.5 + 0.5 * sin(360.0 * (vT.x + vT.y * 0.65) + 2.5 * nr.r);
          float brocPattern = smoothstep(0.38, 0.78, 0.5 + 0.5 * sin(vT.x * 48.0 + sin(vT.y * 36.0) * 1.9) * cos(vT.y * 44.0 + cos(vT.x * 32.0) * 1.7));
          float charlie = pow(max(0.0, 1.0 - abs(dot(wn, vv))), 1.95);
          float seamAO = 1.0 - smoothstep(0.02, 0.16, trim) * (1.0 - smoothstep(0.16, 0.36, trim)) * 0.34;
          float weave = 1.-smoothstep(.004,.021,length(fwidth(vT)));
          fineTwill = mix(.5,fineTwill,weave);
          slub=mix(.5,slub,weave);
          float bullion = 0.84 + 0.31 * weave * sin((vT.x + vT.y) * 260.0) * trim;
          // Crisp imperial silk fold contrast + woven jacquard damask + sparkling gold bullion embroidery!
          c *= (0.74 + 0.30 * slub + 0.12 * fineTwill) * (0.86 + 0.24 * brocPattern) * seamAO;
          c = mix(c, c * bullion, trim * 0.72);
          float realmNorm = clamp(uRealm / 6.0, 0.0, 1.0);
          float embAwaken = smoothstep(0.6, 5.0, uRealm);
          float veinFlow = pow(max(0.0, sin(vT.y * 46.0 - uDrench.z * 1.8 + sin(vT.x * 28.0) * 1.6)), 8.0);
          float hemGlow = trim * (0.36 + 0.92 * embAwaken) * bullion;
          float celestialVeins = veinFlow * smoothstep(2.0, 6.0, uRealm) * (0.25 + 0.75 * charlie);
          vec3 Hsilk = normalize(uSun - vv);
          float yarn = dot(tanS,Hsilk);
          float silkSpec = (.42+.58*exp(-yarn*yarn*12.)) * pow(max(0.0, dot(wn, Hsilk)), mix(16.0, 42.0, trim)) * (0.18 + 0.54 * brocPattern + 0.85 * trim);
          float clothSun = clamp(dot(wn, uSun) * 0.5 + 0.5, 0.0, 1.0);
          vec3 cineRim = mix(vec3(0.46, 0.62, 0.82), vec3(1.0, 0.88, 0.60), clothSun) * rim * (0.22 + 0.18 * trim);
          glow += mix(c * 0.58 + vec3(.06,.05,.07), vec3(1.0,.80,.38), trim * 0.88) * (0.05 + 0.18 * charlie * (0.7 + 0.5 * brocPattern) + 0.10 * key + silkSpec*.62) * fibre + cineRim * fibre;
          glow += uRealmCol * (charlie * (0.10 + realmNorm * 0.55) + hemGlow * 0.28 + celestialVeins * 0.62) * fibre;
        }
      }
      if(uDrench.x+uDrench.y>0. && m>0.5 && m<4.5){
        float front=mix(uDrench.x,uDrench.y,spec)*1.32-.16;
        float h=1.-clamp(vF.y/1.76,.0,1.);
        float wet=smoothstep(h-.12,h+.12,front+.07*(nr.g-.5));
        float drip=sin(vT.x*379.+nr.g*3.)*.5+.5;
        float track=pow(drip,7.)*pow(.5+.5*sin(vF.y*29.+uDrench.z*${(2*Math.PI/SURFACE.runoff).toFixed(5)}+drip*7.),4.);
        c*=1.-wet*mix(.30,.058,spec);
        glow+=wet*vec3(.48,.61,.71)*(.094+.24*spec+.32*track)*pow(max(.0,dot(rv,uSun)),mix(23.,65.,spec));
        glow+=wet*track*vec3(.018,.027,.039);
      }
      diffuseColor.rgb = c; ao = mix(0.38, 1.0, nr.b)*(0.86+0.14*wn.y);
      glow += c*spec*(mix(uHorizon, uZenith, clamp(rv.y, 0.0, 1.0))*0.55 + uSunCol*2.2*pow(max(dot(rv, uSun), 0.0), 26.0))*nr.b;
      ${studio ? '' : 'ao *= texture2D(tNormal, mapUv(vW.xz)).b;'}
      glow += (c + 0.006)*(uHorizon*0.7 + uZenith*0.3)*(0.12 + 0.22*uNight)*ao;      // a little sky on the figure, so it reads against the light`;

/** The same surface without the open-air haze, for the studio page. */
function plainMaterial({ key, varyings, vertPars, vert, fragPars, surf, uniforms, self, ...params }) {
  const m = new THREE.MeshLambertMaterial(params);
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, uniforms); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;\n${varyings}\n${vertPars}`).replace('#include <begin_vertex>', `vec3 transformed = position;\n${vert}\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform vec3 uEye, uSun, uSunCol, uHorizon, uZenith; uniform float uNight;\n${varyings}\n${fragPars}`)
      .replace('#include <normal_fragment_maps>', `vec3 wn = vec3(0.0, 1.0, 0.0); float ao = 1.0; vec3 glow = vec3(0.0);\n${surf}\nnormal = normalize((viewMatrix * vec4(wn, 0.0)).xyz);`).replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse *= ao; totalEmissiveRadiance += glow;');
  };
  m.customProgramCacheKey = () => key; return m;
}

const FEMALE_IDS = new Set(['hy3d-tien-de-nu', 'hy3d-female', 'bach-huyet-nu', 'hoa-than-nu', 'cuu-vi-yeu-co', 'u-minh-nu', 'thuy-vu', 'thuy', 'hoa', 'hinh-nhan', 'thoi-mien']);
/** Build the figure. data comes from fetchPerson. */
export function makePerson(data, { fine = true, studio = false } = {}) {
  if (data.isHy3d) {
    const root = new THREE.Group();
    root.name = `hy3d-${data.id}`;
    const clone = data.gltfScene;
    const isModular = data.id.startsWith('modular-');
    const rigBones = new Map();
    const bindQuats = new Map();
    const bindParentWorldQ = new Map();
    const bindParentWorldInvQ = new Map();
    const bindPos = new Map();
    const _tmpQ = new THREE.Quaternion();
    const dyeSilkMats = [];
    const dyeTrimMats = [];
    const mats = [];
    const uClothTime = { value: 0 };
    // x = wind speed (m/s), y = forward run speed (m/s), z = damped spin inertia (rad/s)
    const uClothWind = { value: new THREE.Vector3(1.4, 0, 0) };
    const uClothHeight = { value: data.id === 'hy3d-huyen-ton' ? 1.80 : data.id === 'hy3d-han-lap' ? 1.76 : data.id === 'hy3d-tien-de-nu' ? 1.68 : data.id === 'hy3d-female' ? 1.66 : 1.74 };

    const clothVertexInject = (shader) => {
      shader.uniforms.uClothTime = uClothTime;
      shader.uniforms.uClothWind = uClothWind;
      shader.uniforms.uClothHeight = uClothHeight;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
uniform float uClothTime;
uniform vec3 uClothWind;
uniform float uClothHeight;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
{
  float hN = clamp(position.y / max(uClothHeight, 1.0), 0.0, 1.0);
  float lat = abs(position.x);
  float wind = clamp(uClothWind.x, 0.0, 10.0);
  float spd  = clamp(uClothWind.y, 0.0, 8.0);
  float spin = clamp(uClothWind.z, -8.0, 8.0);
  float energy = 0.22 + wind * 0.14 + spd * 0.22 + abs(spin) * 0.26;
  float freq = 3.2 + wind * 0.55 + spd * 0.85;
  float tC = uClothTime;

  // 1. Wide hanging silk sleeves (strictly outside torso |x| > 0.22, looser toward bottom cuffs)
  float sleeveW = smoothstep(0.20, 0.44, lat) * smoothstep(0.84, 0.64, hN) * smoothstep(0.12, 0.30, hN);
  float cuffLoose = 0.35 + 0.65 * smoothstep(0.72, 0.26, hN);
  sleeveW *= cuffLoose;

  // 2. Lower hanfu robe hem / skirt train (locked to 0 at boot soles y < 0.04 so feet never float!)
  float hemW = smoothstep(0.56, 0.09, hN) * smoothstep(0.035, 0.15, position.y);
  // Subtle flare bias on outer robe edges
  float skirtEdge = 0.55 + 0.45 * smoothstep(0.08, 0.34, length(position.xz));
  hemW *= skirtEdge;

  // 3. Long flowing back hair (strictly behind head z < -0.035, NEVER touches face or crown!)
  float hairW = smoothstep(-0.035, -0.095, position.z) * smoothstep(0.89, 0.78, hN) * smoothstep(0.42, 0.64, hN);

  // Multi-octave traveling silk waves
  float w1 = sin(position.y * 9.5 - tC * freq + lat * 5.5 + position.z * 4.0);
  float w2 = cos(position.y * 18.0 - tC * (freq * 1.55) - position.x * 8.0);
  float w3 = sin(position.x * 11.0 + position.z * 9.0 - tC * (freq * 0.85));
  float ripple = w1 * 0.62 + w2 * 0.28 + w3 * 0.20;

  // Sleeve billowing: flutters laterally & trails backward with wind/sprint, lifts softly
  if (sleeveW > 0.001) {
    float trail = (wind * 0.011 + spd * 0.024);
    transformed.z -= sleeveW * (trail + max(0.0, ripple) * 0.024 * energy);
    transformed.x += sleeveW * (ripple * 0.022 * energy + sign(position.x) * (abs(spin) * 0.014 + wind * 0.004));
    transformed.y += sleeveW * (0.010 * energy * (0.5 + 0.5 * w1) + trail * 0.35);
    // Tangential whip during spin
    transformed.z += sleeveW * (-position.x * spin * 0.042);
    transformed.x += sleeveW * (position.z * spin * 0.028);
  }

  // Lower robe skirt / train: traveling silk ripple + wind stream + centrifugal spin flare
  // Never push front apron panel backward into lifting knees!
  if (hemW > 0.001) {
    vec2 rad = normalize(position.xz + vec2(1e-4, 1e-4));
    float flare = abs(spin) * 0.018 + wind * 0.0045 + spd * 0.012;
    transformed.xz += rad * (hemW * (flare + ripple * 0.014 * energy));
    float backBias = smoothstep(0.06, -0.06, position.z);
    transformed.z -= hemW * (wind * 0.009 + spd * 0.022) * backBias;
    transformed.z += hemW * (spd * 0.014) * (1.0 - backBias);
    transformed.y += hemW * (0.006 * energy * (0.5 + 0.5 * w2) + flare * 0.25);
    // Centrifugal lag whip around Y axis
    transformed.x += hemW * (position.z * spin * 0.045);
    transformed.z += hemW * (-position.x * spin * 0.045);
  }

  // Long back hair streaming with wind & turn inertia
  if (hairW > 0.001) {
    float hWave = sin(position.y * 14.0 - tC * (freq * 1.25) + position.x * 7.0);
    transformed.z -= hairW * (wind * 0.012 + spd * 0.026 + (0.5 + 0.5 * hWave) * 0.016 * energy);
    transformed.x += hairW * (hWave * 0.018 * energy - spin * 0.022);
    transformed.y += hairW * (wind * 0.004 + spd * 0.009);
  }

  // Never let cloth clip below the floor plane
  if (position.y > 0.004) transformed.y = max(transformed.y, 0.004);
}`
        );
    };

    clone.updateMatrixWorld(true);
    clone.traverse((o) => {
      if (!o.isBone) return;
      rigBones.set(o.name, o);
      bindQuats.set(o.name, o.quaternion.clone());
      bindPos.set(o.name, o.position.clone());
      const pw = new THREE.Quaternion();
      if (o.parent) o.parent.getWorldQuaternion(pw);
      bindParentWorldQ.set(o.name, pw);
      bindParentWorldInvQ.set(o.name, pw.clone().invert());
    });
    const hasRig = rigBones.size > 0;
    clone.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true;
      o.receiveShadow = true;
      o.frustumCulled = false;
      const src = o.material;
      if (src) {
        const m = src.clone();
        const isBaseBody = isModular && !o.name.startsWith('Costume_');
        const isFlowCloth = !isModular || o.name.startsWith('Costume_Skirt_') || o.name.startsWith('Costume_Sleeve_') || o.name === 'Costume_Sash' || o.name === 'Costume_Hair';
        if (m.map) {
          m.map.colorSpace = THREE.SRGBColorSpace;
          m.map.anisotropy = 4;
          m.emissive = new THREE.Color('#fffaf2');
          m.emissiveMap = m.map;
          m.emissiveIntensity = isBaseBody ? 0.16 : 0.08;
        }
        if (!isModular) {
          m.roughness = 0.56;
          m.metalness = 0.0;
        }
        m.side = THREE.DoubleSide;
        if (isFlowCloth) {
          m.onBeforeCompile = clothVertexInject;
          m.customProgramCacheKey = () => (isModular ? 'modular-cloth-v1' : 'hy3d-cloth-v1');
        }
        if (isModular) {
          if (o.name.startsWith('Costume_Robe') || o.name.startsWith('Costume_Skirt') || o.name.startsWith('Costume_Sleeve')) dyeSilkMats.push({ mat: m, orig: m.color.clone() });
          if (o.name === 'Costume_Pauldrons' || o.name === 'Costume_Lapel' || o.name === 'Costume_Crown' || o.name === 'Costume_Belt_Buckle') dyeTrimMats.push({ mat: m, orig: m.color.clone() });
        }
        o.material = m;
        mats.push(m);
      }
    });
    root.add(clone);
    const uBones = { value: Array.from({ length: N }, () => new THREE.Matrix4()) };
    const uDrench = { value: new THREE.Vector3() };
    const dummyC = document.createElement('canvas'); dummyC.width = dummyC.height = 64;
    const dummyCtx = dummyC.getContext('2d'); dummyCtx.fillStyle = '#f0d8c8'; dummyCtx.fillRect(0, 0, 64, 64);
    const dummyTex = new THREE.CanvasTexture(dummyC);
    const uniforms = { uBones, uDrench, uFold: { value: 0 }, uGender: { value: FEMALE_IDS.has(data.id) ? -1.0 : 1.0 }, uAge: { value: 1.0 }, uRealm: { value: 6 }, tFace: { value: dummyTex }, uFaceOn: { value: 1 }, uSkin: { value: new THREE.Color(1, 1, 1) } };
    const world = BONES.map(() => new THREE.Matrix4()), one = new THREE.Vector3(1, 1, 1), at = new THREE.Vector3(), L = new THREE.Matrix4(), un = BONES.map(([, , p]) => new THREE.Matrix4().makeTranslation(-p[0], -p[1], -p[2]));
    const _pos = new THREE.Vector3(), _quat = new THREE.Quaternion(), _scl = new THREE.Vector3(), _euler = new THREE.Euler(0, 0, 0, 'YXZ');
    let prevX = null, prevZ = null, prevYaw = null, prevT = null;
    let smoothSpd = 0, smoothSpin = 0, spinVel = 0, smoothWind = 1.4;

    function apply(pose) {
      BONES.forEach(([, parent, p], i) => {
        const o = parent < 0 ? [0, 0, 0] : BONES[parent][2]; at.set(p[0] - o[0], p[1] - o[1], p[2] - o[2]); if (parent < 0) { at.y += pose.lift; at.z += pose.shift ?? 0; }
        L.compose(at, pose.turn[i], one); world[i].multiplyMatrices(parent < 0 ? pose.root : world[parent], L); uBones.value[i].multiplyMatrices(world[i], un[i]);
      });
      pose.root.decompose(_pos, _quat, _scl);
      _euler.setFromQuaternion(_quat, 'YXZ');
      const t = uDrench.value.z || 0;
      const dt = prevT !== null ? Math.max(0.004, Math.min(0.1, t - prevT)) : 0.016;
      if (prevX !== null) {
        const instSpd = Math.hypot(_pos.x - prevX, _pos.z - prevZ) / dt;
        let dyaw = _euler.y - prevYaw;
        while (dyaw > Math.PI) dyaw -= Math.PI * 2;
        while (dyaw < -Math.PI) dyaw += Math.PI * 2;
        const instSpin = Math.max(-9, Math.min(9, dyaw / dt));
        smoothSpd += (Math.min(8, instSpd) - smoothSpd) * Math.min(1, dt * 8.5);
        // Under-damped spring on spin inertia so sleeves/skirt whip and settle gracefully!
        spinVel += (instSpin - smoothSpin) * 28.0 * dt - spinVel * 6.2 * dt;
        smoothSpin += spinVel * dt;
      }
      prevX = _pos.x; prevZ = _pos.z; prevYaw = _euler.y; prevT = t;

      uClothTime.value = t;
      uClothWind.value.set(smoothWind, smoothSpd, smoothSpin);

      root.position.set(_pos.x, _pos.y + (hasRig ? 0 : (pose.lift || 0) * 0.65), _pos.z);
      root.quaternion.copy(_quat);
      if (hasRig) {
        // Drive REAL 17-bone SkinnedMesh skeleton with exact parent-bind-world conjugation!
        // Dampen extreme arm/thigh swings slightly (0.42 on A-pose wide-sleeve arms, 0.55 on floor-length robe legs) so silk robes never tear!
        const _idQ = new THREE.Quaternion();
        BONES.forEach(([bname, parent], i) => {
          const bone = rigBones.get(bname);
          const bq = bindQuats.get(bname);
          const pInv = bindParentWorldInvQ.get(bname);
          const pW = bindParentWorldQ.get(bname);
          if (!bone || !bq || !pInv || !pW) return;
          const damp = (bname.startsWith('arm') || bname.startsWith('fore')) ? 0.36
            : (bname.startsWith('thigh') || bname.startsWith('shin')) ? 0.52
            : (bname === 'head' || bname === 'chest' || bname === 'spine') ? 0.85 : 0.70;
          const turnQ = _idQ.identity().slerp(pose.turn[i], damp);
          _tmpQ.copy(pInv).multiply(turnQ).multiply(pW);
          bone.quaternion.copy(_tmpQ).multiply(bq);
          if (parent < 0) {
            const bp = bindPos.get(bname);
            if (bp) bone.position.set(bp.x, bp.y + (pose.lift || 0) * 0.65, bp.z + (pose.shift || 0) * 0.65);
          }
        });
        clone.position.y = Math.sin(t * 2.1) * 0.006;
        clone.rotation.x = Math.min(0.10, smoothSpd * 0.018);
        clone.rotation.z = -Math.max(-0.07, Math.min(0.07, smoothSpin * 0.014));
      } else {
        // Living breath + aerodynamic sprint lean + subtle stride sway
        const strideBob = smoothSpd > 0.25 ? Math.abs(Math.sin(t * (5.2 + smoothSpd * 0.6))) * Math.min(0.032, smoothSpd * 0.008) : 0;
        clone.position.y = Math.sin(t * 2.1) * 0.008 + strideBob;
        clone.rotation.x = Math.min(0.14, smoothSpd * 0.024);
        clone.rotation.z = Math.sin(t * 1.1) * 0.010 - Math.max(-0.10, Math.min(0.10, smoothSpin * 0.018));
      }
    }
    const soft = {
      reset() { prevX = prevZ = prevYaw = prevT = null; smoothSpd = smoothSpin = spinVel = 0; },
      advance(n, t, opts) {
        const targetBlow = opts?.blow ?? 1.4;
        smoothWind += (targetBlow - smoothWind) * 0.14;
        if (typeof t === 'number') uClothTime.value = t;
        uClothWind.value.x = smoothWind;
      },
    };
    const face = makeFace({ value: new THREE.Vector4() }, { value: new THREE.Vector4() }, { value: new THREE.Vector4() }, 1);
    return {
      id: data.id,
      head: data.head,
      mesh: root,
      apply,
      world,
      soft,
      face,
      wear() {},
      setRealm() {},
      setBodyProfile() {},
      setOutfitDye(dyeId) {
        if (!isModular) return;
        const d = OUTFIT_DYE_MAP[dyeId] || OUTFIT_DYE_MAP.original;
        if (d.mode < 0.5) {
          dyeSilkMats.forEach(({ mat, orig }) => mat.color.copy(orig));
          dyeTrimMats.forEach(({ mat, orig }) => mat.color.copy(orig));
        } else {
          dyeSilkMats.forEach(({ mat }) => mat.color.set(d.main));
          dyeTrimMats.forEach(({ mat }) => mat.color.set(d.trim));
        }
      },
      uniforms,
      light() {},
      drop() {
        root.removeFromParent();
        mats.forEach((m) => m.dispose());
      },
    };
  }
  const { head, geo } = data, f = head.face, V4 = (...a) => ({ value: new THREE.Vector4(...a) }), uBones = { value: Array.from({ length: N }, () => new THREE.Matrix4()) }, uSoft = { value: Array.from({ length: SOFT }, () => new THREE.Vector4()) }, uFold = { value: 0 }, uGender = { value: FEMALE_IDS.has(data.id) ? -1.0 : 1.0 };
  const uniforms = { uBones, uSoft, uFold, uGender, uAge: { value: 1.0 }, uRealm: { value: 0 }, uRealmCol: { value: new THREE.Color('#e2bd58') }, uDyeMode: { value: 0 }, uDyeMain: { value: new THREE.Color('#ffffff') }, uDyeTrim: { value: new THREE.Color('#ffffff') }, tCol: { value: data.col }, tNor: { value: data.nor }, tFace: { value: data.face }, uPlane: V4(head.plane[0], head.plane[1], 0.46, 0), uFEye: V4(f.eye[0], f.eye[1], f.half[0], f.half[1]), uMouth: V4(f.mouth[0], f.mouth[1], f.brow[1], f.half[2]), uExA: V4(), uExB: V4(), uExC: V4(), uMorphA: V4(), uMorphB: V4(), uSkin: { value: new THREE.Color(1, 1, 1) }, uFaceOn: { value: 1 } };
  uniforms.uDrench={value:new THREE.Vector3()};
  const varyings = 'varying vec3 vN; varying vec4 vF; varying vec2 vT; varying float vM;', make = studio ? plainMaterial : litMaterial;
  const material = make({ key: studio ? 'person-studio' : 'person', self: true, side: THREE.DoubleSide, uniforms, varyings, vertPars: VERT_PARS, vert: `${VERT} vec3 sn = mat > 4.5 ? normalize(mix(normal, normalize((alt.xyz-vec3(0.0,1.612,-0.045))*vec3(1.0,0.75,1.0)), 0.52*smoothstep(0.02,0.06,alt.z))) : normal; vN = mix(mat3(bm)*sn, mat3(uBones[0])*altN, fd); vF = vec4(alt.xyz, normal.z); vT = uv; vM = mat;`, fragPars: FACE_PARS, surf: SURF(studio) });
  const best = fine ? geo.full : geo.lite, mesh = new THREE.Mesh(best, material); mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true; mesh.customDepthMaterial = shadowMaterial({ key: 'person-shadow', vertPars: VERT_PARS, vert: VERT, uniforms });
  const world = BONES.map(() => new THREE.Matrix4()), one = new THREE.Vector3(1, 1, 1), at = new THREE.Vector3(), L = new THREE.Matrix4(), un = BONES.map(([, , p]) => new THREE.Matrix4().makeTranslation(-p[0], -p[1], -p[2]));
  const soft = makeSoft(head.soft, uBones.value, uSoft), face = makeFace(uniforms.uExA, uniforms.uExB, uniforms.uExC, data.id.length * 7 + data.id.charCodeAt(1)), own = { face: data.face, eye: uniforms.uFEye.value.clone(), mouth: uniforms.uMouth.value.clone() };
  function apply(pose) {
    BONES.forEach(([, parent, p], i) => {
      const o = parent < 0 ? [0, 0, 0] : BONES[parent][2]; at.set(p[0] - o[0], p[1] - o[1], p[2] - o[2]); if (parent < 0) { at.y += pose.lift; at.z += pose.shift ?? 0; }
      L.compose(at, pose.turn[i], one); world[i].multiplyMatrices(parent < 0 ? pose.root : world[parent], L); uBones.value[i].multiplyMatrices(world[i], un[i]);
    });
    uFold.value = pose.fold;
  }
  /** Wear another face: { texture, skin: [r, g, b] gains, eye: [x, y, half width, height], low: depth of the lower lid, mouth: [y, half width, brow height, slant of the eyes] }. null takes it off. */
  function wear(w) {
    uniforms.tFace.value = w?.texture ?? own.face; uniforms.uSkin.value.setRGB(...(w?.skin ?? [1, 1, 1])); uniforms.uPlane.value.z = w?.low ?? 0.46; uniforms.uFEye.value.copy(own.eye); uniforms.uMouth.value.copy(own.mouth);
    if (w?.eye) uniforms.uFEye.value.set(...w.eye); if (w?.mouth) uniforms.uMouth.value.set(...w.mouth);
    if (w?.morphA) uniforms.uMorphA.value.set(...w.morphA); else uniforms.uMorphA.value.set(0, 0, 0, 0);
    if (w?.morphB) uniforms.uMorphB.value.set(...w.morphB); else uniforms.uMorphB.value.set(0, 0, 0, 0);
  }
  const baseGender = FEMALE_IDS.has(data.id) ? -1.0 : 1.0;
  function setRealm(level, colorHex) {
    uniforms.uRealm.value = Math.max(0, Math.min(6, Number(level) || 0));
    if (colorHex) uniforms.uRealmCol.value.set(colorHex);
  }
  function setBodyProfile({ age = 1, gender = 'auto' } = {}) {
    uniforms.uAge.value = Math.max(0, Math.min(3, Number(age) ?? 1));
    uniforms.uGender.value = gender === 'nam' ? 1.0 : gender === 'nu' ? -1.0 : baseGender;
  }
  function setOutfitDye(dyeId) {
    const d = OUTFIT_DYE_MAP[dyeId] || OUTFIT_DYE_MAP.original;
    uniforms.uDyeMode.value = d.mode;
    uniforms.uDyeMain.value.set(d.main);
    uniforms.uDyeTrim.value.set(d.trim);
  }
  return { id: data.id, head, mesh, apply, world, soft, face, wear, setRealm, setBodyProfile, setOutfitDye, uniforms, light(on) { mesh.geometry = on ? geo.lite : best; }, drop() { mesh.removeFromParent(); material.dispose(); mesh.customDepthMaterial.dispose(); Object.values(geo).forEach((g) => g.dispose()); [data.col, data.nor, data.face].forEach((x) => x.dispose()); } };
}
