import * as THREE from 'three';

/*
 * Live product screenshots projected onto the real displays in the Act IV
 * workstation photo. Corners are measured on the photo (u, v with a
 * top-left origin) and lifted onto the depth-displaced plane, so the
 * screens sit exactly where the monitor and laptop are, at the right depth.
 *
 * The photo's displays are perspective-distorted rectangles, so a plain
 * two-triangle UV would bend the image along the diagonal. The q-coordinate
 * trick below gives a projectively correct mapping for any convex quad.
 */

export const SCREEN_QUADS = {
  monitor: [
    [0.33, 0.178],
    [0.5988, 0.1444],
    [0.5988, 0.4578],
    [0.3325, 0.4867],
  ],
  laptop: [
    [0.648, 0.2578],
    [0.8106, 0.2667],
    [0.8075, 0.4356],
    [0.6469, 0.4311],
  ],
};

/* Per product: [monitor image, laptop image, laptop crop (x, y, w, h) when it reuses the monitor image]. */
export const PRODUCT_SCREENS = {
  kairos: ['/demo-assets/kairos.jpg', null, [0.0, 0.0, 0.52, 0.62]],
  aurora: ['/demo-assets/aurora.png', null, [0.0, 0.0, 0.52, 0.62]],
  wanderly: ['/demo-assets/wanderly-explorer.jpg', '/demo-assets/wanderly-planner.jpg', null],
  'ai-decor': ['/demo-assets/ai-decor.jpg', null, [0.3, 0.0, 0.52, 0.62]],
  'amore-hgroup': ['/demo-assets/amore.jpg', '/demo-assets/hgroup.jpg', null],
};

const vertexShader = /* glsl */ `
  attribute vec3 aUvq;
  varying vec3 vUvq;
  void main() {
    vUvq = aUvq;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uTex0;
  uniform sampler2D uTex1;
  uniform vec4 uCrop0;
  uniform vec4 uCrop1;
  uniform float uMix;
  uniform float uOn;
  uniform float uTime;
  varying vec3 vUvq;

  // crop = (x, y, w, h) of the source image, top-left origin; uv = screen position, top-left origin
  vec3 pick(sampler2D t, vec4 crop, vec2 uv) {
    return texture2D(t, vec2(crop.x + uv.x * crop.z, 1.0 - (crop.y + uv.y * crop.w))).rgb;
  }

  void main() {
    vec2 uv = vUvq.xy / vUvq.z;  // projectively correct 0..1 across the screen
    vec3 a = pick(uTex0, uCrop0, uv);
    vec3 b = pick(uTex1, uCrop1, uv);
    vec3 col = mix(a, b, uMix);

    // Display character: faint scanlines, soft edge falloff, a sheen from the room.
    float lines = 0.97 + 0.03 * sin(uv.y * 900.0);
    float edge = smoothstep(0.0, 0.025, uv.x) * smoothstep(1.0, 0.975, uv.x) * smoothstep(0.0, 0.03, uv.y) * smoothstep(1.0, 0.97, uv.y);
    float sheen = 0.06 * smoothstep(0.6, 0.0, abs(uv.x + uv.y * 0.6 - 0.35 - sin(uTime * 0.05) * 0.1));
    // Calibrated like a display photographed in a dim room: no pure white, gentle contrast.
    col = pow(col, vec3(1.12)) * 0.62 + 0.015;
    col = col * lines * mix(0.55, 1.0, edge) + sheen * 0.6;
    gl_FragColor = vec4(col * uOn, uOn);
  }
`;

/** q-coordinates for projective texture mapping of a convex quad (corners in order TL, TR, BR, BL). */
function quadQ(p) {
  const [p0, p1, p2, p3] = p;
  // intersection of diagonals p0-p2 and p1-p3
  const d1 = [p2[0] - p0[0], p2[1] - p0[1]];
  const d2 = [p3[0] - p1[0], p3[1] - p1[1]];
  const den = d1[0] * d2[1] - d1[1] * d2[0];
  const t = ((p1[0] - p0[0]) * d2[1] - (p1[1] - p0[1]) * d2[0]) / den;
  const c = [p0[0] + d1[0] * t, p0[1] + d1[1] * t];
  const dist = (a) => Math.hypot(a[0] - c[0], a[1] - c[1]);
  const d = p.map(dist);
  return [0, 1, 2, 3].map((i) => (d[i] + d[(i + 2) % 4]) / d[(i + 2) % 4]);
}

/**
 * @param {(u:number, v:number) => THREE.Vector3} uvToWorld  maps photo uv (top-left origin) to world, on the displaced plane
 */
export function createScreen(corners, uvToWorld) {
  const world = corners.map(([u, v]) => uvToWorld(u, v));
  const q = quadQ(corners.map(([u, v]) => [u * 16, v * 9])); // photo is 16:9
  const uvs = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];

  const pos = new Float32Array(12);
  const uvq = new Float32Array(12);
  world.forEach((w, i) => {
    pos.set([w.x, w.y, w.z], i * 3);
    uvq.set([uvs[i][0] * q[i], uvs[i][1] * q[i], q[i]], i * 3);
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aUvq', new THREE.BufferAttribute(uvq, 3));
  geo.setIndex([0, 3, 1, 1, 3, 2]);

  const blank = new THREE.DataTexture(new Uint8Array([8, 10, 16, 255]), 1, 1);
  blank.needsUpdate = true;
  const uniforms = {
    uTex0: { value: blank },
    uTex1: { value: blank },
    uCrop0: { value: new THREE.Vector4(0, 0, 1, 1) },
    uCrop1: { value: new THREE.Vector4(0, 0, 1, 1) },
    uMix: { value: 0 },
    uOn: { value: 1 },
    uTime: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, depthWrite: false });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 2;

  /** Crossfade to a new image. */
  const show = (tex, crop = [0, 0, 1, 1]) => {
    // whatever is currently visible becomes slot 0
    if (uniforms.uMix.value > 0.5) {
      uniforms.uTex0.value = uniforms.uTex1.value;
      uniforms.uCrop0.value.copy(uniforms.uCrop1.value);
    }
    uniforms.uTex1.value = tex;
    uniforms.uCrop1.value.set(...crop);
    uniforms.uMix.value = 0;
  };

  return { mesh, uniforms, show, dispose: () => (geo.dispose(), mat.dispose(), blank.dispose()) };
}
