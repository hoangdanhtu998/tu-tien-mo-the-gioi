// Aligns the 3 generated East Asian Xianxia Donghua face portraits with 100% UNIFORM aspect ratio
// (zero vertical squashing!) onto the exact 3D head eye/mouth zone of every character's .bin header.
import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright-core';

const ROOT = 'C:\\Users\\hoang\\Documents\\tu-tien-mo-the-gioi';
const ART  = 'C:\\Users\\hoang\\.gemini\\antigravity\\brain\\e5bc1d3d-ea6d-485e-bcba-5fd136e23dd0';

const SRC = {
  male:  { file: path.join(ART, 'xianxia_male_face_uv_texture_1798881700416.jpg'),  eyeDx: 0.195, eyeY: 0.402, mouthY: 0.785 },
  fairy: { file: path.join(ART, 'xianxia_fairy_uv_face_texture_1798881690705.jpg'), eyeDx: 0.174, eyeY: 0.424, mouthY: 0.742 },
  fox:   { file: path.join(ART, 'xianxia_fox_face_uv_texture_1798881691235.jpg'),   eyeDx: 0.193, eyeY: 0.405, mouthY: 0.758 },
};

const CAST = [
  { id: 'lang-tieu',       arch: 'male',  bright: 1.02, sat: 0.96, warm: 0.00, mark: null },
  { id: 'thanh-lien-kiem', arch: 'male',  bright: 1.04, sat: 0.94, warm: -0.02, mark: { col: '#4aa88c', style: 'sword' } },
  { id: 'loi-de-kiem',     arch: 'male',  bright: 0.97, sat: 1.02, warm: -0.03, mark: { col: '#b894ff', style: 'bolt' } },
  { id: 'kim-dan-de',      arch: 'male',  bright: 0.98, sat: 1.04, warm: 0.04,  mark: { col: '#e6b84c', style: 'sun' } },
  { id: 'nguyen-anh-ma',   arch: 'male',  bright: 0.93, sat: 0.92, warm: -0.04, mark: { col: '#c83434', style: 'flame' } },
  { id: 'dai-thua-ton',    arch: 'male',  bright: 0.99, sat: 0.96, warm: 0.02,  mark: { col: '#f0cc68', style: 'lotus' } },
  { id: 'bach-huyet-nu',   arch: 'fairy', bright: 1.05, sat: 0.90, warm: -0.04, mark: { col: '#84c8e0', style: 'petal' } },
  { id: 'hoa-than-nu',     arch: 'fairy', bright: 1.02, sat: 1.04, warm: 0.03,  mark: { col: '#e05a38', style: 'flame' } },
  { id: 'thuy-vu',         arch: 'fairy', bright: 1.03, sat: 0.95, warm: -0.02, mark: null },
  { id: 'cuu-vi-yeu-co',   arch: 'fox',   bright: 1.04, sat: 1.02, warm: 0.01,  mark: { col: '#d83848', style: 'petal' } },
  { id: 'u-minh-nu',       arch: 'fox',   bright: 1.02, sat: 0.88, warm: -0.05, mark: { col: '#7a64c8', style: 'petal' } },
];

function readFaceMeta(id) {
  const buf = fs.readFileSync(path.join(ROOT, 'public', 'people', `${id}.bin`));
  const sz = buf.readUInt32LE(0);
  const head = JSON.parse(buf.slice(4, 4 + sz).toString());
  const [py, pspan] = head.plane;
  const [ex, ey] = head.face.eye;
  const [my] = head.face.mouth;
  return {
    eyeDx: ex / (pspan * 2),
    eyeY:  1 - (0.5 + (ey - py) / (pspan * 2)),
    mouthY: 1 - (0.5 + (my - py) / (pspan * 2)),
  };
}

const b = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch({ channel: 'msedge' }));
const page = await b.newPage();

const srcDataUrls = {};
for (const [k, v] of Object.entries(SRC)) {
  srcDataUrls[k] = 'data:image/jpeg;base64,' + fs.readFileSync(v.file).toString('base64');
}

for (const ch of CAST) {
  const meta = readFaceMeta(ch.id);
  const oldPath = path.join(ROOT, 'public', 'people', `${ch.id}-face.webp`);
  const oldDataUrl = 'data:image/webp;base64,' + fs.readFileSync(oldPath).toString('base64');
  const srcInfo = SRC[ch.arch];

  const outBase64 = await page.evaluate(async ({ srcUrl, oldUrl, srcInfo, meta, ch }) => {
    const loadImg = (u) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = u; });
    const [srcIm, oldIm] = await Promise.all([loadImg(srcUrl), loadImg(oldUrl)]);
    const S = 1024;

    // 1. Keep original feathered oval alpha mask, and match exact warm peach-ivory 3D head/neck skin tone
    //    (calibrated against actual in-studio 3D head renders so there is ZERO pale mask ring!).
    const oldCv = document.createElement('canvas'); oldCv.width = oldCv.height = S;
    const oldCtx = oldCv.getContext('2d', { willReadFrequently: true });
    oldCtx.drawImage(oldIm, 0, 0, S, S);
    const oldPx = oldCtx.getImageData(0, 0, S, S).data;
    const targetSkin = ch.arch === 'male' ? [218, 182, 162] : [226, 194, 178];

    // 2. 100% UNIFORM SCALE (scaleX === scaleY) matched directly to inter-ocular socket width!
    //    Fills the newly sculpted slender Donghua 3D face naturally (no tiny face on balloon head!).
    const cv = document.createElement('canvas'); cv.width = cv.height = S;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = `rgb(${targetSkin[0]},${targetSkin[1]},${targetSkin[2]})`;
    ctx.fillRect(0, 0, S, S);

    const sxExact = meta.eyeDx / srcInfo.eyeDx;
    const scale = sxExact * 0.96;
    const drawW = S * scale;
    const drawH = S * scale; // STRICTLY 1:1 UNIFORM — ZERO SQUASHING!
    const dx = S * 0.5 - drawW * 0.5;
    // Anchor eye line cleanly on the 3D eye sockets (slightly lifted for balanced forehead & chin)
    const targetEyeY = meta.eyeY - 0.022;
    const dy = S * targetEyeY - drawH * srcInfo.eyeY;

    // Seamlessly pad edges outside the uniformly scaled portrait using border skin tone
    if (dy > 0) ctx.drawImage(srcIm, 0, 0, srcIm.width, 16, dx, 0, drawW, dy + 8);
    if (dx > 0) {
      ctx.drawImage(srcIm, 0, 0, 16, srcIm.height, 0, dy, dx + 8, drawH);
      ctx.drawImage(srcIm, srcIm.width - 16, 0, 16, srcIm.height, dx + drawW - 8, dy, S - (dx + drawW) + 8, drawH);
    }
    ctx.drawImage(srcIm, dx, dy, drawW, drawH);

    // 3. Match cheek skin tone to target 3D head skin tone + smooth feathered oval alpha mask
    const imgData = ctx.getImageData(0, 0, S, S);
    const px = imgData.data;
    let sr = 0, sg = 0, sb = 0, sc = 0;
    for (let y = 570; y < 610; y += 2) for (let x = 265; x < 305; x += 2) {
      const k = (y * S + x) * 4;
      sr += px[k]; sg += px[k + 1]; sb += px[k + 2]; sc++;
    }
    const srcSkin = sc ? [sr / sc, sg / sc, sb / sc] : targetSkin;
    const gr = (targetSkin[0] / Math.max(40, srcSkin[0])) * ch.bright * (1 + ch.warm);
    const gg = (targetSkin[1] / Math.max(40, srcSkin[1])) * ch.bright;
    const gb = (targetSkin[2] / Math.max(40, srcSkin[2])) * ch.bright * (1 - ch.warm);

    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = (y * S + x) * 4;
        const origA = oldPx[i + 3];
        if (origA === 0) { px[i + 3] = 0; continue; }
        // Smooth elliptical feather + radial edge skin-evening (eliminates ANY mask seam at 3/4 angles!)
        const nx = (x / S - 0.5) / 0.34;
        const ny = (y / S - 0.54) / 0.35;
        const rr = Math.hypot(nx, ny);
        const soft = rr < 0.70 ? 1.0 : Math.max(0, Math.min(1, (1.0 - rr) / 0.30));
        const a = Math.round(origA * soft * soft * (3 - 2 * soft));
        let r = px[i] * gr, g = px[i + 1] * gg, b = px[i + 2] * gb;
        // Blend outer cheek perimeter smoothly toward targetSkin so the face melts invisibly into the 3D head!
        const edgeMix = rr < 0.56 ? 0.0 : Math.min(0.65, ((rr - 0.56) / 0.44) * 0.65);
        r = r * (1 - edgeMix) + targetSkin[0] * edgeMix;
        g = g * (1 - edgeMix) + targetSkin[1] * edgeMix;
        b = b * (1 - edgeMix) + targetSkin[2] * edgeMix;
        // Gentle natural hairline shadow at very top of forehead under bangs (kills bright bald forehead gap!)
        const topSh = y < 290 ? Math.max(0, (290 - y) / 140) : 0;
        const hairShade = 1.0 - Math.min(0.26, topSh * 0.26);
        r *= hairShade; g *= hairShade; b *= hairShade;
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        r = lum + (r - lum) * ch.sat;
        g = lum + (g - lum) * ch.sat;
        b = lum + (b - lum) * ch.sat;
        px[i]     = Math.max(0, Math.min(255, r));
        px[i + 1] = Math.max(0, Math.min(255, g));
        px[i + 2] = Math.max(0, Math.min(255, b));
        px[i + 3] = a;
      }
    }
    ctx.putImageData(imgData, 0, 0);

    // 4. Delicate Xianxia forehead Huadian / Sword-Seal mark
    if (ch.mark) {
      const mx = S * 0.5, my = S * (meta.eyeY - 0.135);
      ctx.save();
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = ch.mark.col;
      ctx.translate(mx, my);
      if (ch.mark.style === 'petal' || ch.mark.style === 'lotus') {
        for (const [ang, scx, scy] of [[0, 1.0, 1.0], [-0.48, 0.65, 0.78], [0.48, 0.65, 0.78]]) {
          ctx.save(); ctx.rotate(ang);
          ctx.beginPath();
          ctx.moveTo(0, -16 * scy);
          ctx.quadraticCurveTo(7 * scx, 0, 0, 12 * scy);
          ctx.quadraticCurveTo(-7 * scx, 0, 0, -16 * scy);
          ctx.fill();
          ctx.restore();
        }
      } else {
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.quadraticCurveTo(6, -3, 0, 16);
        ctx.quadraticCurveTo(-6, -3, 0, -18);
        ctx.fill();
      }
      ctx.restore();
    }

    return cv.toDataURL('image/webp', 0.92).split(',')[1];
  }, { srcUrl: srcDataUrls[ch.arch], oldUrl: oldDataUrl, srcInfo, meta, ch });

  fs.writeFileSync(oldPath, Buffer.from(outBase64, 'base64'));
  console.log('FIXED:', ch.id, ch.arch);
}

await b.close();
