// Where Winds Meet / Donghua 3D Face Presets + Automatic 3D Bone-Structure Morph Extractor.
// Includes real 3D CG portrait preset (/faces/ma-ton.jpg) + 4 clean Donghua jewel-eye presets
// and automatic 3D skull/jaw/cheek/nose/lip morph extraction from any 29-point photo scan!

export const FACE_PRESETS = [
  {
    id: 'ma-ton',
    name: 'Ma Tôn Huyết Ảnh',
    fem: false,
    skin: '#ecd8ce',
    blush: 'rgba(176, 98, 102, 0.10)',
    shadow: 'rgba(118, 78, 86, 0.36)',
    eyeShadow: 'rgba(136, 48, 58, 0.36)',
    irisOuter: '#1c0608',
    irisInner: '#9e1e22',
    irisGold: '#e85238',
    brow: '#141216',
    lipOuter: '#ad6262',
    lipInner: '#782e36',
    mark: '#c92822',
    markType: 'sigil',
    eyeScale: 0.88,
    morphA: [0.10, -0.06, 0.18, -0.10],
    morphB: [0.36, 0.10, 0.28, 0.18],
  },
  {
    id: 'tien-tu',
    name: 'Tiên Tử Thanh Lãnh',
    fem: true,
    skin: '#f4dfd4',
    blush: 'rgba(228, 138, 134, 0.24)',
    shadow: 'rgba(154, 108, 102, 0.28)',
    eyeShadow: 'rgba(182, 114, 120, 0.32)',
    irisOuter: '#141e32',
    irisInner: '#4c76a4',
    irisGold: '#a8d4ee',
    brow: '#282222',
    lipOuter: '#d47c80',
    lipInner: '#a83e48',
    mark: '#cc3a34',
    markType: 'lotus',
    eyeScale: 0.92,
    morphA: [-0.26, -0.14, 0.12, -0.22],
    morphB: [0.22, 0.14, -0.10, 0.26],
  },
  {
    id: 'ho-my',
    name: 'Tuyệt Sắc Hồ Mỵ',
    fem: true,
    skin: '#f6ddd0',
    blush: 'rgba(232, 126, 114, 0.28)',
    shadow: 'rgba(160, 106, 94, 0.26)',
    eyeShadow: 'rgba(202, 92, 82, 0.36)',
    irisOuter: '#28160e',
    irisInner: '#985c2e',
    irisGold: '#e8ae58',
    brow: '#2c1e1c',
    lipOuter: '#dc6266',
    lipInner: '#a62632',
    mark: '#d84034',
    markType: 'petal',
    eyeScale: 0.94,
    morphA: [-0.30, -0.12, 0.18, -0.24],
    morphB: [0.26, 0.24, -0.08, 0.28],
  },
  {
    id: 'bach-lien',
    name: 'Bạch Liên Thần Nữ',
    fem: true,
    skin: '#f7e5dc',
    blush: 'rgba(236, 146, 146, 0.22)',
    shadow: 'rgba(156, 114, 112, 0.24)',
    eyeShadow: 'rgba(168, 120, 142, 0.28)',
    irisOuter: '#1c1830',
    irisInner: '#685ca6',
    irisGold: '#c6bce8',
    brow: '#2c262a',
    lipOuter: '#d87886',
    lipInner: '#b03c52',
    mark: '#e28898',
    markType: 'lotus',
    eyeScale: 0.92,
    morphA: [-0.28, -0.16, 0.10, -0.24],
    morphB: [0.20, 0.16, -0.12, 0.28],
  },
  {
    id: 'kiem-tien',
    name: 'Kiếm Tiên Lãnh Ngạo',
    fem: false,
    skin: '#ead0be',
    blush: 'rgba(190, 122, 106, 0.10)',
    shadow: 'rgba(132, 92, 78, 0.34)',
    eyeShadow: 'rgba(98, 72, 66, 0.24)',
    irisOuter: '#12151e',
    irisInner: '#3c4f68',
    irisGold: '#8aa4c2',
    brow: '#1c1a1c',
    lipOuter: '#be7e74',
    lipInner: '#8c4c44',
    mark: null,
    markType: 'none',
    eyeScale: 0.88,
    morphA: [0.18, -0.04, 0.16, -0.06],
    morphB: [0.36, 0.08, 0.28, 0.10],
  },
  {
    id: 'de-ton',
    name: 'Đế Tôn Tuấn Mỹ',
    fem: false,
    skin: '#f0d8c8',
    blush: 'rgba(198, 128, 110, 0.12)',
    shadow: 'rgba(138, 96, 80, 0.32)',
    eyeShadow: 'rgba(116, 84, 68, 0.24)',
    irisOuter: '#2a1c0c',
    irisInner: '#aa7c2c',
    irisGold: '#f4d272',
    brow: '#26201c',
    lipOuter: '#c27e72',
    lipInner: '#904e46',
    mark: '#dfb04c',
    markType: 'sigil',
    eyeScale: 0.88,
    morphA: [0.22, -0.02, 0.20, 0.0],
    morphB: [0.40, 0.10, 0.30, 0.06],
  },
];

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/**
 * Where Winds Meet Smart 3D Bone-Morph Extractor:
 * Computes 3D head mesh deformations (jaw, chin, cheekbones, nose, lips, brow) directly from 29 detected photo landmarks!
 */
export function computeBoneMorphs(S, base) {
  if (!S || !base || !S.eyeInL || !S.eyeOutR || !S.chin || !S.lipMid) {
    return { morphA: [0, 0, 0, 0], morphB: [0, 0, 0, 0] };
  }
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const sEyeSpan = Math.max(1, dist(S.eyeOutL, S.eyeOutR));
  const bEyeSpan = Math.max(1e-4, dist(base.eyeOutL, base.eyeOutR));

  const sJaw = dist(S.jawL, S.jawR) / sEyeSpan;
  const bJaw = dist(base.jawL, base.jawR) / bEyeSpan;
  const jawWidth = clamp((sJaw - bJaw) * 3.4, -0.85, 0.85);

  const sChin = Math.abs(S.chin[1] - S.lipMid[1]) / sEyeSpan;
  const bChin = Math.abs(base.chin[1] - base.lipMid[1]) / bEyeSpan;
  const chinHeight = clamp((sChin - bChin) * 4.0, -0.8, 0.85);

  const sCheek = dist(S.cheekL, S.cheekR) / sEyeSpan;
  const bCheek = dist(base.cheekL, base.cheekR) / bEyeSpan;
  const cheekFull = clamp((sCheek - bCheek) * 3.2, -0.75, 0.85);

  const sNose = dist(S.nostrilL, S.nostrilR) / sEyeSpan;
  const bNose = dist(base.nostrilL, base.nostrilR) / bEyeSpan;
  const noseWidth = clamp((sNose - bNose) * 4.8, -0.75, 0.85);

  const sLipH = Math.abs(S.lipLow[1] - S.lipTop[1]) / sEyeSpan;
  const bLipH = Math.abs(base.lipLow[1] - base.lipTop[1]) / bEyeSpan;
  const lipFull = clamp((sLipH - bLipH) * 5.2, -0.65, 0.90);

  const sNoseLen = Math.abs(S.noseLow[1] - S.bridge[1]) / sEyeSpan;
  const bNoseLen = Math.abs(base.noseLow[1] - base.bridge[1]) / bEyeSpan;
  const noseBridge = clamp((sNoseLen - bNoseLen) * 3.6 + 0.18, -0.6, 0.85);

  const browDepth = clamp((0.28 - Math.abs(S.browMidR[1] - S.eyeTopR[1]) / sEyeSpan) * 3.5, -0.5, 0.75);
  const faceSlim = clamp(-jawWidth * 0.45, -0.6, 0.6);

  return {
    morphA: [jawWidth, chinHeight, cheekFull, noseWidth],
    morphB: [noseBridge, lipFull, browDepth, faceSlim],
  };
}

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Clean Donghua / Wuthering Waves 1024x1024 Face Painter (zero dark nostril dots, lush feathered brows,
 * luminous jewel phoenix eyes with tapered dark-espresso upper lash wings, and soft bitten-petal lips).
 */
export function renderFacePreset(preset, T, plane, size = 1024) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  const [py, r] = plane;
  const toPx = ([x, y]) => [((x / r) * 0.5 + 0.5) * size, (0.5 - ((y - py) / r) * 0.5) * size];

  // 1. Clean Porcelain-Jade Skin Base + Soft Studio Illumination
  g.fillStyle = preset.skin;
  g.fillRect(0, 0, size, size);

  const cx = size * 0.5;
  const noseTip = toPx(T.noseTip);
  const bridge = toPx(T.bridge);
  const lipMid = toPx(T.lipMid);
  const chin = toPx(T.chin);
  const eyeInL = toPx(T.eyeInL), eyeOutL = toPx(T.eyeOutL), eyeTopL = toPx(T.eyeTopL), eyeLowL = toPx(T.eyeLowL);
  const eyeInR = toPx(T.eyeInR), eyeOutR = toPx(T.eyeOutR), eyeTopR = toPx(T.eyeTopR), eyeLowR = toPx(T.eyeLowR);

  const radFace = g.createRadialGradient(cx, noseTip[1] - size * 0.05, size * 0.16, cx, noseTip[1], size * 0.48);
  radFace.addColorStop(0, 'rgba(255,250,246,0.18)');
  radFace.addColorStop(0.58, 'rgba(255,244,238,0.0)');
  radFace.addColorStop(1, preset.shadow);
  g.fillStyle = radFace;
  g.fillRect(0, 0, size, size);

  // Soft Peach-Rose Cheek Blush
  for (const s of [-1, 1]) {
    const chX = cx + s * size * 0.17;
    const chY = (noseTip[1] + eyeLowR[1]) * 0.5 + size * 0.012;
    const bg = g.createRadialGradient(chX, chY, 0, chX, chY, size * 0.125);
    bg.addColorStop(0, preset.blush);
    bg.addColorStop(1, 'rgba(255,180,170,0)');
    g.fillStyle = bg;
    g.beginPath(); g.arc(chX, chY, size * 0.125, 0, Math.PI * 2); g.fill();
  }

  // Clean Donghua Nose: soft bridge light + ultra-delicate under-tip peach shadow (ZERO dark nostril dots!)
  for (const s of [-1, 1]) {
    const nx = cx + s * size * 0.032;
    const ny = (bridge[1] + noseTip[1]) * 0.5;
    const nh = Math.max(size * 0.055, (noseTip[1] - bridge[1]) * 0.62);
    g.save();
    g.translate(nx, ny);
    g.scale(size * 0.022, nh);
    const ng = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    ng.addColorStop(0, preset.shadow.replace(/[\d.]+\)$/, '0.18)'));
    ng.addColorStop(1, 'rgba(130,85,72,0)');
    g.fillStyle = ng;
    g.beginPath(); g.arc(0, 0, 1, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  const bridgeHi = g.createRadialGradient(cx, noseTip[1] - size * 0.006, 0, cx, (bridge[1] + noseTip[1]) * 0.55, size * 0.055);
  bridgeHi.addColorStop(0, 'rgba(255,253,250,0.42)');
  bridgeHi.addColorStop(1, 'rgba(255,250,245,0)');
  g.fillStyle = bridgeHi;
  g.beginPath(); g.ellipse(cx, (bridge[1] + noseTip[1]) * 0.55, size * 0.011, (noseTip[1] - bridge[1]) * 0.52, 0, 0, Math.PI * 2); g.fill();

  const noseBase = toPx(T.noseLow);
  const nbG = g.createRadialGradient(cx, noseBase[1] + size * 0.004, 0, cx, noseBase[1] + size * 0.004, size * 0.038);
  nbG.addColorStop(0, preset.shadow.replace(/[\d.]+\)$/, '0.26)'));
  nbG.addColorStop(1, 'rgba(120,76,66,0)');
  g.fillStyle = nbG;
  g.beginPath(); g.ellipse(cx, noseBase[1] + size * 0.004, size * 0.038, size * 0.016, 0, 0, Math.PI * 2); g.fill();

  // Subtle chin highlight
  const chinHi = g.createRadialGradient(cx, chin[1] - size * 0.024, 0, cx, chin[1] - size * 0.024, size * 0.052);
  chinHi.addColorStop(0, 'rgba(255,248,242,0.26)');
  chinHi.addColorStop(1, 'rgba(255,248,242,0)');
  g.fillStyle = chinHi;
  g.beginPath(); g.arc(cx, chin[1] - size * 0.024, size * 0.052, 0, Math.PI * 2); g.fill();

  // 2. Luminous Donghua Jewel Phoenix Eyes
  function drawEye(eIn, eOut, eTop, eLow, side) {
    const ecx = (eIn[0] + eOut[0]) * 0.5;
    const ecy = (eIn[1] + eOut[1]) * 0.5;
    const ew = Math.abs(eOut[0] - eIn[0]);
    const eh = Math.abs(eLow[1] - eTop[1]) * preset.eyeScale;

    // Soft outer-corner eyeshadow tint
    const esG = g.createRadialGradient(eOut[0] - side * ew * 0.14, ecy - eh * 0.12, 0, eOut[0] - side * ew * 0.14, ecy, ew * 0.72);
    esG.addColorStop(0, preset.eyeShadow);
    esG.addColorStop(1, 'rgba(180,100,100,0)');
    g.fillStyle = esG;
    g.beginPath(); g.ellipse(eOut[0] - side * ew * 0.14, ecy - eh * 0.08, ew * 0.72, eh * 1.05, 0, 0, Math.PI * 2); g.fill();

    // Almond-Phoenix Eye Opening Clip
    g.save();
    g.beginPath();
    g.moveTo(eIn[0], eIn[1] + eh * 0.05);
    g.quadraticCurveTo(ecx, eTop[1] - eh * 0.28, eOut[0], eOut[1] - eh * 0.06);
    g.quadraticCurveTo(ecx, eLow[1] + eh * 0.22, eIn[0], eIn[1] + eh * 0.05);
    g.closePath();
    g.clip();

    // Luminous Sclera with upper-lid cast shadow
    const scG = g.createLinearGradient(ecx, eTop[1] - eh * 0.2, ecx, eLow[1] + eh * 0.1);
    scG.addColorStop(0, '#c6bcc0');
    scG.addColorStop(0.28, '#f6f2ee');
    scG.addColorStop(1, '#efe8e2');
    g.fillStyle = scG;
    g.fillRect(ecx - ew, ecy - eh * 1.5, ew * 2, eh * 3);

    // Delicate tear duct caruncle
    g.fillStyle = 'rgba(218, 138, 130, 0.72)';
    g.beginPath(); g.arc(eIn[0], eIn[1] + eh * 0.04, ew * 0.09, 0, Math.PI * 2); g.fill();

    // Jewel-Gradient Iris (deep upper shadow -> luminous lower jewel crescent)
    const ir = ew * (preset.fem ? 0.275 : 0.245);
    const ix = ecx - side * ew * 0.015;
    const iy = ecy - eh * 0.02;

    const irG = g.createLinearGradient(ix, iy - ir, ix, iy + ir);
    irG.addColorStop(0, preset.irisOuter);
    irG.addColorStop(0.45, preset.irisInner);
    irG.addColorStop(0.84, preset.irisGold);
    irG.addColorStop(1, preset.irisOuter);
    g.fillStyle = irG;
    g.beginPath(); g.arc(ix, iy, ir, 0, Math.PI * 2); g.fill();

    // Fine radial iris starburst fibers
    g.save();
    g.translate(ix, iy);
    for (let k = 0; k < 44; k++) {
      const a = (k / 44) * Math.PI * 2;
      g.strokeStyle = k % 2 === 0 ? 'rgba(255,250,240,0.18)' : 'rgba(10,12,20,0.22)';
      g.lineWidth = 1.0 + hash(k * 7.3) * 1.1;
      g.beginPath();
      g.moveTo(Math.cos(a) * ir * 0.34, Math.sin(a) * ir * 0.34);
      g.lineTo(Math.cos(a) * ir * 0.94, Math.sin(a) * ir * 0.94);
      g.stroke();
    }
    g.restore();

    // Glowing lower-iris jewel crescent
    const crG = g.createRadialGradient(ix, iy + ir * 0.42, 0, ix, iy + ir * 0.42, ir * 0.62);
    crG.addColorStop(0, preset.irisGold);
    crG.addColorStop(1, 'rgba(255,255,255,0)');
    g.globalAlpha = 0.55;
    g.fillStyle = crG;
    g.beginPath(); g.arc(ix, iy + ir * 0.38, ir * 0.58, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1;

    // Soft dark limbal ring + pupil
    g.strokeStyle = preset.irisOuter;
    g.lineWidth = ir * 0.14;
    g.beginPath(); g.arc(ix, iy, ir * 0.93, 0, Math.PI * 2); g.stroke();

    g.fillStyle = '#09070a';
    g.beginPath(); g.arc(ix, iy - ir * 0.03, ir * 0.36, 0, Math.PI * 2); g.fill();

    // Upper-eyelid shadow gradient over iris
    const lidSh = g.createLinearGradient(ix, eTop[1] - eh * 0.2, ix, ecy + eh * 0.18);
    lidSh.addColorStop(0, 'rgba(12, 8, 16, 0.64)');
    lidSh.addColorStop(0.55, 'rgba(12, 8, 16, 0.18)');
    lidSh.addColorStop(1, 'rgba(12, 8, 16, 0)');
    g.fillStyle = lidSh;
    g.fillRect(ecx - ew, eTop[1] - eh, ew * 2, eh * 1.5);

    // Crisp dual corneal catchlights
    g.fillStyle = 'rgba(255, 254, 252, 0.96)';
    g.beginPath(); g.ellipse(ix - ir * 0.30, iy - ir * 0.28, ir * 0.21, ir * 0.17, -0.35, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255, 250, 244, 0.62)';
    g.beginPath(); g.arc(ix + ir * 0.34, iy + ir * 0.30, ir * 0.10, 0, Math.PI * 2); g.fill();
    g.restore();

    // Lush tapered dark-espresso upper lash line with graceful phoenix wing
    g.fillStyle = '#181010';
    g.beginPath();
    g.moveTo(eIn[0] - side * ew * 0.02, eIn[1] + eh * 0.06);
    g.quadraticCurveTo(ecx, eTop[1] - eh * (preset.fem ? 0.44 : 0.36), eOut[0] + side * ew * (preset.fem ? 0.14 : 0.07), eOut[1] - eh * (preset.fem ? 0.20 : 0.10));
    g.quadraticCurveTo(ecx, eTop[1] - eh * 0.20, eIn[0] - side * ew * 0.02, eIn[1] + eh * 0.06);
    g.closePath();
    g.fill();

    // Soft double-eyelid crease (warm translucent brown, NOT harsh black)
    g.strokeStyle = 'rgba(116, 72, 64, 0.42)';
    g.lineWidth = size * 0.0020;
    g.beginPath();
    g.moveTo(eIn[0] + side * ew * 0.08, eTop[1] - eh * 0.12);
    g.quadraticCurveTo(ecx, eTop[1] - eh * 0.56, eOut[0] + side * ew * 0.04, eOut[1] - eh * 0.28);
    g.stroke();

    // Soft lower-lid outer corner accent & warm aegyo-sal highlight
    g.strokeStyle = 'rgba(126, 80, 74, 0.34)';
    g.lineWidth = size * 0.0018;
    g.beginPath();
    g.moveTo(ecx + side * ew * 0.06, eLow[1] + eh * 0.16);
    g.quadraticCurveTo(eOut[0] - side * ew * 0.12, eLow[1] + eh * 0.08, eOut[0] + side * ew * 0.03, eOut[1] - eh * 0.02);
    g.stroke();
  }
  drawEye(eyeInL, eyeOutL, eyeTopL, eyeLowL, -1);
  drawEye(eyeInR, eyeOutR, eyeTopR, eyeLowR, 1);

  // 3. Lush Feathered Ink-Gradient Eyebrows (closer to eyes, natural fullness!)
  function drawBrow(bIn, bMid, bOut) {
    const bw = preset.fem ? size * 0.0095 : size * 0.0135;
    const drop = size * 0.008; // bring brows gracefully closer to eyes
    const p0 = [bIn[0], bIn[1] + drop], p1 = [bMid[0], bMid[1] + drop], p2 = [bOut[0], bOut[1] + drop * 0.8];
    const brG = g.createLinearGradient(p0[0], p0[1], p2[0], p2[1]);
    brG.addColorStop(0, 'rgba(42, 32, 30, 0.32)');
    brG.addColorStop(0.28, preset.brow);
    brG.addColorStop(0.82, preset.brow);
    brG.addColorStop(1, 'rgba(42, 32, 30, 0.20)');
    g.fillStyle = brG;
    g.globalAlpha = preset.fem ? 0.78 : 0.88;
    g.beginPath();
    g.moveTo(p0[0], p0[1] - bw * 0.35);
    g.quadraticCurveTo(p1[0], p1[1] - bw * 0.52, p2[0], p2[1] - bw * 0.06);
    g.quadraticCurveTo(p1[0], p1[1] + bw * 0.38, p0[0], p0[1] + bw * 0.42);
    g.closePath();
    g.fill();
    g.globalAlpha = 1;
  }
  drawBrow(toPx(T.browInL), toPx(T.browMidL), toPx(T.browOutL));
  drawBrow(toPx(T.browInR), toPx(T.browMidR), toPx(T.browOutR));

  // 4. Soft Donghua "Bitten-Petal" Gradient Lips (NO harsh sticker edges!)
  const mL = toPx(T.mouthL), mR = toPx(T.mouthR), lT = toPx(T.lipTop), lB = toPx(T.lipLow);
  const mw = Math.abs(mR[0] - mL[0]) * 0.5;
  const mh = Math.max(size * 0.018, (lB[1] - lT[1]) * 0.65);

  const lipRad = g.createRadialGradient(cx, lipMid[1] + mh * 0.08, mw * 0.12, cx, lipMid[1] + mh * 0.08, mw * 1.12);
  lipRad.addColorStop(0, preset.lipInner);
  lipRad.addColorStop(0.55, preset.lipOuter);
  lipRad.addColorStop(1, 'rgba(218, 130, 124, 0)');
  g.globalAlpha = preset.fem ? 0.86 : 0.64;
  g.fillStyle = lipRad;
  g.beginPath();
  g.moveTo(mL[0], lipMid[1]);
  g.quadraticCurveTo(cx - mw * 0.36, lT[1] - mh * 0.14, cx, lT[1] + mh * 0.12);
  g.quadraticCurveTo(cx + mw * 0.36, lT[1] - mh * 0.14, mR[0], lipMid[1]);
  g.quadraticCurveTo(cx, lB[1] + mh * 0.24, mL[0], lipMid[1]);
  g.closePath();
  g.fill();
  g.globalAlpha = 1;

  // Delicate inner mouth seam & corner-smile shadow
  g.strokeStyle = 'rgba(110, 40, 44, 0.58)';
  g.lineWidth = size * 0.0022;
  g.beginPath();
  g.moveTo(mL[0] + mw * 0.06, lipMid[1] + mh * 0.02);
  g.quadraticCurveTo(cx, lipMid[1] + mh * 0.10, mR[0] - mw * 0.06, lipMid[1] + mh * 0.02);
  g.stroke();

  // Satin moisture highlight on lower lip
  const gloss = g.createRadialGradient(cx, (lipMid[1] + lB[1]) * 0.52, 0, cx, (lipMid[1] + lB[1]) * 0.52, mw * 0.36);
  gloss.addColorStop(0, preset.fem ? 'rgba(255, 240, 238, 0.52)' : 'rgba(255, 235, 230, 0.22)');
  gloss.addColorStop(1, 'rgba(255, 235, 235, 0)');
  g.fillStyle = gloss;
  g.beginPath(); g.ellipse(cx, (lipMid[1] + lB[1]) * 0.52, mw * 0.34, mh * 0.22, 0, 0, Math.PI * 2); g.fill();

  // 5. Forehead Xianxia Hoa Điền / Dao Sigil
  if (preset.mark && preset.markType !== 'none') {
    const my = (toPx(T.browMidL)[1] + toPx(T.brow0)[1]) * 0.46;
    g.save();
    g.translate(cx, my);
    g.fillStyle = preset.mark;
    g.globalAlpha = 0.86;
    if (preset.markType === 'lotus' || preset.markType === 'petal') {
      for (const [ang, sc] of [[0, 1], [-0.42, 0.72], [0.42, 0.72]]) {
        g.save(); g.rotate(ang);
        g.beginPath();
        g.moveTo(0, -size * 0.024 * sc);
        g.quadraticCurveTo(size * 0.008 * sc, 0, 0, size * 0.012 * sc);
        g.quadraticCurveTo(-size * 0.008 * sc, 0, 0, -size * 0.024 * sc);
        g.fill();
        g.restore();
      }
    } else if (preset.markType === 'sigil') {
      g.beginPath();
      g.moveTo(0, -size * 0.024); g.lineTo(size * 0.008, 0); g.lineTo(0, size * 0.020); g.lineTo(-size * 0.008, 0);
      g.closePath(); g.fill();
    }
    g.restore();
  }

  // Soft edge alpha feathering
  const img = g.getImageData(0, 0, size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    const Y = py + (1 - ((y + 0.5) / size) * 2) * r;
    for (let x = 0; x < size; x++) {
      const X = (((x + 0.5) / size) * 2 - 1) * r;
      const dist = Math.hypot(X / 0.062, (Y - 1.614) / (Y > 1.614 ? 0.074 : 0.0725));
      if (dist > 0.72) {
        const t = Math.min(1, Math.max(0, (dist - 0.72) / 0.28));
        d[(y * size + x) * 4 + 3] = Math.round(255 * (1 - t * t * (3 - 2 * t)));
      }
    }
  }
  g.putImageData(img, 0, 0);
  return { w: size, h: size, data: d, c: canvas, photo: false, skin: [1, 1, 1] };
}
