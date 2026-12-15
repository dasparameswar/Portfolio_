import * as THREE from 'three';

/*
 * The vault entrance is a real photograph (public/vault/door.jpg): a round
 * bank-vault door in a wall. The door itself is cut out of the photo as a disc
 * with a steel edge, hinged where its hinges are in the picture, so the
 * photographed door genuinely swings open. Its inner mechanism (the glass
 * disc at the centre) turns first, like a combination releasing.
 *
 * update(t), t in seconds:
 *   0.25–1.05  inner mechanism turns
 *   1.00–2.35  door swings open toward you on its left hinge
 */

// Measured on door.jpg (2400 × 1600): door circle and inner mechanism, in pixels.
const IMG_W = 2400;
const IMG_H = 1600;
const DOOR = { cx: 1257, cy: 818, r: 758 };
const INNER = { cx: 1256, cy: 818, r: 262 };
const HINGE_X_PX = 262; // hinge pins on the left, in the photo

export const WALL_W = 24;
export const WALL_H = (WALL_W * IMG_H) / IMG_W;

const ease = (a, b, t) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

// photo pixel → world (wall plane centred at the origin)
const px = (x) => (x / IMG_W - 0.5) * WALL_W;
const py = (y) => (0.5 - y / IMG_H) * WALL_H;
const pr = (r) => (r / IMG_W) * WALL_W;

const photoVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

/** A disc of the photo: UVs follow the photo, so it lines up exactly with the hole it came from. */
function photoDisc(tex, c, radius, segments = 160) {
  const geo = new THREE.CircleGeometry(pr(radius), segments);
  const uv = geo.attributes.uv;
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const wx = pos.getX(i) + px(c.cx);
    const wy = pos.getY(i) + py(c.cy);
    uv.setXY(i, wx / WALL_W + 0.5, wy / WALL_H + 0.5);
  }
  const mat = new THREE.ShaderMaterial({
    uniforms: { uMap: { value: tex }, uLight: { value: 1 } },
    vertexShader: photoVertex,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap; uniform float uLight; varying vec2 vUv;
      void main() { gl_FragColor = vec4(texture2D(uMap, vUv).rgb * uLight, 1.0); }`,
  });
  return new THREE.Mesh(geo, mat);
}

export function createVaultDoor(tex) {
  const root = new THREE.Group();
  const disposables = [];

  // The wall: the full photo, with the door's circle cut away (the disc covers it).
  const c = new THREE.Vector2(px(DOOR.cx), py(DOOR.cy));
  const wallMat = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uCenter: { value: new THREE.Vector2(DOOR.cx / IMG_W, 1 - DOOR.cy / IMG_H) },
      uR: { value: DOOR.r / IMG_W },
      uAspect: { value: IMG_W / IMG_H },
      uLight: { value: 1 },
    },
    vertexShader: photoVertex,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap; uniform vec2 uCenter; uniform float uR; uniform float uAspect; uniform float uLight;
      varying vec2 vUv;
      void main() {
        vec2 d = (vUv - uCenter) * vec2(1.0, 1.0 / uAspect);
        if (length(d) < uR - 0.0008) discard;
        vec3 col = texture2D(uMap, vUv).rgb;
        // grade to the site: warm, a little deeper, darker toward the edges
        col = mix(col, col * vec3(1.06, 0.98, 0.88), 0.6);
        float vig = smoothstep(0.85, 0.25, length((vUv - 0.5) * vec2(1.0, 0.8)));
        gl_FragColor = vec4(col * uLight * mix(0.45, 1.0, vig), 1.0);
      }`,
  });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(WALL_W, WALL_H), wallMat);
  root.add(wall);
  disposables.push(wall.geometry, wallMat);

  // Hinge on the left, where the hinge pins are in the photo.
  const hinge = new THREE.Group();
  hinge.position.set(px(HINGE_X_PX), c.y, 0.02);
  root.add(hinge);
  const door = new THREE.Group();
  door.position.set(c.x - hinge.position.x, 0, 0);
  hinge.add(door);

  const face = photoDisc(tex, DOOR, DOOR.r);
  door.add(face);
  disposables.push(face.geometry, face.material);

  // The door's steel edge, so it has real thickness as it swings.
  const edgeMat = new THREE.MeshStandardMaterial({ color: 0x6d655a, metalness: 0.92, roughness: 0.34 });
  const edge = new THREE.Mesh(new THREE.CylinderGeometry(pr(DOOR.r), pr(DOOR.r), 0.9, 160, 1, true), edgeMat);
  edge.rotation.x = Math.PI / 2;
  edge.position.z = -0.45;
  door.add(edge);
  const back = new THREE.Mesh(new THREE.CircleGeometry(pr(DOOR.r), 160), new THREE.MeshStandardMaterial({ color: 0x2a2621, metalness: 0.85, roughness: 0.5, side: THREE.BackSide }));
  back.position.z = -0.9;
  door.add(back);
  disposables.push(edge.geometry, edgeMat, back.geometry, back.material);

  // Inner mechanism: turns before the door moves.
  const inner = photoDisc(tex, INNER, INNER.r, 96);
  inner.position.set(px(INNER.cx) - c.x, py(INNER.cy) - c.y, 0.01);
  door.add(inner);
  disposables.push(inner.geometry, inner.material);

  const update = (t) => {
    inner.rotation.z = -ease(0.25, 1.05, t) * Math.PI * 0.75;
    hinge.rotation.y = -ease(1.0, 2.35, t) * 1.72;
  };
  update(0);

  return {
    group: root,
    update,
    /** fade the wall and door with the camera's light as it passes through */
    setLight: (l) => {
      wallMat.uniforms.uLight.value = l;
      face.material.uniforms.uLight.value = l;
      inner.material.uniforms.uLight.value = l;
    },
    holeCenter: c,
    holeRadius: pr(DOOR.r),
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
