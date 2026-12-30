// The skeleton shared by every person; the same table stands in art/people/kit.py.
export const BONES = [   // name, parent, joint in the bind pose
  ['hips', -1, [0, 0.94, 0]], ['spine', 0, [0, 1.07, 0]], ['chest', 1, [0, 1.23, 0]], ['head', 2, [0, 1.50, -0.005]],
  ['armL', 2, [0.172, 1.415, 0]], ['foreL', 4, [0.192, 1.145, 0]], ['armR', 2, [-0.172, 1.415, 0]], ['foreR', 6, [-0.192, 1.145, 0]],
  ['thighL', 0, [0.09, 0.90, 0]], ['shinL', 8, [0.09, 0.49, 0]], ['footL', 9, [0.09, 0.085, 0]],
  ['thighR', 0, [-0.09, 0.90, 0]], ['shinR', 11, [-0.09, 0.49, 0]], ['footR', 12, [-0.09, 0.085, 0]],
  ['hair1', 3, [0, 1.62, -0.10]], ['hair2', 14, [0, 1.36, -0.135]], ['sash', 0, [0.045, 1.03, 0.125]],
];
export const B = Object.fromEntries(BONES.map(([n], i) => [n, i]));
