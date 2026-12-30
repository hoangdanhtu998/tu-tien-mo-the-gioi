export const TIERS = {
  // Ultra-lightweight mode for laptops/PCs WITHOUT a dedicated GPU (Intel HD/UHD, SwiftShader, llvmpipe, low-end mobile)
  potato: {
    fineBody: false, noGpu: true, antialias: false, dpr: 0.72, grid: 112, maps: 256,
    noiseSize: 256, leafSize: 256, treeStep: 15.0, clumpStep: 56, nearTrees: 18,
    grass: 220, shrubs: 0, terrace: 3, pebbles: 0, rocks: 45, mist: 8,
    reflect: 0, shadow: 0, impostor: 96, far: 4200, maxFps: 30,
  },
  low: {
    fineBody: false, noGpu: false, antialias: false, dpr: 0.95, grid: 160, maps: 512,
    noiseSize: 256, leafSize: 256, treeStep: 11.5, clumpStep: 42, nearTrees: 42,
    grass: 1400, shrubs: 1, terrace: 2, pebbles: 0, rocks: 120, mist: 22,
    reflect: 0, shadow: 0, impostor: 128, far: 7500, maxFps: 60,
  },
  medium: {
    fineBody: true, noGpu: false, antialias: true, dpr: 1.5, grid: 256, maps: 1024,
    noiseSize: 512, leafSize: 512, treeStep: 7.6, clumpStep: 27, nearTrees: 72,
    grass: 9000, shrubs: 2, terrace: 1, pebbles: 700, rocks: 300, mist: 60,
    reflect: 0.5, shadow: 1024, impostor: 256, far: 14000, maxFps: 0,
  },
  // Highest graphics tier (full AAA detail, 2048 shadows, full reflection, 2x DPR)
  high: {
    fineBody: true, noGpu: false, antialias: true, dpr: 2.0, grid: 448, maps: 1024,
    noiseSize: 512, leafSize: 512, treeStep: 6.4, clumpStep: 22, nearTrees: 130,
    grass: 14000, shrubs: 3, terrace: 1, pebbles: 1800, rocks: 700, mist: 90,
    reflect: 1, shadow: 2048, impostor: 256, far: 14000, maxFps: 0,
  },
};

/** Detect software / no-GPU / weak integrated graphics so players without a GPU get smooth FPS automatically. */
export function detectDefaultTier() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return 'potato';
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const rend = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    if (/swiftshader|llvmpipe|software|basic render|mesa offscreen|microsoft basic/i.test(rend)) return 'potato';
    if (/intel.*(hd|uhd|gma)|mali-g5|mali-t|adreno.*(4\d\d|5\d\d)|powervr/i.test(rend)) return 'low';
    if (typeof navigator !== 'undefined' && navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) return 'low';
  } catch { /* ignore */ }
  return 'medium';
}
