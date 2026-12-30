// The only place that touches the browser's clock. Everyone else receives t (seconds).
let draw = null;
let minFrameMs = 0;

export function setDraw(fn) { draw = fn; }

/** Optional frame-rate cap (e.g. 30fps on no-GPU machines) to keep CPU cool and input responsive. */
export function setMaxFps(fps) { minFrameMs = fps > 0 ? (1000 / fps) - 1.5 : 0; }

/** Draw the frame that belongs to time t. Depends on t alone. */
export function renderAt(t) { draw(t); }

/** Run in real time, starting from startT. Pauses WebGL drawing when tab is hidden (0% background GPU/CPU). */
export function play(startT = 0) {
  let origin = null;
  let lastDraw = 0;
  const frame = (stamp) => {
    requestAnimationFrame(frame);
    if (typeof document !== 'undefined' && document.hidden) return;
    if (origin === null) origin = stamp;
    if (minFrameMs > 0 && stamp - lastDraw < minFrameMs) return;
    lastDraw = stamp;
    renderAt(startT + (stamp - origin) / 1000);
  };
  requestAnimationFrame(frame);
}
