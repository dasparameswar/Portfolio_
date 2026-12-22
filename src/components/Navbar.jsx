import { useEffect, useState } from 'react';
import { CHAPTERS } from '../data/chapters';

export default function Navbar({
  activeAct = 0,
  onOpenVault,
  xray = false,
  onToggleXray,
}) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const closeMenu = () => document.getElementById('mobile-menu')?.hidePopover?.();

  return (
    <nav data-occluder aria-label="Main" className="fixed inset-x-0 top-3 z-50">
      <div className="shell">
        <div className={`nav-capsule liquid ${scrolled ? 'is-scrolled' : ''}`}>
          <a href="#act-1" className="wordmark pl-1.5" aria-label="Parameswar Das, back to top">
            <img src="/logo/pd-monogram.svg" alt="" width="40" height="40" className="brand-mark" />
          </a>

          <div className="hidden items-center gap-0.5 md:flex">
            {CHAPTERS.map((ch, i) => (
              <a
                key={ch.id}
                href={`#${ch.id}`}
                aria-current={activeAct === i ? 'step' : undefined}
                className="nav-link"
                style={{ '--act': ch.tint }}
              >
                <span className="nav-num">{ch.num}</span> {ch.short}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => onOpenVault?.(0)} className="vault-btn liquid hidden sm:inline-flex" aria-keyshortcuts="V">
              Control Room <kbd className="kbd">V</kbd>
            </button>
            <a href="#schedule" className="btn btn-sm hidden md:inline-flex">
              Book a call
            </a>
            <button type="button" popoverTarget="mobile-menu" aria-label="Open menu" className="icon-btn liquid md:hidden">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M3 7h18M3 12h18M3 17h18" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div id="mobile-menu" popover="auto" className="mobile-menu liquid">
        <ol>
          {CHAPTERS.map((ch, i) => (
            <li key={ch.id}>
              <a href={`#${ch.id}`} onClick={closeMenu} aria-current={activeAct === i ? 'step' : undefined}>
                <span className="nav-num" style={{ color: ch.tint }}>{ch.num}</span>
                {ch.label}
              </a>
            </li>
          ))}
        </ol>
        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[var(--line)] pt-3">
          <a href="#estimate" onClick={closeMenu} className="btn-ghost justify-center">Estimate</a>
          <a href="#schedule" onClick={closeMenu} className="btn justify-center">Book a call</a>
          <button
            type="button"
            onClick={() => {
              closeMenu();
              onToggleXray?.();
            }}
            className="btn-ghost col-span-2 justify-center"
          >
            {xray ? 'Depth X-Ray: ON' : 'Depth X-Ray'}
          </button>
          <button
            type="button"
            onClick={() => {
              closeMenu();
              onOpenVault?.(0);
            }}
            className="btn-ghost col-span-2 justify-center"
          >
            All 14 systems and stack
          </button>
        </div>
      </div>
    </nav>
  );
}
