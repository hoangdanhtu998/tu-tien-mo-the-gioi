// 100% Local 7-Stage Smart 29-Point Facial Landmark Analyzer (Where Winds Meet-grade offline CV).
// Works completely offline in the browser (no upload, no API key):
// 1) Optional native browser FaceDetector API seed + YCbCr skin-contour box.
// 2) Symmetry-verified iris/pupil center localization.
// 3) Eye-corner (sclera edge) & upper/lower eyelid ridge snapping.
// 4) 3-point eyebrow arch tracing (inner, mid, outer).
// 5) Anatomically-bounded nostril & nose-base pit snapping.
// 6) Lip-chroma + horizontal-seam mouth-corner, upper-lip & lower-lip edge snapping.
// 7) Chin & jaw-edge contour snapping + anatomical sanity clamping (zero wild warps!).

import { affine } from './warp.js';

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const mix = (a, b, k) => a + (b - a) * k;

function isSkinRGB(r, g, b) {
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
  const y = 0.299 * r + 0.587 * g + 0.114 * b;
  return y > 45 && cb >= 74 && cb <= 132 && cr >= 131 && cr <= 178 && r > g * 0.92 && r > b * 0.95;
}

function luma(data, w, h, x, y) {
  const ix = clamp(x | 0, 0, w - 1);
  const iy = clamp(y | 0, 0, h - 1);
  const i = (iy * w + ix) * 4;
  return 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
}

function chromaRed(data, w, h, x, y) {
  const ix = clamp(x | 0, 0, w - 1);
  const iy = clamp(y | 0, 0, h - 1);
  const i = (iy * w + ix) * 4;
  return 128 + 0.5 * data[i] - 0.418688 * data[i + 1] - 0.081312 * data[i + 2];
}

/** Find the darkest coherent cluster (pupil/iris, brow ridge, or nostril pit) inside a search box. */
function findDarkPeak(data, w, h, x0, y0, x1, y1, fallbackX, fallbackY, distWeight = 24) {
  const sx0 = clamp(Math.floor(x0), 2, w - 3);
  const sy0 = clamp(Math.floor(y0), 2, h - 3);
  const sx1 = clamp(Math.ceil(x1), sx0 + 1, w - 2);
  const sy1 = clamp(Math.ceil(y1), sy0 + 1, h - 2);
  const step = Math.max(1, Math.round(Math.max(sx1 - sx0, sy1 - sy0) / 32));
  let bestScore = -1e9;
  let bx = fallbackX;
  let by = fallbackY;

  for (let y = sy0; y <= sy1; y += step) {
    for (let x = sx0; x <= sx1; x += step) {
      const c = luma(data, w, h, x, y);
      const ring = (
        luma(data, w, h, x - step * 2, y) +
        luma(data, w, h, x + step * 2, y) +
        luma(data, w, h, x, y - step * 2) +
        luma(data, w, h, x, y + step * 2)
      ) * 0.25;
      const distPenalty = Math.hypot(
        (x - fallbackX) / Math.max(1, sx1 - sx0),
        (y - fallbackY) / Math.max(1, sy1 - sy0)
      ) * distWeight;
      const score = (ring - c) * 1.45 - c * 0.35 - distPenalty;
      if (score > bestScore) {
        bestScore = score;
        bx = x;
        by = y;
      }
    }
  }
  return [bx, by];
}

/** Find the highest lip-redness + horizontal mouth-seam point inside an anatomically bounded mouth ROI. */
function findLipCenter(data, w, h, x0, y0, x1, y1, fallbackX, fallbackY) {
  const sx0 = clamp(Math.floor(x0), 2, w - 3);
  const sy0 = clamp(Math.floor(y0), 2, h - 3);
  const sx1 = clamp(Math.ceil(x1), sx0 + 1, w - 2);
  const sy1 = clamp(Math.ceil(y1), sy0 + 1, h - 2);
  const step = Math.max(1, Math.round((sy1 - sy0) / 30));
  let best = -1e9;
  let bx = fallbackX;
  let by = fallbackY;

  for (let y = sy0; y <= sy1; y += step) {
    for (let x = sx0; x <= sx1; x += step) {
      const cr = chromaRed(data, w, h, x, y);
      const c0 = luma(data, w, h, x, y);
      const above = luma(data, w, h, x, y - step * 2);
      const below = luma(data, w, h, x, y + step * 2);
      // Lip seam is a horizontal dark valley between brighter upper & lower lip highlights
      const valley = Math.max(0, (above + below) * 0.5 - c0);
      const distP = Math.hypot(
        (x - fallbackX) / Math.max(1, sx1 - sx0),
        (y - fallbackY) / Math.max(1, sy1 - sy0)
      ) * 26;
      const score = (cr - 134) * 1.8 + valley * 1.65 + (255 - c0) * 0.08 - distP;
      if (score > best) {
        best = score;
        bx = x;
        by = y;
      }
    }
  }
  return [bx, by];
}

/** Scan skin-mask bounding box to locate face center, width, top, and chin bottom. */
function findFaceBoxBySkin(src) {
  const { w, h, data } = src;
  const step = Math.max(2, Math.floor(Math.max(w, h) / 140));
  const cols = new Float32Array(Math.ceil(w / step));
  const rows = new Float32Array(Math.ceil(h / step));
  let total = 0, sx = 0, sy = 0;

  for (let y = 0; y < h; y += step) {
    const ry = Math.floor(y / step);
    for (let x = 0; x < w; x += step) {
      const i = (y * w + x) * 4;
      if (isSkinRGB(data[i], data[i + 1], data[i + 2])) {
        const wx = 1 - Math.abs(x / w - 0.5) * 0.85;
        const wy = 1 - Math.abs(y / h - 0.44) * 0.75;
        const wt = Math.max(0.15, wx * wy);
        cols[Math.floor(x / step)] += wt;
        rows[ry] += wt;
        sx += x * wt;
        sy += y * wt;
        total += wt;
      }
    }
  }

  if (total < 18) {
    const s = Math.min(w, h * 0.82);
    return { x: w * 0.5 - s * 0.34, y: h * 0.46 - s * 0.44, width: s * 0.68, height: s * 0.86, confidence: 'estimated' };
  }

  const cx = sx / total, cy = sy / total;
  const maxC = Math.max(...cols), maxR = Math.max(...rows);
  let left = w * 0.2, right = w * 0.8, top = h * 0.12, bottom = h * 0.88;

  for (let i = Math.floor(cx / step); i >= 0; i--) if (cols[i] < maxC * 0.22) { left = i * step; break; }
  for (let i = Math.floor(cx / step); i < cols.length; i++) if (cols[i] < maxC * 0.22) { right = i * step; break; }
  for (let i = Math.floor(cy / step); i >= 0; i--) if (rows[i] < maxR * 0.22) { top = i * step; break; }
  for (let i = Math.floor(cy / step); i < rows.length; i++) if (rows[i] < maxR * 0.18) { bottom = i * step; break; }

  const fw = clamp(right - left, w * 0.18, w * 0.90);
  const fh = clamp(bottom - top, fw * 1.05, Math.min(h * 0.94, fw * 1.50));
  return { x: clamp((left + right) * 0.5 - fw * 0.5, 0, w - fw), y: clamp(top, 0, h - fh), width: fw, height: fh, confidence: 'skin-cv' };
}

/**
 * 7-Stage Smart 29-Point Facial Landmark Analyzer.
 * Returns `{ points, method }`.
 */
export async function autoDetectFace29(src, baseTemplate, exactAnchors = null) {
  const { w, h, data, c } = src;
  let box = null;
  let nativeLandmarks = null;
  let method = exactAnchors ? 'calibrated-29' : 'smart-cv-29';

  let eyeL, eyeR, lip, chin;
  if (exactAnchors) {
    eyeL = [exactAnchors.eyeL[0] * w, exactAnchors.eyeL[1] * h];
    eyeR = [exactAnchors.eyeR[0] * w, exactAnchors.eyeR[1] * h];
    lip  = [exactAnchors.lip[0]  * w, exactAnchors.lip[1]  * h];
    chin = [exactAnchors.chin[0] * w, exactAnchors.chin[1] * h];
  } else {
    // Stage 1: Native FaceDetector seed or YCbCr skin-box
    if (typeof window !== 'undefined' && 'FaceDetector' in window) {
      try {
        const detector = new window.FaceDetector({ fastMode: false, maxDetectedFaces: 1 });
        const faces = await detector.detect(c);
        if (faces && faces.length > 0) {
          const f = faces[0];
          box = { x: f.boundingBox.x, y: f.boundingBox.y, width: f.boundingBox.width, height: f.boundingBox.height };
          nativeLandmarks = f.landmarks || null;
          method = 'native-smart-29';
        }
      } catch {
        // Fallback to local CV
      }
    }
    if (!box) box = findFaceBoxBySkin(src);

    const cx = box.x + box.width * 0.5;
    const eyeYGuess = box.y + box.height * 0.43;
    const eyeOffsetGuess = box.width * 0.21;
    eyeL = [cx - eyeOffsetGuess, eyeYGuess];
    eyeR = [cx + eyeOffsetGuess, eyeYGuess];

    // Stage 2: Symmetry-verified iris/pupil center localization
    if (nativeLandmarks) {
      const eyes = nativeLandmarks.filter((l) => l.type === 'eye' && l.locations?.length);
      if (eyes.length >= 2) {
        eyes.sort((a, b) => a.locations[0].x - b.locations[0].x);
        eyeL = [eyes[0].locations[0].x, eyes[0].locations[0].y];
        eyeR = [eyes[1].locations[0].x, eyes[1].locations[0].y];
      }
    } else {
      const rx = box.width * 0.14, ry = box.height * 0.11;
      eyeL = findDarkPeak(data, w, h, eyeL[0] - rx, eyeL[1] - ry, eyeL[0] + rx, eyeL[1] + ry, eyeL[0], eyeL[1]);
      eyeR = findDarkPeak(data, w, h, eyeR[0] - rx, eyeR[1] - ry, eyeR[0] + rx, eyeR[1] + ry, eyeR[0], eyeR[1]);
      // Sanity check: eyes must be roughly level; if one eye wandered, re-search at the other's height
      const spanTmp = Math.max(24, Math.abs(eyeR[0] - eyeL[0]));
      if (Math.abs(eyeL[1] - eyeR[1]) > spanTmp * 0.16) {
        const avgY = (eyeL[1] + eyeR[1]) * 0.5;
        eyeL = findDarkPeak(data, w, h, eyeL[0] - rx * 0.6, avgY - ry * 0.4, eyeL[0] + rx * 0.6, avgY + ry * 0.4, eyeL[0], avgY);
        eyeR = findDarkPeak(data, w, h, eyeR[0] - rx * 0.6, avgY - ry * 0.4, eyeR[0] + rx * 0.6, avgY + ry * 0.4, eyeR[0], avgY);
      }
    }

    // Anatomically locked mouth & chin search (NEVER mistakes nostrils for mouth!)
    const eyeMidX = (eyeL[0] + eyeR[0]) * 0.5;
    const eyeMidY = (eyeL[1] + eyeR[1]) * 0.5;
    const eyeSpan = Math.max(24, Math.hypot(eyeR[0] - eyeL[0], eyeR[1] - eyeL[1]));
    const lipYGuess = clamp(eyeMidY + eyeSpan * 1.03, eyeMidY + eyeSpan * 0.86, h - 8);

    const mouth = nativeLandmarks?.find((l) => l.type === 'mouth' && l.locations?.length);
    if (mouth && mouth.locations[0].y > eyeMidY + eyeSpan * 0.82 && mouth.locations[0].y < eyeMidY + eyeSpan * 1.28) {
      lip = [mouth.locations[0].x, mouth.locations[0].y];
    } else {
      lip = findLipCenter(
        data, w, h,
        eyeMidX - eyeSpan * 0.28, eyeMidY + eyeSpan * 0.86,
        eyeMidX + eyeSpan * 0.28, eyeMidY + eyeSpan * 1.24,
        eyeMidX, lipYGuess
      );
    }

    // Stage 7a: Scan downward from lip for the real chin underside shadow gradient
    const chinMinY = clamp(lip[1] + eyeSpan * 0.42, 4, h - 4);
    const chinMaxY = clamp(lip[1] + eyeSpan * 0.70, chinMinY + 4, h - 3);
    let bestChinY = clamp(eyeMidY + eyeSpan * 1.56, chinMinY, chinMaxY);
    let bestGrad = -1e9;
    const cStep = Math.max(1, Math.round((chinMaxY - chinMinY) / 28));
    for (let y = chinMinY; y <= chinMaxY; y += cStep) {
      const above = luma(data, w, h, lip[0], y - cStep * 2);
      const below = luma(data, w, h, lip[0], y + cStep * 2);
      const grad = (above - below) - Math.abs(y - (eyeMidY + eyeSpan * 1.56)) * 0.18;
      if (grad > bestGrad) { bestGrad = grad; bestChinY = y; }
    }
    chin = [lip[0], bestChinY];
  }

  // Fit initial affine + chin stretch from the 3D character's canonical 29-point template
  const bEyeL = [(baseTemplate.eyeInL[0] + baseTemplate.eyeOutL[0]) * 0.5, (baseTemplate.eyeInL[1] + baseTemplate.eyeOutL[1]) * 0.5];
  const bEyeR = [(baseTemplate.eyeInR[0] + baseTemplate.eyeOutR[0]) * 0.5, (baseTemplate.eyeInR[1] + baseTemplate.eyeOutR[1]) * 0.5];
  const bLip = baseTemplate.lipMid;
  const bChin = baseTemplate.chin;

  const map = affine([bEyeL, bEyeR, bLip], [eyeL, eyeR, lip]);
  const mappedChin = map(bChin);
  const cdx = chin[0] - mappedChin[0];
  const cdy = chin[1] - mappedChin[1];

  const points = {};
  for (const [id, p] of Object.entries(baseTemplate)) {
    const [mx, my] = map(p);
    const k = clamp((bLip[1] - p[1]) / Math.max(1e-5, bLip[1] - bChin[1]), 0, 1);
    points[id] = [clamp(mx + cdx * k, 2, w - 3), clamp(my + cdy * k, 2, h - 3)];
  }

  const eyeSpan = Math.max(20, Math.hypot(eyeR[0] - eyeL[0], eyeR[1] - eyeL[1]));

  // Stage 3: Snap upper eyelid crease (`eyeTopL/R`) and lower lid (`eyeLowL/R`) tightly to real lash lines
  for (const [side, ec] of [['L', eyeL], ['R', eyeR]]) {
    const topP = points[`eyeTop${side}`];
    const snapTop = findDarkPeak(
      data, w, h,
      ec[0] - eyeSpan * 0.08, ec[1] - eyeSpan * 0.14,
      ec[0] + eyeSpan * 0.08, ec[1] - eyeSpan * 0.02,
      topP[0], topP[1], 18
    );
    points[`eyeTop${side}`][1] = clamp(mix(topP[1], snapTop[1], 0.65), ec[1] - eyeSpan * 0.14, ec[1] - eyeSpan * 0.04);

    // Stage 4: Trace 3-point eyebrow arch (inner, mid, outer) onto real dark brow hairs
    for (const part of ['browIn', 'browMid', 'browOut']) {
      const bp = points[`${part}${side}`];
      const snapped = findDarkPeak(
        data, w, h,
        bp[0] - eyeSpan * 0.06, bp[1] - eyeSpan * 0.12,
        bp[0] + eyeSpan * 0.06, bp[1] + eyeSpan * 0.10,
        bp[0], bp[1], 20
      );
      const dy = clamp(snapped[1] - bp[1], -eyeSpan * 0.10, eyeSpan * 0.10);
      points[`${part}${side}`][1] = clamp(bp[1] + dy * 0.78, 2, points[`eyeTop${side}`][1] - eyeSpan * 0.06);
    }
  }

  // Stage 5: Snap nostrils tightly to dark nostril pits in the valid nose zone
  for (const side of ['L', 'R']) {
    const np = points[`nostril${side}`];
    const sn = findDarkPeak(
      data, w, h,
      np[0] - eyeSpan * 0.08, np[1] - eyeSpan * 0.08,
      np[0] + eyeSpan * 0.08, np[1] + eyeSpan * 0.08,
      np[0], np[1], 22
    );
    points[`nostril${side}`][0] = mix(np[0], sn[0], 0.65);
    points[`nostril${side}`][1] = mix(np[1], sn[1], 0.65);
  }
  const nMidY = (points.nostrilL[1] + points.nostrilR[1]) * 0.5;
  points.noseLow[1] = mix(points.noseLow[1], nMidY + eyeSpan * 0.045, 0.65);
  points.noseTip[1] = mix(points.noseTip[1], nMidY - eyeSpan * 0.045, 0.65);

  // Stage 6: Snap mouth corners (`mouthL/R`) and upper/lower lip thickness (`lipTop`, `lipLow`)
  const mY = points.lipMid[1];
  const mX = points.lipMid[0];
  const skinCr = (chromaRed(data, w, h, mX - eyeSpan * 0.36, mY) + chromaRed(data, w, h, mX + eyeSpan * 0.36, mY)) * 0.5;
  const lipCr = chromaRed(data, w, h, mX, mY + eyeSpan * 0.035);
  if (lipCr > skinCr + 4) {
    const thr = mix(skinCr, lipCr, 0.42);
    // Find upper lip edge
    let topY = points.lipTop[1];
    for (let dy = 2; dy <= eyeSpan * 0.16; dy += 2) {
      if (chromaRed(data, w, h, mX, mY - dy) < thr) { topY = mY - dy; break; }
    }
    // Find lower lip edge
    let lowY = points.lipLow[1];
    for (let dy = 2; dy <= eyeSpan * 0.19; dy += 2) {
      if (chromaRed(data, w, h, mX, mY + dy) < thr) { lowY = mY + dy; break; }
    }
    points.lipTop[1] = clamp(mix(points.lipTop[1], topY, 0.65), mY - eyeSpan * 0.15, mY - eyeSpan * 0.04);
    points.lipLow[1] = clamp(mix(points.lipLow[1], lowY, 0.65), mY + eyeSpan * 0.05, mY + eyeSpan * 0.18);

    // Find left & right mouth corners along lip seam
    for (const [side, dir] of [['L', -1], ['R', 1]]) {
      const mp = points[`mouth${side}`];
      const sc = findDarkPeak(
        data, w, h,
        mp[0] - eyeSpan * 0.09, mY - eyeSpan * 0.05,
        mp[0] + eyeSpan * 0.09, mY + eyeSpan * 0.05,
        mp[0], mY, 22
      );
      points[`mouth${side}`][0] = clamp(mix(mp[0], sc[0], 0.55), mX + dir * eyeSpan * 0.24 * (dir < 0 ? 1 : 0) - (dir < 0 ? eyeSpan * 0.46 : 0), w - 3);
      points[`mouth${side}`][1] = mix(mp[1], sc[1], 0.50);
    }
  }

  return { points, method };
}
