import * as THREE from 'three';

/*
 * Inside the Vault: 4 true-3D depth-mapped architectural gallery chambers
 * (Depth-Anything-V2 *-depth.png maps) + per-project dynamic atmospheric
 * environments:
 *   - True 3D vertex displacement on walls, ceiling beams, server racks & stone floors
 *   - Volumetric ceiling spotlight cone & floor bounce matching each system's palette
 *   - Domain-specific 3D holographic spatial instruments & drifting atmosphere particles
 *   - Perspective-locked recessed wall display with glass glare & shader vignette
 */

export const VAULT_ROOMS = {
  live: {
    label: 'Edge & SaaS Gallery',
    img: '/vault/gallery-live.jpg',
    depth: '/vault/gallery-live-depth.png',
    tint: '#e8c476',
    quad: [
      [0.526, 0.285],
      [0.872, 0.222],
      [0.872, 0.775],
      [0.526, 0.715],
    ],
  },
  classified: {
    label: 'Classified Engineering Bay',
    img: '/vault/gallery-classified.jpg',
    depth: '/vault/gallery-classified-depth.png',
    tint: '#38bdf8',
    quad: [
      [0.466, 0.340],
      [0.870, 0.236],
      [0.870, 0.728],
      [0.466, 0.652],
    ],
  },
  infra: {
    label: 'Infrastructure Bunker',
    img: '/vault/gallery-infra.jpg',
    depth: '/vault/gallery-infra-depth.png',
    tint: '#60a5fa',
    quad: [
      [0.525, 0.278],
      [0.838, 0.308],
      [0.838, 0.674],
      [0.525, 0.692],
    ],
  },
  mobile3d: {
    label: 'Spatial & Mobile Lab',
    img: '/vault/gallery-mobile3d.jpg',
    depth: '/vault/gallery-mobile3d-depth.png',
    tint: '#34d399',
    quad: [
      [0.506, 0.308],
      [0.884, 0.308],
      [0.884, 0.706],
      [0.506, 0.706],
    ],
  },
};

const PLANE_W = 19.2;
const PLANE_H = 10.8;
const DEPTH_AMT = 1.45;

/** Exact displacement curve matching the room vertex shader so projected screens hug the recessed wall. */
const depthDisplacement = (d) => (d < 0.7 ? d : 0.7 + (d - 0.7) * 0.35) * DEPTH_AMT;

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

function wrapText(ctx, text, maxWidth) {
  const words = String(text || '').split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const probe = line ? `${line} ${w}` : w;
    if (ctx.measureText(probe).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = probe;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** High-DPI architectural & confidential CAD schematic CanvasTexture projected onto the wall frame. */
function buildSystemBoardTexture(p) {
  const W = 1280;
  const H = 800;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  const accent = p.color || '#e8c476';
  const confidential = /confidential/i.test(p.metrics || '');

  ctx.fillStyle = '#070b13';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  const glow = ctx.createRadialGradient(W * 0.85, H * 0.15, 20, W * 0.85, H * 0.15, 620);
  glow.addColorStop(0, `${accent}28`);
  glow.addColorStop(1, 'rgba(7,11,19,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = `${accent}66`;
  ctx.lineWidth = 2;
  ctx.strokeRect(30, 30, W - 60, H - 60);

  ctx.fillStyle = accent;
  ctx.font = '700 20px Consolas, Menlo, monospace';
  ctx.fillText(`${String(p.id).padStart(2, '0')} · ${p.cat}`, 64, 84);

  const badgeText = confidential ? 'CONFIDENTIAL · PATENT-SAFE ARCHITECTURE' : p.metrics.toUpperCase();
  ctx.font = '700 16px Consolas, Menlo, monospace';
  const bw = ctx.measureText(badgeText).width + 32;
  ctx.fillStyle = confidential ? 'rgba(232,196,118,0.12)' : 'rgba(52,211,153,0.12)';
  ctx.fillRect(W - 64 - bw, 58, bw, 36);
  ctx.strokeStyle = confidential ? 'rgba(232,196,118,0.48)' : 'rgba(52,211,153,0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(W - 64 - bw, 58, bw, 36);
  ctx.fillStyle = confidential ? '#e8c476' : '#34d399';
  ctx.fillText(badgeText, W - 64 - bw + 16, 82);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 54px Archivo, "Segoe UI", sans-serif';
  ctx.fillText(p.title, 64, 162);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 22px "Segoe UI", sans-serif';
  ctx.fillText(`From ${p.from}  →  ${p.to}`, 64, 206);

  const arch = p.arch || [];
  const boxW = 256;
  const boxH = 104;
  const gap = 42;
  const startX = 64;
  const pipeY = 258;
  arch.slice(0, 4).forEach((step, idx) => {
    const x = startX + idx * (boxW + gap);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.fillRect(x, pipeY, boxW, boxH);
    ctx.strokeStyle = idx === 0 || idx === arch.length - 1 ? accent : 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, pipeY, boxW, boxH);

    ctx.fillStyle = accent;
    ctx.font = '700 15px Consolas, Menlo, monospace';
    ctx.fillText(`NODE 0${idx + 1}`, x + 18, pipeY + 34);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 21px "Segoe UI", sans-serif';
    const nodeLines = wrapText(ctx, step, boxW - 36).slice(0, 2);
    nodeLines.forEach((ln, li) => ctx.fillText(ln, x + 18, pipeY + 66 + li * 25));

    if (idx < Math.min(3, arch.length - 1)) {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x + boxW + 6, pipeY + boxH / 2);
      ctx.lineTo(x + boxW + gap - 8, pipeY + boxH / 2);
      ctx.stroke();
    }
  });

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 17px Consolas, Menlo, monospace';
  ctx.fillText(confidential ? 'VERIFIED CAPABILITIES (PROPRIETARY DETAILS REDACTED)' : 'PRODUCTION HIGHLIGHTS', 64, 420);

  const items = p.highlights || [p.description];
  let hy = 462;
  items.slice(0, 3).forEach((h) => {
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(72, hy - 7, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 22px "Segoe UI", sans-serif';
    const wrapped = wrapText(ctx, h, W - 165).slice(0, 2);
    wrapped.forEach((line, li) => ctx.fillText(line, 92, hy + li * 28));
    hy += wrapped.length * 28 + 18;
  });

  let tx = 64;
  const ty = H - 82;
  ctx.font = '600 17px Consolas, Menlo, monospace';
  (p.tech || []).forEach((t) => {
    const tw = ctx.measureText(t).width + 26;
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(tx, ty - 24, tw, 36);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1;
    ctx.strokeRect(tx, ty - 24, tw, 36);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(t, tx + 13, ty);
    tx += tw + 12;
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Determine which domain holographic prop appears inside the corridor zone for project p. */
function archetypeOf(p) {
  const cat = (p.cat || '').toUpperCase();
  if (/GEO/.test(cat)) return 'geo';
  if (/VISION/.test(cat)) return 'vision';
  if (/DESKTOP|IDE/.test(cat)) return 'ide';
  if (/INFRA|DATA|NLP/.test(cat)) return 'infra';
  if (/MOBILE/.test(cat)) return 'mobile';
  if (/SAAS|WEB/.test(cat) && !/AI/.test(cat)) return 'saas';
  return 'edge';
}

const roomVertex = /* glsl */ `
  uniform sampler2D uDepthA;
  uniform sampler2D uDepthB;
  uniform float uMix;
  uniform float uDepthAmt;
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vUv = uv;
    float da = texture2D(uDepthA, uv).r;
    float db = texture2D(uDepthB, uv).r;
    float d = mix(da, db, uMix);
    vDepth = d;
    vec3 p = position;
    p.z += (d < 0.7 ? d : 0.7 + (d - 0.7) * 0.35) * uDepthAmt;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const roomFragment = /* glsl */ `
  uniform sampler2D uTexA;
  uniform sampler2D uTexB;
  uniform sampler2D uDepthA;
  uniform sampler2D uDepthB;
  uniform float uMix;
  uniform vec3 uProjectTint;
  uniform float uPulse;
  uniform float uXray;
  uniform float uTime;
  uniform vec2 uMouse;
  varying vec2 vUv;
  varying float vDepth;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  float fbm(vec2 p) {
    return 0.65 * vnoise(p) + 0.35 * vnoise(p * 2.3 + vec2(1.7, 9.2));
  }

  void main() {
    vec3 a = texture2D(uTexA, vUv).rgb;
    vec3 b = texture2D(uTexB, vUv).rgb;
    float threshold = fbm(vUv * 5.2) * 0.68 + 0.16;
    float blend = smoothstep(threshold - 0.16, threshold + 0.16, uMix * 1.16);
    vec3 col = mix(a, b, blend);
    float seam = smoothstep(0.0, 0.35, blend) * (1.0 - smoothstep(0.65, 1.0, blend));
    col += uProjectTint * seam * 0.42;

    // Architectural atmospheric depth grading + dynamic project floor bounce + wall halo
    col *= mix(0.76, 1.04, smoothstep(0.1, 0.75, vDepth));
    float floorZone = smoothstep(0.45, 0.0, vUv.y) * smoothstep(0.25, 0.92, vUv.x);
    float wallHalo = exp(-distance(vUv, vec2(0.68, 0.48)) * 3.1);
    col += uProjectTint * (floorZone * 0.12 + wallHalo * (0.04 + 0.015 * sin(uPulse)));

    // LiDAR Volumetric Depth X-Ray Vision inside Vault chamber
    if (uXray > 0.005) {
      vec2 px = vec2(1.0 / 1024.0, 1.0 / 576.0);
      float dN = mix(texture2D(uDepthA, vUv + vec2(0.0, px.y)).r, texture2D(uDepthB, vUv + vec2(0.0, px.y)).r, blend);
      float dS = mix(texture2D(uDepthA, vUv - vec2(0.0, px.y)).r, texture2D(uDepthB, vUv - vec2(0.0, px.y)).r, blend);
      float dE = mix(texture2D(uDepthA, vUv + vec2(px.x, 0.0)).r, texture2D(uDepthB, vUv + vec2(px.x, 0.0)).r, blend);
      float dW = mix(texture2D(uDepthA, vUv - vec2(px.x, 0.0)).r, texture2D(uDepthB, vUv - vec2(px.x, 0.0)).r, blend);
      float depthEdge = clamp((abs(dN - dS) + abs(dE - dW)) * 18.0, 0.0, 1.0);

      vec3 cE = mix(texture2D(uTexA, vUv + vec2(px.x * 1.4, 0.0)).rgb, texture2D(uTexB, vUv + vec2(px.x * 1.4, 0.0)).rgb, blend);
      vec3 cN = mix(texture2D(uTexA, vUv + vec2(0.0, px.y * 1.4)).rgb, texture2D(uTexB, vUv + vec2(0.0, px.y * 1.4)).rgb, blend);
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
      vec3 wireColor = mix(cyanHolo, uProjectTint, 0.35 + 0.35 * sin(vDepth * 6.283));

      vec3 topo = mix(deepNavy, wireColor * 0.22, vDepth * 0.65);
      topo += cyanHolo * depthEdge * 0.95;
      topo += mix(uProjectTint, vec3(0.92, 0.97, 1.0), 0.45) * colEdge * 0.56;
      topo += uProjectTint * rings * 0.52;
      topo += vec3(0.32, 0.70, 0.98) * grid;
      topo += mix(cyanHolo, uProjectTint, 0.45) * laser;
      col = mix(col, topo, uXray);
    }

    float edgeX = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x);
    float edgeY = smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
    col *= 0.45 + 0.55 * edgeX * edgeY;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const screenVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const screenFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uFade;
  uniform vec2 uMouse;
  uniform float uHover;
  uniform float uTime;
  uniform vec3 uAccent;
  varying vec2 vUv;
  void main() {
    float dist = distance(vUv, uMouse);
    float ripple = sin(dist * 28.0 - uTime * 7.0) * 0.0025 * uHover * exp(-dist * 5.0);
    vec2 uv = clamp(vUv + vec2(ripple), 0.002, 0.998);
    vec3 col = texture2D(uMap, uv).rgb;
    float vx = smoothstep(0.0, 0.03, vUv.x) * smoothstep(1.0, 0.97, vUv.x);
    float vy = smoothstep(0.0, 0.04, vUv.y) * smoothstep(1.0, 0.96, vUv.y);
    float diag = smoothstep(0.35, 1.15, vUv.x * 0.7 + vUv.y * 0.5);
    col *= 0.85 + 0.15 * vx * vy;
    col += vec3(0.035, 0.05, 0.08) * (1.0 - diag);
    // Subtle hover rim highlight + optical pointer glint
    float rim = 1.0 - min(vx, vy);
    col += uAccent * (rim * 0.16 * uHover + exp(-dist * 10.0) * 0.06 * uHover);
    gl_FragColor = vec4(col * uFade, 1.0);
  }
`;

const beamFragment = /* glsl */ `
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    float vFade = smoothstep(0.0, 0.72, vUv.y) * (1.0 - smoothstep(0.62, 1.0, vUv.y));
    float hEdge = sin(vUv.x * 3.14159);
    float alpha = pow(hEdge, 3.0) * vFade * 0.048;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

export function createGallery(projects, { onLoaded } = {}) {
  const group = new THREE.Group();
  const disposables = [];
  const keep = (x) => (disposables.push(x), x);

  const loader = new THREE.TextureLoader();
  const roomTextures = {};
  const depthTextures = {};
  const depthSamplers = {};

  Object.entries(VAULT_ROOMS).forEach(([key, cfg]) => {
    const tex = keep(
      loader.load(cfg.img, () => {
        onLoaded?.();
      })
    );
    tex.colorSpace = THREE.SRGBColorSpace;
    roomTextures[key] = tex;

    const dtex = keep(
      loader.load(cfg.depth, (t) => {
        depthSamplers[key] = imageSampler(t.image);
        if (key === currentRoom) setScreenQuad(currentRoom);
        onLoaded?.();
      })
    );
    dtex.colorSpace = THREE.NoColorSpace;
    depthTextures[key] = dtex;
  });

  // High-density 3D depth-displaced room backdrop (112x64 for crisp beam/pillar edges)
  const roomGeo = keep(new THREE.PlaneGeometry(PLANE_W, PLANE_H, 112, 64));
  const roomMat = keep(
    new THREE.ShaderMaterial({
      uniforms: {
        uTexA: { value: roomTextures.live },
        uTexB: { value: roomTextures.live },
        uDepthA: { value: depthTextures.live },
        uDepthB: { value: depthTextures.live },
        uMix: { value: 1.0 },
        uDepthAmt: { value: DEPTH_AMT },
        uProjectTint: { value: new THREE.Color(VAULT_ROOMS.live.tint) },
        uPulse: { value: 0 },
        uXray: { value: 0 },
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      },
      vertexShader: roomVertex,
      fragmentShader: roomFragment,
    })
  );
  const roomMesh = new THREE.Mesh(roomGeo, roomMat);
  group.add(roomMesh);

  // Projected screen quad pinned dynamically to each room's exact 3D depth corners
  const scrGeo = keep(new THREE.BufferGeometry());
  scrGeo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 1, 1, 1, 1, 0, 0, 0]), 2));
  scrGeo.setIndex([0, 3, 2, 0, 2, 1]);

  const setScreenQuad = (roomKey) => {
    const q = (VAULT_ROOMS[roomKey] || VAULT_ROOMS.live).quad;
    const sample = depthSamplers[roomKey];
    const corner = ([u, v]) => {
      const x = (u - 0.5) * PLANE_W;
      const y = (0.5 - v) * PLANE_H;
      const z = (sample ? depthDisplacement(sample(u, 1 - v)) : 0.4) + 0.045;
      return [x, y, z];
    };
    const [tl, tr, br, bl] = q.map(corner);
    scrGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...tl, ...tr, ...br, ...bl]), 3));
    scrGeo.computeBoundingSphere();
  };
  setScreenQuad('live');

  const slideTextures = projects.map((p) => {
    if (p.shots?.length) {
      return p.shots.map((url) => {
        const tex = keep(
          loader.load(url, () => {
            onLoaded?.();
          })
        );
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
      });
    }
    return [keep(buildSystemBoardTexture(p))];
  });

  const scrMat = keep(
    new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: slideTextures[0][0] },
        uFade: { value: 1.0 },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uHover: { value: 0 },
        uTime: { value: 0 },
        uAccent: { value: new THREE.Color('#e8c476') },
      },
      vertexShader: screenVertex,
      fragmentShader: screenFragment,
    })
  );
  const scrMesh = new THREE.Mesh(scrGeo, scrMat);
  group.add(scrMesh);

  // Volumetric overhead gallery spotlight cone shining gently onto the wall exhibit
  const beamMat = keep(
    new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color('#e8c476') } },
      vertexShader: screenVertex,
      fragmentShader: beamFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
  );
  const beamGeo = keep(new THREE.ConeGeometry(5.6, 10.6, 40, 1, true));
  const beamMesh = new THREE.Mesh(beamGeo, beamMat);
  beamMesh.position.set(2.9, 2.2, 1.1);
  beamMesh.rotation.z = -0.14;
  group.add(beamMesh);

  // Floating GPU magnetic motes inside the gallery volume, reacting to cursor curl
  const moteCount = 220;
  const motePos = new Float32Array(moteCount * 3);
  const moteSeed = new Float32Array(moteCount);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 16;
    motePos[i * 3 + 1] = (Math.random() - 0.5) * 8.5;
    motePos[i * 3 + 2] = 0.6 + Math.random() * 4.2;
    moteSeed[i] = Math.random();
  }
  const moteGeo = keep(new THREE.BufferGeometry());
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  moteGeo.setAttribute('aSeed', new THREE.BufferAttribute(moteSeed, 1));
  const moteMat = keep(
    new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(0xe8c476) },
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
      },
      vertexShader: /* glsl */ `
        attribute float aSeed;
        uniform float uTime;
        uniform vec2 uMouse;
        varying float vAlpha;
        void main() {
          vec3 p = position;
          p.x += sin(uTime * 0.5 + aSeed * 10.0) * 0.14;
          p.y += cos(uTime * 0.4 + aSeed * 7.0) * 0.12;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vec4 clip = projectionMatrix * mv;
          vec2 ndc = clip.xy / max(0.001, clip.w);
          vec2 diff = uMouse - ndc;
          float d = length(diff);
          float pull = smoothstep(0.55, 0.0, d);
          vec2 tang = vec2(-diff.y, diff.x);
          clip.xy += (diff * 0.14 + tang * 0.10) * pull * clip.w;
          gl_Position = clip;
          gl_PointSize = clamp(24.0 + aSeed * 16.0 + pull * 16.0, 2.0, 9.0);
          vAlpha = 0.25 + 0.3 * aSeed + pull * 0.45;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          gl_FragColor = vec4(uColor, pow(1.0 - d * 2.0, 1.8) * vAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const motePoints = new THREE.Points(moteGeo, moteMat);
  group.add(motePoints);

  // Tactile museum display plinth sitting cleanly in the corridor clearance (x = -2.2, y = -1.78, z = 1.95)
  const rigAnchor = new THREE.Group();
  rigAnchor.position.set(-2.2, -1.78, 1.95);
  group.add(rigAnchor);

  const basaltMat = keep(new THREE.MeshStandardMaterial({ color: 0x0d1119, metalness: 0.35, roughness: 0.45 }));
  const titaniumMat = keep(new THREE.MeshStandardMaterial({ color: 0x202634, metalness: 0.88, roughness: 0.24 }));
  const brassMat = keep(new THREE.MeshStandardMaterial({ color: 0xd4af68, metalness: 0.94, roughness: 0.22 }));
  const smokedGlassMat = keep(
    new THREE.MeshPhysicalMaterial({
      color: 0x0c1424,
      metalness: 0.15,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: 0.86,
    })
  );
  const accentCoreMat = keep(
    new THREE.MeshStandardMaterial({
      color: 0xe8c476,
      emissive: new THREE.Color(0xe8c476),
      emissiveIntensity: 0.9,
      metalness: 0.4,
      roughness: 0.2,
    })
  );

  // Physical cylindrical museum plinth + chamfered brass collar + smoked glass lens
  const plinthBase = new THREE.Mesh(keep(new THREE.CylinderGeometry(1.08, 1.16, 0.36, 48)), basaltMat);
  plinthBase.position.y = -0.82;
  const plinthCollar = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.96, 0.98, 0.05, 48)), brassMat);
  plinthCollar.position.y = -0.62;
  const plinthLens = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.92, 0.92, 0.04, 48)), smokedGlassMat);
  plinthLens.position.y = -0.58;
  rigAnchor.add(plinthBase, plinthCollar, plinthLens);

  const emitterMat = keep(
    new THREE.MeshBasicMaterial({
      color: 0xe8c476,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const emitterOuter = new THREE.Mesh(keep(new THREE.RingGeometry(1.18, 1.24, 48)), emitterMat);
  emitterOuter.rotation.x = -Math.PI / 2;
  emitterOuter.position.y = -0.98;
  const emitterCollar = new THREE.Mesh(keep(new THREE.TorusGeometry(0.93, 0.015, 10, 48)), accentCoreMat);
  emitterCollar.rotation.x = Math.PI / 2;
  emitterCollar.position.y = -0.56;
  const plinthCollider = new THREE.Mesh(
    keep(new THREE.CylinderGeometry(1.25, 1.25, 2.2, 16)),
    keep(new THREE.MeshBasicMaterial({ visible: false }))
  );
  plinthCollider.position.y = 0.05;
  rigAnchor.add(emitterOuter, emitterCollar, plinthCollider);

  const wireMats = {};
  const rigs = {};
  const wireMatFor = (key, opacity = 0.42) => {
    const m = keep(
      new THREE.LineBasicMaterial({
        color: 0xe8c476,
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
      })
    );
    wireMats[key] = m;
    return m;
  };

  // 1) GEO: Carved Basalt Relief Terrain Block + Contour Hairlines
  {
    const g = new THREE.Group();
    const relief = keep(new THREE.PlaneGeometry(1.42, 1.24, 24, 20));
    relief.rotateX(-Math.PI * 0.42);
    const pos = relief.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const pz = pos.getZ(i);
      pos.setY(i, Math.sin(px * 3.1) * Math.cos(pz * 3.2) * 0.2 + Math.exp(-(px * px + pz * pz) * 1.4) * 0.38);
    }
    relief.computeVertexNormals();
    const solidRelief = new THREE.Mesh(relief, titaniumMat);
    const wf = keep(new THREE.WireframeGeometry(relief));
    const lines = new THREE.LineSegments(wf, wireMatFor('geo', 0.45));
    lines.position.y = 0.01;
    const baseSlab = new THREE.Mesh(keep(new THREE.BoxGeometry(1.48, 0.14, 1.3)), basaltMat);
    baseSlab.position.y = -0.14;
    baseSlab.rotation.x = 0.08;
    g.add(baseSlab, solidRelief, lines);
    rigs.geo = g;
    rigAnchor.add(g);
  }

  // 2) EDGE / AI: Precision Machined Titanium & Brass Gyroscope + Glowing Node Core
  {
    const g = new THREE.Group();
    const core = new THREE.Mesh(keep(new THREE.SphereGeometry(0.18, 28, 20)), accentCoreMat);
    const shell = new THREE.Mesh(keep(new THREE.SphereGeometry(0.32, 32, 24)), smokedGlassMat);
    const ringA = new THREE.Mesh(keep(new THREE.TorusGeometry(0.56, 0.028, 16, 64)), titaniumMat);
    ringA.rotation.set(Math.PI * 0.36, 0.3, 0);
    const ringB = new THREE.Mesh(keep(new THREE.TorusGeometry(0.76, 0.02, 16, 64)), brassMat);
    ringB.rotation.set(-Math.PI * 0.28, -0.5, 0.25);
    const ringC = new THREE.Mesh(keep(new THREE.TorusGeometry(0.92, 0.012, 12, 64)), accentCoreMat);
    ringC.rotation.set(Math.PI * 0.48, 0, 0.15);
    g.add(core, shell, ringA, ringB, ringC);
    rigs.edge = g;
    rigAnchor.add(g);
  }

  // 3) VISION: Polished Smoked-Glass Geodesic Optical Lens & Titanium Gimbal
  {
    const g = new THREE.Group();
    const inner = new THREE.Mesh(keep(new THREE.IcosahedronGeometry(0.42, 1)), titaniumMat);
    const lens = new THREE.Mesh(keep(new THREE.IcosahedronGeometry(0.54, 1)), smokedGlassMat);
    const wf = new THREE.LineSegments(keep(new THREE.WireframeGeometry(keep(new THREE.IcosahedronGeometry(0.55, 1)))), wireMatFor('vision', 0.45));
    const gimbal = new THREE.Mesh(keep(new THREE.TorusGeometry(0.74, 0.024, 16, 60)), brassMat);
    gimbal.rotation.set(Math.PI * 0.35, 0.2, 0);
    g.add(inner, lens, wf, gimbal);
    rigs.vision = g;
    rigAnchor.add(g);
  }

  // 4) IDE / DESKTOP: Recessed Architectural Dark-Glass Multi-Pane Instrument
  {
    const g = new THREE.Group();
    [
      [1.22, 0.78, -0.18, titaniumMat],
      [0.98, 0.62, 0.06, smokedGlassMat],
      [0.74, 0.44, 0.28, basaltMat],
    ].forEach(([w, h, z, mat]) => {
      const pane = new THREE.Mesh(keep(new THREE.BoxGeometry(w, h, 0.045)), mat);
      pane.position.z = z;
      pane.rotation.y = -0.22;
      const trim = new THREE.Mesh(keep(new THREE.BoxGeometry(w + 0.02, 0.02, 0.055)), brassMat);
      trim.position.set(0, -h / 2, z);
      trim.rotation.y = -0.22;
      g.add(pane, trim);
    });
    const bus = new THREE.Mesh(keep(new THREE.BoxGeometry(0.86, 0.03, 0.02)), accentCoreMat);
    bus.position.set(0, -0.46, 0.1);
    bus.rotation.y = -0.22;
    g.add(bus);
    rigs.ide = g;
    rigAnchor.add(g);
  }

  // 5) INFRA: Brushed Anodized Server Blade Chassis Stack with Status Bars
  {
    const g = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const y = -0.28 + i * 0.21;
      const blade = new THREE.Mesh(keep(new THREE.BoxGeometry(1.06, 0.14, 0.84)), i % 2 === 0 ? titaniumMat : basaltMat);
      blade.position.y = y;
      const bezel = new THREE.Mesh(keep(new THREE.BoxGeometry(1.08, 0.022, 0.86)), brassMat);
      bezel.position.y = y - 0.06;
      const led = new THREE.Mesh(keep(new THREE.BoxGeometry(0.42, 0.024, 0.02)), accentCoreMat);
      led.position.set(-0.22, y, 0.43);
      g.add(blade, bezel, led);
    }
    rigs.infra = g;
    rigAnchor.add(g);
  }

  // 6) SAAS: Smoked-Glass Role Tiers Framed in Brushed Titanium
  {
    const g = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const y = -0.32 + i * 0.18;
      const tier = new THREE.Mesh(keep(new THREE.BoxGeometry(1.16, 0.05, 0.88)), i === 2 ? titaniumMat : smokedGlassMat);
      tier.position.y = y;
      tier.rotation.y = i * 0.14;
      const strip = new THREE.Mesh(keep(new THREE.BoxGeometry(1.18, 0.018, 0.02)), i === 4 ? accentCoreMat : brassMat);
      strip.position.set(0, y, 0.44);
      strip.rotation.y = i * 0.14;
      g.add(tier, strip);
    }
    rigs.saas = g;
    rigAnchor.add(g);
  }

  // 7) MOBILE: Twin Smoked-Glass & Titanium Handheld Monoliths + Orbit Arc
  {
    const g = new THREE.Group();
    const phA = new THREE.Mesh(keep(new THREE.BoxGeometry(0.48, 0.92, 0.055)), titaniumMat);
    phA.position.set(-0.24, 0.04, 0.12);
    phA.rotation.set(-0.12, 0.28, 0.05);
    const scrA = new THREE.Mesh(keep(new THREE.BoxGeometry(0.42, 0.82, 0.02)), smokedGlassMat);
    scrA.position.set(-0.24, 0.04, 0.155);
    scrA.rotation.copy(phA.rotation);
    const phB = new THREE.Mesh(keep(new THREE.BoxGeometry(0.44, 0.84, 0.05)), basaltMat);
    phB.position.set(0.26, -0.02, -0.1);
    phB.rotation.set(-0.1, -0.3, -0.06);
    const arc = new THREE.Mesh(keep(new THREE.TorusGeometry(0.68, 0.014, 10, 48, Math.PI * 1.1)), accentCoreMat);
    arc.rotation.set(Math.PI * 0.25, 0, -0.3);
    g.add(phA, scrA, phB, arc);
    rigs.mobile = g;
    rigAnchor.add(g);
  }

  let currentRoom = 'live';
  let activeRigKey = 'edge';
  let targetTint = new THREE.Color('#e8c476');
  let mixProgress = 1;
  let fadeProgress = 1;
  let screenHoverTarget = 0;
  let rigSpinAngle = 0;
  let rigSpinVel = 0;
  let orbitMult = 1;
  let sandboxScale = 1;
  let xrayTarget = 0;
  let corePulseBoost = 0;

  const setProject = (idx, slideIdx = 0) => {
    const p = projects[idx] || projects[0];
    const nextRoom = p.room || 'live';
    targetTint.set(p.color || VAULT_ROOMS[nextRoom].tint);

    const slides = slideTextures[idx] || slideTextures[0];
    scrMat.uniforms.uMap.value = slides[slideIdx % slides.length];
    fadeProgress = 0.15;

    activeRigKey = archetypeOf(p);
    Object.entries(rigs).forEach(([k, g]) => {
      g.visible = k === activeRigKey;
    });
    Object.values(wireMats).forEach((m) => m.color.copy(targetTint));
    emitterMat.color.copy(targetTint);
    accentCoreMat.color.copy(targetTint);
    accentCoreMat.emissive.copy(targetTint);

    if (nextRoom !== currentRoom) {
      roomMat.uniforms.uTexA.value = roomTextures[currentRoom];
      roomMat.uniforms.uTexB.value = roomTextures[nextRoom];
      roomMat.uniforms.uDepthA.value = depthTextures[currentRoom];
      roomMat.uniforms.uDepthB.value = depthTextures[nextRoom];
      mixProgress = 0;
      currentRoom = nextRoom;
      setScreenQuad(nextRoom);
    }
  };

  const setScreenPointer = (uv, hovering) => {
    screenHoverTarget = hovering ? 1 : 0;
    if (uv) scrMat.uniforms.uMouse.value.copy(uv);
  };

  const spinPlinth = (delta) => {
    rigSpinVel += delta;
  };

  const setXray = (on) => {
    xrayTarget = on ? 1 : 0;
  };

  const setSandboxScale = (mult) => {
    sandboxScale = mult;
    if (rigs.geo) rigs.geo.scale.y = mult;
  };

  const setOrbitMult = (mult) => {
    orbitMult = mult;
  };

  const pulseNode = () => {
    corePulseBoost = 1.6;
    rigSpinVel += 2.2;
  };

  const update = (dt, elapsed = 0, ptrX = 0, ptrY = 0) => {
    roomMat.uniforms.uPulse.value = elapsed * 1.4;
    roomMat.uniforms.uProjectTint.value.lerp(targetTint, 1 - Math.exp(-5 * dt));
    roomMat.uniforms.uXray.value += (xrayTarget - roomMat.uniforms.uXray.value) * (1 - Math.exp(-8 * dt));
    roomMat.uniforms.uTime.value = elapsed;
    roomMat.uniforms.uMouse.value.set(ptrX * 0.35 + 0.5, 0.5 - ptrY * 0.35);
    beamMat.uniforms.uColor.value.lerp(targetTint, 1 - Math.exp(-5 * dt));
    moteMat.uniforms.uColor.value.lerp(targetTint, 1 - Math.exp(-5 * dt));
    moteMat.uniforms.uTime.value = elapsed;
    moteMat.uniforms.uMouse.value.set(ptrX, -ptrY);

    corePulseBoost *= Math.exp(-3.5 * dt);
    accentCoreMat.emissiveIntensity = 0.9 + corePulseBoost;

    scrMat.uniforms.uTime.value = elapsed;
    scrMat.uniforms.uAccent.value.lerp(targetTint, 1 - Math.exp(-6 * dt));
    scrMat.uniforms.uHover.value += (screenHoverTarget - scrMat.uniforms.uHover.value) * (1 - Math.exp(-8 * dt));

    motePoints.rotation.y = Math.sin(elapsed * 0.08) * 0.05;
    motePoints.position.y = Math.sin(elapsed * 0.25) * 0.08;

    rigSpinVel *= Math.exp(-4.2 * dt);
    rigSpinAngle += (0.28 * orbitMult + rigSpinVel) * dt;
    const activeRig = rigs[activeRigKey];
    if (activeRig) {
      activeRig.rotation.y = rigSpinAngle;
      activeRig.position.y = Math.sin(elapsed * 0.9) * 0.07;
      if (activeRigKey !== 'geo') activeRig.scale.setScalar(0.88 + sandboxScale * 0.12);
    }

    if (mixProgress < 1) {
      mixProgress = Math.min(1, mixProgress + dt * 2.2);
      roomMat.uniforms.uMix.value = mixProgress * mixProgress * (3 - 2 * mixProgress);
    }
    if (fadeProgress < 1) {
      fadeProgress = Math.min(1, fadeProgress + dt * 4.5);
      scrMat.uniforms.uFade.value = fadeProgress;
    }
    return true;
  };

  return {
    group,
    scrMesh,
    plinthCollider,
    setScreenPointer,
    spinPlinth,
    setXray,
    setSandboxScale,
    setOrbitMult,
    pulseNode,
    setProject,
    update,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
