import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { projects, skills } from '../data/portfolioData';
import ModalDialog from './ModalDialog';
import { handleTabKeys } from './tabKeys';
import { createVaultScene } from './vault/VaultScene';
import TOOL_ICONS from '../data/toolIcons.json';

/* Real captures of the live systems; confidential ones show their architecture as a drawing. */
const SHOTS = {
  1: '/demo-assets/kairos.jpg',
  2: '/demo-assets/aurora.png',
  4: '/demo-assets/careeros.jpg',
  5: '/demo-assets/cohors.jpg',
  14: '/demo-assets/wanderly-explorer.jpg',
};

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
  { key: 'frontend', label: 'Frontend & 3D' },
  { key: 'backend', label: 'Backend & edge' },
  { key: 'mobile_desktop', label: 'Mobile & desktop IDEs' },
  { key: 'aiml', label: 'AI / ML' },
  { key: 'devops', label: 'DevOps & mail infra' },
];

const TABS = ['systems', 'stack'];
const toolCount = SKILL_GROUPS.reduce((n, g) => n + (skills[g.key] || []).length, 0);
const isConfidential = (p) => /confidential/i.test(p.metrics || '');

const hasWebGL = () => {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
};

/* ── Detail of the focused system ─────────────────────────────────── */
function VaultHint({ opened, total }) {
  return (
    <div className="vault-hint liquid" aria-live="polite">
      <p className="act-tag" style={{ '--act': '#e8c476' }}>
        The model city <span className="text-[var(--dim)]">/ one building per system</span>
      </p>
      <p className="mt-2 text-[0.9rem] text-[var(--paper-2)]">A scale model of everything I have built. Click any building to visit it.</p>
      <p className="mt-2 text-[0.8rem] text-[var(--dim)]">
        Visited <span className="tabular-nums text-[var(--amber)]">{opened}</span> of {total}
      </p>
    </div>
  );
}

function CaseVisual({ p }) {
  const shot = SHOTS[p.id];
  if (shot) {
    return (
      <figure className="browser case-shot" style={{ '--accent': p.color }}>
        <div className="browser-bar" aria-hidden="true">
          <span className="browser-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="browser-url">{p.url?.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
        </div>
        <img src={shot} alt={`${p.title}, live site`} className="aspect-[16/10] w-full object-cover object-top" />
      </figure>
    );
  }
  return (
    <figure className="arch-sheet" style={{ '--accent': p.color }} aria-label={`${p.title} architecture`}>
      <ol>
        {(p.arch || []).map((step, i) => (
          <li key={step}>
            <span className="arch-sheet-n">{String(i + 1).padStart(2, '0')}</span>
            {step}
          </li>
        ))}
      </ol>
      <figcaption>{isConfidential(p) ? 'Architecture only. The work itself is confidential.' : 'Architecture'}</figcaption>
    </figure>
  );
}

function SystemDetail({ p, index, total, onPrev, onNext, onClose, left }) {
  return (
    <div className={`vault-detail liquid ${left ? 'vault-detail-left' : ''}`} aria-live="polite">
      <CaseVisual p={p} />
      <div className="mt-5 flex items-center justify-between gap-3">
        <p className="act-tag" style={{ '--act': p.color }}>
          No. {String(p.id).padStart(2, '0')} <span className="text-[var(--dim)]">/ {p.cat.toLowerCase()}</span>
        </p>
        <span className="text-[0.78rem] text-[var(--dim)] tabular-nums">
          {index + 1} / {total}
        </span>
      </div>
      <h2 className="mt-3 text-[1.55rem] leading-tight text-[var(--paper)]">{p.title}</h2>
      <p className="mt-1 text-[0.85rem] text-[var(--amber)]">{p.metrics}</p>
      <p className="mt-4 text-[0.92rem] leading-relaxed text-[var(--paper-2)]">{p.description}</p>
      {isConfidential(p) && (
        <p className="mt-3 text-[0.78rem] text-[var(--dim)]">Confidential work, described at the architecture level only.</p>
      )}

      {Array.isArray(p.arch) && (
        <>
          <h3 className="sub-h mt-6">Architecture</h3>
          <ol className="arch-steps mt-3" style={{ '--accent': p.color }}>
            {p.arch.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </>
      )}

      <div className="mt-5 flex flex-wrap gap-1.5">
        {p.tech.map((t) => (
          <span key={t} className="tag text-[10px]">{t}</span>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <button type="button" onClick={onClose} className="btn-ghost btn-sm">
          Whole city
        </button>
        <button type="button" onClick={onPrev} className="icon-btn liquid" aria-label="Previous building">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
        </button>
        <button type="button" onClick={onNext} className="btn-ghost btn-sm" aria-label="Next building">
          Next building
        </button>
        {p.url && (
          <a href={p.url} target="_blank" rel="noopener noreferrer" className="btn btn-sm ml-auto">
            Open live site ↗
          </a>
        )}
      </div>
    </div>
  );
}

/* ── The 3D room ──────────────────────────────────────────────────── */
function VaultRoom({ visibleIdx, selected, setSelected, onIntroDone, onHover, skipRef }) {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);

  useEffect(() => {
    const scene = createVaultScene(canvasRef.current, projects, {
      onSelect: setSelected,
      onHover,
      onIntroDone,
      reduceMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    });
    sceneRef.current = scene;
    skipRef.current = () => scene.skipIntro();
    return () => scene.dispose();
  }, [setSelected, onIntroDone, onHover, skipRef]);

  useEffect(() => {
    sceneRef.current?.select(selected);
  }, [selected]);

  useEffect(() => {
    sceneRef.current?.setFilter(visibleIdx);
  }, [visibleIdx]);

  return <canvas ref={canvasRef} className="vault-canvas" aria-hidden="true" />;
}

/* ── Fallback without WebGL: the archive as a grid ─────────────────── */
function VaultGrid({ visible }) {
  return (
    <div className="grid gap-px overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--line)] md:grid-cols-2 lg:grid-cols-3">
      {visible.map((p) => (
        <article key={p.id} className="bg-[#0a0d15] p-5">
          <span className="font-[family-name:var(--mono)] text-[0.75rem]" style={{ color: p.color }}>
            #{String(p.id).padStart(2, '0')} {p.cat}
          </span>
          <h2 className="mt-2.5 text-[1.12rem] leading-tight text-[var(--paper)]">{p.title}</h2>
          <p className="mt-2 text-[0.88rem] leading-relaxed text-[var(--paper-2)]">{p.description}</p>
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

/* Mounted fresh on every open (the dialog only renders children while open), so the door plays each visit. */
function VaultBody() {
  const [tab, setTab] = useState('systems');
  const [filter, setFilter] = useState('all');
  const [selected, setSelectedRaw] = useState(-1); // nothing opened on arrival
  const [opened, setOpened] = useState(() => new Set());
  const [hover, setHover] = useState(null);
  const setSelected = useCallback((i) => {
    setSelectedRaw(i);
    if (i >= 0) setOpened((prev) => (prev.has(i) ? prev : new Set(prev).add(i)));
  }, []);
  const onHover = useCallback((i, x, y) => setHover(i >= 0 ? { i, x, y } : null), []);
  const [webgl] = useState(hasWebGL);
  // The door opening plays once per visit to the vault; the controls arrive after it.
  const [inside, setInside] = useState(false);
  const skipRef = useRef(null);
  const onIntroDone = useCallback(() => setInside(true), []);

  const activeFilter = FILTERS.find((f) => f.id === filter) || FILTERS[0];
  const visibleIdx = useMemo(
    () => projects.map((p, i) => (activeFilter.match ? (activeFilter.match(p.cat || '') ? i : -1) : i)).filter((i) => i >= 0),
    [activeFilter]
  );
  const countFor = (f) => (f.match ? projects.filter((p) => f.match(p.cat || '')).length : projects.length);

  const move = (dir) => {
    const pos = selected < 0 ? (dir > 0 ? -1 : 0) : visibleIdx.indexOf(selected);
    const next = visibleIdx[(pos + dir + visibleIdx.length) % visibleIdx.length];
    if (next != null) setSelected(next);
  };

  const pickFilter = (id) => {
    setFilter(id);
    const f = FILTERS.find((x) => x.id === id);
    if (selected >= 0 && f.match && !f.match(projects[selected].cat || '')) setSelectedRaw(-1);
  };

  const onKeyDown = (e) => {
    if (tab !== 'systems' || e.target.closest('[role="tablist"], [role="group"]')) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      move(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      move(-1);
    }
  };

  const p = selected >= 0 ? projects[selected] : null;

  return (
    <>
      <div className="vault-shell" data-inside={inside || !webgl || undefined} onKeyDown={onKeyDown}>
        {webgl && (
          <div className={tab === 'systems' ? 'contents' : 'vault-dimmed'}>
            <VaultRoom
              visibleIdx={visibleIdx}
              selected={selected}
              setSelected={setSelected}
              onIntroDone={onIntroDone}
              onHover={onHover}
              skipRef={skipRef}
            />
          </div>
        )}
        {webgl && !inside && (
          <>
            {/* title card while the door opens, in the same voice as the acts */}
            <div className="vault-title-card" aria-hidden="true">
              <p className="act-tag" style={{ '--act': '#e8c476' }}>
                The vault <span className="text-[var(--dim)]">/ behind the story</span>
              </p>
              <p className="mt-4 font-[family-name:var(--display)] text-[clamp(2rem,1.2rem+2.6vw,3.6rem)] font-extrabold leading-[0.95] tracking-[-0.04em] text-[var(--paper)]">
                Fourteen systems,
                <br />
                kept behind one door.
              </p>
              <p className="lead mt-4 max-w-[38ch] text-[1.05rem] text-[var(--paper-2)]">
                Live products, confidential architecture, and every tool that built them.
              </p>
            </div>
            <button type="button" className="vault-skip liquid" onClick={() => skipRef.current?.()}>
              Skip to the archive
            </button>
          </>
        )}

        <header className="vault-bar liquid">
          <div className="min-w-0">
            <h1 id="vault-title" className="truncate text-[1.05rem] text-[var(--paper)]">
              The vault{' '}
              <span className="font-normal text-[var(--dim)]">
                · visited <span className="tabular-nums text-[var(--amber)]">{opened.size}</span> of {projects.length}
              </span>
            </h1>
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
              <button className="icon-btn liquid" aria-label="Close vault" data-autofocus>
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
                {p ? (
                  <SystemDetail
                    p={p}
                    index={visibleIdx.indexOf(selected)}
                    total={visibleIdx.length}
                    onPrev={() => move(-1)}
                    onNext={() => move(1)}
                    onClose={() => setSelectedRaw(-1)}
                    left={selected % 7 >= 4}
                  />
                ) : (
                  <VaultHint opened={opened.size} total={projects.length} />
                )}
                {hover && (
                  <div className="vault-hover" style={{ left: hover.x, top: hover.y }} aria-hidden="true">
                    <span className="nav-num" style={{ color: projects[hover.i].color }}>
                      {String(projects[hover.i].id).padStart(2, '0')}
                    </span>{' '}
                    {projects[hover.i].title}
                  </div>
                )}

                {/* keyboard and screen-reader route through the archive */}
                <ul className="sr-only">
                  {projects.map((proj, i) => (
                    <li key={proj.id}>
                      <button type="button" onClick={() => setSelected(i)} aria-pressed={selected === i}>
                        {proj.title}
                      </button>
                    </li>
                  ))}
                </ul>

                <div className="vault-filters">
                  <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Filter systems">
                    {FILTERS.map((f) => (
                      <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => pickFilter(f.id)} className="chip">
                        {f.label} <span className="chip-count">{countFor(f)}</span>
                      </button>
                    ))}
                  </div>
                  <p className="mt-3 text-center text-[0.75rem] text-[var(--dim)]">Click a building to visit it. ← → also work.</p>
                </div>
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
                <VaultGrid visible={visibleIdx.map((i) => projects[i])} />
              </div>
            )}
          </div>
        ) : (
          <div role="tabpanel" aria-labelledby="vault-tab-stack" className="vault-scroll">
            <div className="mx-auto max-w-6xl">
              <p className="act-tag" style={{ '--act': '#e8c476' }}>
                The tools <span className="text-[var(--dim)]">/ {toolCount} in daily use</span>
              </p>
              {SKILL_GROUPS.map((g) => (
                <section key={g.key} className="tool-group">
                  <h2 className="tool-group-title">
                    {g.label} <span>{(skills[g.key] || []).length}</span>
                  </h2>
                  <ul className="tool-grid">
                    {(skills[g.key] || []).map((s) => {
                      const icons = TOOL_ICONS[s.name] || [];
                      const [main, detail] = s.name.split(/\s*\((.+)\)\s*$/).filter(Boolean);
                      return (
                        <li key={s.name} className="tool liquid">
                          <span className="tool-logos" aria-hidden="true">
                            {icons.length ? (
                              icons.map((slug) => <img key={slug} src={`/icons/${slug}.svg`} alt="" loading="lazy" />)
                            ) : (
                              <span className="tool-mono">{main.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('')}</span>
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
    </>
  );
}

export default function SystemsVaultModal({ open, onClose }) {
  return (
    <ModalDialog open={open} onClose={onClose} labelledBy="vault-title" className="vault">
      <VaultBody />
    </ModalDialog>
  );
}
