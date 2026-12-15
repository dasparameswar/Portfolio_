import { useEffect } from 'react';

/*
 * Liquid glass, the way Apple uses it: for the control layer that floats over
 * content (navigation, rail, dock, buttons, tabs), never for the content itself.
 *
 * - Refraction: an SVG displacement filter used as a backdrop-filter bends what
 *   is behind the control near its edges, like a lens. Only Chromium renders
 *   url() in backdrop-filter, so the class lg-refract is added there and every
 *   other browser keeps a clean frosted blur.
 * - Specular: the rim highlight and sheen follow the pointer through two root
 *   custom properties (--lg-x, --lg-angle), as if the light moved with you.
 */

// Displacement maps: red = horizontal push, green = vertical push, 50% grey = none.
// Edges push inward, so content near the rim is magnified and bent, like a lens.
const mapX = encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' preserveAspectRatio='none'><defs><linearGradient id='g' x1='0' x2='1'><stop offset='0' stop-color='rgb(255,0,0)'/><stop offset='0.2' stop-color='rgb(128,0,0)'/><stop offset='0.8' stop-color='rgb(128,0,0)'/><stop offset='1' stop-color='rgb(0,0,0)'/></linearGradient></defs><rect width='100' height='100' fill='url(#g)'/></svg>`
);
const mapY = encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' preserveAspectRatio='none'><defs><linearGradient id='g' x1='0' x2='0' y1='0' y2='1'><stop offset='0' stop-color='rgb(0,255,0)'/><stop offset='0.28' stop-color='rgb(0,128,0)'/><stop offset='0.72' stop-color='rgb(0,128,0)'/><stop offset='1' stop-color='rgb(0,0,0)'/></linearGradient></defs><rect width='100' height='100' fill='url(#g)'/></svg>`
);

export default function LiquidGlass() {
  useEffect(() => {
    const root = document.documentElement;
    const brands = navigator.userAgentData?.brands?.map((b) => b.brand).join(' ') || '';
    if (/Chromium|Google Chrome|Microsoft Edge/.test(brands)) root.classList.add('lg-refract');

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Root custom properties restyle the whole page, so update them sparingly.
    let raf = 0;
    let px = window.innerWidth / 2;
    let py = 0;
    let lastApply = 0;
    let lastX = -1;
    const apply = (now) => {
      raf = 0;
      if (now - lastApply < 100 || Math.abs(px - lastX) < 12) return;
      lastApply = now;
      lastX = px;
      const x = px / window.innerWidth;
      const y = py / window.innerHeight;
      root.style.setProperty('--lg-x', `${(x * 100).toFixed(1)}%`);
      root.style.setProperty('--lg-angle', `${(Math.atan2(y - 0.5, x - 0.5) * 57.3 + 90).toFixed(1)}deg`);
    };
    const onMove = (e) => {
      px = e.clientX;
      py = e.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
      <filter
        id="lg-refract"
        x="0"
        y="0"
        width="1"
        height="1"
        primitiveUnits="objectBoundingBox"
        colorInterpolationFilters="sRGB"
      >
        <feImage href={`data:image/svg+xml,${mapX}`} x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="mx" />
        <feImage href={`data:image/svg+xml,${mapY}`} x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="my" />
        <feComposite in="mx" in2="my" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="map" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale="0.05" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}
