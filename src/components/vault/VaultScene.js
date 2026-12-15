import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { HorizontalTiltShiftShader } from 'three/addons/shaders/HorizontalTiltShiftShader.js';
import { VerticalTiltShiftShader } from 'three/addons/shaders/VerticalTiltShiftShader.js';
import { createVaultDoor, WALL_H, WALL_W } from './door';
import { createCity } from './city';

/*
 * The vault.
 *   1. A photographed bank-vault door swings open (public/vault/door.jpg).
 *   2. Inside, under the vault's spotlight, stands a scale model of everything
 *      built: a miniature city at night, one building per system.
 *   3. Pick a building: the camera flies down to its street and a spotlight
 *      finds it. Tilt-shift focus makes the model read like a photograph of a
 *      real miniature.
 */

const CITY_Z = -30;
const INTRO_END = 4.8;

const easeInOut = (a, b, x) => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
};
const lerp = THREE.MathUtils.lerp;

export function createVaultScene(canvas, projects, { onSelect, onHover, onIntroDone, reduceMotion = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07090f);
  scene.fog = new THREE.Fog(0x07090f, 40, 75);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 160);
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(15));

  const loader = new THREE.TextureLoader();
  let dirty = 6;
  const wake = (n = 3) => {
    dirty = Math.max(dirty, n);
  };
  loader.manager.onLoad = () => wake(10);

  /* ── 1. The door ──────────────────────────────────────────────── */
  const doorTex = loader.load('/vault/door.jpg');
  doorTex.colorSpace = THREE.SRGBColorSpace;
  const door = createVaultDoor(doorTex);
  scene.add(door.group);
  const doorCoverZ = () => Math.min(WALL_H / 2 / tanHalf, WALL_W / 2 / (tanHalf * camera.aspect)) * 0.97;

  /* ── 2. The model city ────────────────────────────────────────── */
  const city = createCity(projects);
  city.group.position.z = CITY_Z;
  scene.add(city.group);
  const worldOf = (v, out = new THREE.Vector3()) => out.copy(v).add(city.group.position);

  // night light: a cool moon with soft shadows, a faint sky, and the vault's own warm spotlight on the model
  scene.add(new THREE.HemisphereLight(0x2a3854, 0x0a0806, 0.85));
  const moon = new THREE.DirectionalLight(0xb4c4ff, 1.7);
  moon.position.set(-12, 22, CITY_Z + 10);
  moon.target.position.set(0, 0, CITY_Z);
  moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, { left: -17, right: 17, top: 12, bottom: -12, near: 1, far: 60 });
  moon.shadow.bias = -0.0008;
  scene.add(moon, moon.target);
  const vaultLamp = new THREE.SpotLight(0xffd9a6, 0, 60, 0.55, 0.85, 0);
  vaultLamp.position.set(0, 26, CITY_Z + 6);
  vaultLamp.target.position.set(0, 0, CITY_Z);
  scene.add(vaultLamp, vaultLamp.target);
  const focusLamp = new THREE.SpotLight(0xfff0d0, 0, 30, 0.22, 0.6, 0);
  focusLamp.castShadow = true;
  focusLamp.shadow.mapSize.set(1024, 1024);
  scene.add(focusLamp, focusLamp.target);

  /* ── Post: bloom for the windows and lamps, tilt-shift for the miniature look ── */
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.32, 0.45, 0.75);
  composer.addPass(bloom);
  const hTilt = new ShaderPass(HorizontalTiltShiftShader);
  const vTilt = new ShaderPass(VerticalTiltShiftShader);
  composer.addPass(hTilt);
  composer.addPass(vTilt);
  composer.addPass(new OutputPass());
  const setTilt = (amount, line) => {
    hTilt.uniforms.h.value = amount / Math.max(1, canvas.clientWidth);
    vTilt.uniforms.v.value = amount / Math.max(1, canvas.clientHeight);
    hTilt.uniforms.r.value = line;
    vTilt.uniforms.r.value = line;
  };

  /* ── State ────────────────────────────────────────────────────── */
  let introT = reduceMotion ? INTRO_END : 0;
  let introDone = false;
  let selected = -1;
  let hovered = -1;
  let visibleSet = new Set(projects.map((_, i) => i));
  const n = projects.length;
  const cam = { pos: new THREE.Vector3(), look: new THREE.Vector3(), ready: false };

  const select = (i, { silent = false } = {}) => {
    selected = i == null || i < 0 ? -1 : ((i % n) + n) % n;
    wake();
    if (!silent) onSelect?.(selected);
  };
  const stepBy = (dir) => {
    const start = selected < 0 ? (dir > 0 ? -1 : 0) : selected;
    for (let k = 1; k <= n; k++) {
      const j = (((start + dir * k) % n) + n) % n;
      if (visibleSet.has(j)) return select(j);
    }
  };

  /* ── Input ────────────────────────────────────────────────────── */
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const pick = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(city.bodies, false)[0];
    return hit ? hit.object.userData.index : -1;
  };
  const onMove = (e) => {
    if (!introDone) return;
    const h = pick(e);
    const usable = h >= 0 && visibleSet.has(h) && h !== selected ? h : -1;
    if (usable !== hovered) {
      hovered = usable;
      wake();
    }
    canvas.style.cursor = usable >= 0 ? 'pointer' : 'default';
    onHover?.(usable, e.clientX, e.clientY);
  };
  const onLeave = () => {
    hovered = -1;
    onHover?.(-1);
    wake();
  };
  const onClick = (e) => {
    if (!introDone) return;
    const i = pick(e);
    if (i >= 0 && visibleSet.has(i)) select(i);
  };
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('click', onClick);

  let pointerX = 0;
  const onAnyMove = (e) => {
    pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
    wake();
  };
  window.addEventListener('pointermove', onAnyMove, { passive: true });

  /* ── Size ─────────────────────────────────────────────────────── */
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    bloom.resolution.set(w / 2, h / 2);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    wake();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  /* ── Where the camera wants to be ─────────────────────────────── */
  const overview = () => {
    // a three-quarter view that fits the whole plinth
    const fit = Math.max(21 / (tanHalf * camera.aspect * 2), 11 / (tanHalf * 2));
    return {
      pos: new THREE.Vector3(0, fit * 0.62, CITY_Z + fit * 0.8),
      look: new THREE.Vector3(0, -0.6, CITY_Z + 0.6),
    };
  };
  const streetView = (i) => {
    const b = city.buildings[i];
    const at = worldOf(b.pos);
    const toward = b.normal.clone().multiplyScalar(-1); // from the building toward the road
    const wide = camera.aspect > 1.2;
    const dist = 8.5 + b.h * 1.1;
    const pos = at.clone().add(toward.multiplyScalar(dist)).add(new THREE.Vector3(0, 1.2 + b.h * 0.4, 0));
    const look = at.clone().add(new THREE.Vector3(0, b.h * 0.42, 0));
    // keep the building left of the case file on wide screens
    if (wide) {
      const fwd = look.clone().sub(pos).normalize();
      const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
      look.add(right.multiplyScalar(dist * 0.22));
    }
    return { pos, look };
  };

  /* ── Loop ─────────────────────────────────────────────────────── */
  const timer = new THREE.Timer();
  timer.connect(document);
  let raf = 0;
  const tmpPos = new THREE.Vector3();
  const tmpLook = new THREE.Vector3();
  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    timer.update(now);
    const dt = Math.min(0.1, timer.getDelta());
    const k = reduceMotion ? 1 : 1 - Math.exp(-3.2 * dt);
    let moving = false;

    if (introT < INTRO_END) {
      introT = Math.min(INTRO_END, introT + dt);
      moving = true;
    }
    door.update(introT);
    const opened = easeInOut(1.0, 2.35, introT);
    door.setLight(lerp(1, 0.55, opened));
    vaultLamp.intensity = 2.4 * easeInOut(1.6, 3.2, introT);
    if (!introDone && introT >= INTRO_END) {
      introDone = true;
      scene.remove(door.group);
      onIntroDone?.();
    }

    // target view: the whole model, or down on one street
    const target = selected >= 0 ? streetView(selected) : overview();
    if (!cam.ready) {
      cam.pos.copy(target.pos);
      cam.look.copy(target.look);
      cam.ready = true;
    }
    cam.pos.lerp(target.pos, k);
    cam.look.lerp(target.look, k);
    if (cam.pos.distanceTo(target.pos) > 1e-3 || cam.look.distanceTo(target.look) > 1e-3) moving = true;

    // the entrance: through the doorway first, then rise over the model
    const hc = door.holeCenter;
    const zIn = easeInOut(1.9, 3.6, introT);
    const rise = easeInOut(2.9, 4.8, introT);
    const doorPos = new THREE.Vector3(hc.x, hc.y, doorCoverZ());
    tmpPos.set(
      lerp(lerp(doorPos.x, 0, zIn), cam.pos.x, rise),
      lerp(lerp(doorPos.y, 0.5, zIn), cam.pos.y, rise),
      lerp(lerp(doorPos.z, -3, zIn), cam.pos.z, rise)
    );
    tmpLook.set(lerp(hc.x, cam.look.x, rise), lerp(hc.y, cam.look.y, rise), lerp(lerp(0, CITY_Z, zIn), cam.look.z, rise));
    camera.position.copy(tmpPos);
    if (!reduceMotion && introDone) camera.position.x += pointerX * 0.4;
    camera.lookAt(tmpLook);

    // spotlight finds the chosen building; hovered ones brighten their windows
    if (selected >= 0) {
      const b = city.buildings[selected];
      const at = worldOf(b.pos);
      focusLamp.position.set(at.x + 2, at.y + 14, at.z + 4);
      focusLamp.target.position.copy(at);
      focusLamp.intensity += (5 - focusLamp.intensity) * k;
    } else {
      focusLamp.intensity += (0 - focusLamp.intensity) * k;
    }
    city.buildings.forEach((b, i) => {
      const shown = visibleSet.has(i);
      const tgt = (shown ? 0.9 : 0.2) + (i === hovered ? 0.8 : 0) + (i === selected ? 0.5 : 0);
      b.mat.emissiveIntensity += (tgt - b.mat.emissiveIntensity) * k;
      b.signMat.opacity = shown ? 1 : 0.35;
      if (Math.abs(tgt - b.mat.emissiveIntensity) > 1e-3) moving = true;
    });

    // tilt-shift: strong over the model, a little softer close up on a street
    setTilt(introDone ? (selected >= 0 ? 1.6 : 3.0) : 0, selected >= 0 ? 0.5 : 0.5);

    if (moving) wake(2);
    if (dirty <= 0) return;
    dirty -= 1;
    composer.render();
  };
  raf = requestAnimationFrame(tick);

  return {
    select: (i) => select(i, { silent: true }),
    next: () => stepBy(1),
    prev: () => stepBy(-1),
    skipIntro: () => {
      introT = INTRO_END;
      wake();
    },
    setFilter: (indices) => {
      visibleSet = new Set(indices);
      if (selected >= 0 && !visibleSet.has(selected)) select(-1);
      wake();
    },
    dispose: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      timer.dispose();
      window.removeEventListener('pointermove', onAnyMove);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('click', onClick);
      city.dispose();
      door.dispose();
      doorTex.dispose();
      composer.dispose();
      renderer.dispose();
    },
  };
}
