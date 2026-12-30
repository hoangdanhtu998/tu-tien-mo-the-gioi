import assert from 'node:assert/strict';
import {Vector3,Quaternion} from 'three';
import {newPose,ride,flightBank} from '../src/player/gait.js';
import {B} from '../src/player/bones.js';
const pose=newPose();
let max=0,n=0;
for(const v of [0,3,6,12])for(const turnRate of [-6,-1,0,1,6])
for(const flyPitch of [-.24,0,.24])for(const crouch of [0,.14])for(let j=0;j<24;j++){
  const state={v,t:j*.15,turnRate,flyPitch};
  ride(pose,state,crouch);
  assert(Math.abs(flightBank(turnRate))<=.35);
  for(const q of pose.turn)assert(Math.abs(q.length()-1)<1e-6);
  for(const side of [-1,1]){
    const i=side>0?B.thighL:B.thighR;
    const p=new Vector3(.09*side,.9+pose.lift,0);
    const q=new Quaternion();
    for(const [joint,h] of [[i,.41],[i+1,.405],[i+2,.085]]){
      q.multiply(pose.turn[joint]);
      p.add(new Vector3(0,-h,0).applyQuaternion(q));
    }
    max=Math.max(max,p.distanceTo(new Vector3(.09*side,0,.145*side)));
  }
  n++;
}
assert(max<.00001);
console.log('PASS',n,'rider poses, maximum sole error (m) in saddle coordinates',max);
import {makeMover} from '../src/player/mover.js';
import {GAIT} from '../src/timing.js';
const flat={feetAt:()=>0,groundAt:()=>0,canStand:()=>true};
const forward={x:0,z:1};
const mover=makeMover(flat,null,{x:0,z:0,face:0});
const step=(count,input=forward)=>{for(let i=0;i<count;i++)mover.tick(input);};
mover.setFlight({active:true,speedMult:2.35,span:15});
step(120);
const speed=mover.state.v;
assert.equal(speed,GAIT.run*2.35);
mover.setFlight({climb:1});step(500);
assert.equal(mover.state.v,speed);
assert(Math.abs(mover.state.flyAlt-120)<.01);
mover.setFlight({climb:0});step(60,{x:1,z:0});
assert(Math.abs(mover.state.face-Math.PI/2)<.01);
mover.setFlight({climb:-1});step(550);
assert(mover.state.flyAlt<.001);
assert.equal(mover.state.v,speed);
mover.setFlight({active:false});step(120);
assert.equal(mover.state.v,GAIT.run);
const hill=makeMover({...flat,groundAt:(x,z)=>Math.max(0,16-Math.abs(z-24)*2)},null,{x:0,z:0,face:0});
hill.setFlight({active:true,speedMult:2.35,span:12});
let peak=0;
for(let i=0;i<360;i++){
  hill.tick(forward);
  if(hill.state.z<16)peak=Math.max(peak,hill.state.y);
}
assert(peak>10 && hill.state.y<.3);
console.log('PASS climb, turn, altitude cap, descend, dismount and approach to ridge');
