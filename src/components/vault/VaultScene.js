import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createVaultDoor, WALL_H, WALL_W } from './door';
import { createGallery } from './gallery';

/*
 * The Vault 3D Scene:
 *   1. The photographed vault steel door (public/vault/door.jpg) swings open cleanly.
 *   2. Inside sits a photorealistic 4-room Vault exhibition gallery backed by real depth-curved
 *      rooms & glass-projected live product UIs or architectural CAD schematics.
 */

const GALLERY_Z = -18;
const INTRO_END = 4.4;

const easeInOut = (a, b, x) => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
};
const lerp = THREE.MathUtils.lerp;

export function createVaultScene(canvas, projects, { onIntroDone, onScreenClick, reduceMotion = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05070c);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.72;

  const keyLight = new THREE.DirectionalLight(0xffe7c2, 1.85);
  keyLight.position.set(5, 9, 10);
  const rimLight = new THREE.DirectionalLight(0x7dd3fc, 1.15);
  rimLight.position.set(-7, 5, 4);
  scene.add(new THREE.AmbientLight(0xdbeafe, 0.25), keyLight, rimLight);

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(18));

  const loader = new THREE.TextureLoader();
  let dirty = 8;
  const wake = (n = 4) => {
    dirty = Math.max(dirty, n);
  };

  /* ── 1. The Bank Vault Door ──────────────────────────────────── */
  const doorTex = loader.load('/vault/door.jpg', () => wake(8));
  doorTex.colorSpace = THREE.SRGBColorSpace;
  const door = createVaultDoor(doorTex);
  scene.add(door.group);
  const doorCoverZ = () => Math.min(WALL_H / 2 / tanHalf, WALL_W / 2 / (tanHalf * camera.aspect)) * 0.96;

  /* ── 2. Photorealistic Gallery Chambers ──────────────────────── */
  const gallery = createGallery(projects, { onLoaded: () => wake(8) });
  gallery.group.position.set(0, 0, GALLERY_Z);
  scene.add(gallery.group);

  let introT = reduceMotion ? INTRO_END : 0;
  let introDone = false;
  let pointerX = 0;
  let pointerY = 0;
  let smoothPX = 0;
  let smoothPY = 0;
  let draggingPlinth = false;
  let downOnCanvas = false;
  let lastDragX = 0;
  let movedDist = 0;

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const raycastEvent = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects([gallery.scrMesh, gallery.plinthCollider], false);
    return hits[0] || null;
  };

  const onMove = (e) => {
    pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
    pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    if (draggingPlinth) {
      const dx = e.clientX - lastDragX;
      lastDragX = e.clientX;
      movedDist += Math.abs(dx);
      gallery.spinPlinth(dx * 0.085);
      canvas.style.cursor = 'grabbing';
      wake(4);
      return;
    }
    if (introDone) {
      const hit = raycastEvent(e);
      if (hit?.object === gallery.scrMesh) {
        gallery.setScreenPointer(hit.uv, true);
        canvas.style.cursor = 'pointer';
      } else if (hit?.object === gallery.plinthCollider) {
        gallery.setScreenPointer(null, false);
        canvas.style.cursor = 'grab';
      } else {
        gallery.setScreenPointer(null, false);
        canvas.style.cursor = 'default';
      }
    }
    wake(6);
  };

  const onOrientation = (e) => {
    if (reduceMotion || e.gamma == null || e.beta == null) return;
    pointerX = THREE.MathUtils.clamp(e.gamma / 28, -1, 1);
    pointerY = THREE.MathUtils.clamp((e.beta - 38) / 28, -1, 1);
    wake(4);
  };

  const onDown = (e) => {
    if (!introDone) return;
    downOnCanvas = e.target === canvas;
    movedDist = 0;
    const hit = raycastEvent(e);
    if (hit?.object === gallery.plinthCollider) {
      draggingPlinth = true;
      lastDragX = e.clientX;
      canvas.style.cursor = 'grabbing';
    }
  };

  const onUp = (e) => {
    const startedHere = downOnCanvas;
    downOnCanvas = false;
    const wasDragging = draggingPlinth;
    draggingPlinth = false;
    if (!introDone || !startedHere || (wasDragging && movedDist > 6)) return;
    const hit = raycastEvent(e);
    if (hit?.object === gallery.scrMesh) onScreenClick?.();
  };

  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('deviceorientation', onOrientation, { passive: true });
  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointerup', onUp);

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    wake(6);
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
    const dt = Math.min(0.1, timer.getDelta());
    let active = false;

    if (introT < INTRO_END) {
      introT = Math.min(INTRO_END, introT + dt);
      active = true;
    }

    door.update(introT);
    const opened = easeInOut(0.9, 2.25, introT);
    door.setLight(lerp(1, 0.55, opened));

    if (!introDone && introT >= INTRO_END) {
      introDone = true;
      scene.remove(door.group);
      onIntroDone?.();
      active = true;
    }

    const elapsed = timer.getElapsed();
    const ptrK = 1 - Math.exp(-5.0 * dt);
    smoothPX += (pointerX - smoothPX) * ptrK;
    smoothPY += (pointerY - smoothPY) * ptrK;
    if (Math.abs(pointerX - smoothPX) > 1e-3 || Math.abs(pointerY - smoothPY) > 1e-3) active = true;

    if (gallery.update(dt, elapsed, smoothPX, smoothPY)) active = true;

    // Camera enters smoothly through doorway into exact frame distance for 19.2x10.8 gallery plane
    const galleryDist = Math.min(10.8 / (2 * tanHalf), 19.2 / (2 * tanHalf * camera.aspect)) * 0.94;
    const galleryCamZ = GALLERY_Z + galleryDist;

    const hc = door.holeCenter;
    const doorPosZ = doorCoverZ();
    const zIn = easeInOut(1.8, 4.4, introT);

    const cx = lerp(hc.x, 0, zIn) + (introDone && !reduceMotion ? smoothPX * 0.55 : 0);
    const cy = lerp(hc.y, 0, zIn) + (introDone && !reduceMotion ? -smoothPY * 0.28 : 0);
    const cz = lerp(doorPosZ, galleryCamZ, zIn);

    camera.position.set(cx, cy, cz);
    camera.lookAt(
      lerp(hc.x, introDone && !reduceMotion ? smoothPX * 0.14 : 0, zIn),
      lerp(hc.y, 0, zIn),
      lerp(0, GALLERY_Z, zIn)
    );

    if (active) wake(2);
    if (dirty <= 0 && !introDone) return;
    if (dirty > 0) dirty -= 1;
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(tick);

  return {
    selectProject: (idx, slideIdx = 0) => {
      gallery.setProject(idx, slideIdx);
      wake(10);
    },
    setXray: (on) => {
      gallery.setXray(on);
      wake(12);
    },
    setSandboxScale: (mult) => {
      gallery.setSandboxScale(mult);
      wake(6);
    },
    setOrbitMult: (mult) => {
      gallery.setOrbitMult(mult);
      wake(6);
    },
    pulseNode: () => {
      gallery.pulseNode();
      wake(10);
    },
    skipIntro: () => {
      introT = INTRO_END;
      wake(10);
    },
    dispose: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      timer.dispose();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('deviceorientation', onOrientation);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      gallery.dispose();
      door.dispose();
      doorTex.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
