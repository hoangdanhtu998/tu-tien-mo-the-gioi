// Faces the player made or picked from the 100-face East Asian catalog, kept in this browser only.
import * as THREE from 'three';
import { buildCatalogFace, FACE_BY_ID } from '../data/face-catalog.js';

const key = (id) => `face:${id}`, presetKey = (id) => `facePreset:${id}`, SIZE = 1024;
const image = (url) => new Promise((yes, no) => { const i = new Image(); i.onload = () => yes(i); i.onerror = () => no(new Error('Không đọc được ảnh mặt')); i.src = url; });
/** Rows of a canvas run downward, those of a texture upward. */
export function faceTexture(px, n = SIZE) { const t = new THREE.DataTexture(new Uint8Array(n * n * 4), n, n, THREE.RGBAFormat); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; if (px) fillFace(t, px); return t; }
export function fillFace(t, px) { const { data, width: n, height: h } = t.image; for (let y = 0; y < h; y++) data.set(px.subarray(y * n * 4, (y + 1) * n * 4), (h - 1 - y) * n * 4); t.needsUpdate = true; }
const good = (f) => f && f.v === 1 && [f.col, f.mask].every((s) => typeof s === 'string' && s.startsWith('data:image/')) && [[f.skin, 3], [f.eye, 4], [f.mouth, 4]].every(([a, n]) => Array.isArray(a) && a.length === n && a.every(Number.isFinite)) && Number.isFinite(f.low);
/** Pictures to pixels. */
export async function unpackFace(f) {
  if (!good(f)) throw new Error('Tệp này không phải khuôn mặt của game'); const [c, m] = await Promise.all([image(f.col), image(f.mask)]), k = new OffscreenCanvas(SIZE, SIZE).getContext('2d', { willReadFrequently: true });
  k.drawImage(m, 0, 0, SIZE, SIZE); const a = k.getImageData(0, 0, SIZE, SIZE).data; k.drawImage(c, 0, 0, SIZE, SIZE); const px = k.getImageData(0, 0, SIZE, SIZE).data; for (let i = 0; i < px.length; i += 4) px[i + 3] = a[i]; return px;
}
/** Pixels to pictures. Colour and edge apart, because a canvas forgets the colour of see-through pixels. */
export function packFace(px, numbers) {
  const c = document.createElement('canvas'); c.width = c.height = SIZE; const k = c.getContext('2d'), I = new ImageData(new Uint8ClampedArray(px), SIZE, SIZE); for (let i = 3; i < I.data.length; i += 4) I.data[i] = 255; k.putImageData(I, 0, 0); const col = c.toDataURL('image/webp', 0.92);
  for (let i = 0; i < px.length; i += 4) { I.data[i] = I.data[i + 1] = I.data[i + 2] = px[i + 3]; } k.putImageData(I, 0, 0); const s = document.createElement('canvas'); s.width = s.height = 256; s.getContext('2d').drawImage(c, 0, 0, 256, 256); return { v: 1, col, mask: s.toDataURL('image/webp', 0.92), ...numbers };
}
export const readFace = (id) => { try { const f = JSON.parse(localStorage.getItem(key(id)) ?? 'null'); return good(f) ? f : null; } catch { return null; } };
export const writeFace = (id, f) => {
  if (f) { localStorage.setItem(key(id), JSON.stringify(f)); localStorage.removeItem(presetKey(id)); }
  else { localStorage.removeItem(key(id)); localStorage.removeItem(presetKey(id)); }
};
export const readFacePreset = (id) => { try { const p = localStorage.getItem(presetKey(id)); return p && FACE_BY_ID[p] ? p : null; } catch { return null; } };
export const writeFacePreset = (id, presetId) => {
  try {
    if (presetId && FACE_BY_ID[presetId]) {
      localStorage.setItem(presetKey(id), presetId);
      localStorage.removeItem(key(id));
    } else {
      localStorage.removeItem(presetKey(id));
    }
  } catch { /* private mode */ }
};
/** The face made or picked for this person, ready to wear, or null (uses character's original face). */
export async function wornFace(id) {
  const pid = readFacePreset(id);
  if (pid) { try { return await buildCatalogFace(pid, 512); } catch { /* fallback */ } }
  const f = readFace(id);
  if (!f) return null;
  try { return { ...f, texture: faceTexture(await unpackFace(f)) }; } catch { return null; }
}
