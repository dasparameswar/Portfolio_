import { useEffect, useState } from 'react';
import { liveProducts } from '../data/portfolioData';
import { handleTabKeys } from './tabKeys';

/* Real captures of each live site (public/demo-assets). */
const SHOTS = {
  kairos: ['/demo-assets/kairos.jpg'],
  aurora: ['/demo-assets/aurora.png'],
  wanderly: ['/demo-assets/wanderly-explorer.jpg', '/demo-assets/wanderly-planner.jpg'],
  'ai-decor': ['/demo-assets/ai-decor.jpg'],
  'amore-hgroup': ['/demo-assets/amore.jpg', '/demo-assets/hgroup.jpg'],
};

const KEYS = liveProducts.map((p) => p.id);

export default function ProductShowcase({ children }) {
  const [active, setActive] = useState(KEYS[0]);

  // The Act IV monitor and laptop in the 3D world show whatever is selected here.
  useEffect(() => {
    window.__activeProduct = active;
    window.dispatchEvent(new CustomEvent('product:select', { detail: active }));
  }, [active]);

  return (
    <div data-occluder className="panel grid grid-cols-[minmax(0,1fr)] overflow-hidden lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
      <header className="px-5 pb-4 pt-6 md:px-7 lg:hidden">{children}</header>
      <div
        role="tablist"
        aria-label="Live products"
        aria-orientation="vertical"
        className="product-index border-b border-[var(--line)] lg:border-b-0 lg:border-r"
      >
        {liveProducts.map((p) => (
          <button
            key={p.id}
            id={`product-tab-${p.id}`}
            type="button"
            role="tab"
            aria-selected={active === p.id}
            tabIndex={active === p.id ? 0 : -1}
            onClick={() => setActive(p.id)}
            onKeyDown={(e) => handleTabKeys(e, KEYS, active, setActive, { prefix: 'product-tab', vertical: true })}
            className="product-tab"
            style={{ '--accent': p.accent }}
          >
            <span className="block text-[1.02rem] font-semibold text-[var(--paper)]">{p.name}</span>
            <span className="mt-0.5 block text-[0.8rem] text-[var(--dim)]">{p.role}</span>
          </button>
        ))}
      </div>

      {liveProducts.map((p) => {
        const shots = SHOTS[p.id] || [];
        const primary = p.links[0];
        return (
          <div
            key={p.id}
            role="tabpanel"
            aria-labelledby={`product-tab-${p.id}`}
            hidden={active !== p.id}
          >
            <div className="flex h-full flex-col gap-5 p-5 md:p-7">
              <header className="hidden lg:block">{children}</header>
              <p className="hidden text-[0.8rem] text-[var(--dim)] lg:block">
                On the monitor above: {p.links[0].label}, as it runs today.
              </p>
              <figure className="browser lg:hidden" style={{ '--accent': p.accent }}>
                <div className="browser-bar" aria-hidden="true">
                  <span className="browser-dots">
                    <i /><i /><i />
                  </span>
                  <span className="browser-url">{primary.label}</span>
                </div>
                <div className="relative">
                  {shots[0] && (
                    <img
                      src={shots[0]}
                      alt={`${p.name} home screen`}
                      loading="lazy"
                      className="aspect-[16/9] w-full object-cover object-top"
                    />
                  )}
                  {shots[1] && (
                    <img
                      src={shots[1]}
                      alt={`${p.name}, second screen`}
                      loading="lazy"
                      className="browser-inset"
                    />
                  )}
                </div>
              </figure>

              <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
                <div>
                  <p className="max-w-[60ch] text-[0.95rem] text-[var(--paper-2)]">{p.summary}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {p.tech.map((t) => (
                      <span key={t} className="tag text-[10px]">{t}</span>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 md:flex-col md:items-end">
                  {p.links.map((lnk) => (
                    <a key={lnk.url} href={lnk.url} target="_blank" rel="noopener noreferrer" className="link-pill">
                      {lnk.label} <span aria-hidden="true">↗</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
