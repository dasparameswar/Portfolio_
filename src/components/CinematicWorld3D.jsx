import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CHAPTERS } from '../data/chapters';
import { createScreen, SCREEN_QUADS, PRODUCT_SCREENS } from './world/screens';
import { createPostFX } from './world/postfx';

/*
 * One continuous 3D world behind the whole page.
 *
 * Each act is a photograph lifted into real geometry by its AI depth map
 * (scripts/make_scans.py), so the camera sees true parallax. The camera rides
 * a spline through one framed stop per act. In Act IV the live product
 * screenshots are projected onto the monitor and laptop in the photo.
 *
 * Window events: emits world:progress (0..1) and world:ready; listens for product:select.
 */

const PLANE_W = 19.5;
const PLANE_H = 11.0;
const SPACING = 16;
const FIRST_Z = -8.5;
const VIEW_DIST = 12.4;
const DEPTH_AMT = 1.7; // how far the nearest things in a photo come off the wall
const PRODUCT_ACT = 3;

const planeX = (i) => (i % 2 === 0 ? 1.5 : -1.5);
const planeZ = (i) => FIRST_Z - SPACING * i;
const depthUrl = (img) => img.replace(/\.jpg$/, '-depth.png');

const hasWebGL = () => {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
};

const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);

/** Read an image's pixels once, for CPU-side depth lookups. */
function imageSampler(image) {
  const c = document.createElement('canvas');
  c.width = image.width;
  c.height = image.height;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0);
  const { data, width, height } = ctx.getImageData(0, 0, c.width, c.height);
  return (u, v) => {
    const x = Math.min(width - 1, Math.max(0, Math.round(u * (width - 1))));
    const y = Math.min(height - 1, Math.max(0, Math.round(v * (height - 1))));
    return data[(y * width + x) * 4] / 255;
  };
}

/** Shrink a crop so the image covers a screen of the given aspect without stretching (keeps the top). */
function fitCrop(crop, imgAspect, screenAspect) {
  let [x, y, w, h] = crop;
  const aspect = (w * imgAspect) / h;
  if (aspect > screenAspect) {
    const nw = (h * screenAspect) / imgAspect;
    x += (w - nw) / 2;
    w = nw;
  } else {
    h = (w * imgAspect) / screenAspect;
  }
  return [x, y, w, h];
}

const planeVertex = /* glsl */ `
  uniform sampler2D uDepth;
  uniform float uDepthAmt;
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vUv = uv;
    float d = texture2D(uDepth, uv).r;
    vDepth = d;
    vec3 p = position;
    // ease the nearest 30% so foreground floors and desks don't rush the lens
    p.z += (d < 0.7 ? d : 0.7 + (d - 0.7) * 0.35) * uDepthAmt;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const planeFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform sampler2D uDepth;
  uniform vec3 uTint;
  uniform vec3 uRim;
  uniform float uBright;
  uniform float uXray;
  uniform float uTime;
  uniform vec2 uMouse;
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vec3 col = texture2D(uMap, vUv).rgb;
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    // Grade: deepen the far wall, keep near objects true, cool shadows toward the act accent.
    col *= mix(0.72, 1.0, smoothstep(0.15, 0.6, vDepth)) * mix(1.0, 0.7, smoothstep(0.75, 1.0, vDepth));
    col += mix(uTint, uRim, 0.5) * 0.035 * (1.0 - smoothstep(0.0, 0.35, lum));

    // LiDAR Volumetric Depth X-Ray Vision: Sobel silhouette edges + CAD wireframe + scan beam + optical lens
    if (uXray > 0.005) {
      vec2 px = vec2(1.0 / 1024.0, 1.0 / 576.0);
      float dN = texture2D(uDepth, vUv + vec2(0.0, px.y)).r;
      float dS = texture2D(uDepth, vUv - vec2(0.0, px.y)).r;
      float dE = texture2D(uDepth, vUv + vec2(px.x, 0.0)).r;
      float dW = texture2D(uDepth, vUv - vec2(px.x, 0.0)).r;
      float depthEdge = clamp((abs(dN - dS) + abs(dE - dW)) * 18.0, 0.0, 1.0);

      vec3 cE = texture2D(uMap, vUv + vec2(px.x * 1.4, 0.0)).rgb;
      vec3 cN = texture2D(uMap, vUv + vec2(0.0, px.y * 1.4)).rgb;
      float colEdge = smoothstep(0.05, 0.22, length(col - cE) + length(col - cN));

      float rings = pow(1.0 - smoothstep(0.0, 0.1, abs(fract(vDepth * 26.0) - 0.5)), 2.2);
      float majorX = 1.0 - smoothstep(0.0, 0.03, abs(fract(vUv.x * 24.0) - 0.5));
      float majorY = 1.0 - smoothstep(0.0, 0.03, abs(fract(vUv.y * 13.5) - 0.5));
      float minorX = 1.0 - smoothstep(0.0, 0.055, abs(fract(vUv.x * 96.0) - 0.5));
      float minorY = 1.0 - smoothstep(0.0, 0.055, abs(fract(vUv.y * 54.0) - 0.5));
      float grid = max(majorX, majorY) * 0.24 + max(minorX, minorY) * 0.06;

      float scanPos = fract(uTime * 0.22);
      float scanDist = abs(vDepth - scanPos);
      float laser = exp(-scanDist * 48.0) * 1.3 + exp(-scanDist * 14.0) * 0.2;

      vec3 deepNavy = vec3(0.016, 0.028, 0.058);
      vec3 cyanHolo = vec3(0.42, 0.88, 1.0);
      vec3 wireColor = mix(cyanHolo, uTint, 0.35 + 0.35 * sin(vDepth * 6.283));

      vec3 topo = mix(deepNavy, wireColor * 0.22, vDepth * 0.65);
      topo += cyanHolo * depthEdge * 0.95;
      topo += mix(uTint, vec3(0.92, 0.97, 1.0), 0.45) * colEdge * 0.56;
      topo += uTint * rings * 0.52;
      topo += vec3(0.32, 0.70, 0.98) * grid;
      topo += mix(cyanHolo, uTint, 0.45) * laser;
      col = mix(col, topo, uXray);
    }

    float vx = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
    float vy = smoothstep(0.0, 0.16, vUv.y) * smoothstep(1.0, 0.84, vUv.y);
    col *= mix(0.55, 1.0, smoothstep(0.0, 0.38, vUv.y));
    gl_FragColor = vec4(col * uBright * (0.25 + 0.75 * vx * vy), 1.0);
  }
`;

export default function CinematicWorld3D({ onOpenNote }) {
  const canvasRef = useRef(null);
  const hotspotRefs = useRef([]);
  const [webglFailed] = useState(() => !hasWebGL());
  const [fallbackIdx, setFallbackIdx] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    } catch {
      window.__worldReady = true;
      window.dispatchEvent(new CustomEvent('world:ready'));
      return;
    }

    // ?snap renders settled frames (no easing, no intro): used for screenshots and checks.
    const snap = new URLSearchParams(window.location.search).has('snap');
    const reduceMotion = snap || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lowPower = window.innerWidth < 768 || (navigator.hardwareConcurrency || 8) <= 4;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 2);

    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x05070c);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;

    const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 160);
    const post = lowPower ? null : createPostFX(renderer, scene, camera);

    /* ── Loading: progress for the preloader ─────────────────────── */
    const progress = { files: 0 };
    const emitProgress = () => {
      const p = progress.files;
      window.__worldProgress = p;
      window.dispatchEvent(new CustomEvent('world:progress', { detail: p }));
    };
    const manager = new THREE.LoadingManager();
    manager.onProgress = (_url, loaded, total) => {
      progress.files = loaded / Math.max(1, total);
      emitProgress();
      wake();
    };
    let filesDone = false;
    const state = { intro: reduceMotion ? 1 : 0, started: false };
    const maybeReady = () => {
      if (!filesDone || state.started) return;
      state.started = true;
      window.__worldReady = true;
      window.dispatchEvent(new CustomEvent('world:ready'));
    };
    manager.onLoad = () => {
      filesDone = true;
      maybeReady();
      buildRoute();
    };

    // Render on demand: the world rests when nothing moves, so the glass panels
    // above it (which blur whatever is behind them) are not re-filtered every frame.
    let dirty = 6;
    const wake = (frames = 3) => {
      dirty = Math.max(dirty, frames);
    };

    const rimColor = new THREE.Color(CHAPTERS[0].tint);
    const tints = CHAPTERS.map((c) => new THREE.Color(c.tint));
    const disposables = [];

    /* ── Scene planes with true depth ─────────────────────────────── */
    const texLoader = new THREE.TextureLoader(manager);
    const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const depthSamplers = [];

    const uvToWorld = (idx, u, v, lift = 0.05) => {
      const lx = (u - 0.5) * PLANE_W;
      const ly = (0.5 - v) * PLANE_H;
      const raw = depthSamplers[idx] ? depthSamplers[idx](u, v) : 0;
      const d = raw < 0.7 ? raw : 0.7 + (raw - 0.7) * 0.35; // same curve as planeVertex
      return new THREE.Vector3(planeX(idx) + lx, 0.2 + ly, planeZ(idx) + lx * lx * 0.015 + d * DEPTH_AMT + lift);
    };

    /* ── Product screens: texture cache + selection ───────────────── */
    const screens = [];
    const shotCache = new Map();
    let pendingShow = null;
    const shot = (url) => {
      if (!shotCache.has(url)) {
        const t = new THREE.TextureLoader().load(url, () => pendingShow?.());
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = anisotropy;
        shotCache.set(url, t);
        disposables.push(t);
      }
      return shotCache.get(url);
    };
    const showProduct = (id) => {
      const spec = PRODUCT_SCREENS[id];
      if (!spec || screens.length < 2) return;
      const [mainUrl, laptopUrl, laptopCrop] = spec;
      const mainTex = shot(mainUrl);
      const lapTex = shot(laptopUrl || mainUrl);
      const apply = () => {
        wake(30);
        if (!mainTex.image || !lapTex.image) return false;
        const ia = mainTex.image.width / mainTex.image.height;
        const la = lapTex.image.width / lapTex.image.height;
        screens[0].show(mainTex, fitCrop([0, 0, 1, 1], ia, screens[0].aspect));
        screens[1].show(lapTex, fitCrop(laptopUrl ? [0, 0, 1, 1] : laptopCrop, la, screens[1].aspect));
        return true;
      };
      pendingShow = apply()
        ? null
        : () => {
            if (apply()) pendingShow = null;
          };
    };
    const onProduct = (e) => {
      showProduct(e.detail);
      wake();
    };
    window.addEventListener('product:select', onProduct);

    const buildScreens = () => {
      Object.values(SCREEN_QUADS).forEach((corners) => {
        const sc = createScreen(corners, (u, v) => uvToWorld(PRODUCT_ACT, u, v));
        const [tl, tr, , bl] = corners.map(([u, v]) => uvToWorld(PRODUCT_ACT, u, v));
        sc.aspect = tl.distanceTo(tr) / tl.distanceTo(bl);
        scene.add(sc.mesh);
        screens.push(sc);
        disposables.push(sc);
      });
      showProduct(window.__activeProduct || 'kairos');
    };

    const planeMats = [];
    CHAPTERS.forEach((ch, idx) => {
      const tex = texLoader.load(ch.img);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = anisotropy;

      const depthTex = texLoader.load(depthUrl(ch.img), (t) => {
        depthSamplers[idx] = imageSampler(t.image);
        if (idx === PRODUCT_ACT) buildScreens();
      });
      depthTex.generateMipmaps = false;
      depthTex.minFilter = THREE.LinearFilter;

      const geo = new THREE.PlaneGeometry(PLANE_W, PLANE_H, lowPower ? 96 : 192, lowPower ? 54 : 108);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const px = pos.getX(i);
        pos.setZ(i, px * px * 0.015);
      }

      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: tex },
          uDepth: { value: depthTex },
          uDepthAmt: { value: DEPTH_AMT },
          uTint: { value: new THREE.Color(ch.tint) },
          uRim: { value: rimColor },
          uBright: { value: post ? 0.78 : 0.62 },
          uXray: { value: 0 },
          uTime: { value: 0 },
          uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        },
        vertexShader: planeVertex,
        fragmentShader: planeFragment,
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(planeX(idx), 0.2, planeZ(idx));
      scene.add(mesh);
      planeMats.push(mat);
      disposables.push(geo, mat, tex, depthTex);
    });

    /* ── The route: a string of warm lights from pill to pill ─────── */
    // Hung like real lights on a wire: each span sags between two acts. The lights
    // you've passed burn full, the ones ahead glow softer, and the ones close to the
    // camera bloom large and soft, like out-of-focus lamps.
    let route = null;
    const buildRoute = () => {
      if (route || depthSamplers.filter(Boolean).length < CHAPTERS.length) return;
      const anchors = CHAPTERS.map((ch, i) => uvToWorld(i, ch.hotspot.uv[0], ch.hotspot.uv[1], 0.3));
      const PER_SPAN = 34;
      const positions = [];
      const progressAt = []; // 0..lastIdx along the story for every light
      const seeds = [];
      for (let a = 0; a < anchors.length - 1; a++) {
        const p0 = anchors[a];
        const p1 = anchors[a + 1];
        const sag = 1.3 + p0.distanceTo(p1) * 0.04;
        for (let k = 0; k < PER_SPAN; k++) {
          const f = k / PER_SPAN;
          const x = THREE.MathUtils.lerp(p0.x, p1.x, f);
          const y = THREE.MathUtils.lerp(p0.y, p1.y, f) - Math.sin(f * Math.PI) * sag; // catenary-like droop
          const z = THREE.MathUtils.lerp(p0.z, p1.z, f);
          positions.push(x, y, z);
          progressAt.push(a + f);
          seeds.push(Math.random());
        }
      }
      const last = anchors[anchors.length - 1];
      positions.push(last.x, last.y, last.z);
      progressAt.push(anchors.length - 1);
      seeds.push(Math.random());

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('aStory', new THREE.Float32BufferAttribute(progressAt, 1));
      geo.setAttribute('aSeed', new THREE.Float32BufferAttribute(seeds, 1));
      const uniforms = { uStory: { value: 0 }, uPR: { value: pixelRatio } };
      const mat = new THREE.ShaderMaterial({
        uniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          attribute float aStory; attribute float aSeed;
          uniform float uStory; uniform float uPR;
          varying float vGlow; varying float vSoft;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            float dist = -mv.z;
            gl_Position = projectionMatrix * mv;
            // lamps a little different from each other, like real bulbs
            float size = (0.9 + aSeed * 0.5) * 60.0 * uPR / dist;
            gl_PointSize = clamp(size, 2.0, 70.0 * uPR);
            float passed = 1.0 - smoothstep(uStory - 0.05, uStory + 0.05, aStory);
            float nearStory = 1.0 - smoothstep(0.0, 1.6, abs(aStory - uStory));
            vGlow = mix(0.35, 1.0, passed) * mix(0.35, 1.0, nearStory) * (0.8 + aSeed * 0.4);
            // very close lamps go soft and faint instead of filling the screen
            vSoft = smoothstep(1.5, 6.0, dist);
          }`,
        fragmentShader: `
          varying float vGlow; varying float vSoft;
          void main() {
            float d = length(gl_PointCoord - 0.5) * 2.0;
            float core = smoothstep(0.35, 0.0, d);
            float halo = smoothstep(1.0, 0.0, d) * 0.35;
            float a = (core + halo) * vGlow * mix(0.25, 1.0, vSoft);
            vec3 warm = mix(vec3(1.0, 0.62, 0.28), vec3(1.0, 0.9, 0.7), core);
            gl_FragColor = vec4(warm * a, a);
          }`,
      });
      const lights = new THREE.Points(geo, mat);
      lights.frustumCulled = false;
      scene.add(lights);
      disposables.push(geo, mat);
      route = { uniforms };
      wake(4);
    };

    /* ── Camera rig: one stop per act ─────────────────────────────── */
    // Per-act framing offsets (x, y): Act IV raises the eye line to the monitor and laptop.
    const FRAME = [
      [0, 0],
      [0, 0],
      [0, 0],
      [0.6, 1.25],
      [0, 0],
    ];
    const camStops = CHAPTERS.map((_, i) => new THREE.Vector3(planeX(i) * 0.8 + FRAME[i][0], 0.3 + FRAME[i][1] * 0.7, planeZ(i) + VIEW_DIST));
    const lookStops = CHAPTERS.map((_, i) => new THREE.Vector3(planeX(i) + FRAME[i][0], 0.2 + FRAME[i][1], planeZ(i)));
    const camCurve = new THREE.CatmullRomCurve3(camStops, false, 'centripetal');
    const lookCurve = new THREE.CatmullRomCurve3(lookStops, false, 'centripetal');
    const lastIdx = CHAPTERS.length - 1;

    /* ── Ambient GPU magnetic dust (cursor curl & swirl physics) ──── */
    const dustCount = lowPower ? 320 : 720;
    const dustPos = new Float32Array(dustCount * 3);
    const dustSeed = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 16;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      dustPos[i * 3 + 2] = 8 - Math.random() * (SPACING * CHAPTERS.length + 6);
      dustSeed[i] = Math.random();
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(dustSeed, 1));
    const dustMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(0xfef3c7) },
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uPixelRatio: { value: pixelRatio },
      },
      vertexShader: /* glsl */ `
        attribute float aSeed;
        uniform float uTime;
        uniform vec2 uMouse;
        uniform float uPixelRatio;
        varying float vAlpha;
        void main() {
          vec3 p = position;
          p.x += sin(uTime * 0.45 + aSeed * 12.0) * 0.18;
          p.y += cos(uTime * 0.38 + aSeed * 9.0) * 0.14;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vec4 clip = projectionMatrix * mv;
          vec2 ndc = clip.xy / max(0.001, clip.w);
          vec2 diff = uMouse - ndc;
          float d = length(diff);
          float pull = smoothstep(0.45, 0.0, d);
          // Subtle orbital swirl & magnetic attraction in screen space
          vec2 tang = vec2(-diff.y, diff.x);
          clip.xy += (diff * 0.16 + tang * 0.11) * pull * clip.w;
          gl_Position = clip;
          gl_PointSize = clamp((16.0 + aSeed * 14.0 + pull * 14.0) * uPixelRatio / max(1.0, -mv.z), 1.5, 9.0);
          vAlpha = (0.28 + 0.35 * aSeed + pull * 0.45) * smoothstep(55.0, 2.0, -mv.z);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float soft = pow(1.0 - d * 2.0, 1.8);
          gl_FragColor = vec4(uColor, soft * vAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);
    disposables.push(dustGeo, dustMat);

    /* ── Scroll → spline parameter ────────────────────────────────── */
    const cam = { t: 0, target: 0, dolly: 0, dollyTarget: 0 };
    const actEls = CHAPTERS.map((ch) => document.getElementById(ch.id));

    const computeProgress = () => {
      if (actEls.some((el) => !el)) return;
      const anchor = window.scrollY + window.innerHeight * 0.35;
      const tops = actEls.map((el) => el.getBoundingClientRect().top + window.scrollY);

      if (anchor >= tops[lastIdx]) {
        cam.target = 1;
        const span = Math.max(600, document.documentElement.scrollHeight - tops[lastIdx] - window.innerHeight * 0.65);
        cam.dollyTarget = Math.min(1, (anchor - tops[lastIdx]) / span);
        return;
      }
      cam.dollyTarget = 0;
      for (let i = 0; i < lastIdx; i++) {
        if (anchor < tops[i + 1]) {
          const frac = Math.max(0, (anchor - tops[i]) / Math.max(1, tops[i + 1] - tops[i]));
          cam.target = (i + smoothstep(0.42, 0.98, frac)) / lastIdx;
          return;
        }
      }
    };
    const onScroll = () => {
      computeProgress();
      wake();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    computeProgress();
    cam.t = cam.target;
    cam.dolly = cam.dollyTarget;
    const ro = new ResizeObserver(computeProgress);
    ro.observe(document.body);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let xrayTarget = 0;
    let xrayCurrent = 0;
    const onPointerMove = (e) => {
      if (reduceMotion) return;
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
      wake();
    };
    const onOrientation = (e) => {
      if (reduceMotion || e.gamma == null || e.beta == null) return;
      pointer.tx = THREE.MathUtils.clamp(e.gamma / 28, -1, 1);
      pointer.ty = THREE.MathUtils.clamp((e.beta - 38) / 28, -1, 1);
      wake();
    };
    const onXray = (e) => {
      xrayTarget = e.detail ? 1 : 0;
      wake(12);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('deviceorientation', onOrientation, { passive: true });
    window.addEventListener('world:xray', onXray);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      post?.setSize(window.innerWidth, window.innerHeight);
      computeProgress();
      wake();
    };
    window.addEventListener('resize', onResize);

    /* ── Hotspot occlusion ────────────────────────────────────────── */
    let occluderRects = [];
    const measureOccluders = () => {
      occluderRects = [];
      for (const el of document.querySelectorAll('[data-occluder]')) {
        const r = el.getBoundingClientRect();
        if (r.bottom >= 0 && r.top <= window.innerHeight) occluderRects.push(r);
      }
    };
    const overlaps = (x, y, w, h) =>
      occluderRects.some((r) => x + w / 2 + 12 > r.left && x - w / 2 - 12 < r.right && y + h / 2 + 12 > r.top && y - h / 2 - 12 < r.bottom);
    const desktopMq = window.matchMedia('(min-width: 768px)');
    const hotspotAnchors = CHAPTERS.map(() => null);

    /* ── Render loop ──────────────────────────────────────────────── */
    const timer = new THREE.Timer();
    timer.connect(document);
    const camPos = new THREE.Vector3();
    const lookPos = new THREE.Vector3();
    const tangent = new THREE.Vector3();
    const dollyDir = new THREE.Vector3();
    const proj = new THREE.Vector3();
    const cream = new THREE.Color(0xfef3c7);
    let roll = 0;
    let smoothImpulse = 0;
    let lastFov = 46;
    let rafId = 0;

    const tick = (now) => {
      rafId = requestAnimationFrame(tick);
      timer.update(now);
      // Nothing to draw while hidden or while the vault covers the page.
      if (document.hidden || document.querySelector('dialog.vault[open]')) return;
      const dt = Math.min(0.1, timer.getDelta());
      const elapsed = timer.getElapsed();
      const camAlpha = reduceMotion ? 1 : 1 - Math.exp(-6 * dt);
      const ptrAlpha = 1 - Math.exp(-4 * dt);

      if (state.started && state.intro < 1) state.intro = Math.min(1, state.intro + dt / 2.6);
      const intro = easeOutCubic(state.intro);

      cam.t += (cam.target - cam.t) * camAlpha;
      cam.dolly += (cam.dollyTarget - cam.dolly) * camAlpha;
      pointer.x += (pointer.tx - pointer.x) * ptrAlpha;
      pointer.y += (pointer.ty - pointer.y) * ptrAlpha;

      const t = Math.min(1, Math.max(0, cam.t));
      camCurve.getPoint(t, camPos);
      lookCurve.getPoint(t, lookPos);
      dollyDir.subVectors(lookPos, camPos).normalize();
      // Opening shot starts pulled back and settles in; Act V dollies toward the desk.
      camPos.addScaledVector(dollyDir, cam.dolly * 2.2 - (1 - intro) * 3.2);

      // Real depth earns real parallax: the pointer moves the camera, the photo answers.
      camera.position.set(camPos.x + pointer.x * 0.55, camPos.y - pointer.y * 0.3, camPos.z);
      camera.lookAt(lookPos.x + pointer.x * 0.1, lookPos.y, lookPos.z);
      camCurve.getTangent(t, tangent);
      const targetRoll = reduceMotion ? 0 : THREE.MathUtils.clamp(-tangent.x * 0.45, -0.045, 0.045);
      roll += (targetRoll - roll) * camAlpha;
      camera.rotateZ(roll);

      const rawImpulse = reduceMotion ? 0 : THREE.MathUtils.clamp(Math.abs(cam.target - cam.t) * 18, 0, 1);
      smoothImpulse += (rawImpulse - smoothImpulse) * (1 - Math.exp(-8 * dt));
      xrayCurrent += (xrayTarget - xrayCurrent) * (1 - Math.exp(-8 * dt));
      const targetFov = 46 + smoothImpulse * 2.2;
      if (Math.abs(targetFov - lastFov) > 0.02) {
        lastFov = targetFov;
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }

      // Still settling? Keep drawing. Otherwise rest until something wakes us.
      const settling =
        !filesDone ||
        (state.started && state.intro < 1) ||
        Math.abs(cam.target - cam.t) > 1e-4 ||
        Math.abs(cam.dollyTarget - cam.dolly) > 1e-4 ||
        Math.abs(pointer.tx - pointer.x) > 1e-3 ||
        Math.abs(pointer.ty - pointer.y) > 1e-3 ||
        Math.abs(xrayTarget - xrayCurrent) > 1e-3 ||
        (xrayCurrent > 0.005 && !reduceMotion) ||
        Math.abs(targetRoll - roll) > 1e-4 ||
        screens.some((sc) => sc.uniforms.uMix.value < 1);
      if (settling) wake(2);
      if (dirty <= 0) return;
      dirty -= 1;
      measureOccluders();

      const s = t * lastIdx;
      const i0 = Math.floor(Math.min(s, lastIdx - 0.0001));
      if (route) route.uniforms.uStory.value = s;
      rimColor.copy(tints[i0]).lerp(tints[Math.min(lastIdx, i0 + 1)], s - i0);
      dustMat.uniforms.uColor.value.copy(rimColor).lerp(cream, 0.6);
      dustMat.uniforms.uTime.value = elapsed;
      dustMat.uniforms.uMouse.value.set(pointer.x, -pointer.y);
      planeMats.forEach((m) => {
        m.uniforms.uXray.value = xrayCurrent;
        m.uniforms.uTime.value = elapsed;
        m.uniforms.uMouse.value.set(pointer.x * 0.38 + 0.5, 0.5 - pointer.y * 0.35);
      });
      if (!reduceMotion) dustPoints.rotation.z = Math.sin(elapsed * 0.05) * 0.03;

      screens.forEach((sc) => {
        sc.uniforms.uTime.value = elapsed;
        sc.uniforms.uMix.value = Math.min(1, sc.uniforms.uMix.value + dt / 0.45);
      });

      // Hotspots: near their own stop, desktop only, never over content.
      CHAPTERS.forEach((ch, idx) => {
        const el = hotspotRefs.current[idx];
        if (!el) return;
        if (!hotspotAnchors[idx] && depthSamplers[idx]) hotspotAnchors[idx] = uvToWorld(idx, ch.hotspot.uv[0], ch.hotspot.uv[1], 0.3);
        const anchor = hotspotAnchors[idx];
        const near = 1 - Math.min(1, Math.abs(s - idx) * 1.25);
        let show = false;
        let x = 0;
        let y = 0;
        if (anchor) {
          proj.copy(anchor).project(camera);
          x = (proj.x * 0.5 + 0.5) * window.innerWidth;
          y = (-proj.y * 0.5 + 0.5) * window.innerHeight;
          const onScreen = proj.z < 1 && x > 24 && x < window.innerWidth - 24 && y > 80 && y < window.innerHeight - 24;
          show = intro > 0.95 && desktopMq.matches && near > 0.05 && onScreen && !overlaps(x, y, el.offsetWidth, el.offsetHeight);
        }
        el.style.opacity = show ? String(near) : '0';
        el.style.pointerEvents = show && near > 0.5 ? 'auto' : 'none';
        el.tabIndex = show && near > 0.5 ? 0 : -1;
        el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      });

      if (post) post.render(elapsed, smoothImpulse);
      else renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      timer.dispose();
      ro.disconnect();
      window.removeEventListener('product:select', onProduct);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('deviceorientation', onOrientation);
      window.removeEventListener('world:xray', onXray);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      disposables.forEach((d) => d.dispose());
      post?.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, []);

  // Fallback when WebGL is unavailable: the act's photo as a fixed, darkened backdrop.
  useEffect(() => {
    if (!webglFailed) return;
    document.documentElement.dataset.webgl = '0';
    window.__worldReady = true;
    window.dispatchEvent(new CustomEvent('world:ready'));
    const onScroll = () => {
      let idx = 0;
      CHAPTERS.forEach((ch, i) => {
        const el = document.getElementById(ch.id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.45) idx = i;
      });
      setFallbackIdx(idx);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [webglFailed]);

  if (webglFailed) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center"
        style={{ backgroundImage: `linear-gradient(rgba(6,8,14,.55), rgba(6,8,14,.7)), url(${CHAPTERS[fallbackIdx].img})` }}
      />
    );
  }

  return (
    <>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 h-screen w-screen" />
      <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
        {CHAPTERS.map((ch, idx) => (
          <button
            key={ch.id}
            ref={(el) => {
              hotspotRefs.current[idx] = el;
            }}
            type="button"
            tabIndex={-1}
            onClick={() => onOpenNote?.(idx)}
            style={{ opacity: 0 }}
            className="hotspot liquid absolute left-0 top-0 hidden md:inline-flex"
          >
            <span className="hotspot-dot" style={{ '--dot': ch.tint }} aria-hidden="true" />
            <span>{ch.label}</span>
          </button>
        ))}
      </div>
    </>
  );
}
