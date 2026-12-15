import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { projects } from '../data/portfolioData';

/**
 * Generates a procedural brushed-metal bump/roughness CanvasTexture (0 KB asset overhead).
 */
function createBrushedMetalTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const v = 105 + Math.floor(Math.random() * 48);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/**
 * Renders a crisp, high-DPI OLED display texture for each 3D hardware monolith.
 */
function createOledScreenTexture(project, index) {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Deep OLED panel background + subtle radial glow
  const grad = ctx.createRadialGradient(580, 110, 20, 384, 256, 480);
  grad.addColorStop(0, `${project.color}33`);
  grad.addColorStop(1, '#070911');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 512);

  // Precision hairline frame
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, 728, 472);

  // Header metadata
  ctx.fillStyle = project.color;
  ctx.font = 'bold 22px monospace';
  ctx.fillText(`#${String(index + 1).padStart(2, '0')}  //  ${project.cat || 'SYSTEM'}`, 46, 68);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '20px monospace';
  ctx.fillText(project.metrics, 46, 102);

  // Title (wrapped cleanly if needed)
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 42px system-ui, -apple-system, sans-serif';
  const words = project.title.split(' ');
  let line = '';
  let y = 175;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 670) {
      ctx.fillText(line, 46, y);
      line = w;
      y += 50;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, 46, y);

  // Poetic "Turns X into Y" line
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '23px Georgia, serif';
  const summary = `Turns ${project.from || 'ideas'} into ${project.to || project.description}`;
  const sWords = summary.split(' ');
  let sLine = '';
  let sy = y + 54;
  for (const w of sWords) {
    const test = sLine ? `${sLine} ${w}` : w;
    if (ctx.measureText(test).width > 670) {
      ctx.fillText(test === w ? w : sLine, 46, sy);
      sLine = w;
      sy += 32;
      if (sy > 370) break;
    } else {
      sLine = test;
    }
  }
  if (sLine && sy <= 370) ctx.fillText(sLine, 46, sy);

  // Tech pills at bottom
  let px = 46;
  ctx.font = 'bold 18px monospace';
  for (const t of (project.tech || []).slice(0, 4)) {
    const tw = ctx.measureText(t).width + 26;
    if (px + tw > 720) break;
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(px, 424, tw, 36);
    ctx.strokeStyle = `${project.color}88`;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(px, 424, tw, 36);
    ctx.fillStyle = '#f1f5f9';
    ctx.fillText(t, px + 13, 448);
    px += tw + 10;
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export default function SpatialStage({ activeIdx: controlledIdx, storyChapter = 0, onChangeIdx, onSelectProject }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const [internalIdx, setInternalIdx] = useState(0);
  const activeIdx = typeof controlledIdx === 'number' ? controlledIdx : internalIdx;
  const [soundOn, setSoundOn] = useState(false);
  const [showArch, setShowArch] = useState(false);
  const soundOnRef = useRef(false);
  const onChangeRef = useRef(onChangeIdx);
  useEffect(() => {
    onChangeRef.current = onChangeIdx;
  }, [onChangeIdx]);
  const didMountRef = useRef(false);
  const audioRef = useRef(null);
  const flyApiRef = useRef(null);

  const toggleSound = () => {
    setSoundOn((prev) => {
      const next = !prev;
      soundOnRef.current = next;
      return next;
    });
  };

  const playChime = (idx) => {
    if (!soundOnRef.current) return;
    try {
      if (!audioRef.current) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        audioRef.current = new Ctx();
      }
      const ctx = audioRef.current;
      const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = notes[idx % notes.length];
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch {
      // Ignore audio block errors
    }
  };

  useEffect(() => {
    const container = wrapRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x06060a);
    scene.fog = new THREE.FogExp2(0x06060a, 0.036);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;

    const camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(0, 4.2, 13.5);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enableZoom = false; // Allow natural page scrolling down to Resume/Estimator
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.minPolarAngle = Math.PI * 0.15;
    controls.target.set(0, 1.0, 0);

    // Studio key + rim lights
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(8, 14, 10);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 35;
    keyLight.shadow.camera.left = -12;
    keyLight.shadow.camera.right = 12;
    keyLight.shadow.camera.top = 12;
    keyLight.shadow.camera.bottom = -12;
    scene.add(keyLight);

    const cyanRim = new THREE.PointLight(0x35e4ff, 22, 24);
    cyanRim.position.set(-7, 4.5, -5);
    scene.add(cyanRim);

    const amberRim = new THREE.PointLight(0xffc75c, 18, 22);
    amberRim.position.set(7, 4.0, -4);
    scene.add(amberRim);

    const brushedTex = createBrushedMetalTexture();
    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0x202430,
      metalness: 0.92,
      roughness: 0.28,
      roughnessMap: brushedTex,
      bumpMap: brushedTex,
      bumpScale: 0.01,
    });
    const trimGoldMat = new THREE.MeshStandardMaterial({
      color: 0xffc75c,
      metalness: 0.96,
      roughness: 0.18,
    });

    // Architectural studio floor
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(28, 64),
      new THREE.MeshStandardMaterial({ color: 0x080a10, roughness: 0.25, metalness: 0.85, roughnessMap: brushedTex })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const floorRing = new THREE.Mesh(
      new THREE.RingGeometry(6.8, 6.86, 96),
      new THREE.MeshBasicMaterial({ color: 0x35e4ff, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
    );
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = 0.01;
    scene.add(floorRing);

    // Centerpiece: Machined pedestal + Refractive Sapphire Core + Gyroscope
    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    const basePedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.7, 0.4, 48), titaniumMat);
    basePedestal.position.y = 0.2;
    basePedestal.receiveShadow = true;
    basePedestal.castShadow = true;
    coreGroup.add(basePedestal);

    const crystal = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.95, 1),
      new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        metalness: 0.04,
        roughness: 0.05,
        transmission: 0.9,
        thickness: 1.5,
        ior: 1.52,
        clearcoat: 1.0,
      })
    );
    crystal.position.y = 2.05;
    crystal.castShadow = true;
    coreGroup.add(crystal);

    const innerCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.36, 0),
      new THREE.MeshStandardMaterial({ color: 0x35e4ff, emissive: 0x35e4ff, emissiveIntensity: 3.0 })
    );
    innerCore.position.y = 2.05;
    coreGroup.add(innerCore);

    const gRing1 = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.036, 20, 88), titaniumMat);
    const gRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.82, 0.025, 20, 88), trimGoldMat);
    gRing1.position.y = gRing2.position.y = 2.05;
    coreGroup.add(gRing1, gRing2);

    // 14 Sculpted Hardware Display Monoliths in an amphitheater ring
    const monoliths = [];
    const hitMeshes = [];
    const camStations = [];
    const radius = 6.85;

    projects.forEach((proj, i) => {
      const angle = (i / projects.length) * Math.PI * 2;
      const x = Math.sin(angle) * radius;
      const z = Math.cos(angle) * radius;

      const unit = new THREE.Group();
      unit.position.set(x, 0, z);
      unit.lookAt(0, 0, 0);

      // Machined base plinth
      const plinth = new THREE.Mesh(new RoundedBoxGeometry(1.75, 0.22, 0.85, 3, 0.04), titaniumMat);
      plinth.position.y = 0.11;
      plinth.castShadow = plinth.receiveShadow = true;
      unit.add(plinth);

      // Angled OLED display chassis
      const chassis = new THREE.Mesh(new RoundedBoxGeometry(2.15, 1.48, 0.12, 4, 0.04), titaniumMat);
      chassis.position.set(0, 1.15, 0);
      chassis.rotation.x = -0.12;
      chassis.castShadow = true;
      chassis.userData = { index: i };
      unit.add(chassis);
      hitMeshes.push(chassis);

      // Crisp live OLED glass screen
      const screenTex = createOledScreenTexture(proj, i);
      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(1.98, 1.32),
        new THREE.MeshPhysicalMaterial({
          map: screenTex,
          emissiveMap: screenTex,
          emissive: new THREE.Color(0xffffff),
          emissiveIntensity: 0.82,
          roughness: 0.1,
          clearcoat: 1.0,
          clearcoatRoughness: 0.04,
        })
      );
      screen.position.set(0, 1.15, 0.068);
      screen.rotation.x = -0.12;
      screen.userData = { index: i };
      unit.add(screen);
      hitMeshes.push(screen);

      // Glowing accent bar
      const led = new THREE.Mesh(
        new RoundedBoxGeometry(1.6, 0.035, 0.04, 2, 0.01),
        new THREE.MeshStandardMaterial({
          color: proj.color,
          emissive: proj.color,
          emissiveIntensity: 2.0,
        })
      );
      led.position.set(0, 0.25, 0.36);
      unit.add(led);

      scene.add(unit);
      monoliths.push({ unit, led, baseY: 0 });

      // Camera target facing this monolith closely
      const dir = new THREE.Vector3(x, 0, z).normalize();
      const targetLook = new THREE.Vector3(x, 1.15, z);
      const camPos = targetLook.clone().sub(dir.clone().multiplyScalar(3.35)).add(new THREE.Vector3(0, 0.45, 0));
      camStations.push({ pos: camPos, look: targetLook });
    });

    // Atmospheric starfield dust
    const dustCount = 320;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 32;
      dustPos[i * 3 + 1] = Math.random() * 10 + 0.5;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 32;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    scene.add(new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0x94a3b8, size: 0.045, transparent: true, opacity: 0.5 })));

    let flyTarget = null;
    const overviewStation = {
      pos: new THREE.Vector3(0, 4.2, 13.5),
      look: new THREE.Vector3(0, 1.0, 0),
    };

    flyApiRef.current = {
      flyOnly(idx) {
        const clamped = (idx + projects.length) % projects.length;
        flyTarget = camStations[clamped];
        setInternalIdx(clamped);
        playChime(clamped);
      },
      goTo(idx) {
        const clamped = (idx + projects.length) % projects.length;
        flyTarget = camStations[clamped];
        setInternalIdx(clamped);
        onChangeRef.current?.(clamped);
        playChime(clamped);
      },
      overview() {
        flyTarget = overviewStation;
      },
    };

    controls.addEventListener('start', () => {
      flyTarget = null;
    });

    // Raycast clicks on 3D hardware displays
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPt = { x: 0, y: 0 };
    const onDown = (e) => { downPt = { x: e.clientX, y: e.clientY }; };
    const onUp = (e) => {
      if (Math.hypot(e.clientX - downPt.x, e.clientY - downPt.y) > 6) return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.index;
        flyApiRef.current.goTo(idx);
      }
    };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointerup', onUp);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    // Pause render loop when scrolled off-screen to preserve battery/CPU
    let inView = true;
    const io = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; }, { threshold: 0.05 });
    io.observe(container);

    const clock = new THREE.Clock();
    let rafId = 0;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (!inView || document.hidden) return;
      const t = clock.getElapsedTime();

      crystal.rotation.y = t * 0.32;
      innerCore.rotation.y = -t * 0.65;
      gRing1.rotation.x = t * 0.4;
      gRing1.rotation.y = t * 0.2;
      gRing2.rotation.y = -t * 0.35;
      gRing2.rotation.z = t * 0.25;

      if (flyTarget) {
        camera.position.lerp(flyTarget.pos, 0.06);
        controls.target.lerp(flyTarget.look, 0.06);
        if (camera.position.distanceTo(flyTarget.pos) < 0.03) flyTarget = null;
      }

      controls.update();
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerup', onUp);
      controls.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    if (typeof controlledIdx === 'number') {
      flyApiRef.current?.flyOnly(controlledIdx);
    }
  }, [controlledIdx]);

  // Subtle chapter camera choreography as user explores the story
  useEffect(() => {
    if (storyChapter === 0) {
      flyApiRef.current?.overview();
    }
  }, [storyChapter]);

  const current = projects[activeIdx] || projects[0];

  return (
    <div ref={wrapRef} className="relative h-[540px] w-full overflow-hidden rounded-2xl border border-[var(--line-2)] bg-[#06080e] shadow-[0_30px_90px_rgba(0,0,0,0.72)] md:h-[610px]">
      <canvas ref={canvasRef} className="block h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Subtle top-right controls inside the stage */}
      <div className="pointer-events-none absolute inset-x-0 top-4 z-10 flex justify-between px-4 md:px-6">
        <div className="pointer-events-auto inline-flex items-center gap-2 border border-[var(--line)] bg-[var(--ink)]/75 px-3 py-1.5 backdrop-blur">
          <span className="h-2 w-2 rounded-full bg-[var(--lime)]" />
          <span className="mono uppercase tracking-[0.14em] text-[var(--paper-2)]">
            3D Spatial Lab · {projects.length} Systems
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggleSound}
            className="mono border border-[var(--line)] bg-[var(--ink)]/75 px-3 py-1.5 uppercase tracking-[0.12em] text-[var(--paper-2)] backdrop-blur hover:border-[var(--amber)] hover:text-[var(--amber)]"
          >
            {soundOn ? 'Sound: On' : 'Sound: Off'}
          </button>
          <button
            type="button"
            onClick={() => flyApiRef.current?.overview()}
            className="mono border border-[var(--line)] bg-[var(--ink)]/75 px-3 py-1.5 uppercase tracking-[0.12em] text-[var(--paper-2)] backdrop-blur hover:border-[var(--cyan)] hover:text-[var(--cyan)]"
          >
            Overview
          </button>
        </div>
      </div>

      {/* Bottom Tour HUD */}
      <div className="pointer-events-none absolute inset-x-0 bottom-6 z-10 mx-auto max-w-[1200px] px-[var(--gutter)]">
        <div className="pointer-events-auto grid gap-4 rounded-xl border border-[var(--line-2)] bg-[#080b12]/88 p-5 backdrop-blur-xl md:grid-cols-12 md:items-center">
          <div className="md:col-span-7">
            <p className="mono text-[var(--amber)] uppercase tracking-[0.14em]">
              #{String(activeIdx + 1).padStart(2, '0')} / {projects.length} · {current.cat} · {current.metrics}
            </p>
            <h2 className="mt-1.5 text-[length:var(--step-2)] text-[var(--paper)]">{current.title}</h2>
            <p className="mt-1.5 text-[0.94rem] text-[var(--paper-2)]">
              Turns <span className="text-[var(--paper)]">{current.from}</span> into{' '}
              <span className="text-[var(--cyan)]">{current.to}</span>.
            </p>
            {showArch && Array.isArray(current.arch) && (
              <div className="mono mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--line)] pt-3 text-[var(--cyan)]">
                {current.arch.map((layer, idx) => (
                  <span key={layer} className="inline-flex items-center gap-2">
                    <span className="border border-[var(--cyan)]/35 bg-[var(--cyan)]/10 px-2 py-0.5">{layer}</span>
                    {idx < current.arch.length - 1 && <span aria-hidden="true">→</span>}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 md:col-span-5 md:justify-end">
            <button
              type="button"
              onClick={() => flyApiRef.current?.goTo(activeIdx - 1)}
              className="mono border border-[var(--line-2)] px-3.5 py-2 uppercase tracking-[0.12em] text-[var(--paper)] hover:border-[var(--amber)]"
            >
              ← Prev
            </button>
            <button
              type="button"
              onClick={() => flyApiRef.current?.goTo(activeIdx + 1)}
              className="mono bg-[var(--amber)] px-4 py-2 font-bold uppercase tracking-[0.12em] text-[var(--ink)] hover:brightness-105"
            >
              Next Stop →
            </button>
            <button
              type="button"
              onClick={() => {
                setShowArch((v) => !v);
                onSelectProject?.(current);
              }}
              className="mono border border-[var(--line-2)] px-3.5 py-2 uppercase tracking-[0.12em] text-[var(--cyan)] hover:border-[var(--cyan)]"
            >
              {showArch ? 'Hide Arch' : 'Architecture'}
            </button>
            <a
              href="#work"
              className="mono border border-[var(--line)] px-3.5 py-2 uppercase tracking-[0.12em] text-[var(--paper-2)] hover:text-[var(--paper)]"
            >
              All 14 ↓
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
