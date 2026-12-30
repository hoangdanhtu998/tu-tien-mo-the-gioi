// The only place that touches the browser's clock. Everyone else receives t (seconds).
let draw = null;

export function setDraw(fn) { draw = fn; }

/** Draw the frame that belongs to time t. Depends on t alone. */
export function renderAt(t) { draw(t); }

/** Run in real time, starting from startT. */
export function play(startT = 0) {
  let origin = null;
  const frame = (stamp) => {
    if (origin === null) origin = stamp;
    renderAt(startT + (stamp - origin) / 1000);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
