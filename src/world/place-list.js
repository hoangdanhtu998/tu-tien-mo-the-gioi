// The places characters use. Pure data: no geometry, no logic.
// dx is metres east of the river centre line, z metres south. Spots are in the place's own frame
// (x, z before turning by `turn`); `face` is the heading there, radians, 0 looks toward local +z.
// `stop` is the spot a traveller heads for; `seat` is where one sits from that spot (x, height, z).
// `name` is written by the owner. `pad` flattens the land to that radius, `hill` marks sites cut into a slope.
export const PLACES = [
  { id: 'square', name: '[TEXT]', stop: 'bench-1', use: 'village square: arrival, talk, notices', dx: 78, z: 57, r: 11, pad: 13, turn: 0,
    spots: [
      { id: 'spawn', do: 'arrive', at: [-8.6, 1.5], face: 1.57 }, { id: 'bench-1', do: 'sit', at: [-2.75, 0], face: -1.57, seat: [-2.08, 0.55, 0] }, { id: 'bench-2', do: 'sit', at: [0, 2.75], face: 0, seat: [0, 0.55, 2.08] },
      { id: 'board', do: 'read', at: [-5.6, -5.2], face: 3.14 }, { id: 'well', do: 'draw water', at: [5.4, 4.4], face: 0.8 },
      { id: 'table-1', do: 'sit', at: [3.1, -5.4], face: 1.57, seat: [3.75, 0.52, -5.4] }, { id: 'table-2', do: 'sit', at: [6.9, -5.4], face: -1.57, seat: [6.25, 0.52, -5.4] }, { id: 'elder', do: 'talk', at: [0.6, -3.4], face: 3.14 }],
    view: { from: [-19, 5.2, 13], look: [1, 1.6, -2] } },
  { id: 'tea', name: '[TEXT]', stop: 'seat-1', use: 'tea shed: trade, rest, rumours', dx: 98, z: 50, r: 5.5, pad: 7, turn: 0,
    spots: [
      { id: 'counter', do: 'trade', at: [0, 0.3], face: 3.14 }, { id: 'keeper', do: 'stand', at: [0, -2.35], face: 0 },
      { id: 'seat-1', do: 'sit', at: [-1.0, 6.7], face: -1.57, seat: [-2.4, 0.45, 6.70] }, { id: 'seat-2', do: 'sit', at: [1.0, 6.7], face: 1.57, seat: [2.4, 0.45, 6.70] }, { id: 'guest', do: 'talk', at: [0, 2.6], face: 1.57 }],
    view: { from: [-7, 2.9, 13], look: [0, 1.6, 0] } },
  { id: 'landing', name: '[TEXT]', stop: 'boat', use: 'river landing: boats, fishing', dx: 31, z: 3, r: 5, pad: 0, turn: 0, arm: [-17, 8, 4.2],   // arm: a strip kept clear along x, half width last
    spots: [
      { id: 'boat', do: 'board', at: [-15.4, 0], face: -1.57 }, { id: 'fish-1', do: 'fish', at: [-12, 0.6], face: 0 }, { id: 'fish-2', do: 'fish', at: [-9, -0.6], face: 3.14 },
      { id: 'ferryman', do: 'talk', at: [2.5, 0], face: 1.57 }],
    view: { from: [-15, 3.6, 19], look: [-6, 1.0, -1] } },
  { id: 'herbs', name: '[TEXT]', stop: 'bed-3', use: 'herb garden: gather, tend', dx: 112, z: -64, r: 9.5, pad: 11, turn: 0,
    spots: [
      { id: 'bed-1', do: 'gather', at: [-4.2, -1.75], face: 3.14 }, { id: 'bed-2', do: 'gather', at: [0.2, -1.75], face: 3.14 }, { id: 'bed-3', do: 'gather', at: [-4.2, 1.75], face: 0 }, { id: 'bed-4', do: 'gather', at: [0.2, 1.75], face: 0 },
      { id: 'jar', do: 'tend', at: [3.4, 3.4], face: 0.8 }, { id: 'shed', do: 'store', at: [3.6, -2.6], face: 1.57 }],
    view: { from: [-14, 5.4, 11], look: [0, 0.7, -1] } },
  { id: 'array', name: '[TEXT]', stop: 'heart', use: 'gathering circle: meditation', dx: -62, z: -66, r: 7.5, pad: 9, turn: 0,
    spots: [
      { id: 'heart', do: 'meditate', at: [0, 0], face: 1.57, seat: [0, 0.95, 0] }, { id: 'ring-1', do: 'meditate', at: [3.4, 0], face: -1.57, seat: [3.4, 0.73, 0] }, { id: 'ring-2', do: 'meditate', at: [-3.4, 0], face: 1.57, seat: [-3.4, 0.73, 0] },
      { id: 'ring-3', do: 'meditate', at: [0, 3.4], face: 3.14, seat: [0, 0.73, 3.4] }, { id: 'ring-4', do: 'meditate', at: [0, -3.4], face: 0, seat: [0, 0.73, -3.4] }, { id: 'watch', do: 'stand', at: [8.6, 0], face: -1.57 }],
    view: { from: [15, 4.4, 12], look: [-1, 1.3, -1] } },
  { id: 'cave', name: '[TEXT]', stop: 'altar', use: 'cave dwelling: seclusion, breakthrough', dx: -141, z: -265, r: 8, pad: 8, turn: 0, hill: true,
    spots: [
      { id: 'altar', do: 'break through', at: [0.6, 0], face: 1.57, seat: [0.6, 0.27, 0] }, { id: 'door', do: 'enter seclusion', at: [-5.2, 0], face: -1.57 }, { id: 'visitor', do: 'talk', at: [4.8, 1.8], face: -1.57 }],
    view: { from: [13, 3.4, 5.5], look: [-5, 2.6, -0.4] } },
  { id: 'pavilion', name: '[TEXT]', stop: 'lookout', use: 'hill pavilion: look out over the valley', dx: 230, z: -28, r: 5.5, pad: 7, turn: 0, hill: true,
    spots: [
      { id: 'lookout', do: 'look out', at: [-1.6, 1.2], face: -1.2 }, { id: 'seat-1', do: 'sit', at: [1.25, 1.85], face: 3.66, seat: [1.47, 0.96, 2.55] }, { id: 'seat-2', do: 'sit', at: [1.25, -1.85], face: -0.52, seat: [1.47, 0.96, -2.55] }, { id: 'mat', do: 'meditate', at: [2.4, 0], face: -1.57, seat: [2.4, 0.55, 0] }],
    view: { from: [13, 6.4, 8.5], look: [-5.6, 2.2, -2.0] } },
  { id: 'gate', name: '[TEXT]', stop: 'threshold', use: 'mountain gate: road to the next realm', dx: 62, z: -330, r: 10, pad: 11, turn: 0,
    spots: [
      { id: 'threshold', do: 'travel', at: [0, -1.4], face: 3.14 }, { id: 'guard-1', do: 'talk', at: [-3.9, 3.2], face: 0 }, { id: 'guard-2', do: 'talk', at: [3.9, 3.2], face: 0 }, { id: 'stele', do: 'read', at: [8.2, 4.6], face: 3.14 }],
    view: { from: [-7, 2.6, 21], look: [0.5, 3.6, 0] } },
];
/** Stone stairs: from a lane's end up to a hill site. */
export const STAIRS = [{ to: 'pavilion', from: [152, -12], end: [-5.2, 0], w: 2.2 }];
