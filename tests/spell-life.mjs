import { strict as assert } from 'node:assert';
import * as T from 'three';
import { MOVES } from '../src/combat/moves.js';
import { SPELLS } from '../src/fx/spells.js';
import { THO_WIRE } from '../src/timing.js';

const scene=new T.Scene(),start=7,seen=new Map(),shared=[];
for(const [id,moves] of Object.entries(MOVES))for(const move of moves){
  const origin={x:-2.35,y:4,z:10,move,face:.33};
  const effect=SPELLS[id].make(origin,scene,start);
  const root=scene.children[0],t=root.userData.timing;
  assert.equal(scene.children.length,1);
  const creation=root.position.clone();
  origin.x=10;
  assert(effect.update(start-.1)&&!root.visible);
  const core=root.children.find(c=>c.renderOrder===3);
  const {phase,beat}=core.material.uniforms;
  const mesh=core.geometry.getAttribute('position').array;
  assert(mesh.every(Number.isFinite));
  // Compare actual vertex streams, independently of colour, shader and recipe names.
  const geometry=Buffer.from(mesh.buffer,mesh.byteOffset,mesh.byteLength).toString('base64');
  if(seen.has(geometry)) shared.push([seen.get(geometry),move.vfx]);
  seen.set(geometry,move.vfx);
  function sample(age){
    assert(effect.update(start+age)&&root.visible);
    assert(root.position.equals(creation));
    return [...phase.value,...beat.value,...core.scale];
  }
  const lock=sample(t.lock+.001);
  assert.deepEqual(sample(t.hit-.001),lock,move.vfx);
  const peak=sample(t.peak);
  assert(peak[5]>.999);
  sample(t.life-.001);
  assert.deepEqual(sample(t.peak),peak);
  assert.equal(effect.update(start+t.life),false);
  effect.dispose();
  assert.equal(scene.children.length,0);
}
assert.equal(THO_WIRE.gravity,7);
assert.equal(THO_WIRE.flight,1.4);
assert.deepEqual(shared,[]);
assert.equal(seen.size,172);
console.log('PASS',seen.size,'distinct base meshes, fixed origins, hold, hit, seek and disposal');

