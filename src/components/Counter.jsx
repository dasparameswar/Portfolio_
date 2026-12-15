import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';

/**
 * Counts a stat up when it scrolls into view. Values arrive as strings like
 * "500K+" or "40%", so the numeric part is animated and any prefix/suffix
 * is preserved exactly as written.
 */
export default function Counter({ value, duration = 1400, className = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduced = useReducedMotion();

  const match = String(value).match(/^(\D*)([\d.]+)(.*)$/);
  const prefix = match?.[1] ?? '';
  const target = match ? parseFloat(match[2]) : null;
  const suffix = match?.[3] ?? '';
  const decimals = match?.[2]?.includes('.') ? 1 : 0;

  const [display, setDisplay] = useState(target === null || reduced ? target : 0);

  useEffect(() => {
    if (target === null || reduced || !inView) return;

    let raf;
    const start = performance.now();

    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      // easeOutExpo — fast out of the gate, settles precisely
      const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      setDisplay(target * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, target, duration, reduced]);

  if (target === null) {
    return <span ref={ref} className={className}>{value}</span>;
  }

  return (
    <span ref={ref} className={className}>
      {prefix}
      {display.toFixed(decimals)}
      {suffix}
    </span>
  );
}
