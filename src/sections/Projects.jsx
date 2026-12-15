import Reveal from '../components/Reveal';
import Texture from '../components/Texture';
import SplitHeading from '../components/SplitHeading';
import ProjectArt from '../components/ProjectArt';
import { projects } from '../data/portfolioData';

const ACCENTS = ['--amber', '--magenta', '--cyan', '--lime', '--amber', '--cyan'];
// deliberately uneven spans — the grid is meant to look broken, not tidy
const SPANS = [
  'lg:col-span-4', 'lg:col-span-2', 'lg:col-span-2',
  'lg:col-span-3', 'lg:col-span-3', 'lg:col-span-6',
];

function Work({ project, index }) {
  const accent = `var(${ACCENTS[index % ACCENTS.length]})`;

  return (
    <article
      className="card group flex flex-1 flex-col overflow-hidden p-6 hover:-translate-y-1.5"
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = accent; }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = ''; }}
    >
      <div className="flex items-start justify-between gap-4">
        <span className="mono tabular-nums text-[var(--dim)]">
          {String(index + 1).padStart(2, '0')}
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

      <ul className="mt-5 flex flex-wrap gap-2">
        {project.tech.map((t) => (
          <li key={t} className="tag">{t}</li>
        ))}
      </ul>

      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100"
        style={{ background: accent }}
      />
    </article>
  );
}

export default function Projects() {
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
          <p className="kicker">Selected work</p>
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

        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-6 lg:grid-cols-6">
          {projects.map((project, i) => (
            <Reveal key={project.id} delay={Math.min(0.05 * i, 0.25)} className={`flex ${SPANS[i % SPANS.length]} md:col-span-3`}>
              <Work project={project} index={i} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
