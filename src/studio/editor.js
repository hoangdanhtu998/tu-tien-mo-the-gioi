// The face editor. Order of work: picture + points -> bend -> light and skin colour -> painted pixels on top -> the head's texture.
import { template, targets, features, bend, settle, affine, pushAt, nameOf, LINES, FIXED, twin } from './warp.js';
import { autoDetectFace29 } from './auto-face.js';
import { FACE_PRESETS, renderFacePreset, computeBoneMorphs } from './face-presets.js';
import { faceTexture, fillFace, packFace, readFace, unpackFace, writeFace } from '../player/face-store.js';

const N = 1024, DRAFT = 384, G = 65, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), board = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, pen = (c) => c.getContext('2d', { willReadFrequently: true }), ink = (c) => c.getContext('2d');
const QUICK = ['eyeL', 'eyeR', 'lip', 'chin'], QUICK_NAME = { eyeL: 'Mắt trái', eyeR: 'Mắt phải', lip: 'Miệng', chin: 'Cằm' };

export function makeEditor(app) {
  const { ui: { el, button, slide }, pages, foot, stage } = app, tex = faceTexture(null), result = new Uint8ClampedArray(N * N * 4);
  let base, plane, skin, brow, own = null, src = null, S = null, moved = {}, T = null, quick = true, under = new Uint8ClampedArray(N * N * 4), gains = [1, 1, 1], changed = false, dirty = 0, off = false, todo = new Set();      // todo: quick points of a new picture not set yet; until then the old face stays on
  const opt = { like: 0.72, flat: 0.65, tone: 0.72, edge: 0.62, top: 0.52, beauty: 0.68, half: 0 }, morphA = [0, 0, 0, 0], morphB = [0, 0, 0, 0], paint = { c: board(N) }, push = { g: G, d: new Float32Array(G * G * 2) }; paint.k = pen(paint.c);
  let sculptOnly = true; // Default: Where Winds Meet mode — extract 29-point proportions & 3D bone morphs onto native 3D face (NO Ctrl+C/Ctrl+V photo paste!)
  const say = el('div', 'say', '', foot), tell = (s) => { say.textContent = s; };

  // ---------- page: picture and points ----------
  const F = pages.face, start = el('div', 'row', '', F), pick = el('label', 'file', 'Chọn ảnh mẫu (Học tỉ lệ 3D)', start), file = el('input', '', '', pick); file.type = 'file'; file.accept = 'image/*';
  const drop = button('Dùng lại mặt gốc', start, () => { mark(); fromOwn(); });
  const autoB = button('✨ Quét lại 29 điểm', start, async () => { if (!src?.photo) return; mark(); await runAutoDetect(); });
  const transferRow = el('div', 'row', '', F);
  const modeSculptB = button('✨ Chỉ học tỉ lệ & Nặn xương 3D (Không dán ảnh)', transferRow, () => { sculptOnly = true; tone(); touch(); });
  const modePasteB = button('Dán pixel ảnh gốc', transferRow, () => { sculptOnly = false; tone(); touch(); });
  const presetBox = el('div', '', '', F); const presetTitle = el('div', 'label', 'Preset Khuôn Mặt Riêng Theo Giới Tính (Không dùng chung Nam/Nữ)', presetBox);
  const presetRow = el('div', 'row', '', presetBox);
  const presetButtons = [];
  const morphBars = {};
  const syncMorphBars = () => {
    const vals = { jaw: morphA[0], chin: morphA[1], cheek: morphA[2], noseW: morphA[3], noseB: morphB[0], lipF: morphB[1], browD: morphB[2], slim: morphB[3] };
    for (const k in morphBars) morphBars[k].set(vals[k]);
  };
  for (const pr of FACE_PRESETS) {
    const btn = button(`✨ ${pr.name}`, presetRow, async () => {
      mark();
      if (pr.morphA) { for (let i = 0; i < 4; i++) { morphA[i] = pr.morphA[i]; morphB[i] = pr.morphB[i]; } syncMorphBars(); }
      if (pr.photoUrl) {
        tell(`Đang quét & khớp khuôn mặt 3D CG: ${pr.name}...`);
        const res = await fetch(pr.photoUrl);
        const blob = await res.blob();
        await take(blob, pr.morphA, pr.morphB, pr.anchors ?? null);
        tell(`✦ Đã áp dụng khuôn mặt 3D CG: ${pr.name} (căn khớp 29 điểm + cấu trúc xương 3D)!`);
        return;
      }
      const baseT = targets(base, null, 0, moved);
      const baked = renderFacePreset(pr, baseT, plane, N);
      todo.clear(); src = baked; S = onPlane(); quick = false;
      paint.k.clearRect(0, 0, N, N); push.d.fill(0); opt.half = 0;
      tone(); touch();
      tell(`✦ Đã áp dụng khuôn mặt cực phẩm: ${pr.name}! Bạn có thể bấm "Lưu mặt này cho game" để dùng luôn.`);
    });
    presetButtons.push({ btn, fem: !!pr.fem });
  }
  const filterPresetsByGender = (isFem) => {
    presetTitle.textContent = isFem
      ? '3 Preset Khuôn Mặt NỮ Tiên Hiệp (Thuần 3D · Tách riêng Nữ)'
      : '3 Preset Khuôn Mặt NAM Tu Sĩ (Thuần 3D · Tách riêng Nam)';
    for (const item of presetButtons) item.btn.style.display = item.fem === !!isFem ? '' : 'none';
  };
  const lightBox = el('div', '', '', F); el('div', 'label', 'Ánh sáng Studio (Kiểu Where Winds Meet)', lightBox);
  const lightRow = el('div', 'row', '', lightBox);
  for (const [lk, ln] of [['wwm', '🌙 Đêm Trăng (WWM)'], ['noon', '☀ Nắng Trưa'], ['sunset', '🌅 Hoàng Hôn'], ['lantern', '🏮 Đèn Lồng']]) {
    button(ln, lightRow, () => { stage.setLighting?.(lk); });
  }
  const sculptBox = el('div', '', '', F); el('div', 'label', 'Nặn Xương Mặt 3D (Tự động theo ảnh hoặc chỉnh tay)', sculptBox);
  for (const [k, name, arr, idx] of [
    ['jaw', 'Độ rộng hàm', morphA, 0], ['chin', 'Độ dài cằm', morphA, 1], ['cheek', 'Gò má', morphA, 2], ['noseW', 'Cánh mũi', morphA, 3],
    ['noseB', 'Sống mũi cao', morphB, 0], ['lipF', 'Độ dày môi', morphB, 1], ['browD', 'Hốc mắt / chân mày', morphB, 2], ['slim', 'Thon mặt V-line', morphB, 3],
  ]) {
    morphBars[k] = slide(name, sculptBox, -1, 1, 0, (v) => { arr[idx] = v; touch(); });
  }
  const hint = el('p', 'note', '', F), pair = el('div', 'pair', '', F), colS = el('div', 'col', '', pair); el('div', 'label', 'Ảnh của bạn', colS); const artS = el('div', 'art', '', colS), cS = el('canvas', '', '', artS), mode = el('div', 'row', '', colS), quickB = button('Đặt nhanh 4 điểm', mode, () => { quick = true; tone(); }), allB = button('Chỉnh từng điểm', mode, () => { quick = false; todo.clear(); tone(); touch(); });
  const colT = el('div', 'col', '', pair); el('div', 'label', 'Mặt nhân vật (kéo điểm để đổi dáng)', colT); const artT = el('div', 'art', '', colT), cT = el('canvas', '', '', artT); cS.width = cS.height = cT.width = cT.height = 736;
  const bars = {}; for (const [k, name, a, b] of [['beauty', 'Mỹ nhan (Làm đẹp tiên hiệp)', 0, 1], ['like', 'Giống ảnh', 0, 1], ['flat', 'Khử bóng', 0, 1], ['tone', 'Hòa màu da', 0, 1], ['edge', 'Mờ mép', 0, 1], ['top', 'Bỏ tóc trán', 0, 1]]) bars[k] = slide(name, F, a, b, opt[k], (v) => { opt[k] = v; touch(); });
  const sides = el('div', '', '', F); el('div', 'label', 'Lấy nửa mặt', sides); const sideRow = el('div', 'row', '', sides), sideB = [[0, 'Cả hai'], [-1, 'Nửa trái'], [1, 'Nửa phải']].map(([k, name]) => [k, button(name, sideRow, () => { mark(); opt.half = k; tone(); touch(); })]);
  button('Trả điểm về chỗ cũ', F, () => { mark(); moved = {}; if (src !== own) guess(); touch(); });
  el('p', 'note', 'Ảnh nằm trong máy của bạn, không gửi đi đâu. Hãy dùng ảnh của chính bạn hoặc ảnh được phép dùng.', F);

  // ---------- page: pixels ----------
  const X = pages.pixel, tools = el('div', 'row', '', X), tool = { name: 'brush', size: 14, soft: 0.6, force: 0.8 }, toolB = [['brush', 'Cọ'], ['pick', 'Hút màu'], ['erase', 'Tẩy nét vẽ'], ['smooth', 'Làm mịn'], ['push', 'Kéo da']].map(([k, name]) => [k, button(name, tools, () => { tool.name = k; tone(); })]);
  const colours = el('div', 'row', '', X), colour = el('input', '', '', colours); colour.type = 'color'; colour.value = '#8a3a34'; colour.setAttribute('aria-label', 'Màu cọ'); const undoB = button('Hoàn tác', colours, () => step(past, next)), redoB = button('Làm lại', colours, () => step(next, past));
  slide('Cỡ (điểm ảnh)', X, 1, 101, tool.size, (v) => { tool.size = Math.round(v); }); slide('Độ mềm', X, 0, 1, tool.soft, (v) => { tool.soft = v; }); slide('Lực', X, 0.02, 1, tool.force, (v) => { tool.force = v; });
  const artP = el('div', 'art', '', X), cP = el('canvas', '', '', artP); cP.width = cP.height = 736; const zoomRow = el('div', 'row', '', X), eye = { x: 0.5, y: 0.52, z: 1.45 };
  for (const [name, x, y, z] of [['Cả mặt', 0.5, 0.52, 1.45], ['Mắt trái', 0.33, 0.47, 5], ['Mắt phải', 0.67, 0.47, 5], ['Miệng', 0.5, 0.78, 5]]) button(name, zoomRow, () => { Object.assign(eye, { x, y, z }); drawP(); });
  el('p', 'note', 'Lăn chuột hoặc chụm hai ngón để phóng to, giữ chuột phải để dời ảnh. Phóng to đủ gần sẽ thấy lưới từng điểm ảnh.', X);

  // ---------- foot ----------
  const ready = () => { if (todo.size) tell('Hãy đặt đủ bốn điểm trên ảnh trước.'); return !todo.size; };
  button('Lưu mặt này cho game', foot, () => { if (!ready()) return; try { compute(N); writeFace(app.id, pack()); changed = false; tell('Đã lưu. Vào game là thấy mặt mới.'); } catch (e) { tell(`Không lưu được: ${e.message}`); } }, 'main');
  button('Về mặt gốc', foot, () => { writeFace(app.id, null); reset(); tell('Đã trả lại mặt gốc.'); });
  button('Xuất tệp', foot, () => { if (!ready()) return; compute(N); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(pack())], { type: 'application/json' })); a.download = `mat-${app.id}.json`; a.click(); URL.revokeObjectURL(a.href); });
  const openL = el('label', 'file', 'Mở tệp', foot), openF = el('input', '', '', openL); openF.type = 'file'; openF.accept = '.json'; openF.onchange = async () => { const f = openF.files[0]; openF.value = ''; if (!f) return; try { const d = JSON.parse(await f.text()); await unpackFace(d); mark(); await start_(d); changed = true; tell('Đã mở tệp mặt.'); } catch (e) { tell(e instanceof SyntaxError ? 'Tệp này không phải khuôn mặt của game' : e.message); } };
  const pack = () => { const f = features(T, brow); return packFace(result, { skin: gains, eye: f.eye, low: f.low, mouth: f.mouth, moved, morphA: [...morphA], morphB: [...morphB] }); };

  // ---------- undo ----------
  const past = [], next = [], snap = () => ({ paint: paint.k.getImageData(0, 0, N, N), push: push.d.slice(), moved: structuredClone(moved), S: structuredClone(S), src, todo: [...todo], opt: { ...opt } });
  function mark() { past.push(snap()); if (past.length > 12) past.shift(); next.length = 0; changed = true; tell(''); tone(); }
  function step(from, to) { if (!from.length) return; to.push(snap()); const p = from.pop(); paint.k.putImageData(p.paint, 0, 0); push.d.set(p.push); moved = p.moved; S = p.S; src = p.src; todo = new Set(p.todo); Object.assign(opt, p.opt); for (const k in bars) bars[k].set(opt[k]); tone(); touch(); }

  // ---------- the source ----------
  const px = (p) => [((p[0] / plane[1]) * 0.5 + 0.5) * N, (0.5 - ((p[1] - plane[0]) / plane[1]) * 0.5) * N], onPlane = () => Object.fromEntries(Object.entries(base).map(([k, p]) => [k, px(p)]));
  function fromOwn() { todo.clear(); src = own; S = onPlane(); if (src.moved) for (const k in S) S[k] = px([base[k][0] + (src.moved[k]?.[0] ?? 0), base[k][1] + (src.moved[k]?.[1] ?? 0)]); moved = structuredClone(src.moved ?? {}); quick = false; tone(); touch(); }
  function guess() { const { w, h } = src, a = Math.min(w, h * 0.8), cx = w / 2, cy = h * 0.46; const to = { eyeL: [cx - a * 0.17, cy], eyeR: [cx + a * 0.17, cy], lip: [cx, cy + a * 0.36], chin: [cx, cy + a * 0.55] }; place(to); }
  const quickAt = (P) => ({ eyeL: [(P.eyeInL[0] + P.eyeOutL[0]) / 2, (P.eyeInL[1] + P.eyeOutL[1]) / 2], eyeR: [(P.eyeInR[0] + P.eyeOutR[0]) / 2, (P.eyeInR[1] + P.eyeOutR[1]) / 2], lip: P.lipMid, chin: P.chin });
  /** Four points decide where all the others start: a straight map through eyes and mouth, then the chin stretches what lies below. */
  function place(q) { const b = quickAt(base), k3 = ['eyeL', 'eyeR', 'lip'], m = affine(k3.map((i) => b[i]), k3.map((i) => q[i])), c = m(b.chin), dx = q.chin[0] - c[0], dy = q.chin[1] - c[1]; S = Object.fromEntries(Object.entries(base).map(([id, p]) => { const [x, y] = m(p), k = clamp((b.lip[1] - p[1]) / (b.lip[1] - b.chin[1]), 0, 1); return [id, [x + dx * k, y + dy * k]]; })); }
  async function runAutoDetect(presetMorphA = null, presetMorphB = null, exactAnchors = null) {
    tell('Đang quét 29 điểm & tính cấu trúc xương mặt 3D (Smart Face-Scan)...');
    const { points, method } = await autoDetectFace29(src, base, exactAnchors);
    S = points;
    const m = computeBoneMorphs(S, base);
    for (let i = 0; i < 4; i++) {
      morphA[i] = presetMorphA ? presetMorphA[i] : m.morphA[i];
      morphB[i] = presetMorphB ? presetMorphB[i] : m.morphB[i];
    }
    syncMorphBars();
    quick = false;
    todo.clear();
    tone();
    touch();
    tell(`✦ Đã quét 29 điểm + tự động nặn xương mặt 3D (${method === 'calibrated-29' ? 'Chuẩn 3D CG' : method === 'native-cv-29' ? 'Nhận diện khuôn mặt' : 'Smart Scan cục bộ'})! Bạn có thể tinh chỉnh thêm thanh "Nặn Xương Mặt 3D".`);
  }
  async function take(f, presetMorphA = null, presetMorphB = null, exactAnchors = null) {
    let i; try { i = await createImageBitmap(f, { imageOrientation: 'from-image' }); } catch { tell('Không mở được ảnh này. Hãy thử tệp JPG, PNG hoặc WebP.'); return; } if (Math.min(i.width, i.height) < 96) { tell('Ảnh nhỏ quá, cần ít nhất 96 điểm ảnh mỗi cạnh.'); return; }
    mark(); const k = Math.min(1, 1600 / Math.max(i.width, i.height)), c = board(Math.round(i.width * k), Math.round(i.height * k)); pen(c).drawImage(i, 0, 0, c.width, c.height); src = { w: c.width, h: c.height, data: pen(c).getImageData(0, 0, c.width, c.height).data, c, photo: true }; moved = {}; push.d.fill(0); paint.k.clearRect(0, 0, N, N); viewS = { x: 0.5, y: 0.5, z: 1 };
    await runAutoDetect(presetMorphA, presetMorphB, exactAnchors);
  }
  file.onchange = () => { const f = file.files[0]; file.value = ''; if (f) take(f); }; artS.addEventListener('dragover', (e) => e.preventDefault()); artS.addEventListener('drop', (e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) take(f); });

  // ---------- the work ----------
  const touch = (rough = false) => { dirty = Math.max(dirty, rough ? 1 : 2); };
  const small = board(DRAFT), big = board(N), mixK = pen(board(DRAFT)), texS = faceTexture(null, DRAFT);
  function compute(n) {
    if (todo.size) { dirty = 0; return; }
    T = targets(base, src.photo ? S : null, opt.like, moved);
    if (src.photo && sculptOnly) {
      // True Where Winds Meet Smart-Scan: deform character's OWN native 3D face + 3D bone structure to match photo proportions (ZERO Ctrl+C/Ctrl+V photo paste!)
      const m = computeBoneMorphs(S, base);
      for (let i = 0; i < 4; i++) { morphA[i] = m.morphA[i] * opt.like; morphB[i] = m.morphB[i] * opt.like; }
      syncMorphBars();
    }
    const usePhotoPixels = src.photo && !sculptOnly;
    const p = usePhotoPixels
      ? bend(src, S, T, plane, n, { half: opt.half, push })
      : bend(own, onPlane(), T, plane, n, { half: opt.half, push });
    const out = usePhotoPixels ? settle(p, n, T, plane, skin, opt) : { skin: own.skin ?? [1, 1, 1] };
    gains = out.skin;
    if (n < N) {                                             // while a point is being dragged: a small picture, straight to the head
      const g = ink(big); ink(small).putImageData(new ImageData(p, n, n), 0, 0); for (const [k, m] of [[mixK, n], [g, N]]) { k.clearRect(0, 0, m, m); k.drawImage(small, 0, 0, m, m); k.drawImage(paint.c, 0, 0, m, m); }
      const q = features(T, brow); fillFace(texS, mixK.getImageData(0, 0, n, n).data); stage.who.wear({ texture: texS, skin: gains, eye: q.eye, low: q.low, mouth: q.mouth, morphA, morphB }); dirty = 0; return;
    }
    under.set(p);
    over(); const f = features(T, brow); stage.who.wear(src === own && !own.worn && !changed ? null : { texture: tex, skin: gains, eye: f.eye, low: f.low, mouth: f.mouth, morphA, morphB }); dirty = 0;
  }
  /** Painted pixels over the bent picture; both with their own transparency. box: only this part. */
  function over(x0 = 0, y0 = 0, w = N, h = N) {
    const P = paint.k.getImageData(x0, y0, w, h).data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((y + y0) * N + x + x0) * 4, j = (y * w + x) * 4, a = P[j + 3] / 255, b = under[i + 3] / 255, o = a + b * (1 - a); if (!a) { result[i] = under[i]; result[i + 1] = under[i + 1]; result[i + 2] = under[i + 2]; result[i + 3] = under[i + 3]; continue; } for (let c = 0; c < 3; c++) result[i + c] = (P[j + c] * a + under[i + c] * b * (1 - a)) / o; result[i + 3] = o * 255; }
    fillFace(tex, result); ink(big).putImageData(new ImageData(result, N, N), 0, 0);
  }

  // ---------- drawing the boards ----------
  let viewS = { x: 0.5, y: 0.5, z: 1 }, grab = null, hover = null; const viewT = { x: 0.5, y: 0.52, z: 1.35 };
  const skinCss = () => `rgb(${skin.map((c, i) => Math.round(255 * clamp(c * gains[i] ** 0.45, 0, 1))).join()})`;
  const frameS = () => { const m = Math.max(src.w, src.h), k = cS.width / m * viewS.z; return { k, x: cS.width / 2 - viewS.x * src.w * k, y: cS.height / 2 - viewS.y * src.h * k }; }, frameN = (c, v) => { const k = c.width / N * v.z; return { k, x: c.width / 2 - v.x * N * k, y: c.height / 2 - v.y * N * k }; };
  function dots(g, f, P, only) {
    const at = (p) => [p[0] * f.k + f.x, p[1] * f.k + f.y]; g.lineWidth = 1.5; g.strokeStyle = 'rgba(236,229,214,.55)'; for (const l of LINES) { if (l.some((i) => !P[i])) continue; g.beginPath(); l.forEach((i, n) => { const [x, y] = at(P[i]); if (n) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); }
    for (const [id, p] of Object.entries(only ?? P)) { const [x, y] = at(p), hot = id === hover; g.beginPath(); g.arc(x, y, only ? 11 : hot ? 8 : 5.5, 0, 7); g.fillStyle = hot ? '#d8b877' : 'rgba(23,27,26,.55)'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#ece5d6'; g.stroke(); if (only || hot) { const s = only ? QUICK_NAME[id] : nameOf(id); g.font = '21px system-ui, "Segoe UI", sans-serif'; const w = g.measureText(s).width, X = clamp(x + 16, 4, g.canvas.width - w - 12), Y = clamp(y + 34, 26, g.canvas.height - 10); g.fillStyle = 'rgba(23,27,26,.78)'; g.fillRect(X - 6, Y - 22, w + 12, 30); g.fillStyle = '#ece5d6'; g.fillText(s, X, Y); } }
  }
  function lens(g, img, w, h, p) { const s = 200, z = 5, W = g.canvas.width, X = grab && grab.x < W / 2 && grab.y < W / 2 ? W - s - 10 : 10; g.save(); g.beginPath(); g.rect(X, 10, s, s); g.clip(); g.fillStyle = '#121514'; g.fillRect(X, 10, s, s); g.imageSmoothingEnabled = false; const r = s / z / 2; g.drawImage(img, p[0] - r, p[1] - r, r * 2, r * 2, X, 10, s, s); g.strokeStyle = '#d8b877'; g.lineWidth = 2; g.beginPath(); g.moveTo(X + s / 2, 10 + s / 2 - 16); g.lineTo(X + s / 2, 10 + s / 2 + 16); g.moveTo(X + s / 2 - 16, 10 + s / 2); g.lineTo(X + s / 2 + 16, 10 + s / 2); g.stroke(); g.strokeRect(X + 1, 11, s - 2, s - 2); g.restore(); }
  function drawS() { if (!src?.photo) return; const g = ink(cS), f = frameS(); g.fillStyle = '#121514'; g.fillRect(0, 0, cS.width, cS.height); g.drawImage(src.c, f.x, f.y, src.w * f.k, src.h * f.k); dots(g, f, S, quick ? quickAt(S) : null); if (grab?.on === 'S') lens(g, src.c, src.w, src.h, grab.p()); }
  const Tpx = () => Object.fromEntries(Object.entries(T).filter(([k]) => !FIXED.has(k)).map(([k, p]) => [k, px(p)]));
  function drawT() { const g = ink(cT), f = frameN(cT, viewT); g.fillStyle = skinCss(); g.fillRect(0, 0, cT.width, cT.height); g.drawImage(big, f.x, f.y, N * f.k, N * f.k); dots(g, f, Tpx()); if (grab?.on === 'T') lens(g, big, N, N, grab.p()); }
  function drawP() { const g = ink(cP), f = frameN(cP, eye); g.imageSmoothingEnabled = f.k < 3; g.fillStyle = skinCss(); g.fillRect(0, 0, cP.width, cP.height); g.drawImage(big, f.x, f.y, N * f.k, N * f.k); if (f.k >= 9) { g.strokeStyle = 'rgba(23,27,26,.28)'; g.lineWidth = 1; g.beginPath(); for (let i = Math.ceil(-f.x / f.k); i * f.k + f.x < cP.width; i++) { g.moveTo(i * f.k + f.x, 0); g.lineTo(i * f.k + f.x, cP.height); } for (let i = Math.ceil(-f.y / f.k); i * f.k + f.y < cP.height; i++) { g.moveTo(0, i * f.k + f.y); g.lineTo(cP.width, i * f.k + f.y); } g.stroke(); } if (tip) { g.beginPath(); g.arc(tip[0], tip[1], Math.max(3, tool.size / 2 * f.k), 0, 7); g.lineWidth = 3; g.strokeStyle = 'rgba(23,27,26,.6)'; g.stroke(); g.lineWidth = 1.5; g.strokeStyle = '#ece5d6'; g.stroke(); } }
  const drawAll = () => { if (shown === 'face') { drawS(); drawT(); } else if (shown === 'pixel') drawP(); };

  // ---------- hands on the boards ----------
  const spot = (c, e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * c.width, (e.clientY - r.top) / r.height * c.height]; };
  function hands(c, frame, view, size, { down, move, up, idle }) {
    const on = new Map(); let pan = null, gap = 0; const zoom = (k, [x, y]) => { const f = frame(), z = clamp(view().z * k, 1, 40), [w, h] = size(), u = (x - f.x) / f.k / w, v = (y - f.y) / f.k / h, r = z / view().z; Object.assign(view(), { z, x: clamp(u + (view().x - u) / r, 0, 1), y: clamp(v + (view().y - v) / r, 0, 1) }); drawAll(); }, shift = (dx, dy) => { const f = frame(), [w, h] = size(); view().x = clamp(view().x - dx / f.k / w, 0, 1); view().y = clamp(view().y - dy / f.k / h, 0, 1); drawAll(); };
    c.addEventListener('contextmenu', (e) => e.preventDefault()); c.addEventListener('wheel', (e) => { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.0015), spot(c, e)); }, { passive: false });
    c.addEventListener('pointerdown', (e) => { c.setPointerCapture(e.pointerId); const p = spot(c, e); on.set(e.pointerId, p); if (on.size === 2) { up?.(true); pan = 'two'; gap = 0; } else if (e.button === 2 || e.button === 1) pan = 'one'; else { pan = null; down(p); } });
    c.addEventListener('pointermove', (e) => { const p = spot(c, e), o = on.get(e.pointerId); if (!o) { idle?.(p); return; } on.set(e.pointerId, p); if (pan === 'one') shift(p[0] - o[0], p[1] - o[1]); else if (pan === 'two') { const [a, b] = [...on.values()]; if (!b) return; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom(d / gap, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); shift((p[0] - o[0]) / 2, (p[1] - o[1]) / 2); gap = d; } else move(p); });
    for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, (e) => { on.delete(e.pointerId); if (!on.size) { if (!pan) up?.(false); pan = null; } }); c.addEventListener('pointerleave', () => { if (!on.size) { hover = null; tip = null; drawAll(); } });
  }
  const nearest = (P, f, [x, y], max) => { let b = null, m = max; for (const [k, p] of Object.entries(P)) { const d = Math.hypot(p[0] * f.k + f.x - x, p[1] * f.k + f.y - y); if (d < m) { m = d; b = k; } } return b; };
  const list = () => (quick ? quickAt(S) : S);
  hands(cS, frameS, () => viewS, () => [src.w, src.h], {
    down(p) { if (!src.photo) return; const id = nearest(list(), frameS(), p, 60); if (!id) return; mark(); const at = list()[id], f = frameS(); grab = { on: 'S', id, dx: at[0] - (p[0] - f.x) / f.k, dy: at[1] - (p[1] - f.y) / f.k, x: p[0], y: p[1], p: () => list()[id] }; hover = id; if (todo.delete(id)) tone(); drawS(); },
    move(p) { if (grab?.on !== 'S') return; const f = frameS(), q = [clamp((p[0] - f.x) / f.k + grab.dx, 0, src.w), clamp((p[1] - f.y) / f.k + grab.dy, 0, src.h)]; Object.assign(grab, { x: p[0], y: p[1] }); if (quick) place({ ...quickAt(S), [grab.id]: q }); else S[grab.id] = q; touch(true); drawS(); },
    up() { grab = null; touch(); }, idle(p) { if (!src?.photo) return; const h = nearest(list(), frameS(), p, 26); if (h !== hover) { hover = h; drawS(); } },
  });
  hands(cT, () => frameN(cT, viewT), () => viewT, () => [N, N], {
    down(p) { const f = frameN(cT, viewT), id = nearest(Tpx(), f, p, 40); if (!id) return; mark(); grab = { on: 'T', id, last: p, x: p[0], y: p[1], p: () => px(T[id]) }; hover = id; drawT(); },
    move(p) { if (grab?.on !== 'T') return; const f = frameN(cT, viewT), k = 2 * plane[1] / (f.k * N), dx = (p[0] - grab.last[0]) * k, dy = -(p[1] - grab.last[1]) * k, id = grab.id, o = twin(id), add = (i, x, y) => { const m = moved[i] ?? [0, 0]; moved[i] = [m[0] + x, m[1] + y]; }; add(id, o === id ? 0 : dx, dy); if (o !== id) add(o, -dx, dy); Object.assign(grab, { last: p, x: p[0], y: p[1] }); touch(true); },
    up() { grab = null; touch(); }, idle(p) { const h = nearest(Tpx(), frameN(cT, viewT), p, 26); if (h !== hover) { hover = h; drawT(); } },
  });
  // pixels
  let tip = null, trail = null; const stampAt = (x, y, s, go) => { const r = tool.size / 2, a = Math.max(0, Math.floor(x - r - 1)), b = Math.max(0, Math.floor(y - r - 1)), w = Math.min(N, Math.ceil(x + r + 1)) - a, h = Math.min(N, Math.ceil(y + r + 1)) - b; if (w <= 0 || h <= 0) return null; go(a, b, w, h, (i, j) => { const d = Math.hypot(i + a + 0.5 - x, j + b + 0.5 - y); if (tool.size <= 1.5) return i + a === Math.floor(x) && j + b === Math.floor(y) ? s : 0; const e = r * (1 - tool.soft); return d > r ? 0 : d <= e ? s : s * (1 - ((d - e) / (r - e)) ** 2) ** 2; }); return [a, b, w, h]; };
  function dab(x, y) {
    const c = [1, 3, 5].map((i) => parseInt(colour.value.slice(i, i + 2), 16)), t = tool.name, box = stampAt(x, y, tool.force, (a, b, w, h, k) => {
      const I = paint.k.getImageData(a, b, w, h), d = I.data; let R = null; if (t === 'smooth') { const m = Math.max(1, Math.round(tool.size / 10)), r = new Float32Array(w * h * 4); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let n = 0; const s = [0, 0, 0, 0]; for (let v = -m; v <= m; v++) for (let u = -m; u <= m; u++) { const X = clamp(a + i + u, 0, N - 1), Y = clamp(b + j + v, 0, N - 1), q = (Y * N + X) * 4, A = result[q + 3]; s[0] += result[q] * A; s[1] += result[q + 1] * A; s[2] += result[q + 2] * A; s[3] += A; n++; } const q = (j * w + i) * 4; for (let e = 0; e < 3; e++) r[q + e] = s[3] ? s[e] / s[3] : 0; r[q + 3] = s[3] / n; } R = r; }
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let s = k(i, j); if (s <= 0) continue; const q = (j * w + i) * 4, A = d[q + 3] / 255; if (t === 'erase') { d[q + 3] = 255 * A * (1 - s); continue; } if (R) { if (R[q + 3] < 8) continue; s *= R[q + 3] / 255; } const o = s + A * (1 - s); for (let e = 0; e < 3; e++) d[q + e] = ((R ? R[q + e] : c[e]) * s + d[q + e] * A * (1 - s)) / o; d[q + 3] = o * 255; }
      paint.k.putImageData(I, a, b);
    }); return box;
  }
  function pull(x, y, dx, dy) { const r = Math.max(tool.size * 1.6, 24), s = N / (G - 1), m = 2 * plane[1] / N; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const d = Math.hypot(i * s - x, j * s - y); if (d >= r) continue; const k = (1 - (d / r) ** 2) ** 2 * tool.force, q = (j * G + i) * 2; push.d[q] = clamp(push.d[q] - dx * k * m, -0.012, 0.012); push.d[q + 1] = clamp(push.d[q + 1] + dy * k * m, -0.012, 0.012); } }
  const at = (p) => { const f = frameN(cP, eye); return [(p[0] - f.x) / f.k, (p[1] - f.y) / f.k]; };
  function sip([x, y]) { const i = (clamp(y | 0, 0, N - 1) * N + clamp(x | 0, 0, N - 1)) * 4; if (result[i + 3] < 8) return; colour.value = `#${[0, 1, 2].map((c) => result[i + c].toString(16).padStart(2, '0')).join('')}`; }
  hands(cP, () => frameN(cP, eye), () => eye, () => [N, N], {
    down(p) { tip = p; const q = at(p); if (tool.name === 'pick') { sip(q); return; } mark(); trail = q; if (tool.name !== 'push') { const b = dab(...q); if (b) over(...b); worn(); } drawP(); },
    move(p) { tip = p; const q = at(p); if (tool.name === 'pick') { sip(q); drawP(); return; } if (!trail) return; const dx = q[0] - trail[0], dy = q[1] - trail[1], d = Math.hypot(dx, dy); if (tool.name === 'push') { pull(q[0], q[1], dx, dy); trail = q; touch(true); drawP(); return; } const gapD = Math.max(1, tool.size * 0.22), n = Math.floor(d / gapD); if (!n) { drawP(); return; } let l = N, t = N, r = 0, u = 0; for (let k = 1; k <= n; k++) { const b = dab(trail[0] + dx * k * gapD / d, trail[1] + dy * k * gapD / d); if (b) { l = Math.min(l, b[0]); t = Math.min(t, b[1]); r = Math.max(r, b[0] + b[2]); u = Math.max(u, b[1] + b[3]); } } trail = [trail[0] + dx * n * gapD / d, trail[1] + dy * n * gapD / d]; if (r > l) over(l, t, r - l, u - t); drawP(); },
    up() { if (trail && tool.name === 'push') touch(); trail = null; }, idle(p) { tip = p; drawP(); },
  });
  const worn = () => { const f = features(T, brow); stage.who.wear({ texture: tex, skin: gains, eye: f.eye, low: f.low, mouth: f.mouth, morphA, morphB }); };
  addEventListener('keydown', (e) => { if (!(e.ctrlKey || e.metaKey) || off) return; const k = e.key.toLowerCase(); if (k === 'z' && !e.shiftKey) { e.preventDefault(); step(past, next); } else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); step(next, past); } });

  // ---------- state of the buttons ----------
  let shown = 'move';
  function tone() { const photo = !!src?.photo; colS.style.display = photo ? '' : 'none'; pair.classList.toggle('two', photo); sides.style.display = photo ? '' : 'none'; F.querySelectorAll(':scope > .slide').forEach((e) => { e.style.display = photo ? '' : 'none'; }); drop.disabled = !photo; autoB.disabled = !photo; modeSculptB.classList.toggle('on', sculptOnly); modePasteB.classList.toggle('on', !sculptOnly); quickB.classList.toggle('on', quick); allB.classList.toggle('on', !quick); sideB.forEach(([k, b]) => b.classList.toggle('on', k === opt.half)); toolB.forEach(([k, b]) => b.classList.toggle('on', k === tool.name)); undoB.disabled = !past.length; redoB.disabled = !next.length; hint.textContent = photo ? (todo.size ? `Kéo từng điểm vào đúng chỗ trên ảnh. Còn: ${[...todo].map((k) => QUICK_NAME[k].toLowerCase()).join(', ')}.` : sculptOnly ? 'Chế độ Học Tỉ Lệ 3D: chỉ lấy độ cao/rộng/khối xương từ 29 điểm ảnh để nặn lên khuôn mặt 3D gốc (KHÔNG dán ảnh).' : 'Đang dán trực tiếp pixel ảnh gốc lên mặt.') : 'Chọn ảnh mẫu: hệ thống sẽ quét 29 điểm đo tỉ lệ mắt/mũi/môi/cằm/gò má rồi tự động nặn lên khuôn mặt 3D gốc (không dán đè ảnh).'; drawAll(); }
  function reset() { own.worn = false; own.moved = null; own.skin = null; own.data = own.first; own.c = own.firstC; past.length = next.length = 0; paint.k.clearRect(0, 0, N, N); push.d.fill(0); opt.half = 0; morphA.fill(0); morphB.fill(0); syncMorphBars(); changed = false; fromOwn(); compute(N); drawAll(); }
  async function start_(d) { const p = await unpackFace(d), c = board(N); pen(c).putImageData(new ImageData(new Uint8ClampedArray(p), N, N), 0, 0); Object.assign(own, { data: p, c, worn: true, moved: d.moved ?? null, skin: d.skin }); paint.k.clearRect(0, 0, N, N); push.d.fill(0); opt.half = 0; for (let i = 0; i < 4; i++) { morphA[i] = d.morphA?.[i] ?? 0; morphB[i] = d.morphB?.[i] ?? 0; } syncMorphBars(); fromOwn(); compute(N); drawAll(); }
  return {
    /** A new person stands on the stage. */
    async wear() {
      const { head, uniforms } = stage.who, i = uniforms.tFace.value.image, c = board(N); pen(c).drawImage(i, 0, 0, N, N); const d = pen(c).getImageData(0, 0, N, N).data; plane = head.plane; skin = head.skin; brow = head.face.brow[1]; base = template(head.face); own = { w: N, h: N, data: d, first: d, c, firstC: c, worn: false }; filterPresetsByGender(head.face.fem); reset(); const f = readFace(app.id); if (f) await start_(f); tell('');
    },
    show(k) { shown = k; tone(); }, frame() { if (dirty) { compute(dirty === 1 ? DRAFT : N); drawAll(); } },
    take, api: { get idle() { return !dirty; }, get S() { return S; }, get T() { return T; }, opt, tool, touch, place, setQuick(q) { quick = q; tone(); }, compute: () => { compute(N); drawAll(); }, get result() { return result; }, bars, get src() { return src; } },
  };
}
