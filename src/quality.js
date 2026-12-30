export const TIERS = {
  low:    { fineBody: false, dpr: 1.0, grid: 176, maps: 512,  treeStep: 11.0, clumpStep: 40, nearTrees: 48,  grass: 1800, shrubs: 1, terrace: 2, pebbles: 0, rocks: 140, mist: 26, reflect: 0,   shadow: 0,    impostor: 128 },
  medium: { fineBody: true, dpr: 1.5, grid: 256, maps: 1024, treeStep: 7.6,  clumpStep: 27, nearTrees: 72,  grass: 9000, shrubs: 2, terrace: 1, pebbles: 700, rocks: 300, mist: 60, reflect: 0.5, shadow: 1024, impostor: 256 },
  high:   { fineBody: true, dpr: 2.0, grid: 448, maps: 1024, treeStep: 6.4,  clumpStep: 22, nearTrees: 130, grass: 14000, shrubs: 3, terrace: 1, pebbles: 1800, rocks: 700, mist: 90, reflect: 1, shadow: 2048, impostor: 256 },
};
