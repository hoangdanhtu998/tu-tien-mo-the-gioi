// The walking world of one tier without a browser: same ground, walls, trees and rocks as the game.
import { makeVillage } from '../src/world/village.js';
import { plantForest } from '../src/world/forest.js';
import { placeRocks } from '../src/world/details.js';
import { heightAt, siteMask } from '../src/world/terrain-height.js';
import { makeGround, patchReach } from '../src/world/ground.js';
import { makeWalk } from '../src/world/walk.js';
import { onTrack } from '../src/render/camera-path.js';
import { TIERS } from '../src/quality.js';
export function openGround(name) {
  const q = TIERS[name], v = makeVillage(), maps = { normalData: new Uint8Array(4 * 64 * 64), size: 64, normal: {} };
  const coarse = makeGround(q.grid).userData.heightOn, drawn = (x, z) => (siteMask(x, z, patchReach(q.grid)) > 0.04 ? Math.max(coarse(x, z), heightAt(x, z)) : coarse(x, z));
  const { trees } = plantForest({ ...q, clumpStep: 400 }, maps, onTrack, drawn);
  return { walk: makeWalk({ ...v, trees, rocks: placeRocks(q.rocks, v.boulders), drawn }), drawn, village: v, trees };
}
