/* Just enough 3D maths. Metres, z up, matrices in WebGL's column order. */

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const ramp = (x, a, b) => clamp((x - a) / (b - a));
export const smooth = (t) => t * t * (3 - 2 * t);
export const mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const unit = (a) => {
  const n = Math.hypot(...a) || 1;
  return [a[0] / n, a[1] / n, a[2] / n];
};

/* Which way is right, up and forward for someone at `eye` looking at `aim`. */
export function facing(eye, aim) {
  const forward = unit(add(aim, eye, -1));
  const right = unit(cross(forward, [0, 0, 1]));
  return { right, up: cross(right, forward), forward };
}

export const NEAR = 0.25;
export const FAR = 2500;

/*
 * World to picture. tanW and tanH are half the width and height of the view, one metre away;
 * offX and offY slide the window sideways and up in the same units, without turning the head.
 */
export function project(eye, { right: r, up: u, forward: f }, tanW, tanH, offX = 0, offY = 0) {
  const view = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, eye), -dot(u, eye), dot(f, eye), 1];
  const z = -(FAR + NEAR) / (FAR - NEAR);
  const w = (-2 * FAR * NEAR) / (FAR - NEAR);
  const lens = [1 / tanW, 0, 0, 0, 0, 1 / tanH, 0, 0, offX / tanW, offY / tanH, z, -1, 0, 0, w, 0];
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let row = 0; row < 4; row++) out[c * 4 + row] = [0, 1, 2, 3].reduce((sum, k) => sum + lens[k * 4 + row] * view[c * 4 + k], 0);
  return out;
}

/* Picture back to world: multiply by (x, y, 1), x and y from -1 to 1, for the direction seen there. */
export function rays({ right: r, up: u, forward: f }, tanW, tanH, offX = 0, offY = 0) {
  const ahead = add(add(f, r, offX), u, offY);
  return new Float32Array([r[0] * tanW, r[1] * tanW, r[2] * tanW, u[0] * tanH, u[1] * tanH, u[2] * tanH, ...ahead]);
}
