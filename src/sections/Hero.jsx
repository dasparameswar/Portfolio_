import { motion, useReducedMotion } from 'framer-motion';
import { personalInfo, stats, experience } from '../data/portfolioData';
import Counter from '../components/Counter';
import Spotlights from '../components/Spotlights';
import Texture from '../components/Texture';

const TICKER =
  'FULL-STACK DEVELOPER ✦ REACT ✦ REACT NATIVE ✦ NODE.JS ✦ AI INTEGRATION ✦ ';

export default function Hero() {
  const reduced = useReducedMotion();
  const current = experience.find((e) => e.type === 'current');

  const rise = (delay) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 26 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.8, delay, ease: [0.22, 0.61, 0.36, 1] },
        };

  return (
    <header id="top" className="relative overflow-hidden pt-16">
      {/* photographic spotlights underneath, drawn beams on top of them */}
      <Texture
        src="/img/spotlights.webp"
        opacity={0.5}
        blend="screen"
        position="center 18%"
        mask="linear-gradient(180deg, #000 0%, #000 52%, transparent 92%)"
      />
      <Spotlights className="spotlit" />
      <span className="fieldlines" aria-hidden="true" />

      <div className="shell relative">
        {/* status bar */}
        <motion.div
          {...rise(0)}
          className="mono flex items-center justify-between gap-4 border-b border-[var(--line)] py-4 uppercase tracking-[0.14em] text-[var(--dim)]"
        >
          <span>{personalInfo.name}</span>
          <span className="hidden sm:inline">Hyderabad · UTC+5:30</span>
          <span className="flex items-center gap-2 text-[var(--lime)]">
            <span className="relative flex h-2 w-2">
              {!reduced && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--lime)] opacity-60" />
              )}
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--lime)]" />
            </span>
            Available
          </span>
        </motion.div>

        {/* broken-grid name block */}
        <div className="relative pb-2 pt-10 md:pt-14">
          <motion.span
            {...rise(0.5)}
            className="absolute right-[2%] top-3 z-10 rotate-[7deg] border-2 border-[var(--ink)]
                       bg-[var(--magenta)] px-4 py-2.5 font-[family-name:var(--display)]
                       text-[0.72rem] font-extrabold uppercase tracking-[0.06em] text-[#12000a]
                       md:text-[0.85rem]"
            style={{ boxShadow: '5px 5px 0 var(--cyan)' }}
          >
            Open for freelance
          </motion.span>

          <motion.h1 {...rise(0.08)} className="text-[length:var(--step-4)]">
            {personalInfo.name.split(' ')[0]}
            <span className="ml-[clamp(0px,8vw,132px)] block">
              <span className="hollow-amber">{personalInfo.name.split(' ')[1]}</span>
            </span>
          </motion.h1>
        </div>
      </div>

      {/* full-bleed kinetic ticker */}
      <div
        className="strip strip-sm k-right relative mt-7 border-y border-[var(--line)] py-1 text-[var(--dim)]"
        aria-hidden="true"
      >
        <span>{TICKER.repeat(3)}</span>
        <span>{TICKER.repeat(3)}</span>
      </div>

      <div className="shell relative">
        <div className="grid gap-x-10 gap-y-8 pb-12 pt-10 md:grid-cols-12">
          <motion.div {...rise(0.16)} className="md:col-span-7">
            <p className="max-w-[20ch] font-[family-name:var(--serif)] text-[length:var(--step-2)] leading-[1.15]">
              I build <em className="italic text-[var(--amber)]">fast</em>, AI-powered web
              and mobile products.
            </p>

            <p className="mt-6 max-w-[52ch] text-[var(--paper-2)]">
              Three years shipping production React, React Native and Node.js across
              healthcare, logistics and real-time 3D. The part of the job I chase is where
              something slow becomes fast — and where a language model stops feeling like
              a chatbot.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#work" className="btn">
                View work
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </a>
              <a href="#schedule" className="btn-ghost">Book a call</a>
              <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="btn-ghost">
                Résumé
              </a>
            </div>
          </motion.div>

          {/* rotated note card */}
          <motion.aside
            {...rise(0.24)}
            className="-rotate-[1.8deg] self-start bg-[var(--paper)] p-6 font-[family-name:var(--serif)] text-[var(--ink)] md:col-span-5"
            style={{ boxShadow: '10px 10px 0 rgba(255,61,139,.85)' }}
          >
            <b className="mb-2.5 block font-[family-name:var(--display)] text-[0.72rem] uppercase tracking-[0.16em] text-[#8a1f4d]">
              Currently
            </b>
            <p className="leading-relaxed">
              Full-Stack Developer at <strong>{current?.company}</strong> — building AI
              systems, 3D avatars and containerised pipelines. Open to part-time contract
              work alongside it.
            </p>
            <div className="mono mt-4 flex justify-between gap-3 border-t border-black/15 pt-2.5">
              <span>Hyderabad, IN</span>
              <span>10&ndash;20 hrs / week</span>
            </div>
          </motion.aside>
        </div>

        {/* stats on deliberately broken alignment */}
        <motion.dl {...rise(0.3)} className="grid grid-cols-2 gap-4 pb-16 md:grid-cols-4">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className="border-t-2 pt-4"
              style={{
                borderTopColor: [
                  'rgba(255,255,255,.16)',
                  'var(--magenta)',
                  'var(--cyan)',
                  'var(--lime)',
                ][i],
                transform: reduced
                  ? undefined
                  : `translateY(${[0, 20, -8, 14][i]}px)`,
              }}
            >
              <dd className="figure text-[length:var(--step-3)]">
                <Counter value={s.value} />
              </dd>
              <dt className="mono mt-2 uppercase tracking-[0.16em] text-[var(--dim)]">
                {s.label}
              </dt>
            </div>
          ))}
        </motion.dl>
      </div>

      {/* giant kinetic bands */}
      <div className="strip strip-xl k-left py-1" aria-hidden="true">
        <span className="hollow">PERFORMANCE&nbsp;·&nbsp;AI&nbsp;·&nbsp;3D&nbsp;·&nbsp;MOBILE&nbsp;·&nbsp;</span>
        <span className="hollow">PERFORMANCE&nbsp;·&nbsp;AI&nbsp;·&nbsp;3D&nbsp;·&nbsp;MOBILE&nbsp;·&nbsp;</span>
      </div>
      <div className="strip strip-xl k-right k-fast pb-3" aria-hidden="true">
        <span className="hollow-amber">REACT&nbsp;·&nbsp;NODE&nbsp;·&nbsp;KOTLIN&nbsp;·&nbsp;DOCKER&nbsp;·&nbsp;</span>
        <span className="hollow-amber">REACT&nbsp;·&nbsp;NODE&nbsp;·&nbsp;KOTLIN&nbsp;·&nbsp;DOCKER&nbsp;·&nbsp;</span>
      </div>
    </header>
  );
}
