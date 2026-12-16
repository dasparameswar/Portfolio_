import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { projects, skills } from '../data/portfolioData';
import ModalDialog from './ModalDialog';
import { handleTabKeys } from './tabKeys';
import { createVaultScene } from './vault/VaultScene';
import { VAULT_ROOMS } from './vault/gallery';
import TOOL_ICONS from '../data/toolIcons.json';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'live', label: 'Live & edge AI', match: (c) => /LIVE|EDGE/i.test(c) },
  { id: '3d', label: '3D & geo', match: (c) => /3D|VISION|GEO/i.test(c) },
  { id: 'desktop', label: 'Desktop & IDE', match: (c) => /DESKTOP|IDE/i.test(c) },
  { id: 'saas', label: 'SaaS & AI', match: (c) => /SAAS|AI|DATA/i.test(c) },
  { id: 'infra', label: 'Infra', match: (c) => /INFRA/i.test(c) },
  { id: 'web', label: 'Mobile & web', match: (c) => /MOBILE|WEB/i.test(c) },
];

const SKILL_GROUPS = [
  { key: 'frontend', num: '01', short: 'Interface & 3D', label: 'Interface & 3D WebGL', accent: '#7dd3fc' },
  { key: 'backend', num: '02', short: 'Edge & APIs', label: 'Edge, APIs & Vector Memory', accent: '#e8c476' },
  { key: 'mobile_desktop', num: '03', short: 'Mobile & IDE', label: 'Mobile & Desktop IDEs', accent: '#34d399' },
  { key: 'aiml', num: '04', short: 'AI / RAG', label: 'AI Orchestration & RAG', accent: '#a78bfa' },
  { key: 'devops', num: '05', short: 'DevOps & Mail', label: 'Containers, Mail & Infra', accent: '#60a5fa' },
];

const TABS = ['systems', 'stack'];
const toolCount = SKILL_GROUPS.reduce((n, g) => n + (skills[g.key] || []).length, 0);
const isConfidential = (p) => /confidential/i.test(p.metrics || '');
const hasLiveUrl = (p) => Boolean(p.url || p.links?.length);

const badgeFor = (p) => {
  if (isConfidential(p)) return { text: 'CONF', tone: 'conf' };
  if (hasLiveUrl(p)) return { text: 'LIVE', tone: 'live' };
  return { text: 'PROD', tone: 'prod' };
};

const hasWebGL = () => {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
};

function VaultGalleryCanvas({ selected, slide, onIntroDone, skipRef }) {
  const canvasRef = useRef(null);
  const ctrlRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctrl = createVaultScene(canvas, projects, { onIntroDone, reduceMotion });
    ctrlRef.current = ctrl;
    skipRef.current = ctrl.skipIntro;
    ctrl.selectProject(selected, slide);
    return () => {
      skipRef.current = null;
      ctrlRef.current = null;
      ctrl.dispose();
    };
    // Mounted fresh each time the modal opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    ctrlRef.current?.selectProject(selected, slide);
  }, [selected, slide]);

  return <canvas ref={canvasRef} className="vault-canvas" aria-hidden="true" />;
}

function VaultGridFallback({ visible }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {visible.map((p) => (
        <article key={p.id} className="rounded-2xl border border-[var(--line)] bg-[#090d16]/90 p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-[family-name:var(--mono)] text-[0.72rem]" style={{ color: p.color }}>
              #{String(p.id).padStart(2, '0')} {p.cat}
            </span>
            <span className="font-[family-name:var(--mono)] text-[0.68rem] text-[var(--dim)]">{p.metrics}</span>
          </div>
          <h2 className="mt-2.5 text-[1.1rem] leading-tight text-[var(--paper)]">{p.title}</h2>
          <p className="mt-2 text-[0.86rem] leading-relaxed text-[var(--paper-2)]">{p.description}</p>
          {p.highlights?.length ? (
            <ul className="mt-3 space-y-1 text-[0.8rem] text-[var(--dim)]">
              {p.highlights.map((h) => (
                <li key={h}>• {h}</li>
              ))}
            </ul>
          ) : null}
          {p.url && (
            <a href={p.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-[0.8rem] text-[var(--amber)] hover:underline">
              Open live site ↗
            </a>
          )}
        </article>
      ))}
    </div>
  );
}

function VaultBody() {
  const [tab, setTab] = useState('systems');
  const [filter, setFilter] = useState('all');
  const [stackLayer, setStackLayer] = useState('all');
  const [selected, setSelectedRaw] = useState(0);
  const [slide, setSlide] = useState(0);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [opened, setOpened] = useState(() => new Set([0]));
  const [webgl] = useState(hasWebGL);
  const [inside, setInside] = useState(false);
  const skipRef = useRef(null);
  const onIntroDone = useCallback(() => setInside(true), []);

  const setSelected = useCallback((i) => {
    setSelectedRaw(i);
    setSlide(0);
    setOpened((prev) => (prev.has(i) ? prev : new Set(prev).add(i)));
  }, []);

  const activeFilter = FILTERS.find((f) => f.id === filter) || FILTERS[0];
  const visibleIdx = useMemo(
    () => projects.map((p, i) => (activeFilter.match ? (activeFilter.match(p.cat || '') ? i : -1) : i)).filter((i) => i >= 0),
    [activeFilter]
  );
  const countFor = (f) => (f.match ? projects.filter((p) => f.match(p.cat || '')).length : projects.length);

  const move = (dir) => {
    if (!visibleIdx.length) return;
    const pos = visibleIdx.indexOf(selected);
    const next = visibleIdx[(Math.max(0, pos) + dir + visibleIdx.length) % visibleIdx.length];
    if (next != null) setSelected(next);
  };

  const pickFilter = (id) => {
    setFilter(id);
    const f = FILTERS.find((x) => x.id === id);
    const nextVisible = projects.map((p, i) => (f.match ? (f.match(p.cat || '') ? i : -1) : i)).filter((i) => i >= 0);
    if (!nextVisible.includes(selected) && nextVisible.length) {
      setSelected(nextVisible[0]);
    }
  };

  const onKeyDown = (e) => {
    if (tab !== 'systems' || e.target.closest('[role="tablist"], [role="group"]')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      move(1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      move(-1);
    }
  };

  const p = projects[selected] || projects[0];
  const room = VAULT_ROOMS[p.room || 'live'] || VAULT_ROOMS.live;
  const links = p.links || (p.url ? [{ label: p.url.replace(/^https?:\/\//, '').replace(/\/$/, ''), url: p.url }] : []);
  const totalSlides = p.shots?.length || 1;
  const pct = Math.round((opened.size / projects.length) * 100);

  return (
    <div className="vault-shell" data-inside={inside || !webgl || undefined} onKeyDown={onKeyDown}>
      <div className="vault-top-scrim" aria-hidden="true" />

      {webgl && (
        <div className={tab === 'systems' ? 'contents' : 'vault-dimmed'}>
          <VaultGalleryCanvas selected={selected} slide={slide} onIntroDone={onIntroDone} skipRef={skipRef} />
        </div>
      )}

      {webgl && !inside && (
        <>
          <div className="vault-title-card" aria-hidden="true">
            <p className="act-tag" style={{ '--act': '#e8c476' }}>
              The vault <span className="text-[var(--dim)]">/ behind the story</span>
            </p>
            <p className="mt-4 font-[family-name:var(--display)] text-[clamp(2rem,1.2rem+2.6vw,3.6rem)] font-extrabold leading-[0.95] tracking-[-0.04em] text-[var(--paper)]">
              Fourteen systems,
              <br />
              four chambers behind one door.
            </p>
            <p className="lead mt-4 max-w-[40ch] text-[1.05rem] text-[var(--paper-2)]">
              Live deployments projected onto the gallery wall alongside redacted proprietary architecture.
            </p>
          </div>
          <button type="button" className="vault-skip" onClick={() => skipRef.current?.()}>
            Skip intro →
          </button>
        </>
      )}

      <header className="vault-bar">
        <div className="flex min-w-0 items-center gap-3.5">
          <h1 id="vault-title" className="truncate text-[0.98rem] font-extrabold tracking-tight text-[var(--paper)]">
            The Vault
          </h1>
          <span className="hidden h-4 w-px bg-white/15 sm:inline-block" aria-hidden="true" />
          <div className="hidden items-center gap-2.5 sm:flex">
            <span className="font-[family-name:var(--mono)] text-[0.74rem] text-[var(--paper-2)]">
              Visited <strong className="tabular-nums text-[var(--amber)]">{opened.size}</strong> / {projects.length}
            </span>
            <span className="vault-prog-track" aria-hidden="true">
              <span className="vault-prog-fill" style={{ width: `${pct}%` }} />
            </span>
          </div>
          <span className="hidden rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-[family-name:var(--mono)] text-[0.68rem] text-[var(--cyan)] lg:inline-flex">
            {room.label}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div role="tablist" aria-label="Vault sections" className="seg">
            {TABS.map((key) => (
              <button
                key={key}
                id={`vault-tab-${key}`}
                type="button"
                role="tab"
                aria-selected={tab === key}
                tabIndex={tab === key ? 0 : -1}
                onClick={() => setTab(key)}
                onKeyDown={(e) => handleTabKeys(e, TABS, tab, setTab, { prefix: 'vault-tab' })}
                className="seg-btn"
              >
                {key === 'systems' ? 'Systems' : 'Tech stack'}
              </button>
            ))}
          </div>
          <form method="dialog">
            <button className="icon-btn vault-close-btn" aria-label="Close vault" data-autofocus>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
          </form>
        </div>
      </header>

      {tab === 'systems' ? (
        <div role="tabpanel" aria-labelledby="vault-tab-systems" className="contents">
          {webgl ? (
            <>
              {/* Left 14-item Obsidian Directory (anchored over left corridor of all 4 rooms) */}
              <aside className="vault-dir" aria-label="Systems directory">
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <div>
                    <p className="font-[family-name:var(--mono)] text-[0.66rem] uppercase tracking-[0.14em] text-[var(--amber)]">
                      Systems Index
                    </p>
                    <p className="text-[0.9rem] font-bold text-[var(--paper)]">14 Shipped Systems</p>
                  </div>
                  <span className="font-[family-name:var(--mono)] text-[0.75rem] text-[var(--cyan)]">
                    #{String(p.id).padStart(2, '0')}
                  </span>
                </div>

                <div className="vault-dir-filters" role="group" aria-label="Filter systems">
                  {FILTERS.map((f) => (
                    <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => pickFilter(f.id)} className="vault-fchip">
                      {f.label} <span>{countFor(f)}</span>
                    </button>
                  ))}
                </div>

                <ul className="vault-dir-list">
                  {visibleIdx.map((idx) => {
                    const item = projects[idx];
                    const active = idx === selected;
                    const badge = badgeFor(item);
                    const visited = opened.has(idx);
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => setSelected(idx)}
                          aria-current={active ? 'true' : undefined}
                          className={`vault-dir-row ${active ? 'is-active' : ''}`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: item.color }} />
                            <span className="font-[family-name:var(--mono)] text-[0.68rem] text-[var(--dim)]">
                              {String(item.id).padStart(2, '0')}
                            </span>
                            <span className="truncate">{item.title}</span>
                          </span>
                          <span className={`vault-badge is-${badge.tone}`} title={visited ? 'Visited' : badge.text}>
                            {badge.text}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </aside>

              {/* Expandable Dossier Sheet (Architecture + Highlights + Confidential notes) */}
              {detailsOpen && (
                <section className="vault-dossier" aria-label={`${p.title} technical dossier`}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-[family-name:var(--mono)] text-[0.7rem] uppercase tracking-[0.12em]" style={{ color: p.color }}>
                        {String(p.id).padStart(2, '0')} · {p.cat} · {p.metrics}
                      </p>
                      <h2 className="mt-1 text-[1.2rem] font-extrabold text-[var(--paper)]">{p.title}</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDetailsOpen(false)}
                      className="rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-1 font-[family-name:var(--mono)] text-[0.7rem] text-[var(--paper-2)] hover:text-white"
                    >
                      Hide details
                    </button>
                  </div>

                  <p className="mt-2 text-[0.86rem] leading-relaxed text-[var(--paper-2)]">{p.description}</p>
                  <p className="mt-1.5 font-[family-name:var(--mono)] text-[0.74rem] text-[var(--dim)]">
                    <span className="text-[var(--paper)]">{p.from}</span> → <span style={{ color: p.color }}>{p.to}</span>
                  </p>

                  {p.highlights?.length ? (
                    <ul className="mt-3 space-y-1.5 border-t border-white/10 pt-3 text-[0.82rem] text-[var(--paper-2)]">
                      {p.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: p.color }} />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  <div className="arch-sheet mt-3.5" style={{ '--accent': p.color }}>
                    <ol>
                      {(p.arch || []).map((step, i) => (
                        <li key={step}>
                          <span className="arch-sheet-n">{String(i + 1).padStart(2, '0')}</span>
                          {step}
                        </li>
                      ))}
                    </ol>
                    <figcaption>
                      {isConfidential(p)
                        ? 'Proprietary implementation — internal names and patent mechanisms intentionally omitted.'
                        : 'End-to-end production pipeline'}
                    </figcaption>
                  </div>
                </section>
              )}

              {/* Bottom Exhibit Console (sits cleanly below the wall display frame) */}
              <footer className="vault-exhibit-bar" aria-live="polite">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-[family-name:var(--mono)] text-[0.72rem] font-bold" style={{ color: p.color }}>
                      #{String(p.id).padStart(2, '0')} · {p.cat}
                    </span>
                    <span className="font-[family-name:var(--mono)] text-[0.68rem] text-[var(--dim)]">· {p.metrics}</span>
                    <span className="hidden font-[family-name:var(--mono)] text-[0.68rem] text-[var(--cyan)] md:inline">
                      · {room.label}
                    </span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h2 className="text-[1.02rem] font-bold text-[var(--paper)]">{p.title}</h2>
                    <p className="truncate text-[0.82rem] text-[var(--paper-2)]">{p.highlights?.[0] || p.description}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {totalSlides > 1 && (
                    <button
                      type="button"
                      onClick={() => setSlide((s) => (s + 1) % totalSlides)}
                      className="vault-action-pill"
                      title="Cycle live screens on wall"
                    >
                      Screen {slide + 1}/{totalSlides} ↻
                    </button>
                  )}

                  {links.map((lnk) => (
                    <a
                      key={lnk.url}
                      href={lnk.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="vault-live-pill"
                    >
                      {lnk.label} ↗
                    </a>
                  ))}

                  <button
                    type="button"
                    onClick={() => setDetailsOpen((d) => !d)}
                    aria-expanded={detailsOpen}
                    className="vault-action-pill"
                  >
                    {detailsOpen ? 'Close brief' : isConfidential(p) ? 'Why confidential / Arch' : 'Details & Arch'}
                  </button>

                  <div className="flex items-center gap-1 border-l border-white/15 pl-2">
                    <button type="button" onClick={() => move(-1)} className="vault-step-btn" aria-label="Previous system">
                      ←
                    </button>
                    <button type="button" onClick={() => move(1)} className="vault-step-btn" aria-label="Next system">
                      →
                    </button>
                  </div>
                </div>
              </footer>
            </>
          ) : (
            <div className="vault-scroll">
              <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filter systems">
                {FILTERS.map((f) => (
                  <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => pickFilter(f.id)} className="chip">
                    {f.label} <span className="chip-count">{countFor(f)}</span>
                  </button>
                ))}
              </div>
              <VaultGridFallback visible={visibleIdx.map((i) => projects[i])} />
            </div>
          )}
        </div>
      ) : (
        <div role="tabpanel" aria-labelledby="vault-tab-stack" className="vault-scroll">
          <div className="mx-auto max-w-6xl">
            <header className="stack-hero-header">
              <div>
                <p className="act-tag" style={{ '--act': '#e8c476' }}>
                  The tools <span className="text-[var(--dim)]">/ {toolCount} in daily use</span>
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter stack layers">
                <button
                  type="button"
                  aria-pressed={stackLayer === 'all'}
                  onClick={() => setStackLayer('all')}
                  className="vault-fchip"
                >
                  All <span>{toolCount}</span>
                </button>
                {SKILL_GROUPS.map((g) => (
                  <button
                    key={g.key}
                    type="button"
                    aria-pressed={stackLayer === g.key}
                    onClick={() => setStackLayer(g.key)}
                    className="vault-fchip"
                  >
                    {g.num} {g.short} <span>{(skills[g.key] || []).length}</span>
                  </button>
                ))}
              </div>
            </header>

            {SKILL_GROUPS.filter((g) => stackLayer === 'all' || stackLayer === g.key).map((g) => (
              <section key={g.key} className="tool-group" style={{ '--grp': g.accent }}>
                <h2 className="tool-group-title">
                  {g.label} <span>{(skills[g.key] || []).length}</span>
                </h2>
                <ul className="tool-grid">
                  {(skills[g.key] || []).map((s) => {
                    const icons = TOOL_ICONS[s.name] || [];
                    const [main, detail] = s.name.split(/\s*\((.+)\)\s*$/).filter(Boolean);
                    return (
                      <li key={s.name} className="tool liquid" title={s.context || s.name}>
                        <span className="tool-logos" aria-hidden="true">
                          {icons.length ? (
                            icons.map((slug) => <img key={slug} src={`/icons/${slug}.svg`} alt="" loading="lazy" />)
                          ) : (
                            <span className="tool-mono">
                              {main
                                .replace(/[^A-Za-z ]/g, '')
                                .split(' ')
                                .filter(Boolean)
                                .slice(0, 2)
                                .map((w) => w[0])
                                .join('')}
                            </span>
                          )}
                        </span>
                        <span className="tool-name">{main}</span>
                        {detail && <span className="tool-detail">{detail}</span>}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}

            <p className="mt-10 text-[0.75rem] text-[var(--dim)]">Logos from Simple Icons (CC0). Trademarks belong to their owners.</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SystemsVaultModal({ open, onClose }) {
  return (
    <ModalDialog open={open} onClose={onClose} labelledBy="vault-title" className="vault">
      <VaultBody />
    </ModalDialog>
  );
}
