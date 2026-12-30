import assert from 'node:assert/strict';
import {Scene} from 'three';
import {makeWardens} from '../src/world/wardens.js';
import {RULES} from '../src/arena/rules.js';
import {SPIRIT} from '../src/timing.js';
import {getSites} from '../src/world/terrain-height.js';
globalThis.document={createElement:()=>({style:{}}),body:{append(){}}};
const pads=Object.fromEntries(getSites().pads.map(p=>[p.id,p]));
for(const low of [true,false]){
 const scene=new Scene(),st={hp:160,maxHp:160},wins=[];
 const w=makeWardens({low,scene,st,pads,walk:{groundAt:()=>0},win:m=>wins.push(m.index),notify:()=>{}});
 let t=0;
 for(const m of w.mobs){
   st.hp=st.maxHp;const p={x:m.x,y:0,z:m.z-3},frame=(dt,x=p.x)=>w.update(t+=dt,x,0,p.z);
   frame(1);
   const r=RULES['cu-kiem-mon-j'];
   w.cast(r,p,Math.PI,t);frame(1);assert.equal(m.hp,m.max);
   w.cast(r,p,0,t);frame(.001);assert.equal(m.hp,m.max);
   frame(1);assert(m.hp<m.max);frame(.5);assert(m.wind);
   frame(1.3,p.x+3);assert.equal(st.hp,160);
   frame(3);frame(1.3);assert.equal(st.hp,160-m.attack);
   st.hp=1;frame(3);frame(1.3);assert(!m.active&&m.hp===m.max&&st.hp===48);
   st.hp=160;frame(7);
   for(let i=0;i<30&&m.hp;i++){w.cast(r,p,0,t);frame(1,p.x+3);}
   assert.equal(m.hp,0);assert.equal(wins.length,m.index+1);
   frame(SPIRIT.respawn+.01);assert.equal(m.hp,m.max);assert(!m.active);
   w.cast(r,p,0,t);w.reset();frame(1);assert.equal(m.hp,m.max);
   assert(m.art.mesh.geometry.attributes.position.array.every(Number.isFinite));
 }
 console.log('PASS world wardens',low?'low':'full',wins);
}

