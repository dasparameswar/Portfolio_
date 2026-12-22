/*
 * The photos behind the story.
 *
 * Every act has a pool of photos, and each visit draws one from each pool, so
 * the journey is different every time the page is opened.
 *
 * quad: the way through to the next act, on the photo (top-left origin),
 * listed as the bottom-left, bottom-right, top-right and top-left corners of
 * the picture that will sit in it. A phone lying or held at an angle gets its
 * picture turned to match, and the camera rolls to meet it.
 * by: the Unsplash photographer.
 */
import * as THREE from 'three';
import { ZS } from './diveShader';

export const ASPECT = 16 / 9;
export const WINDOW = 0;
export const SCREEN = 1;
export const LIGHT = 2; // no way through: the last act simply rests

const q = (...n) => [n.slice(0, 2), n.slice(2, 4), n.slice(4, 6), n.slice(6, 8)];
const POOLS = [
  // Act I · Origin
  [
    { base: '/scenes/act1-origin', by: 'X F', type: WINDOW, quad: q(0.513, 0.374, 0.723, 0.374, 0.723, 0.0, 0.513, 0.0) },
    { base: '/scenes/act1-oldpc', by: 'iam_os', type: SCREEN, rows: 90, quad: q(0.344, 0.919, 0.5, 0.856, 0.4877, 0.661, 0.33, 0.703) },
  ],
  // Act II · Pune
  [
    { base: '/scenes/act2-studydesk', by: 'Yen Vu', type: SCREEN, rows: 96, quad: q(0.395, 0.644, 0.528, 0.574, 0.4985, 0.386, 0.362, 0.444) },
    { base: '/scenes/act2-candle', by: 'James McKinven', type: SCREEN, rows: 114, quad: q(0.267, 0.648, 0.718, 0.648, 0.713, 0.166, 0.27, 0.166) },
    { base: '/scenes/act2-sunlit', by: 'Salah Ait Mokhtar', type: SCREEN, rows: 114, quad: q(0.268, 0.56, 0.69, 0.485, 0.665, 0.015, 0.25, 0.03) },
  ],
  // Act III · Craft
  [
    { base: '/scenes/act3-mobile', by: 'Jonas Lee', type: SCREEN, rows: 96, quad: q(0.245, 0.19, 0.525, 0.725, 0.725, 0.53, 0.435, 0.06) },
    {
      base: '/scenes/act3-cityphone',
      by: 'gede adhiputra',
      type: SCREEN,
      rows: 84,
      mask: '/scenes/act3-cityphone-mask.png', // a fingertip over the corner of the display
      quad: q(0.4277, 0.5916, 0.5712, 0.5904, 0.5707, 0.443, 0.4272, 0.4451),
    },
    { base: '/scenes/act3-leaf', by: 'Mohammad Rahman', type: SCREEN, rows: 96, quad: q(0.5028, 1.0141, 0.7542, 0.2972, 0.539, 0.068, 0.2876, 0.7849) },
    { base: '/scenes/act3-gradient', by: 'Martin Sanchez', type: SCREEN, rows: 96, quad: q(0.3648, 0.2766, 0.4325, 0.7655, 0.6457, 0.6979, 0.5521, 0.2351) },
  ],
  // Act IV · Live
  [
    { base: '/scenes/act4-workstation', by: 'Jannis Brandt', type: SCREEN, rows: 108, quad: q(0.3325, 0.4867, 0.5988, 0.4578, 0.5988, 0.1444, 0.33, 0.178) },
    { base: '/scenes/act4-darkdesk', by: 'Ataberk Güler', type: SCREEN, rows: 120, quad: q(0.096, 0.714, 0.505, 0.672, 0.507, 0.292, 0.092, 0.252) },
    { base: '/scenes/act4-nightroom', by: 'Bunny Lau', type: SCREEN, rows: 96, quad: q(0.6228, 0.5507, 0.7595, 0.588, 0.775, 0.354, 0.6375, 0.355) },
  ],
  // Act V · Hire
  [{ base: '/scenes/act5-skyline', by: 'JC Gellidon', type: LIGHT, zoom: 2, quad: q(0.4, 0.6, 0.6, 0.6, 0.6, 0.4, 0.4, 0.4) }],
];

/* One photo per act: ?pick=1,0,2,0,0 forces a set, otherwise a random draw that avoids the last visit's. */
function draw() {
  const forced = new URLSearchParams(window.location.search).get('pick')?.split(',').map(Number);
  let last = [];
  try {
    last = JSON.parse(localStorage.getItem('world:last') || '[]');
  } catch {
    last = [];
  }
  const picks = POOLS.map((pool, i) => {
    if (forced && pool[forced[i]]) return forced[i];
    const options = pool.map((_, k) => k).filter((k) => pool.length === 1 || k !== last[i]);
    return options[Math.floor(Math.random() * options.length)];
  });
  try {
    localStorage.setItem('world:last', JSON.stringify(picks));
  } catch {
    /* private mode: the draw is still random, it just may repeat */
  }
  return POOLS.map((pool, i) => pool[picks[i]]);
}

export const SCENES = draw();

/* Everything the camera needs to know about a scene's way through. depthAt reads the depth map (top-left origin). */
export function measure(sc, depthAt) {
  const quad = sc.quad.map(([x, y]) => new THREE.Vector2(x, 1 - y));
  const S = quad.map((v) => new THREE.Vector2(v.x * ASPECT, v.y));
  const across = S[1].clone().sub(S[0]);
  const hw = Math.min(S[1].distanceTo(S[0]), S[2].distanceTo(S[3])) / 2;
  const hh = Math.min(S[3].distanceTo(S[0]), S[2].distanceTo(S[1])) / 2;
  const zoom = sc.zoom ?? Math.max(ASPECT / 2 / (hw * 0.94), 0.5 / (hh * 0.94)) * 1.04;
  const rows = sc.rows ?? 100;
  const depth = sc.quad.reduce((sum, [x, y]) => sum + depthAt(x, y), 0) / 4;
  return {
    quad,
    half: new THREE.Vector2(hw, hh),
    roll: sc.type === LIGHT ? 0 : Math.atan2(across.y, across.x),
    zoom,
    cover: Math.max((hw * zoom) / (ASPECT / 2), (hh * zoom) / 0.5, 1),
    grid: new THREE.Vector2((rows * hw) / hh, rows),
    zs: depth * ZS,
  };
}
