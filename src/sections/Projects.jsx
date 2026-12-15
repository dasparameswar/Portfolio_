import { useState } from 'react';
import Reveal from '../components/Reveal';
import Texture from '../components/Texture';
import SplitHeading from '../components/SplitHeading';
import ProjectArt from '../components/ProjectArt';
import { projects } from '../data/portfolioData';

const ACCENTS = ['--amber', '--magenta', '--cyan', '--lime', '--amber', '--cyan'];
const SPANS = [
  'lg:col-span-4', 'lg:col-span-2', 'lg:col-span-2',
  'lg:col-span-3', 'lg:col-span-3', 'lg:col-span-6',
];

const FILTERS = [
  { id: 'all', label: 'All (14)' },
  { id: 'live', label: 'Live & Edge AI', match: (c) => /LIVE|EDGE/i.test(c) },
  { id: '3d', label: '3D & Geo', match: (c) => /3D|VISION|GEO/i.test(c) },
  { id: 'desktop', label: 'Desktop & IDE', match: (c) => /DESKTOP|IDE/i.test(c) },
  { id: 'saas', label: 'SaaS & AI', match: (c) => /SAAS|AI|DATA/i.test(c) },
  { id: 'infra', label: 'Infra & DevOps', match: (c) => /INFRA/i.test(c) },
  { id: 'web', label: 'Mobile & Web', match: (c) => /MOBILE|WEB/i.test(c) },
];

function Work({ project, index, isActiveIn3D, onFocusIn3D }) {
  const [openArch, setOpenArch] = useState(false);
  const accent = `var(${ACCENTS[index % ACCENTS.length]})`;

  return (
    <article
      className={`card group flex flex-1 flex-col overflow-hidden p-6 hover:-translate-y-1.5 ${
        isActiveIn3D ? 'border-[var(--cyan)]' : ''
      }`}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = accent; }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = ''; }}
    >
      <div className="flex items-start justify-between gap-4">
        <span className="mono tabular-nums text-[var(--dim)]">
          {String(project.id).padStart(2, '0')} · {project.cat}
        </span>
        <ProjectArt
          title={project.title}
          className="h-16 w-24 shrink-0 text-[var(--dim)] opacity-70 transition-all duration-500 group-hover:opacity-100"
        />
      </div>

      <h3 className="mt-4 text-[length:var(--step-1)]">{project.title}</h3>

      <p className="mono mt-3" style={{ color: accent }}>
        {project.metrics}
      </p>

      <p className="mt-3 flex-1 text-[0.94rem] text-[var(--paper-2)]">
        {project.description}
      </p>

      {openArch && Array.isArray(project.arch) && (
        <div className="mono mt-4 border-t border-[var(--line)] pt-3 text-[0.76rem] text-[var(--cyan)]">
          {project.arch.join(' → ')}
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <ul className="flex flex-wrap gap-2">
          {project.tech.map((t) => (
            <li key={t} className="tag">{t}</li>
          ))}
        </ul>
        {Array.isArray(project.arch) && (
          <div className="flex items-center gap-3">
            {project.url && (
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mono text-[0.72rem] uppercase tracking-[0.1em] text-[var(--lime)] hover:underline"
              >
                Live ↗
              </a>
            )}
            <button
              type="button"
              onClick={() => onFocusIn3D?.()}
              className="mono text-[0.72rem] uppercase tracking-[0.1em] text-[var(--amber)] hover:underline"
            >
              View Story ↑
            </button>
            <button
              type="button"
              onClick={() => setOpenArch((v) => !v)}
              className="mono text-[0.72rem] uppercase tracking-[0.1em] text-[var(--dim)] hover:text-[var(--cyan)]"
            >
              {openArch ? 'Hide flow' : 'Arch flow'}
            </button>
          </div>
        )}
      </div>

      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100"
        style={{ background: accent }}
      />
    </article>
  );
}

export default function Projects({ activeSystemIdx = 0, onFocusIn3D }) {
  const [filter, setFilter] = useState('all');
  const activeFilter = FILTERS.find((f) => f.id === filter) || FILTERS[0];
  const visible = activeFilter.match ? projects.filter((p) => activeFilter.match(p.cat || '')) : projects;

  return (
    <section id="work" className="relative overflow-hidden py-20 md:py-28">
      <Texture
        src="/img/geo.webp"
        opacity={0.16}
        blend="lighten"
        position="right top"
        size="120% auto"
        mask="radial-gradient(120% 90% at 100% 0%, #000 0%, transparent 72%)"
      />
      <div className="shell">
        <Reveal>
          <p className="kicker">Chapter 03 · All 14 Systems</p>
        </Reveal>

        <Reveal delay={0.05}>
          <SplitHeading
            className="mt-6 text-[length:var(--step-3)]"
            lines={['Things I have', 'built and shipped.']}
          />
        </Reveal>

        <Reveal delay={0.1}>
          <p className="mt-6 max-w-[56ch] text-[var(--paper-2)]">
            Most of this was built inside company codebases, so the source is private.
            Happy to walk through the architecture and the trade-offs of any of them
            on a call.
          </p>
        </Reveal>

        <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Filter projects">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`mono border px-3.5 py-1.5 uppercase tracking-[0.12em] transition-colors ${
                filter === f.id
                  ? 'border-[var(--amber)] bg-[var(--amber)] font-bold text-[var(--ink)]'
                  : 'border-[var(--line)] text-[var(--dim)] hover:border-[var(--line-2)] hover:text-[var(--paper)]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-6 lg:grid-cols-6">
          {visible.map((project, i) => {
            const origIdx = projects.findIndex((p) => p.id === project.id);
            return (
              <Reveal key={project.id} delay={Math.min(0.04 * i, 0.2)} className={`flex ${SPANS[i % SPANS.length]} md:col-span-3`}>
                <Work
                  project={project}
                  index={i}
                  isActiveIn3D={origIdx === activeSystemIdx}
                  onFocusIn3D={() => onFocusIn3D?.(origIdx)}
                />
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
