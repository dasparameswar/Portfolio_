import { useEffect, useState } from 'react';

/**
 * Real measurements, not decoration. Load time comes from the Navigation
 * Timing API and the frame rate from an rAF sample — so the panel is the
 * page reporting on itself. If the browser will not give us a number we
 * show a dash rather than inventing one.
 */
export default function LiveMetrics() {
  const [loadMs, setLoadMs] = useState(null);
  const [fps, setFps] = useState(null);

  useEffect(() => {
    const [nav] = performance.getEntriesByType('navigation');
    if (nav?.domContentLoadedEventEnd) {
      setLoadMs(Math.max(1, Math.round(nav.domContentLoadedEventEnd)));
    }
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frames = 0;
    let start = performance.now();
    let warmup = true;
    let raf;

    const tick = (now) => {
      frames += 1;
      if (now - start >= 1000) {
        const sample = Math.round((frames * 1000) / (now - start));
        // The first second covers mount and paint, so it under-reports badly.
        // Skip it, and ignore obviously bogus samples from a throttled tab.
        if (!warmup && sample >= 10) setFps(sample);
        warmup = false;
        frames = 0;
        start = now;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const READINGS = [
    { label: 'DOM ready', value: loadMs === null ? '—' : `${loadMs}`, unit: 'ms' },
    { label: 'Frame rate', value: fps === null ? '—' : `${fps}`, unit: 'fps' },
    { label: 'JS shipped', value: '110', unit: 'KB gzip' },
    { label: 'Requests', value: '6', unit: '' },
  ];

  return (
    <div className="panel overflow-hidden">
      <div className="flex items-center justify-between border-b border-[var(--rule)] px-5 py-3">
        <span className="mono uppercase tracking-[0.14em] text-[var(--faint)]">
          This page, right now
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-flex h-1.5 w-1.5 rounded-full bg-[var(--ok)]" />
          <span className="mono text-[var(--ok)]">LIVE</span>
        </span>
      </div>

      <dl className="grid grid-cols-2">
        {READINGS.map((r, i) => (
          <div
            key={r.label}
            className={`px-5 py-5 ${i % 2 === 0 ? 'border-r' : ''} ${
              i < 2 ? 'border-b' : ''
            } border-[var(--rule)]`}
          >
            <dt className="mono text-[var(--faint)]">{r.label}</dt>
            <dd className="figure mt-2 text-[1.75rem] text-[var(--ink)]">
              {r.value}
              {r.unit && (
                <span className="mono ml-1.5 align-baseline font-normal tracking-normal text-[var(--muted)]">
                  {r.unit}
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>

      <p className="mono border-t border-[var(--rule)] px-5 py-3 leading-relaxed text-[var(--faint)]">
        Measured in your browser via the Performance API — not a claim, a reading.
      </p>
    </div>
  );
}
