// Developer aid: prints timing of the land and writes nothing.
import { heightAt, riverX } from '../src/world/terrain-height.js';
let t = performance.now(); heightAt(0, 0); console.log('erosion ms', (performance.now() - t).toFixed(0));
t = performance.now(); let n = 0; for (let i = 0; i < 100000; i++) n += heightAt((i % 317) * 4 - 600, (i % 311) * 4 - 600);
console.log('100k samples ms', (performance.now() - t).toFixed(0));
for (const z of [-1900, -1500, -900, -300, 0, 300]) console.log(z, [-900, -500, -300, -200, -100, -40, 0, 40, 100, 200, 300, 500, 900].map((d) => heightAt(riverX(z) + d, z).toFixed(0)).join(' '));
