import { lazy, Suspense } from 'react';
import { motion as Motion, useReducedMotion } from 'framer-motion';
import { personalInfo, stats, experience } from '../data/portfolioData';
import Counter from '../components/Counter';
import Spotlights from '../components/Spotlights';

const SpatialStage = lazy(() => import('../components/SpatialStage'));

const TICKER =
  'FULL-STACK ARCHITECT ✦ 3D WEBGL & MAPLIBRE ✦ CLOUDFLARE WORKERS ✦ ELECTRON IDES ✦ DOCKER & JMAP ✦ ';

export default function Hero({ activeSystemIdx = 0, onChangeSystemIdx }) {
  const reduced = useReducedMotion();
  const current = experience.find((e) => e.type === 'current');

  const rise = (delay) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay, ease: [0.22, 0.61, 0.36, 1] },
        };

  return (
    <header id="top" className="relative overflow-hidden pt-20">
      <Spotlights className="spotlit" />
      <span className="fieldlines" aria-hidden="true" />

      <div className="shell relative">
        {/* Story Status Bar */}
        <Motion.div
          {...rise(0)}
          className="mono flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-4 uppercase tracking-[0.14em] text-[var(--dim)]"
        >
          <span>Chapter 01 · Origin &amp; Studio</span>
          <span className="hidden sm:inline">{personalInfo.location} · {personalInfo.timezone}</span>
          <span className="flex items-center gap-2 text-[var(--lime)]">
            <span className="relative flex h-2 w-2">
              {!reduced && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--lime)] opacity-60" />
              )}
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--lime)]" />
            </span>
            Open for Select Freelance
          </span>
        </Motion.div>

        {/* Story Opening: Headline + Portrait Card side-by-side */}
        <div className="grid items-center gap-10 py-10 md:grid-cols-12 md:py-12">
          <Motion.div {...rise(0.08)} className="md:col-span-7 lg:col-span-8">
            <p className="kicker">Parameswar Das</p>
            <h1 className="mt-4 text-[length:var(--step-4)] text-[var(--paper)]">
              Building
              <span className="block text-[var(--amber)]">Spatial &amp; Edge</span>
              Systems.
            </h1>

            <p className="mt-6 max-w-[54ch] text-[1.06rem] leading-relaxed text-[var(--paper-2)]">
              {personalInfo.bio}
            </p>

            {/* Primary CTAs + Real Links */}
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#live" className="btn">
                Explore Live Products
                <span aria-hidden="true">↓</span>
              </a>
              <a href="#schedule" className="btn-ghost">Book a Call</a>
              <a href={personalInfo.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                Résumé PDF ↗
              </a>
            </div>

            <div className="mono mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[var(--dim)]">
              <a href="https://kairosleadss.com" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--amber)]">
                kairosleadss.com ↗
              </a>
              <a href="https://aurora.kairosleadss.com" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--cyan)]">
                aurora.kairosleadss.com ↗
              </a>
              <a href={personalInfo.github} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--paper)]">
                github.com/dasparameswar ↗
              </a>
              <a href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--paper)]">
                LinkedIn ↗
              </a>
            </div>
          </Motion.div>

          {/* Studio Portrait Frame */}
          <Motion.aside {...rise(0.16)} className="md:col-span-5 lg:col-span-4">
            <div className="card overflow-hidden p-3">
              <div className="relative overflow-hidden rounded-xl border border-[var(--line)]">
                <img
                  src={personalInfo.photoUrl}
                  alt={`${personalInfo.name}, Full-Stack & 3D Engineer`}
                  className="w-full object-cover"
                  style={{ aspectRatio: '4 / 4.6' }}
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#07090f] via-[#07090f]/80 to-transparent p-4">
                  <p className="mono text-[var(--amber)] uppercase tracking-[0.12em]">
                    Currently · {current?.company}
                  </p>
                  <p className="mt-0.5 text-[0.88rem] text-[var(--paper)]">
                    {current?.role} · 10–20 hrs/wk freelance
                  </p>
                </div>
              </div>
            </div>
          </Motion.aside>
        </div>
      </div>

      {/* Subtle Kinetic Ribbon */}
      <div className="strip strip-sm k-right border-y border-[var(--line)] bg-white/[0.02] py-1.5 text-[var(--dim)]" aria-hidden="true">
        <span>{TICKER.repeat(3)}</span>
        <span>{TICKER.repeat(3)}</span>
      </div>

      {/* Interactive PBR 3D Hardware Studio integrated inside Chapter 01 */}
      <div className="shell relative pt-10 pb-8">
        <div id="spatial-stage">
          <Suspense
            fallback={
              <div className="grid h-[540px] place-items-center rounded-2xl border border-[var(--line)] bg-[#06080e]">
                <span className="mono uppercase tracking-[0.16em] text-[var(--dim)]">Initializing 3D Spatial Lab...</span>
              </div>
            }
          >
            <SpatialStage activeIdx={activeSystemIdx} onChangeIdx={onChangeSystemIdx} />
          </Suspense>
        </div>

        {/* Career Proof Strip */}
        <Motion.dl {...rise(0.24)} className="mt-10 grid grid-cols-2 gap-4 pb-6 md:grid-cols-4">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className="card p-5"
              style={{
                borderTopColor: ['var(--amber)', 'var(--cyan)', 'var(--lime)', 'var(--magenta)'][i],
                borderTopWidth: '2px',
              }}
            >
              <dd className="figure text-[length:var(--step-3)] text-[var(--paper)]">
                <Counter value={s.value} />
              </dd>
              <dt className="mono mt-2 uppercase tracking-[0.14em] text-[var(--dim)]">
                {s.label}
              </dt>
            </div>
          ))}
        </Motion.dl>
      </div>
    </header>
  );
}
