// Verify adaptation with repeatable frame intervals, independent of display refresh.
import assert from 'node:assert/strict';
import { resolution } from '../src/render/scale.js';

Object.assign(globalThis,{devicePixelRatio:2,innerWidth:3840,innerHeight:2160});
let ratio,changes=0;
const renderer={
  setPixelRatio(r){ratio=r;changes++;},
  setSize(w,h,css){assert.deepEqual([w,h,css],[3840,2160,false]);},
};
const auto=resolution(renderer,1.5);
auto.size();
const ceiling=ratio;
assert(Math.abs(ceiling*ceiling*innerWidth*innerHeight-2304000)<.1);
let t=0;
const feed=(n,hz)=>{for(let i=0;i<n;i++)auto.frame(t+=1/hz);};
feed(105,24);assert.equal(auto.scale,.63);
assert(Math.abs(ratio-ceiling*.63)<.001);
feed(240,60);assert.equal(auto.scale,.63);
feed(480,40);assert.equal(auto.scale,.63);
feed(1500,60);assert.equal(auto.scale,1);
const count=changes;
feed(100,1);assert.equal(changes,count);
const still=resolution(renderer,1,false);
still.size();
for(let i=0;i<500;i++)still.frame(i/23);
assert.equal(still.scale,1);assert.equal(ratio,1);
console.log('PASS resolution ceiling, floor, recovery, suspended tab, CSS and fixed shots');
