import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { CHAPTERS } from '../data/chapters';
import { PASS_VERT, BLUR_FRAG, DIVE_VERT, diveFragment } from './world/diveShader';
import { ASPECT, SCENES, SCREEN, LIGHT, measure } from './world/scenes';

/*
 * One continuous world behind the whole page.
 *
 * Each act is a photograph given real depth by its AI depth map
 * (scripts/make_scans.py). Scrolling out of an act flies the camera into a
 * screen or window in that photo and through it into the next act, which is
 * already showing there. The photos are drawn from a pool on every visit
 * (world/scenes.js), and the camera work is one shader (world/diveShader.js).
 *
 * In Act IV the monitor shows the selected product until the dive begins.
 *
 * Window events: emits world:progress (0..1) and world:ready; listens for
 * product:select and world:xray.
 */

const PRODUCT_ACT = 3;
const PRODUCT_SHOTS = {
  kairos: '/demo-assets/kairos.jpg',
  aurora: '/demo-assets/aurora.png',
  wanderly: '/demo-assets/wanderly-explorer.jpg',
  'ai-decor': '/demo-assets/ai-decor.jpg',
  'amore-hgroup': '/demo-assets/amore.jpg',
};

const hasWebGL = () => {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'));
  } catch {
    return false;
  }
};

const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);

/** Read one channel of an image, for CPU-side depth lookups (top-left origin). */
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

/** The part of an image that covers a screen of the given shape, keeping the top: x, y, w, h in UV (y up). */
function coverCrop(imgAspect, screenAspect) {
  if (imgAspect > screenAspect) {
    const w = screenAspect / imgAspect;
    return [(1 - w) / 2, 0, w, 1];
  }
  const h = imgAspect / screenAspect;
  return [0, 1 - h, 1, h];
}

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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);

    /* ── Loading: progress for the preloader ─────────────────────── */
    const emitProgress = (p) => {
      window.__worldProgress = p;
      window.dispatchEvent(new CustomEvent('world:progress', { detail: p }));
    };
    const manager = new THREE.LoadingManager();
    manager.onProgress = (_url, loaded, total) => emitProgress(loaded / Math.max(1, total));
    const state = { intro: reduceMotion ? 1 : 0, started: false };

    // Render on demand: the world rests when nothing moves, so the glass panels
    // above it (which blur whatever is behind them) are not re-filtered every frame.
    let dirty = 6;
    const wake = (frames = 3) => {
      dirty = Math.max(dirty, frames);
    };

    const disposables = [];
    const texLoader = new THREE.TextureLoader(manager);
    const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    white.needsUpdate = true;
    disposables.push(white);

    const raw = SCENES.map((sc) => {
      const map = texLoader.load(`${sc.base}.jpg`);
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = anisotropy;
      const depth = texLoader.load(`${sc.base}-depth.png`);
      const mask = sc.mask ? texLoader.load(sc.mask) : white;
      disposables.push(map, depth, mask);
      return { sc, map, depth, mask };
    });

    /* 8-bit depth has 256 steps, which show as terraces once the camera moves. Blur it into a float target. */
    const passScene = new THREE.Scene();
    const passCam = new THREE.Camera();
    const blurMat = new THREE.ShaderMaterial({
      vertexShader: PASS_VERT,
      fragmentShader: BLUR_FRAG,
      uniforms: { uTex: { value: null }, uStep: { value: new THREE.Vector2() } },
    });
    const quadGeo = new THREE.PlaneGeometry(2, 2);
    const blurQuad = new THREE.Mesh(quadGeo, blurMat);
    blurQuad.frustumCulled = false;
    passScene.add(blurQuad);
    disposables.push(blurMat, quadGeo);

    const smoothDepth = (tex) => {
      const w = tex.image.width;
      const h = tex.image.height;
      const opts = { type: THREE.HalfFloatType, depthBuffer: false };
      const a = new THREE.WebGLRenderTarget(w, h, opts);
      const b = new THREE.WebGLRenderTarget(w, h, opts);
      let src = tex;
      for (let i = 0; i < 2; i++) {
        blurMat.uniforms.uTex.value = src;
        blurMat.uniforms.uStep.value.set(1 / w, 0);
        renderer.setRenderTarget(a);
        renderer.render(passScene, passCam);
        blurMat.uniforms.uTex.value = a.texture;
        blurMat.uniforms.uStep.value.set(0, 1 / h);
        renderer.setRenderTarget(b);
        renderer.render(passScene, passCam);
        src = b.texture;
      }
      renderer.setRenderTarget(null);
      a.dispose();
      disposables.push(b);
      return b.texture;
    };

    /* ── The picture ──────────────────────────────────────────────── */
    const tints = CHAPTERS.map((c) => new THREE.Color(c.tint));
    const uniforms = {
      uSrc: { value: null },
      uSrcDepth: { value: null },
      uDst: { value: null },
      uDstDepth: { value: null },
      uMask: { value: white },
      uShotA: { value: white },
      uShotB: { value: white },
      uCropA: { value: new THREE.Vector4(0, 0, 1, 1) },
      uCropB: { value: new THREE.Vector4(0, 0, 1, 1) },
      uShotMix: { value: 1 },
      uUseShot: { value: 0 },
      uQa: { value: new THREE.Vector2() },
      uQb: { value: new THREE.Vector2() },
      uQc: { value: new THREE.Vector2() },
      uQd: { value: new THREE.Vector2() },
      uHalf: { value: new THREE.Vector2(1, 1) },
      uGrid: { value: new THREE.Vector2(100, 100) },
      uCam: { value: new THREE.Vector2() },
      uTexel: { value: new THREE.Vector2(1 / 1024, 1 / 576) },
      uView: { value: new THREE.Vector2(ASPECT / 2, 0.5) },
      uAspect: { value: ASPECT },
      uTime: { value: 0 },
      uE: { value: 0 },
      uWake: { value: 0 },
      uType: { value: LIGHT },
      uZs: { value: 0 },
      uRoll: { value: 0 },
      uZoomEnd: { value: 2 },
      uCover: { value: 1 },
      uSrcH: { value: 1350 },
      uDstH: { value: 1350 },
      uPush: { value: 0 },
      uXray: { value: 0 },
      uTint: { value: tints[0].clone() },
      uBright: { value: 0.97 },
      uClear: { value: 0 },
    };
    const scene = new THREE.Scene();
    const camera = new THREE.Camera();
    const diveMat = new THREE.ShaderMaterial({ vertexShader: DIVE_VERT, fragmentShader: diveFragment(lowPower ? 24 : 40), uniforms });
    const picture = new THREE.Mesh(quadGeo, diveMat);
    picture.frustumCulled = false;
    scene.add(picture);
    disposables.push(diveMat);

    /* Fit the 16:9 photo over whatever shape the window is. */
    const view = { x: ASPECT / 2, y: 0.5 };
    const fitView = () => {
      const k = Math.min(1, ASPECT / (window.innerWidth / window.innerHeight));
      view.y = 0.5 * k;
      view.x = view.y * (window.innerWidth / window.innerHeight);
      uniforms.uView.value.set(view.x, view.y);
    };
    fitView();

    /* ── Acts, once their files are in ────────────────────────────── */
    let acts = [];
    let segment = -1;
    const lastIdx = SCENES.length - 1;
    const enter = (i) => {
      segment = i;
      const a = acts[i];
      const b = acts[Math.min(lastIdx, i + 1)];
      uniforms.uSrc.value = a.map;
      uniforms.uSrcDepth.value = a.smooth;
      uniforms.uSrcH.value = a.map.image.height;
      uniforms.uTexel.value.copy(a.texel);
      uniforms.uMask.value = a.mask;
      uniforms.uDst.value = b.map;
      uniforms.uDstDepth.value = b.smooth;
      uniforms.uDstH.value = b.map.image.height;
      uniforms.uQa.value.copy(a.quad[0]);
      uniforms.uQb.value.copy(a.quad[1]);
      uniforms.uQc.value.copy(a.quad[2]);
      uniforms.uQd.value.copy(a.quad[3]);
      uniforms.uHalf.value.copy(a.half);
      uniforms.uGrid.value.copy(a.grid);
      uniforms.uType.value = i === lastIdx ? LIGHT : a.type;
      uniforms.uZs.value = a.zs;
      uniforms.uRoll.value = a.roll;
      uniforms.uZoomEnd.value = a.zoom;
      uniforms.uCover.value = a.cover;
      uniforms.uUseShot.value = i === PRODUCT_ACT && a.type === SCREEN ? 1 : 0;
    };

    manager.onLoad = () => {
      if (state.started) return;
      acts = raw.map(({ sc, map, depth, mask }) => ({
        type: sc.type,
        map,
        mask,
        smooth: smoothDepth(depth),
        texel: new THREE.Vector2(1 / depth.image.width, 1 / depth.image.height),
        ...measure(sc, imageSampler(depth.image)),
      }));
      enter(Math.min(lastIdx, Math.floor(cam.s)));
      showProduct(window.__activeProduct || 'kairos');
      state.started = true;
      window.__worldReady = true;
      window.dispatchEvent(new CustomEvent('world:ready'));
      wake(8);
    };

    /* ── Act IV: the product on the monitor ───────────────────────── */
    const shotCache = new Map();
    const shot = (url, onReady) => {
      if (!shotCache.has(url)) {
        const t = new THREE.TextureLoader().load(url, () => {
          t.userData.ready = true;
          t.userData.waiting?.();
        });
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = anisotropy;
        shotCache.set(url, t);
        disposables.push(t);
      }
      const t = shotCache.get(url);
      if (t.userData.ready) onReady(t);
      else t.userData.waiting = () => onReady(t);
    };
    const showProduct = (id) => {
      const url = PRODUCT_SHOTS[id];
      const act = acts[PRODUCT_ACT];
      if (!url || !act) return;
      shot(url, (t) => {
        // the picture that was showing becomes "from", the new one fades in over it
        uniforms.uShotA.value = uniforms.uShotB.value;
        uniforms.uCropA.value.copy(uniforms.uCropB.value);
        uniforms.uShotB.value = t;
        uniforms.uCropB.value.set(...coverCrop(t.image.width / t.image.height, act.half.x / act.half.y));
        uniforms.uShotMix.value = uniforms.uShotA.value === white ? 1 : 0;
        wake(30);
      });
    };
    const onProduct = (e) => showProduct(e.detail);
    window.addEventListener('product:select', onProduct);

    /* ── Scroll → where we are in the story ───────────────────────── */
    // s counts acts: 2.0 is resting in Act III, 2.5 is halfway through the dive into Act IV.
    const cam = { s: 0, target: 0, dolly: 0, dollyTarget: 0, wake: 0, wakeTarget: 0 };
    const actEls = CHAPTERS.map((ch) => document.getElementById(ch.id));

    // Between acts sits a clear stretch of scroll (.dive-gap in StoryTrack): the dive runs across it.
    const gapEls = [...document.querySelectorAll('[data-dive]')];

    const computeProgress = () => {
      if (actEls.some((el) => !el) || gapEls.length < lastIdx) return;
      const vh = window.innerHeight;
      const anchor = window.scrollY + vh * 0.35;
      const tops = actEls.map((el) => el.getBoundingClientRect().top + window.scrollY);

      // each gap counts 0..1: it starts as its top nears the foot of the screen and ends as the next act arrives
      let story = 0;
      for (const gap of gapEls) {
        const r = gap.getBoundingClientRect();
        story += Math.min(1, Math.max(0, (vh * 0.82 - r.top) / Math.max(1, r.height)));
      }
      cam.target = Math.min(lastIdx, story);

      const act = Math.min(lastIdx, Math.floor(story));
      const end = act < lastIdx ? gapEls[act].getBoundingClientRect().top + window.scrollY : tops[act] + vh;
      // the screen ahead comes alive once you are part-way through the act's own content
      cam.wakeTarget = act < lastIdx ? smoothstep(0.2, 0.55, (anchor - tops[act]) / Math.max(1, end - tops[act])) : 0;

      if (anchor >= tops[lastIdx]) {
        const span = Math.max(600, document.documentElement.scrollHeight - tops[lastIdx] - vh * 0.65);
        cam.dollyTarget = Math.min(1, (anchor - tops[lastIdx]) / span);
      } else {
        cam.dollyTarget = 0;
      }
    };
    const onScroll = () => {
      computeProgress();
      wake();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    computeProgress();
    cam.s = cam.target;
    cam.dolly = cam.dollyTarget;
    cam.wake = cam.wakeTarget;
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
      renderer.setSize(window.innerWidth, window.innerHeight);
      fitView();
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

    /* ── Render loop ──────────────────────────────────────────────── */
    const timer = new THREE.Timer();
    timer.connect(document);
    let rafId = 0;

    const tick = (now) => {
      rafId = requestAnimationFrame(tick);
      timer.update(now);
      // Nothing to draw while hidden or while the Control Room covers the page.
      if (document.hidden || document.querySelector('dialog.vault[open]') || !state.started) return;
      const dt = Math.min(0.1, timer.getDelta());
      const elapsed = timer.getElapsed();
      const camAlpha = reduceMotion ? 1 : 1 - Math.exp(-6 * dt);
      const ptrAlpha = 1 - Math.exp(-4 * dt);

      if (state.intro < 1) state.intro = Math.min(1, state.intro + dt / 2.6);
      const intro = easeOutCubic(state.intro);

      cam.s += (cam.target - cam.s) * camAlpha;
      cam.dolly += (cam.dollyTarget - cam.dolly) * camAlpha;
      pointer.x += (pointer.tx - pointer.x) * ptrAlpha;
      pointer.y += (pointer.ty - pointer.y) * ptrAlpha;
      xrayCurrent += (xrayTarget - xrayCurrent) * (1 - Math.exp(-8 * dt));
      uniforms.uShotMix.value = Math.min(1, uniforms.uShotMix.value + dt / 0.45);

      const s = Math.min(lastIdx, Math.max(0, cam.s));
      const i = Math.min(lastIdx, Math.floor(s));
      if (i !== segment) {
        // Arriving forwards, the screen ahead is still asleep: that is how the two sides of a
        // dive match. Scrolling back, you re-enter mid-dive, where it is fully on.
        const forwards = i > segment;
        enter(i);
        cam.wake = forwards ? 0 : 1;
      }
      const p = s - i;
      // mid-dive the screen is always on; at rest it follows the scroll
      const wakeGoal = p > 0.004 ? 1 : cam.wakeTarget;
      cam.wake += (wakeGoal - cam.wake) * (reduceMotion ? 1 : 1 - Math.exp(-5 * dt));

      // Still settling? Keep drawing. Otherwise rest until something wakes us.
      const settling =
        state.intro < 1 ||
        Math.abs(cam.target - cam.s) > 1e-4 ||
        Math.abs(cam.dollyTarget - cam.dolly) > 1e-4 ||
        Math.abs(wakeGoal - cam.wake) > 1e-3 ||
        Math.abs(pointer.tx - pointer.x) > 1e-3 ||
        Math.abs(pointer.ty - pointer.y) > 1e-3 ||
        Math.abs(xrayTarget - xrayCurrent) > 1e-3 ||
        (xrayCurrent > 0.005 && !reduceMotion) ||
        uniforms.uShotMix.value < 1;
      if (settling) wake(2);
      if (dirty <= 0) return;
      dirty -= 1;
      measureOccluders();

      uniforms.uE.value = p * p * (3 - 2 * p);
      uniforms.uWake.value = cam.wake;
      uniforms.uClear.value = smoothstep(0.03, 0.22, p) * (1 - smoothstep(0.86, 1, p));
      uniforms.uTime.value = elapsed;
      uniforms.uXray.value = xrayCurrent;
      uniforms.uCam.value.set(pointer.x * 0.034, -pointer.y * 0.022);
      // the opening shot settles back from a little closer; the last act eases toward the desk
      uniforms.uPush.value = (1 - intro) * 0.7 + cam.dolly * 0.9;
      uniforms.uTint.value.copy(tints[i]).lerp(tints[Math.min(lastIdx, i + 1)], p);

      // Hotspots: only while resting in their own act, desktop only, never over content.
      CHAPTERS.forEach((ch, idx) => {
        const el = hotspotRefs.current[idx];
        if (!el) return;
        const near = idx === i ? 1 - Math.min(1, p * 9) : 0;
        const x = (0.5 + ((ch.hotspot.uv[0] - 0.5) * ASPECT) / (2 * view.x)) * window.innerWidth;
        const y = (0.5 + (ch.hotspot.uv[1] - 0.5) / (2 * view.y)) * window.innerHeight;
        const onScreen = x > 24 && x < window.innerWidth - 24 && y > 80 && y < window.innerHeight - 24;
        const show = intro > 0.95 && desktopMq.matches && near > 0.05 && onScreen && !overlaps(x, y, el.offsetWidth, el.offsetHeight);
        el.style.opacity = show ? String(near) : '0';
        el.style.pointerEvents = show && near > 0.5 ? 'auto' : 'none';
        el.tabIndex = show && near > 0.5 ? 0 : -1;
        el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      });

      renderer.render(scene, camera);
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
        style={{ backgroundImage: `linear-gradient(rgba(6,8,14,.55), rgba(6,8,14,.7)), url(${SCENES[fallbackIdx].base}.jpg)` }}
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
