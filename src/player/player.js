// Ties the character together: state, pose, body, camera. Everything is drawn from the time t it is given.
import {Euler} from 'three';
import { GAIT, SOFT } from '../timing.js';
import { PLACES } from '../world/place-list.js';
import { spotAt, seatAt } from '../world/place-build.js';
import {regalia} from './regalia.js';
import {makeFan} from './fan.js';
import { makeFlyingSword } from './flying-sword.js';
import { sectOfPerson } from '../combat/fight.js';
import { makePerson } from './person.js';
import { ride, flightBank, newPose, stride, seated, blend, strideOf } from './gait.js';
import { makeRoutes } from './route.js';
import { makeMover } from './mover.js';
import { makeCastPose } from './cast-pose.js';
import { makeEvadePose } from './evade.js';
import { sampleLunge } from './lunge-pose.js';
import { makeRiverPose } from './river-pose.js';
import { makeFollow, solidCells } from './follow.js';
import { clamp, mix, smooth } from '../world/noise.js';

export const REST = { sit: ['sit', 'Ngồi'], meditate: ['meditate', 'Ngồi thiền'], 'break through': ['meditate', 'Ngồi thiền'] };
const LYING = PLACES.flatMap((p) => p.spots.filter((s) => s.seat).map((s) => { const back = spotAt(p, s), at = seatAt(p, s); return { ...at, kind: REST[s.do][0], label: REST[s.do][1], back, place: p.id, spot: s.id }; }));
export const findSpot = (id) => { const [a, b] = id.split('/'), p = PLACES.find((q) => q.id === a), s = p.spots.find((q) => q.id === (b ?? p.stop)); return { place: p, spot: s, at: spotAt(p, s) }; };
export const seatFor = (id) => { const [a, b] = id.split('/'); return LYING.find((s) => s.place === a && s.spot === b); };

export function makePlayer(world, start, data) {
  const { walk, U } = world, body = makePerson(data, { fine: world.quality.fineBody, studio:!!world.arena }), routes = world.arena ? null : makeRoutes(walk), mover = makeMover(walk, routes, start), follow = makeFollow(walk, world.arena ? new Set() : solidCells(world.village.geometry, walk));
  const outfit=regalia(body.mesh,data.id,body.uniforms);
  // The fan belongs to Hoàng Phong Cốc (the 'tho' person). Other people carry no fan.
  const fan=data.id==='tho'?makeFan(body.mesh,body.uniforms,{fine:world.quality.fineBody}):null;
  const flySword=makeFlyingSword(sectOfPerson(data.id));
  world.scene.add(flySword.root);
  const drop=body.drop;body.drop=()=>{outfit.dispose();fan?.dispose();flySword.dispose();world.scene.remove(flySword.root);drop();};
  const P = newPose(), A = newPose(), Z = newPose(); world.scene.add(body.mesh); let last = null, owed = 0;
  U.uWho.value.w = 1; follow.state.yaw = start.face;

  let folded = 0, mountLift = 0;
  const deck=new Euler();
  const casting = makeCastPose();
  const river=data.id==='thuy-vu'?makeRiverPose():null;
  const evading=makeEvadePose();
  let lunge=null;
  function draw(o, time = o.t) {
    let y = o.y + (o.seat ? 0 : mountLift), x = o.x, z = o.z, face = o.face, k = 0;
    const g = (ahead, side) => clamp(walk.feetAt(x + Math.sin(face) * ahead + Math.cos(face) * side, z + Math.cos(face) * ahead - Math.sin(face) * side) - y, -0.55, 0.55);
    const evade=o.seat?null:evading.sample(time,face)??sampleLunge(lunge,time,face);
    const mounted=mountLift>0&&!o.seat;
    const crouch=casting.prepare(time,o.v,!!o.seat)+(evade?.crouch??0);
    if(mounted)ride(A,o,crouch);
    else stride(A,o,g,crouch,evade);
    evading.apply(A,evade);
    casting.apply(A, o.v);
    river?.apply(A,time,o.v);
    let pose = A;
    if (o.seat && o.sit > 0) {
      k = smooth(0, 1, o.sit); seated(Z, o.seat.kind, o.t); pose = blend(P, Z, A, k); const d = o.seat.face - face; x = mix(x, o.seat.x, k); y = mix(y, o.seat.y, k); z = mix(z, o.seat.z, k); face += Math.atan2(Math.sin(d), Math.cos(d)) * k;
    }
    if(mounted)pose.root.makeRotationFromEuler(deck.set(-o.flyPitch,face,flightBank(o.turnRate),'YXZ'));
    else pose.root.makeRotationY(face);
    pose.root.setPosition(x, y, z); body.apply(pose); outfit.step(time,o.v,casting.wind); fan?.step(time,o.v,casting.wind); flySword.update({ x, y, z, face, v: o.v, turnRate: o.turnRate, t: time }); folded = pose.fold;
    const low = o.seat ? k : 0; U.uWho.value.set(x, y - (o.seat?.kind === 'sit' ? 0.45 * low : 0), z, 1); U.uWhoTop.value = world.quality.shadow ? 0 : mix(1.62, o.seat?.kind === 'sit' ? 1.25 : 0.85, low);
    return { mesh: body.mesh, light: body.light, x, y, z, face, groundY:o.y, pitch:o.flyPitch, turn:o.turnRate, v: o.v, height: mix(1.42, 0.72, low) };
  }
  let chosen = null; const mood = () => chosen ?? (mover.state.seat?.kind === 'meditate' && mover.state.sit > 0.6 ? 'focus' : 'calm');
  /** Advance to time t. want() gives the pushed direction in the world, or null. */
  function update(t, want) {
    if (last === null) last = t; const dt = Math.min(0.25, Math.max(0, t - last)); last = t; owed += dt; let steps = 0; while (owed >= GAIT.tick) { mover.tick(want()); world.tick?.(mover.state.t); owed -= GAIT.tick; steps++; }
    const at = draw(mover.between(owed / GAIT.tick), t); body.soft.advance(steps, t, { floor: walk.feetAt(at.x, at.z), fold: folded, blow: casting.wind }); body.face.set(mood(), t); body.face.draw(t); if(!world.arena)follow.update(dt, at, at.height, mover.travelling, mover.state.seat?.kind === 'meditate'); body.mesh.visible = world.arena || !follow.tooClose; return at;
  }
  /** Walk on without drawing, for tests. */
  function skip(seconds) { for (let k = 0; k < seconds / GAIT.tick; k++) { mover.tick(null); const s = mover.state; follow.update(GAIT.tick, s, 1.42, mover.travelling); } }
  /** A seat within reach. */
  const seatNear = () => { const s = mover.state; if (s.seat) return null; let best = null, m = 1.5; for (const e of LYING) { const d = Math.min(Math.hypot(e.back.x - s.x, e.back.z - s.z), Math.hypot(e.x - s.x, e.z - s.z)); if (d < m && Math.abs(e.y - s.y) < 1.2) { m = d; best = e; } } return best; };
  /** Put the character somewhere at once, for stills. */
  function still({ t, id, pose = 'stand', phase = 0.1, yaw = 0.6, pitch = 0.12, reach = 5.4, look = null }) {
    const { at } = findSpot(id), seat = seatFor(id), v = { walk: GAIT.walk, run: GAIT.run }[pose] ?? 0, o = { x: at.x, z: at.z, y: walk.feetAt(at.x, at.z), face: at.face, v, phase, t, turnRate: 0, seat: pose === 'seat' ? seat : null, sit: pose === 'seat' ? 1 : 0 };
    const back = Math.round(SOFT.settle / GAIT.tick), sin = Math.sin(at.face), cos = Math.cos(at.face); let w; body.soft.reset();
    for (let k = back; k >= 0; k--) { const s = k * GAIT.tick; w = draw(k ? { ...o, x: o.x - sin * v * s, z: o.z - cos * v * s, phase: phase - v * s / strideOf(v), t: t - s } : o); body.soft.advance(k === back ? 0 : 1, t - s, { floor: w.y, fold: folded }); }
    body.face.set(look ?? (o.seat?.kind === 'meditate' ? 'focus' : 'calm'), t - 5); body.face.draw(t); Object.assign(follow.state, { yaw: w.face + yaw, pitch, reach, now: reach }); follow.update(0, w, w.height, false); return w;
  }
  return { cast(move,form,t,hits){casting.trigger(move,form,t,hits);river?.trigger(move,t);},
    resetCast(){casting.reset();river?.reset();}, evade(t,a){lunge=null;evading.trigger(t,a);},
    resetEvade(){lunge=null;evading.reset();}, lunge(l){lunge=l;}, setMood(m) { chosen = m; }, setMountLift(h) { mountLift = h || 0; }, update, still, skip, mover, follow, routes, seatNear, body, strideOf };
}
