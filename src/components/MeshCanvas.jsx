import { useEffect, useRef } from 'react';

/**
 * Rotating wireframe point-mesh, drawn on a plain 2D canvas — no Three.js.
 * It is a nod to the MediaPipe face-mesh work: points distributed over an
 * ellipsoid, triangulated to near neighbours, rotated in 3D and projected,
 * with a scan band sweeping through and a slight cursor parallax.
 *
 * ~260 points and a precomputed edge list, so it stays cheap.
 */

const POINTS = 260;
const NEIGHBOURS = 3;
const RADIUS = 1;

function buildMesh() {
  // Fibonacci sphere, squashed into a head-ish ellipsoid
  const pts = [];
  const golden = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < POINTS; i++) {
    const y = 1 - (i / (POINTS - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    pts.push({
      x: Math.cos(theta) * r * RADIUS * 0.78,
      y: y * RADIUS * 1.06,
      z: Math.sin(theta) * r * RADIUS * 0.72,
    });
  }

  // connect each point to its nearest neighbours, de-duplicated
  const seen = new Set();
  const edges = [];

  for (let i = 0; i < pts.length; i++) {
    const dists = [];
    for (let j = 0; j < pts.length; j++) {
      if (i === j) continue;
      const dx = pts[i].x - pts[j].x;
      const dy = pts[i].y - pts[j].y;
      const dz = pts[i].z - pts[j].z;
      dists.push([dx * dx + dy * dy + dz * dz, j]);
    }
    dists.sort((a, b) => a[0] - b[0]);
    for (let k = 0; k < NEIGHBOURS; k++) {
      const j = dists[k][1];
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (!seen.has(key)) {
        seen.add(key);
        edges.push([i, j]);
      }
    }
  }

  return { pts, edges };
}

export default function MeshCanvas({ className = '' }) {
  const canvasRef = useRef(null);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const { pts, edges } = buildMesh();

    let width = 0;
    let height = 0;
    let raf;
    let running = true;

    const readColor = (name, fallback) =>
      getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

    let accent = readColor('--accent', '#4d7cfe');
    let inkFaint = readColor('--faint', '#67717f');

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointer = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    const onThemeChange = () => {
      accent = readColor('--accent', '#4d7cfe');
      inkFaint = readColor('--faint', '#67717f');
    };

    const themeObserver = new MutationObserver(onThemeChange);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointer, { passive: true });

    // pause when scrolled out of view — no point burning frames off-screen
    const io = new IntersectionObserver(
      ([entry]) => {
        running = entry.isIntersecting;
        if (running && !reduced) raf = requestAnimationFrame(draw);
      },
      { threshold: 0 }
    );
    io.observe(canvas);

    const project = (p, ry, rx, scale, cx, cy) => {
      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.x * sinY + p.z * cosY;

      const cosX = Math.cos(rx);
      const sinX = Math.sin(rx);
      const y1 = p.y * cosX - z1 * sinX;
      const z2 = p.y * sinX + z1 * cosX;

      const depth = 3.2 / (3.2 + z2);
      return { x: cx + x1 * scale * depth, y: cy + y1 * scale * depth, d: depth, z: z2 };
    };

    const render = (t) => {
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const scale = Math.min(width, height) * 0.34;

      const ry = t * 0.00016 + pointer.current.x * 0.35;
      const rx = Math.sin(t * 0.0002) * 0.14 + pointer.current.y * 0.22;

      const proj = pts.map((p) => project(p, ry, rx, scale, cx, cy));

      // sweeping scan band, expressed in projected Y
      const band = (Math.sin(t * 0.0007) * 0.5 + 0.5) * height;

      ctx.lineWidth = 1;
      for (const [i, j] of edges) {
        const a = proj[i];
        const b = proj[j];
        const depth = (a.d + b.d) / 2;
        const mid = (a.y + b.y) / 2;
        const near = Math.max(0, 1 - Math.abs(mid - band) / (height * 0.22));

        const base = (depth - 0.72) / 0.5;
        const alpha = Math.max(0, Math.min(1, base)) * 0.4 + near * 0.5;
        if (alpha <= 0.02) continue;

        ctx.strokeStyle = near > 0.25 ? accent : inkFaint;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      for (const p of proj) {
        const near = Math.max(0, 1 - Math.abs(p.y - band) / (height * 0.18));
        const size = (p.d - 0.7) * 3.4;
        if (size <= 0) continue;
        ctx.globalAlpha = Math.min(1, (p.d - 0.72) * 1.8 + near * 0.6);
        ctx.fillStyle = near > 0.3 ? accent : inkFaint;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.5, size * (1 + near)), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
    };

    const draw = (t) => {
      if (!running) return;
      render(t);
      raf = requestAnimationFrame(draw);
    };

    if (reduced) {
      render(0); // one static frame
    } else {
      raf = requestAnimationFrame(draw);
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointer);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`h-full w-full ${className}`}
    />
  );
}
