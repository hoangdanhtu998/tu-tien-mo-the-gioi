// Thổ Bật from the TsubuNova flipbook: a camera-facing sprite that steps through the 6 × 6 atlas.
// The atlas is exported from TsubuNova (tsubunova_export_flipbook) and stored in public/fx/tho-bat/.
// The frame at a given tau is fixed; nothing here reads a clock or Math.random.
import * as THREE from 'three';
import { THO_SHEET as S } from '../timing.js';

const ATLAS = './fx/tho-bat/atlas.png';
const base = new THREE.TextureLoader().load(ATLAS);
base.colorSpace = THREE.SRGBColorSpace;
base.generateMipmaps = false;
base.minFilter = THREE.LinearFilter;
base.repeat.set(1 / S.cols, 1 / S.rows);

/** One Thổ Bật card at origin {x, y, z}, turned to face the camera each frame. update(t) returns false once it has finished. */
export function makeSheetFx(origin, scene, camera, start) {
  const tex = base.clone();
  tex.needsUpdate = true;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false });
  const geo = new THREE.PlaneGeometry(S.size, S.size);
  const card = new THREE.Mesh(geo, mat);
  card.position.set(origin.x, origin.y + S.lift, origin.z);
  card.visible = false;
  scene.add(card);
  let shown = -1;
  return {
    update(t) {
      const tau = t - start;
      if (tau < 0) { card.visible = false; return true; }
      if (tau > S.life) return false;
      const idx = Math.min(S.frames - 1, Math.floor(tau * S.fps));
      if (idx !== shown) {
        shown = idx;
        const col = idx % S.cols, row = Math.floor(idx / S.cols);
        tex.offset.set(col / S.cols, 1 - (row + 1) / S.rows);
      }
      card.quaternion.copy(camera.quaternion);
      card.visible = true;
      return true;
    },
    dispose() {
      scene.remove(card);
      geo.dispose(); tex.dispose(); mat.dispose();
    },
  };
}
