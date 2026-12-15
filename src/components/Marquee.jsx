import { useReducedMotion } from 'framer-motion';

/**
 * Continuous ticker of technologies. The list is duplicated once so the
 * translation can loop seamlessly; when reduced motion is on it degrades
 * to a plain wrapped list rather than freezing mid-scroll.
 */
export default function Marquee({ items, speed = 42 }) {
  const reduced = useReducedMotion();

  if (reduced) {
    return (
      <ul className="flex flex-wrap gap-x-8 gap-y-3 py-6">
        {items.map((item) => (
          <li key={item} className="mono uppercase tracking-[0.14em] text-[var(--faint)]">
            {item}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div
      className="group relative flex overflow-hidden py-6"
      style={{
        maskImage: 'linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)',
        WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)',
      }}
    >
      {[0, 1].map((copy) => (
        <ul
          key={copy}
          aria-hidden={copy === 1}
          className="flex shrink-0 items-center gap-10 pr-10"
          style={{ animation: `marquee ${speed}s linear infinite` }}
        >
          {items.map((item) => (
            <li
              key={`${copy}-${item}`}
              className="mono flex items-center gap-10 whitespace-nowrap uppercase tracking-[0.14em] text-[var(--faint)]"
            >
              {item}
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[var(--accent)]" />
            </li>
          ))}
        </ul>
      ))}

      <style>{`
        @keyframes marquee {
          from { transform: translateX(0); }
          to   { transform: translateX(-100%); }
        }
        .group:hover ul { animation-play-state: paused; }
      `}</style>
    </div>
  );
}
