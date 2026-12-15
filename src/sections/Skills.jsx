import Reveal from '../components/Reveal';
import Texture from '../components/Texture';
import SplitHeading from '../components/SplitHeading';
import { skills } from '../data/portfolioData';

const GROUPS = [
  { key: 'frontend', label: 'Frontend & 3D', note: 'WebGL, geospatial & UI performance', accent: 'var(--amber)' },
  { key: 'backend', label: 'Backend & Edge', note: 'APIs, Cloudflare Workers, data & retrieval', accent: 'var(--magenta)' },
  { key: 'mobile_desktop', label: 'Mobile & Desktop IDEs', note: 'React Native, Electron, Eclipse Theia & Kotlin', accent: 'var(--cyan)' },
  { key: 'aiml', label: 'AI / ML', note: 'Model routing, RAG & vision pipelines', accent: 'var(--lime)' },
  { key: 'devops', label: 'DevOps & Infra', note: 'Docker, CI/CD, mail servers & monorepos', accent: 'var(--amber)' },
];

export default function Skills() {
  const total = Object.values(skills).reduce((n, arr) => n + arr.length, 0);

  return (
    <section id="skills" className="relative overflow-hidden border-t border-[var(--line)] py-20 md:py-28">
      <Texture
        src="/img/wash.webp"
        opacity={0.14}
        blend="screen"
        position="left center"
        size="90% auto"
        blur={22}
        saturate={1.3}
        mask="radial-gradient(100% 80% at 0% 50%, #000 0%, transparent 70%)"
      />
      <div className="shell">
        <Reveal>
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <p className="kicker">Chapter 05 · Engineering Stack</p>
            <span className="mono tabular-nums text-[var(--dim)]">{total} tools</span>
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          <SplitHeading
            className="mt-6 text-[length:var(--step-3)]"
            lines={['What I', 'work with.']}
          />
        </Reveal>

        <Reveal delay={0.1}>
          <p className="mt-6 max-w-[54ch] text-[var(--paper-2)]">
            Listed without percentage bars, because &ldquo;React 95%&rdquo; means nothing.
            Ask me about any of these and I&rsquo;ll tell you honestly how deep I go.
          </p>
        </Reveal>

        <div className="mt-12">
          {GROUPS.map((group, i) => (
            <Reveal key={group.key} delay={0.05 * i}>
              <div
                className="grid gap-x-10 gap-y-4 border-t py-8 md:grid-cols-12"
                style={{ borderTopColor: group.accent }}
              >
                <div className="md:col-span-4">
                  <h3 className="text-[length:var(--step-1)]" style={{ color: group.accent }}>
                    {group.label}
                  </h3>
                  <p className="mono mt-2 text-[var(--dim)]">{group.note}</p>
                </div>

                <ul className="flex flex-wrap gap-2 self-start md:col-span-8">
                  {(skills[group.key] || []).map((s) => (
                    <li key={s.name} className="tag">{s.name}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
