import { CHAPTERS } from '../data/chapters';

/**
 * Chapter switcher for screens where the rail is hidden (< xl). Sits at the
 * bottom within thumb reach: previous / next act, progress dots, and the
 * scene note that the floating 3D hotspots show on larger screens.
 */
export default function MobileDock({ activeAct = 0, onOpenNote }) {
  const ch = CHAPTERS[activeAct];
  const prev = CHAPTERS[activeAct - 1];
  const next = CHAPTERS[activeAct + 1];

  return (
    <nav aria-label="Story chapters" className="dock liquid xl:hidden">
      <a
        href={prev ? `#${prev.id}` : '#act-1'}
        aria-label={prev ? `Previous: ${prev.label}` : 'Back to top'}
        aria-disabled={!prev}
        className="dock-step"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </a>

      <button type="button" onClick={() => onOpenNote?.(activeAct)} className="dock-now" aria-label={`About act ${ch.num}: ${ch.label}`}>
        <span className="dock-dots" aria-hidden="true">
          {CHAPTERS.map((c, i) => (
            <i key={c.id} data-on={i === activeAct || undefined} style={{ '--act': c.tint }} />
          ))}
        </span>
        <span className="truncate">
          <span className="nav-num" style={{ color: ch.tint }}>{ch.num}</span> {ch.label}
        </span>
      </button>

      <a
        href={next ? `#${next.id}` : '#contact'}
        aria-label={next ? `Next: ${next.label}` : 'Contact'}
        className="dock-step"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <path d="M9 6l6 6-6 6" />
        </svg>
      </a>
    </nav>
  );
}
