import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { projects, skills } from '../data/portfolioData';
import ModalDialog from './ModalDialog';
import { handleTabKeys } from './tabKeys';
import { createVaultScene, PAGE_PROJECTS } from './vault/ControlRoom';
import TOOL_ICONS from '../data/toolIcons.json';

const TOOL_TOKENS = {
  'Cloudflare Workers & D1': ['cloudflare', 'd1'],
  'Three.js / WebGL': ['three.js', 'webgl'],
  'Vector DBs (Pinecone, Chroma)': ['vector db', 'pinecone', 'chroma'],
  'OpenAI / Gemini APIs': ['chatgpt', 'llm', 'ai'],
  'RAG & Vector Pipelines': ['vector', 'rag'],
  'REST / JMAP / MQTT': ['mqtt', 'jmap', 'api'],
  'Stalwart Mail (SMTP/IMAP/JMAP)': ['stalwart'],
  'Eclipse Theia / Monaco': ['theia', 'monaco'],
  'MediaPipe (60fps Vision)': ['mediapipe'],
  'Embedded Git (dugite)': ['dugite', 'git'],
  'React Native (Expo)': ['react native'],
  'Python (PySide6)': ['python', 'pyside6'],
  'Docker & Compose': ['docker'],
  'GitHub Actions CI/CD': ['github actions'],
  'nginx / Caddy': ['nginx', 'caddy'],
  'Prisma & PostgreSQL': ['prisma', 'postgres'],
  'SQLite / op-sqlite': ['sqlite'],
  'Lerna / pnpm Monorepos': ['lerna', 'pnpm'],
  'Linux / PM2': ['pm2'],
  'Kotlin (Android)': ['kotlin'],
  'Electron (vite / builder)': ['electron'],
  'JavaScript (ES6+)': ['javascript', 'react', 'node'],
};

function findMatchingSystems(toolName) {
  const tokens =
    TOOL_TOKENS[toolName] ||
    toolName
      .toLowerCase()
      .replace(/\(.*\)/, '')
      .split(/[/&,]+/)
      .map((t) => t.trim())
      .filter((t) => t.length > 1);
  return projects
    .map((proj, idx) => ({ proj, idx }))
    .filter(({ proj }) => {
      const hay = `${proj.title} ${proj.description} ${(proj.tech || []).join(' ')} ${(proj.highlights || []).join(' ')}`.toLowerCase();
      return tokens.some((tok) => hay.includes(tok));
    });
}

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

/* Which bank of the wall a project belongs to, shown as a small label. */
const BANKS = { live: 'Live & SaaS', classified: 'Signal locked', mobile3d: 'Mobile & 3D', infra: 'Infrastructure' };

/* Sites that allow being opened inside another page. The rest send a header that forbids it. */
const EMBEDDABLE = ['career.opulentvidya.com', 'aidecorauto.netlify.app'];
const canEmbed = (url) => {
  try {
    return EMBEDDABLE.includes(new URL(url).hostname);
  } catch {
    return false;
  }
};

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

function ControlRoomCanvas({ selected, slide, inside, onReady, onScreenClick }) {
  const canvasRef = useRef(null);
  const ctrlRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctrl = createVaultScene(canvas, projects, { onIntroDone: onReady, onScreenClick, reduceMotion });
    ctrlRef.current = ctrl;
    ctrl.selectProject(selected, slide);
    ctrl.setInside(inside);
    return () => {
      ctrlRef.current = null;
      ctrl.dispose();
    };
    // Mounted fresh each time the modal opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    ctrlRef.current?.selectProject(selected, slide);
  }, [selected, slide]);

  // Opening a project's brief flies the camera up to its set; closing it flies back out.
  useEffect(() => {
    ctrlRef.current?.setInside(inside);
  }, [inside]);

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

function VaultBody({ initialProject = 0, onToggleXray }) {
  const safeInit = initialProject >= 0 && initialProject < projects.length ? initialProject : 0;
  const [tab, setTab] = useState('systems');
  const [filter, setFilter] = useState('all');
  const [stackLayer, setStackLayer] = useState('all');
  const [selected, setSelectedRaw] = useState(safeInit);
  const [slide, setSlide] = useState(0);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [opened, setOpened] = useState(() => new Set([safeInit]));
  const [webgl] = useState(hasWebGL);
  const [inside, setInside] = useState(false);
  const [embed, setEmbed] = useState(null);
  const onIntroDone = useCallback(() => setInside(true), []);

  const setSelected = useCallback((i) => {
    setSelectedRaw(i);
    setSlide(0);
    setOpened((prev) => (prev.has(i) ? prev : new Set(prev).add(i)));
  }, []);

  // Clicking a set picks that project and steps inside it; clicking again while inside steps back out.
  const handleScreenClick = useCallback(
    (idx) => {
      if (idx == null) {
        setDetailsOpen(false);
        return;
      }
      setSelected(idx);
      setDetailsOpen(true);
    },
    [setSelected]
  );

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
    if (e.key.toLowerCase() === 'd' && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      onToggleXray?.();
      return;
    }
    if (tab !== 'systems' || e.target.closest('[role="tablist"], [role="group"], input')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      move(1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      move(-1);
    }
  };

  const p = projects[selected] || projects[0];
  const bank = BANKS[p.room] || BANKS.live;
  const links = p.links || (p.url ? [{ label: p.url.replace(/^https?:\/\//, '').replace(/\/$/, ''), url: p.url }] : []);
  const totalSlides = p.shots?.length || 1;
  const pct = Math.round((opened.size / projects.length) * 100);
  // the set is showing the product's real page (first screen only), which can be scrolled from inside
  const livePage = Boolean(PAGE_PROJECTS[p.id]) && slide === 0;

  // Auto-advance multi-screen projects (e.g. Wanderly / AI Decor / Amore) when browsing Systems
  useEffect(() => {
    if (tab !== 'systems' || totalSlides <= 1 || detailsOpen || !inside) return undefined;
    const id = setInterval(() => setSlide((s) => (s + 1) % totalSlides), 5200);
    return () => clearInterval(id);
  }, [tab, totalSlides, detailsOpen, inside]);

  const jumpFromTool = (idx) => {
    setFilter('all');
    setSelected(idx);
    setTab('systems');
  };

  return (
    <div className="vault-shell" data-inside={inside || !webgl || undefined} data-brief={(detailsOpen && tab === 'systems') || undefined} onKeyDown={onKeyDown}>
      <div className="vault-top-scrim" aria-hidden="true" />

      {webgl && (
        <div className={tab === 'systems' ? 'contents' : 'vault-dimmed'}>
          <ControlRoomCanvas selected={selected} slide={slide} inside={detailsOpen} onReady={onIntroDone} onScreenClick={handleScreenClick} />
        </div>
      )}

      {webgl && !inside && (
        <div className="vault-title-card" aria-hidden="true">
          <p className="act-tag" style={{ '--act': '#e8c476' }}>
            The Control Room <span className="text-[var(--dim)]">/ behind the story</span>
          </p>
          <p className="mt-4 font-[family-name:var(--display)] text-[clamp(2rem,1.2rem+2.6vw,3.6rem)] font-extrabold leading-[0.95] tracking-[-0.04em] text-[var(--paper)]">
            Fourteen systems,
            <br />
            one wall of screens.
          </p>
          <p className="lead mt-4 max-w-[40ch] text-[1.05rem] text-[var(--paper-2)]">
            Every set is one project. Live products play on the glass; confidential work shows its architecture only.
          </p>
        </div>
      )}

      <header className="vault-bar">
        <div className="flex min-w-0 items-center gap-3.5">
          <h1 id="vault-title" className="truncate text-[0.98rem] font-extrabold tracking-tight text-[var(--paper)]">
            The Control Room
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
            {bank}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div role="tablist" aria-label="Control Room sections" className="seg">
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
            <button className="icon-btn vault-close-btn" aria-label="Close the Control Room" data-autofocus>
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
              {/* Left 14-item directory: one row per set on the wall */}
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

              {/* Inside a set: a slim brief on the left, the screen itself clear on the right */}
              {detailsOpen && (
                <>
                  <div className="vault-brief-scrim" aria-hidden="true" />
                  <section className="vault-brief" aria-label={`${p.title} brief`}>
                    <p className="vault-brief-eyebrow" style={{ color: p.color }}>
                      Channel {String(p.id).padStart(2, '0')} · {p.cat} · {p.metrics}
                    </p>
                    <h2 className="vault-brief-title">{p.title}</h2>
                    <p className="vault-brief-lead">{p.description}</p>
                    <p className="vault-brief-shift">
                      <span>{p.from}</span> → <span style={{ color: p.color }}>{p.to}</span>
                    </p>

                    {p.highlights?.length ? (
                      <ul className="vault-brief-points" style={{ '--accent': p.color }}>
                        {p.highlights.map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>
                    ) : null}

                    <ul className="vault-brief-tech">
                      {(p.tech || []).map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                    <p className="vault-brief-arch">{(p.arch || []).join('  →  ')}</p>

                    <p className="vault-brief-note">
                      {isConfidential(p)
                        ? 'Confidential work. The architecture is shown, the product is not.'
                        : livePage
                          ? 'That is the real page on the set. Scroll over it to read on.'
                          : null}
                    </p>

                    {links.length > 0 && (
                      <div className="vault-brief-row">
                        {links.map((lnk) =>
                          canEmbed(lnk.url) ? (
                            <button key={lnk.url} type="button" className="vault-live-pill" onClick={() => setEmbed(lnk)}>
                              Use {lnk.label} here
                            </button>
                          ) : (
                            <a key={lnk.url} href={lnk.url} target="_blank" rel="noopener noreferrer" className="vault-live-pill">
                              {lnk.label} ↗
                            </a>
                          )
                        )}
                      </div>
                    )}

                    <div className="vault-brief-row">
                      <button type="button" onClick={() => move(-1)} className="vault-action-pill">
                        ← Previous
                      </button>
                      <button type="button" onClick={() => move(1)} className="vault-action-pill">
                        Next →
                      </button>
                      <button type="button" onClick={() => setDetailsOpen(false)} className="vault-action-pill">
                        Back to the room
                      </button>
                    </div>
                  </section>
                </>
              )}

              {/* The live product itself, for the sites that allow being opened inside another page */}
              {embed && (
                <div className="vault-embed">
                  <div className="vault-embed-bar">
                    <span>{embed.label} · the live product, running here</span>
                    <button type="button" className="vault-action-pill" onClick={() => setEmbed(null)}>
                      Close
                    </button>
                  </div>
                  <iframe src={embed.url} title={`${embed.label}, live`} />
                </div>
              )}

              {/* Bottom console: the selected set's project */}
              <footer className="vault-exhibit-bar" aria-live="polite">
                <div className="min-w-[15rem] flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-[family-name:var(--mono)] text-[0.72rem] font-bold" style={{ color: p.color }}>
                      #{String(p.id).padStart(2, '0')} · {p.cat}
                    </span>
                    <span className="font-[family-name:var(--mono)] text-[0.68rem] text-[var(--dim)]">· {p.metrics}</span>
                    <span className="hidden font-[family-name:var(--mono)] text-[0.68rem] text-[var(--cyan)] md:inline">
                      · {bank}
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
                      title="Cycle this set through the project's other screens"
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
                    {detailsOpen ? 'Step back out' : isConfidential(p) ? 'Step inside · why confidential' : 'Step inside · details'}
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
                      <li key={s.name}>
                        {(() => {
                          const matches = findMatchingSystems(s.name);
                          const clickable = matches.length > 0;
                          const body = (
                            <>
                              {clickable && (
                                <span className="tool-match-pill">
                                  {matches.length} {matches.length === 1 ? 'system' : 'systems'} ↗
                                </span>
                              )}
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
                            </>
                          );
                          return clickable ? (
                            <button
                              type="button"
                              onClick={() => jumpFromTool(matches[0].idx)}
                              className="tool liquid w-full cursor-pointer text-center"
                              title={`${s.context || s.name} — click to inspect ${matches[0].proj.title} in 3D`}
                            >
                              {body}
                            </button>
                          ) : (
                            <div className="tool liquid" title={s.context || s.name}>
                              {body}
                            </div>
                          );
                        })()}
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

export default function SystemsVaultModal({ open, onClose, initialProject = 0, onToggleXray }) {
  return (
    <ModalDialog open={open} onClose={onClose} labelledBy="vault-title" className="vault">
      <VaultBody key={open ? `open-${initialProject}` : 'closed'} initialProject={initialProject} onToggleXray={onToggleXray} />
    </ModalDialog>
  );
}
