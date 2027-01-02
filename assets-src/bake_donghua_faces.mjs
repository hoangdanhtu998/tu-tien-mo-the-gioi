// Aligns the 3 generated East Asian Xianxia Donghua face portraits onto the exact UV eye/mouth
// coordinates of every character's .bin header and writes alpha-feathered 1024x1024 WebP face maps.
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

// Map all 11 characters to their East Asian archetype + subtle individual tone/mark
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
  // Convert world face plane coords to 0..1 texture coords (top-down canvas Y = 1 - v)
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

    // 1. Sample average skin color & existing alpha mask from the original face texture so skin blends 100% seamlessly!
    const oldCv = document.createElement('canvas'); oldCv.width = oldCv.height = S;
    const oldCtx = oldCv.getContext('2d', { willReadFrequently: true });
    oldCtx.drawImage(oldIm, 0, 0, S, S);
    const oldPx = oldCtx.getImageData(0, 0, S, S).data;
    // Sample cheek skin from original (x=280, y=620)
    let or = 0, og = 0, ob = 0, oc = 0;
    for (let y = 595; y < 635; y += 2) for (let x = 270; x < 310; x += 2) {
      const k = (y * S + x) * 4;
      if (oldPx[k + 3] > 200) { or += oldPx[k]; og += oldPx[k + 1]; ob += oldPx[k + 2]; oc++; }
    }
    const targetSkin = oc ? [or / oc, og / oc, ob / oc] : [234, 206, 186];

    // 2. Affine-align generated East Asian face onto exact target eyeDx, eyeY, mouthY!
    const cv = document.createElement('canvas'); cv.width = cv.height = S;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = `rgb(${Math.round(targetSkin[0])},${Math.round(targetSkin[1])},${Math.round(targetSkin[2])})`;
    ctx.fillRect(0, 0, S, S);

    const sx = meta.eyeDx / srcInfo.eyeDx;
    const sy = (meta.mouthY - meta.eyeY) / (srcInfo.mouthY - srcInfo.eyeY);
    // Keep natural aspect ratio by blending sy slightly toward sx so features never look squashed
    const scaleX = sx;
    const scaleY = sy * 0.82 + sx * 0.18;
    const drawW = S * scaleX;
    const drawH = S * scaleY;
    const dx = S * 0.5 - drawW * 0.5;
    const dy = S * meta.eyeY - drawH * srcInfo.eyeY;
    // Seamlessly extend forehead skin above dy so the top of the oval alpha mask never clips!
    if (dy > 0) ctx.drawImage(srcIm, 0, 0, srcIm.width, 16, dx, 0, drawW, dy + 8);
    ctx.drawImage(srcIm, dx, dy, drawW, drawH);

    // 3. Match cheek skin tone of generated image to original neck/head skin tone (eliminates ANY edge seam!)
    const imgData = ctx.getImageData(0, 0, S, S);
    const px = imgData.data;
    let sr = 0, sg = 0, sb = 0, sc = 0;
    for (let y = 595; y < 635; y += 2) for (let x = 270; x < 310; x += 2) {
      const k = (y * S + x) * 4;
      sr += px[k]; sg += px[k + 1]; sb += px[k + 2]; sc++;
    }
    const srcSkin = sc ? [sr / sc, sg / sc, sb / sc] : targetSkin;
    const gr = (targetSkin[0] / Math.max(40, srcSkin[0])) * ch.bright * (1 + ch.warm);
    const gg = (targetSkin[1] / Math.max(40, srcSkin[1])) * ch.bright;
    const gb = (targetSkin[2] / Math.max(40, srcSkin[2])) * ch.bright * (1 - ch.warm);

    for (let i = 0; i < px.length; i += 4) {
      // Preserve exact original radial oval alpha mask!
      const a = oldPx[i + 3];
      if (a === 0) { px[i + 3] = 0; continue; }
      let r = px[i] * gr, g = px[i + 1] * gg, b = px[i + 2] * gb;
      // Subtle saturation tweak
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      r = lum + (r - lum) * ch.sat;
      g = lum + (g - lum) * ch.sat;
      b = lum + (b - lum) * ch.sat;
      px[i]     = Math.max(0, Math.min(255, r));
      px[i + 1] = Math.max(0, Math.min(255, g));
      px[i + 2] = Math.max(0, Math.min(255, b));
      px[i + 3] = a;
    }
    ctx.putImageData(imgData, 0, 0);

    // 4. Delicate Xianxia forehead Huadian / Sword-Seal mark (subtle, painterly, not cartoon!)
    if (ch.mark) {
      const mx = S * 0.5, my = S * (meta.eyeY - 0.145);
      ctx.save();
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = ch.mark.col;
      ctx.translate(mx, my);
      if (ch.mark.style === 'petal' || ch.mark.style === 'lotus') {
        // Delicate 3-petal crimson/gold/jade huadian
        for (const [ang, scx, scy] of [[0, 1.0, 1.0], [-0.48, 0.65, 0.78], [0.48, 0.65, 0.78]]) {
          ctx.save(); ctx.rotate(ang);
          ctx.beginPath();
          ctx.moveTo(0, -18 * scy);
          ctx.quadraticCurveTo(8 * scx, 0, 0, 14 * scy);
          ctx.quadraticCurveTo(-8 * scx, 0, 0, -18 * scy);
          ctx.fill();
          ctx.restore();
        }
      } else {
        // Slender vertical Xianxia sword/flame/bolt seal
        ctx.beginPath();
        ctx.moveTo(0, -20);
        ctx.quadraticCurveTo(7, -4, 0, 18);
        ctx.quadraticCurveTo(-7, -4, 0, -20);
        ctx.fill();
      }
      ctx.restore();
    }

    return cv.toDataURL('image/webp', 0.92).split(',')[1];
  }, { srcUrl: srcDataUrls[ch.arch], oldUrl: oldDataUrl, srcInfo, meta, ch });

  fs.writeFileSync(oldPath, Buffer.from(outBase64, 'base64'));
  console.log('BAKED:', ch.id, ch.arch, Math.round(Buffer.from(outBase64, 'base64').length / 1024) + 'KB');
}

await b.close();
