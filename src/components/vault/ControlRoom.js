/*
 * The Control Room: a real 3D room with a wall of old television sets, one
 * per project. Selecting a project lights its set; opening its brief flies
 * the camera up to the glass and in.
 *
 * Everything in the room is a real asset: the two TV models and the floor and
 * wall materials are from Poly Haven (CC0). Projects with a public site show
 * that site's real page, captured at full length and slowly scrolling.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/* The two sets. rect is the picture tube on the front face, in the model's own units: x, y, width, height. */
const SETS = {
  wide: { url: '/models/television_01/model.gltf', w: 0.6, h: 0.457, front: 0.212, glass: 0.19, rect: [-0.265, 0.103, 0.403, 0.308] },
  tall: { url: '/models/television_02/model.gltf', w: 0.4, h: 0.411, front: 0.122, glass: 0.1, rect: [-0.152, 0.142, 0.306, 0.236] },
};

/* The stack, bottom row first: [set, scale]. Uneven on purpose, like a real pile. */
const ROWS = [
  [['wide', 1.25], ['tall', 1.5], ['wide', 1.1], ['tall', 1.6], ['wide', 1.3], ['tall', 1.45]],
  [['tall', 1.5], ['wide', 1.2], ['tall', 1.35], ['wide', 1.15], ['tall', 1.5]],
  [['wide', 1.0], ['tall', 1.3], ['wide', 1.1], ['tall', 1.25]],
  [['tall', 1.2], ['wide', 0.95], ['tall', 1.1]],
];

/* Projects whose public page was captured at full length: the set scrolls through the real product. */
const PAGES = { 1: 'kairos', 4: 'careeros', 5: 'cohors', 14: 'wanderly' };
export const PAGE_PROJECTS = PAGES;

const FOV = 32;
const COLS = 4;
const CELL_W = 640;
const CELL_H = 480;
const pad = (n) => String(n).padStart(2, '0');
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const SCREEN_PARS = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform vec4 uCell;
  uniform vec4 uRect;
  uniform float uTime;
  uniform float uKind;   // 1 shows a project, 0 is a spare set running static
  uniform float uGain;
  uniform float uSeed;
  uniform float uClean;  // 1 once the camera is inside: no scanlines, no tube shading
  uniform float uCard;   // 1 when the picture is a title card, whose words give way to the brief once inside
  varying vec3 vObj;
  varying vec3 vObjN;
  float tvHash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
`;

const SCREEN_MAIN = /* glsl */ `
  {
    vec2 suv = (vObj.xy - uRect.xy) / uRect.zw;
    vec2 c = suv - 0.5;
    float tube = pow(pow(abs(c.x * 2.0), 6.0) + pow(abs(c.y * 2.0), 6.0), 1.0 / 6.0);
    float lit = (1.0 - smoothstep(0.93, 1.0, tube)) * step(0.3, vObjN.z);

    vec3 pic = texture2D(uAtlas, uCell.xy + clamp(suv, 0.0, 1.0) * uCell.zw, uClean * uCard * 6.5).rgb;
    // a white web page at full strength would burn out the tube; ease the brightest parts down
    pic *= mix(1.0, 0.6, smoothstep(0.45, 1.0, dot(pic, vec3(0.299, 0.587, 0.114))));
    vec2 grain = floor(suv * vec2(200.0, 150.0));
    float snow = tvHash(grain + floor(uTime * 24.0) * 7.31 + uSeed);
    float bar = smoothstep(0.0, 0.1, fract(suv.y * 0.9 - uTime * 0.17 + uSeed));
    pic = mix(vec3(0.5, 0.58, 0.68) * snow * (0.7 + 0.3 * bar), pic, uKind);

    float rows = suv.y * 420.0;
    float lines = 0.84 + 0.16 * sin(rows * 3.14159);
    lines = mix(lines, 1.0, max(uClean, smoothstep(0.25, 0.7, fwidth(rows))));
    float shade = 1.0 - dot(c, c) * 0.85 * (1.0 - uClean);
    float flick = 0.965 + 0.035 * sin(uTime * 47.0 + uSeed * 40.0);

    totalEmissiveRadiance += pic * lines * shade * flick * uGain * lit;
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.01), lit);
    // up close the glare of the room on the glass would sit on top of the picture, so it softens
    roughnessFactor = mix(roughnessFactor, mix(0.2, 0.75, uClean), lit);
    metalnessFactor = mix(metalnessFactor, 0.0, lit);
  }
`;

function glassMaterial(base, uniforms, tint) {
  const m = base.clone();
  m.color.copy(tint);
  m.side = THREE.FrontSide;
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObj;\nvarying vec3 vObjN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;\nvObjN = normal;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${SCREEN_PARS}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${SCREEN_MAIN}`);
  };
  m.customProgramCacheKey = () => 'tv-glass';
  return m;
}

const loadImage = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

export function createVaultScene(canvas, projects, { onIntroDone, onScreenClick, reduceMotion = false } = {}) {
  const lowPower = canvas.clientWidth < 768 || (navigator.hardwareConcurrency || 8) <= 4;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = !lowPower;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x030405);
  scene.fog = new THREE.FogExp2(0x030405, 0.045);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.16;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.02, 60);

  let disposed = false;
  const disposables = [envRT, pmrem];

  /* ── What the sets show ───────────────────────────────────────── */
  const atlasCanvas = document.createElement('canvas');
  atlasCanvas.width = COLS * CELL_W;
  atlasCanvas.height = COLS * CELL_H;
  const ctx = atlasCanvas.getContext('2d');
  const atlas = new THREE.CanvasTexture(atlasCanvas);
  atlas.colorSpace = THREE.SRGBColorSpace;
  atlas.anisotropy = 8;
  disposables.push(atlas);

  const wrap = (text, maxWidth) => {
    const lines = [];
    let line = '';
    for (const word of text.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    lines.push(line);
    return lines;
  };

  /* From across the room: the product itself if there is a capture, a title card if not. */
  const paintCell = async (p, slot) => {
    // load first: the drawing below must run in one go, or cells painted at the same time clip each other
    const shot = p.shots?.[0] ? await loadImage(p.shots[0]) : null;
    if (disposed) return;
    const x = (slot % COLS) * CELL_W;
    const y = Math.floor(slot / COLS) * CELL_H;
    const confidential = /confidential/i.test(p.metrics || '');
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, CELL_W, CELL_H);
    ctx.clip();
    ctx.fillStyle = '#080b12';
    ctx.fillRect(x, y, CELL_W, CELL_H);
    if (shot) {
      const s = Math.max(CELL_W / shot.width, CELL_H / shot.height);
      ctx.drawImage(shot, x + (CELL_W - shot.width * s) / 2, y, shot.width * s, shot.height * s);
      const fade = ctx.createLinearGradient(0, y + CELL_H - 150, 0, y + CELL_H);
      fade.addColorStop(0, 'rgba(4,6,10,0)');
      fade.addColorStop(1, 'rgba(4,6,10,0.92)');
      ctx.fillStyle = fade;
      ctx.fillRect(x, y + CELL_H - 150, CELL_W, 150);
      ctx.fillStyle = '#f2f5fa';
      ctx.font = '600 30px Archivo, system-ui, sans-serif';
      ctx.fillText(p.title, x + 28, y + CELL_H - 34, CELL_W - 56);
    } else {
      const glow = ctx.createRadialGradient(x + CELL_W * 0.3, y + CELL_H * 0.25, 20, x + CELL_W * 0.3, y + CELL_H * 0.25, CELL_W * 0.9);
      glow.addColorStop(0, `${p.color}55`);
      glow.addColorStop(1, '#080b1200');
      ctx.fillStyle = glow;
      ctx.fillRect(x, y, CELL_W, CELL_H);
      if (confidential) {
        ctx.strokeStyle = 'rgba(255,255,255,0.05)';
        ctx.lineWidth = 14;
        for (let k = -CELL_H; k < CELL_W; k += 44) {
          ctx.beginPath();
          ctx.moveTo(x + k, y + CELL_H);
          ctx.lineTo(x + k + CELL_H, y);
          ctx.stroke();
        }
      }
      ctx.fillStyle = p.color;
      ctx.font = '600 24px Archivo, system-ui, sans-serif';
      ctx.fillText(p.cat, x + 34, y + 150, CELL_W - 68);
      ctx.fillStyle = '#f2f5fa';
      ctx.font = '500 58px Newsreader, Georgia, serif';
      wrap(p.title, CELL_W - 68)
        .slice(0, 3)
        .forEach((line, k) => ctx.fillText(line, x + 34, y + 220 + k * 62));
      ctx.fillStyle = 'rgba(242,245,250,0.72)';
      ctx.font = '500 24px Archivo, system-ui, sans-serif';
      ctx.fillText(confidential ? 'SIGNAL LOCKED  ·  ARCHITECTURE ONLY' : p.metrics, x + 34, y + CELL_H - 40, CELL_W - 68);
    }
    // the channel number, the way a set shows it
    ctx.fillStyle = '#9dff9a';
    ctx.font = '700 34px ui-monospace, Consolas, monospace';
    ctx.fillText(`CH ${pad(p.id)}`, x + 30, y + 56);
    ctx.restore();
    atlas.needsUpdate = true;
  };

  /* ── The room ─────────────────────────────────────────────────── */
  const tex = new THREE.TextureLoader();
  const tiled = (url, repeat, srgb) => {
    const t = tex.load(url);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat, repeat);
    t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    disposables.push(t);
    return t;
  };

  const floorGeo = new THREE.PlaneGeometry(40, 40);
  const floorRough = tiled('/models/floor/rough.jpg', 7, false);
  const floorMat = new THREE.MeshStandardMaterial({
    map: tiled('/models/floor/diff.jpg', 7, true),
    normalMap: tiled('/models/floor/nor.jpg', 7, false),
    roughnessMap: floorRough,
    color: 0x4a4a4a,
    roughness: 0.62,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  disposables.push(floorGeo, floorMat);

  /* A polished floor: a blurred mirror laid over the real material, stronger at glancing angles and where the concrete is smoother. */
  let mirror = null;
  if (!lowPower) {
    mirror = new Reflector(floorGeo, {
      textureWidth: 1024,
      textureHeight: 1024,
      clipBias: 0.003,
      shader: {
        name: 'PolishedFloor',
        uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uRough: { value: floorRough } },
        vertexShader: /* glsl */ `
          uniform mat4 textureMatrix;
          varying vec4 vProj;
          varying vec3 vWorld;
          varying vec2 vTile;
          void main() {
            vProj = textureMatrix * vec4(position, 1.0);
            vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
            vTile = uv * 7.0;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform sampler2D tDiffuse;
          uniform sampler2D uRough;
          varying vec4 vProj;
          varying vec3 vWorld;
          varying vec2 vTile;
          void main() {
            vec2 uv = vProj.xy / vProj.w;
            float rough = texture2D(uRough, vTile).g;
            // the reflection smears more the further the reflected thing is from the floor
            float reach = clamp(length(vWorld.xz - vec2(0.0, -0.2)) * 0.05, 0.0, 1.0);
            float r = 0.003 + rough * 0.008 + reach * 0.008;
            vec3 acc = vec3(0.0);
            for (int i = 0; i < 12; i++) {
              float a = float(i) * 2.39996;
              float d = sqrt((float(i) + 0.5) / 12.0) * r;
              acc += texture2D(tDiffuse, uv + vec2(cos(a), sin(a) * 1.8) * d).rgb;
            }
            acc /= 12.0;
            vec3 V = normalize(cameraPosition - vWorld);
            float fresnel = pow(1.0 - max(V.y, 0.0), 3.0);
            float amount = (0.3 + 1.3 * fresnel) * (1.0 - rough * 0.45);
            gl_FragColor = vec4(acc * amount, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      },
    });
    mirror.rotation.x = -Math.PI / 2;
    mirror.position.y = 0.002;
    mirror.material.transparent = true;
    mirror.material.blending = THREE.AdditiveBlending;
    mirror.material.depthWrite = false;
    scene.add(mirror);
  }

  const wallGeo = new THREE.PlaneGeometry(26, 9);
  const wallMat = new THREE.MeshStandardMaterial({
    map: tiled('/models/wall/diff.jpg', 5, true),
    normalMap: tiled('/models/wall/nor.jpg', 5, false),
    roughnessMap: tiled('/models/wall/rough.jpg', 5, false),
    color: 0x2c2c2e,
  });
  const wall = new THREE.Mesh(wallGeo, wallMat);
  wall.position.set(0, 4.5, -0.85);
  wall.receiveShadow = true;
  scene.add(wall);
  disposables.push(wallGeo, wallMat);

  scene.add(new THREE.HemisphereLight(0x7f8fb0, 0x120e0a, 0.22));
  const key = new THREE.SpotLight(0xffd6a3, 34, 14, 0.52, 0.9, 1.6);
  key.position.set(-3.4, 4.6, 4.2);
  key.target.position.set(0.2, 0.9, 0);
  key.castShadow = !lowPower;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0004;
  key.shadow.radius = 6;
  scene.add(key, key.target);
  // the pooled light of the screens themselves, set back so it washes the room instead of glinting on every tube
  [
    [-2.5, 1.9, 2.5, 0xcfe0ff],
    [2.3, 0.6, 2.1, 0xa8c4ff],
  ].forEach(([x, y, z, color]) => {
    const glow = new THREE.PointLight(color, 3.2, 9, 1.8);
    glow.position.set(x, y, z);
    scene.add(glow);
  });

  /* ── The stack ────────────────────────────────────────────────── */
  const sets = []; // one per television
  const byProject = new Map(); // index in `projects` -> its set
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  const buildStack = (models) => {
    const group = new THREE.Group();
    const placed = [];
    ROWS.forEach((row, r) => {
      const gap = 0.035;
      const total = row.reduce((sum, [type, s]) => sum + SETS[type].w * s, 0) + gap * (row.length - 1);
      let x = -total / 2 + (r % 2 ? 0.07 : -0.05);
      row.forEach(([type, s]) => {
        const spec = SETS[type];
        const w = spec.w * s;
        const x0 = x;
        const x1 = x + w;
        // a set rests on whatever is highest beneath it
        const base = placed.filter((q) => q.row === r - 1 && q.x1 > x0 + 0.04 && q.x0 < x1 - 0.04).reduce((top, q) => Math.max(top, q.top), 0);
        const uniforms = {
          uAtlas: { value: atlas },
          uCell: { value: new THREE.Vector4(0, 0, 1 / COLS, 1 / COLS) },
          uRect: { value: new THREE.Vector4(...spec.rect) },
          uTime: { value: 0 },
          uKind: { value: 0 },
          uGain: { value: 1.3 },
          uSeed: { value: rand() * 10 },
          uClean: { value: 0 },
          uCard: { value: 0 },
        };
        const shade = 0.72 + rand() * 0.3;
        const tint = new THREE.Color(shade * (0.97 + rand() * 0.06), shade, shade * (0.95 + rand() * 0.08));
        const material = glassMaterial(models[type].material, uniforms, tint);
        const mesh = new THREE.Mesh(models[type].geometry, material);
        mesh.scale.setScalar(s);
        mesh.rotation.y = (rand() - 0.5) * 0.16;
        mesh.position.set(x + w / 2, base, (rand() - 0.5) * 0.07 - spec.front * s);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
        disposables.push(material);
        placed.push({ row: r, x0, x1, top: base + spec.h * s });
        sets.push({ mesh, spec, scale: s, uniforms, index: -1, slides: [], area: spec.rect[2] * spec.rect[3] * s * s });
        x = x1 + gap;
      });
    });
    scene.add(group);
    group.updateMatrixWorld(true);

    // the biggest glass goes to the projects that have a real capture to show
    const order = projects.map((p, index) => ({ p, index })).sort((a, b) => (b.p.shots ? 1 : 0) - (a.p.shots ? 1 : 0));
    sets
      .toSorted((a, b) => b.area - a.area)
      .slice(0, order.length)
      .forEach((set, slot) => {
        const { p, index } = order[slot];
        const cell = new THREE.Vector4((slot % COLS) / COLS, 1 - (Math.floor(slot / COLS) + 1) / COLS, 1 / COLS, 1 / COLS);
        set.index = index;
        set.uniforms.uKind.value = 1;
        set.uniforms.uCell.value.copy(cell);
        // slide 0 is the atlas cell (or the live page once it loads); further slides are the project's other captures
        set.slides = [{ texture: atlas, cell }];
        byProject.set(index, set);
        paintCell(p, slot);

        const page = PAGES[p.id];
        if (page) {
          tex.load(`/demo-assets/pages/${page}.jpg`, (t) => {
            t.colorSpace = THREE.SRGBColorSpace;
            t.anisotropy = 8;
            disposables.push(t);
            // the tube is 4:3, so it shows this much of the page's length at a time
            set.slides[0] = { texture: t, page: { span: (t.image.width * 0.75) / t.image.height, phase: rand() * 6.28 } };
            showSlide(set, set.slide || 0);
          });
        }
        (p.shots || []).slice(1).forEach((url, k) => {
          tex.load(url, (t) => {
            t.colorSpace = THREE.SRGBColorSpace;
            t.anisotropy = 8;
            disposables.push(t);
            const w = Math.min(1, ((t.image.height * 4) / 3 / t.image.width) * 1);
            set.slides[k + 1] = { texture: t, cell: new THREE.Vector4((1 - w) / 2, 0, w, 1) };
          });
        });
      });

    for (const set of sets) {
      const [rx, ry, rw, rh] = set.spec.rect;
      set.center = set.mesh.localToWorld(new THREE.Vector3(rx + rw / 2, ry + rh / 2, set.spec.glass));
      set.normal = new THREE.Vector3(0, 0, 1).applyQuaternion(set.mesh.getWorldQuaternion(new THREE.Quaternion()));
      set.width = rw * set.scale;
    }
  };

  const showSlide = (set, n) => {
    const slide = set.slides[n] || set.slides[0];
    set.slide = set.slides[n] ? n : 0;
    set.page = slide.page || null;
    set.uniforms.uAtlas.value = slide.texture;
    if (slide.cell) set.uniforms.uCell.value.copy(slide.cell);
  };

  /* ── Camera ───────────────────────────────────────────────────── */
  const WALL_LOOK = new THREE.Vector3(0, 1.08, 0);
  const wallPos = new THREE.Vector3(0, 1.22, 6.5);
  const pointer = new THREE.Vector2();
  const eased = new THREE.Vector2();
  const size = { w: 1, h: 1 };

  const wallPose = () => {
    const sway = reduceMotion ? 0 : 1;
    const pos = wallPos.clone().add(new THREE.Vector3(eased.x * 0.55 * sway, eased.y * 0.16 * sway, 0));
    const m = new THREE.Matrix4().lookAt(pos, WALL_LOOK, camera.up);
    return { pos, quat: new THREE.Quaternion().setFromRotationMatrix(m) };
  };
  /*
   * Up at the glass. The brief takes the left of a wide window (or the lower half of a narrow
   * one), so the tube is framed in the space that is left, whole and uncovered.
   */
  const insideFrame = () => {
    const wide = size.w >= 768;
    // how much of the view's width the tube spans, capped so its 4:3 height also fits
    const span = wide ? Math.min(0.55, (0.8 * size.h) / (0.75 * size.w)) : Math.min(0.92, (0.4 * size.h) / (0.75 * size.w));
    return { span, dx: wide ? 0.2 * size.w : 0, dy: wide ? 0.03 * size.h : 0.24 * size.h };
  };
  const glassPose = (set) => {
    const dist = set.width / (insideFrame().span * 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * camera.aspect);
    const pos = set.center.clone().addScaledVector(set.normal, dist);
    const m = new THREE.Matrix4().lookAt(pos, set.center, camera.up);
    return { pos, quat: new THREE.Quaternion().setFromRotationMatrix(m) };
  };

  let ready = false;
  let selected = null; // the set of the project picked in the directory
  let hovered = null;
  let wantInside = false;
  let at = null; // the set the camera is at or heading for; null means the wall
  let from = null;
  let fly = 1;
  let near = 0; // 0 across the room, 1 at the glass

  const travel = (target) => {
    if (target === at && fly < 1) return;
    from = { pos: camera.position.clone(), quat: camera.quaternion.clone(), near };
    at = target;
    fly = reduceMotion ? 1 : 0;
  };
  const sync = () => {
    if (!ready) return;
    const goal = wantInside && selected ? selected : null;
    if (goal !== at) travel(goal);
  };

  /* ── Pointer ──────────────────────────────────────────────────── */
  const ray = new THREE.Raycaster();
  const pick = (e) => {
    const r = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
    if (at || fly < 1) return null;
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(sets.map((s) => s.mesh))[0];
    const set = hit && sets.find((s) => s.mesh === hit.object);
    return set && set.index >= 0 ? set : null;
  };
  const onMove = (e) => {
    hovered = pick(e);
    canvas.style.cursor = hovered || at ? 'pointer' : '';
  };
  const onClick = (e) => {
    if (at) {
      onScreenClick?.(null); // a click while inside steps back out
      return;
    }
    const set = pick(e);
    if (set) onScreenClick?.(set.index);
  };
  const onLeave = () => {
    hovered = null;
  };
  // inside a set that shows a real page, the wheel reads down the page
  const onWheel = (e) => {
    if (!at?.page || near < 0.9) return;
    e.preventDefault();
    at.page.manual = THREE.MathUtils.clamp((at.page.manual ?? at.page.along ?? 0) + e.deltaY * 0.0006, 0, 1);
  };
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('click', onClick);
  canvas.addEventListener('wheel', onWheel, { passive: false });

  /* ── Picture ──────────────────────────────────────────────────── */
  let composer = null;
  let bloom = null;
  let lens = null;
  if (!lowPower) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.42, 0.75, 0.82);
    composer.addPass(bloom);
    lens = new ShaderPass({
      uniforms: { tDiffuse: { value: null }, uTime: { value: 0 } },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse;
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          vec2 c = vUv - 0.5;
          vec3 col = texture2D(tDiffuse, vUv).rgb;
          col *= 1.0 - dot(c, c) * 0.9;
          float g = fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 61.0, vec2(12.9898, 78.233))) * 43758.5453);
          col += (g - 0.5) * 0.012;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    composer.addPass(lens);
    composer.addPass(new OutputPass());
  }

  const resize = () => {
    size.w = Math.max(1, canvas.clientWidth);
    size.h = Math.max(1, canvas.clientHeight);
    renderer.setSize(size.w, size.h, false);
    composer?.setSize(size.w, size.h);
    camera.aspect = size.w / size.h;
    // pull back on narrow or tall windows so the whole stack stays in view
    wallPos.z = Math.max(6.5, 6.5 * (1.7 / camera.aspect));
    if (at && fly === 1) {
      const pose = glassPose(at);
      camera.position.copy(pose.pos);
      camera.quaternion.copy(pose.quat);
    }
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  const timer = new THREE.Timer();
  timer.connect(document);
  let raf = 0;

  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    timer.update(now);
    if (document.hidden || !ready) return;
    const dt = Math.min(timer.getDelta(), 0.05);
    const t = timer.getElapsed();
    eased.lerp(pointer, 1 - Math.exp(-dt * 4));

    if (fly < 1) {
      fly = Math.min(1, fly + dt / 2.1);
      const k = ease(fly);
      const end = at ? glassPose(at) : wallPose();
      camera.position.lerpVectors(from.pos, end.pos, k);
      // moving between two sets, swing out from the wall instead of sliding along the glass
      if (at && from.near > 0.5) camera.position.z += Math.sin(Math.PI * k) * 1.1;
      camera.quaternion.slerpQuaternions(from.quat, end.quat, k);
      near = THREE.MathUtils.lerp(from.near, at ? 1 : 0, k);
    } else if (at) {
      const pose = glassPose(at);
      camera.position.copy(pose.pos);
      camera.quaternion.copy(pose.quat);
      near = 1;
    } else {
      const pose = wallPose();
      camera.position.copy(pose.pos);
      camera.quaternion.copy(pose.quat);
      near = 0;
    }

    // From across the room the stack sits clear of the directory (left) and the console (foot).
    // Up at the glass it moves over to the space beside the brief instead.
    const wide = size.w >= 768;
    const frame = insideFrame();
    const wallDx = wide ? (Math.min(326, size.w * 0.28) + 34) / 2 : 0;
    const wallDy = wide ? -12 : -30;
    camera.setViewOffset(
      size.w,
      size.h,
      -THREE.MathUtils.lerp(wallDx, frame.dx, near),
      THREE.MathUtils.lerp(wallDy, frame.dy, near),
      size.w,
      size.h
    );

    for (const set of sets) {
      set.uniforms.uTime.value = t;
      const here = set === at;
      const focus = hovered ? (set === hovered ? 1.35 : 0.7) : set === selected ? 1.25 : selected ? 0.82 : 1;
      const goal = set.index >= 0 ? (here ? 1.3 + near * 0.2 : 1.3 * focus) : 0.85;
      set.uniforms.uGain.value += (goal - set.uniforms.uGain.value) * (1 - Math.exp(-dt * 8));
      set.uniforms.uClean.value = here ? THREE.MathUtils.smoothstep(near, 0.6, 1) : 0;
      if (set.page) {
        // drift down the page and back, like someone reading it, until the visitor scrolls it themselves
        const drift = 0.5 - 0.5 * Math.cos(t * 0.11 + set.page.phase);
        const goal = set.page.manual ?? drift;
        set.page.along = (set.page.along ?? goal) + (goal - (set.page.along ?? goal)) * (1 - Math.exp(-dt * 6));
        set.uniforms.uCell.value.set(0, (1 - set.page.span) * (1 - set.page.along), 1, set.page.span);
      }
    }

    if (composer) {
      bloom.strength = 0.42 * (1 - near * 0.7);
      lens.uniforms.uTime.value = t;
      composer.render();
    } else {
      renderer.render(scene, camera);
    }
  };
  raf = requestAnimationFrame(tick);

  /* ── Start ────────────────────────────────────────────────────── */
  const meshOf = (gltf) => {
    let found = null;
    gltf.scene.traverse((o) => {
      if (o.isMesh) found = o;
    });
    return found;
  };
  const loader = new GLTFLoader();
  Promise.all([
    loader.loadAsync(SETS.wide.url),
    loader.loadAsync(SETS.tall.url),
    document.fonts.load('500 58px Newsreader').catch(() => null),
    document.fonts.load('600 30px Archivo').catch(() => null),
  ])
    .then(([wide, tall]) => {
      if (disposed) return;
      const models = { wide: meshOf(wide), tall: meshOf(tall) };
      disposables.push(models.wide.geometry, models.tall.geometry, models.wide.material, models.tall.material);
      buildStack(models);
      const pose = wallPose();
      camera.position.copy(pose.pos);
      camera.quaternion.copy(pose.quat);
      ready = true;
      if (pending) pending();
      onIntroDone?.();
    })
    .catch(() => onIntroDone?.());

  let pending = null;
  const selectProject = (index, slide = 0) => {
    const apply = () => {
      selected = byProject.get(index) || null;
      if (selected) showSlide(selected, slide);
      sync();
    };
    if (ready) apply();
    else pending = apply;
  };

  return {
    selectProject,
    /** Fly up to the selected project's glass, or back out across the room. */
    setInside: (on) => {
      wantInside = Boolean(on);
      sync();
    },
    skipIntro: () => {},
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      timer.dispose();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('click', onClick);
      canvas.removeEventListener('wheel', onWheel);
      mirror?.getRenderTarget().dispose();
      mirror?.material.dispose();
      composer?.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    },
  };
}
