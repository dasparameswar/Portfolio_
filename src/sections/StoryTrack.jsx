import { useEffect } from 'react';
import { personalInfo, stats, experience, education, certifications } from '../data/portfolioData';
import { CHAPTERS } from '../data/chapters';
import Counter from '../components/Counter';
import ProductShowcase from '../components/ProductShowcase';
import Studio from './Studio';

/** Pull the year out of a certification line so the list can read as a timeline. */
const certYear = (c) => Number((c.match(/(20\d\d)/) || [])[1] || 0);

/* Each employer's headline figure, taken verbatim from its own highlights. */
const LEDGER = [
  { match: 'CIYA', figure: '500K+', unit: 'downloads across 4 iOS and Android apps', accent: 'var(--lime)' },
  { match: 'Curamatrix', figure: '10K+', unit: 'monthly users on healthcare web apps', accent: 'var(--cyan)' },
  { match: 'Tiqo', figure: '60fps', unit: 'MediaPipe + Kotlin 3D avatar system', accent: 'var(--amber)' },
];

function ActTag({ idx }) {
  const ch = CHAPTERS[idx];
  return (
    <p className="act-tag" style={{ '--act': ch.tint }}>
      Act {ch.num} <span className="text-[var(--dim)]">/ {ch.label}</span>
    </p>
  );
}

/*
 * A clear stretch of scroll between two acts. Nothing sits on top of the world
 * here, so the camera's dive into the next act has the whole screen.
 */
function DiveGap({ to }) {
  const next = CHAPTERS[to];
  return (
    <div className="dive-gap" data-dive={to - 1} aria-hidden="true">
      <p className="dive-cue" style={{ '--act': next.tint }}>
        <span>Keep scrolling</span>
        Act {next.num} · {next.short}
      </p>
    </div>
  );
}

export default function StoryTrack({ onActChange, onOpenVault }) {
  useEffect(() => {
    const acts = Array.from(document.querySelectorAll('[data-act-idx]'));
    if (!acts.length) return;
    const syncActiveAct = () => {
      const triggerY = window.innerHeight * 0.45;
      let active = 0;
      acts.forEach((el) => {
        if (el.getBoundingClientRect().top <= triggerY) active = Number(el.getAttribute('data-act-idx'));
      });
      onActChange?.(active);
    };
    syncActiveAct();
    window.addEventListener('scroll', syncActiveAct, { passive: true });
    window.addEventListener('resize', syncActiveAct);
    return () => {
      window.removeEventListener('scroll', syncActiveAct);
      window.removeEventListener('resize', syncActiveAct);
    };
  }, [onActChange]);

  const timeline = certifications.toSorted((a, b) => certYear(a) - certYear(b));

  return (
    <div id="story-universe" className="relative z-10 overflow-x-clip">
      {/* ── ACT I · Title sequence: the name set large, straight onto the scene ── */}
      <section id="act-1" data-act-idx="0" className="shell grid min-h-[100svh] items-end pb-[9vh] pt-28">
        <div className="grid items-end gap-10 lg:grid-cols-12">
          <div data-occluder className="scrim-left lg:col-span-8">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <ActTag idx={0} />
              <span className="status-pill">
                <span className="status-dot" aria-hidden="true" />
                Open for freelance
              </span>
            </div>

            <h1 className="display-name mt-6">
              <span className="block">Parameswar</span>
              <span className="block">Das</span>
            </h1>

            <p className="lead mt-6 max-w-[34ch] text-[clamp(1.15rem,1rem+0.6vw,1.5rem)] text-[var(--paper)]">
              From a study desk in Odisha to production 3D WebGL, mobile, desktop IDE and edge AI systems.
            </p>
            <p className="mt-4 max-w-[62ch] text-[0.95rem] text-[var(--paper-2)]">{personalInfo.bio}</p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#act-2" className="btn">Start the story</a>
              <button type="button" onClick={onOpenVault} className="btn-ghost">
                Open the Control Room <kbd className="kbd">V</kbd>
              </button>
              <a href={personalInfo.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                Résumé (PDF)
              </a>
            </div>

            <dl className="stat-row mt-9">
              {stats.map((s) => (
                <div key={s.label}>
                  <dd className="figure text-[clamp(1.6rem,1.2rem+1.4vw,2.3rem)] text-[var(--paper)]">
                    <Counter value={s.value} />
                  </dd>
                  <dt className="mt-1 text-[0.8rem] text-[var(--dim)]">{s.label}</dt>
                </div>
              ))}
            </dl>
          </div>

        </div>
      </section>
      <DiveGap to={1} />

      {/* ── ACT II · Transcript: a narrow ruled panel on the right ── */}
      <section id="act-2" data-act-idx="1" className="shell flex min-h-[88svh] items-center justify-end py-12">
        <article data-occluder className="panel w-full max-w-[560px] p-7 md:p-9">
          <ActTag idx={1} />
          <h2 className="mt-5 text-[length:var(--step-3)] text-[var(--paper)]">Four years learning how systems think.</h2>

          <div className="mt-7 grid grid-cols-[auto_1fr] items-end gap-x-6 border-y border-[var(--line)] py-5">
            <p className="figure text-[clamp(3rem,2rem+3vw,4.6rem)] text-[var(--cyan)]">
              {education.cgpa.split('/')[0]}
              <span className="ml-1 align-top text-[0.32em] font-semibold tracking-normal text-[var(--dim)]">
                /{education.cgpa.split('/')[1]} CGPA
              </span>
            </p>
            <div className="pb-2 text-[0.9rem] leading-snug">
              <p className="font-semibold text-[var(--paper)]">{education.degree}</p>
              <p className="text-[var(--paper-2)]">{education.institution}</p>
              <p className="text-[var(--dim)]">{education.period}</p>
            </div>
          </div>

          <h3 className="sub-h mt-6">Coursework</h3>
          <ul className="ruled-cols mt-2">
            {education.coursework.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>

          <h3 className="sub-h mt-6">Certifications</h3>
          <ol className="timeline mt-3">
            {timeline.map((cert) => (
              <li key={cert}>
                <span className="timeline-year">{certYear(cert) || '—'}</span>
                <span>{cert}</span>
              </li>
            ))}
          </ol>
        </article>
      </section>
      <DiveGap to={2} />

      {/* ── ACT III · Ledger: three employers in order, one wide band ── */}
      <section id="act-3" data-act-idx="2" className="shell flex min-h-[100svh] flex-col justify-between gap-8 py-16">
        <header data-occluder className="scrim-left max-w-[640px]">
          <ActTag idx={2} />
          <h2 className="mt-5 text-[length:var(--step-3)] text-[var(--paper)]">
            Half a million downloads, then 60fps 3D and enterprise infra.
          </h2>
          <p className="lead mt-4 max-w-[48ch] text-[var(--paper-2)]">
            Three teams, three years, each one a step up in scale and in how deep the stack goes.
          </p>
        </header>

        <div data-occluder className="panel overflow-hidden">
          <ol className="ledger">
            {LEDGER.map((row, i) => {
              const job = experience.find((e) => e.company.includes(row.match));
              if (!job) return null;
              return (
                <li key={job.id} style={{ '--accent': row.accent }}>
                  <div className="flex items-baseline justify-between gap-3 text-[0.8rem]">
                    <span className="text-[var(--dim)]">Step {i + 1}</span>
                    <span className="ledger-period">{job.period}</span>
                  </div>
                  <h3 className="mt-3 text-[1.25rem] text-[var(--paper)]">{job.company}</h3>
                  <p className="text-[0.85rem] text-[var(--paper-2)]">{job.role}</p>
                  <p className="figure mt-5 text-[clamp(2.2rem,1.6rem+1.8vw,3.2rem)]" style={{ color: row.accent }}>
                    {row.figure}
                  </p>
                  <p className="text-[0.8rem] text-[var(--dim)]">{row.unit}</p>
                  <ul className="ledger-list mt-4">
                    {job.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ol>

          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--line)] px-6 py-4">
            <span className="mr-1 text-[0.8rem] text-[var(--dim)]">Also built</span>
            <span className="tag">Eclipse Theia + Monaco IDEs</span>
            <span className="tag">MapLibre GL + 3D PMTiles</span>
            <span className="tag">PySide6 desktop automation</span>
            <span className="tag">Stalwart 4-portal mail infra</span>
            <a href="https://career.opulentvidya.com" target="_blank" rel="noopener noreferrer" className="tag tag-link">CareerOS ↗</a>
            <a href="https://cohors.hctpl.net" target="_blank" rel="noopener noreferrer" className="tag tag-link">Cohors AI Staffing ↗</a>
            <a href="https://hgroup-profile.netlify.app/" target="_blank" rel="noopener noreferrer" className="tag tag-link">H Group Profile ↗</a>
            <button type="button" onClick={onOpenVault} className="ml-auto text-[0.85rem] text-[var(--cyan)] hover:underline">
              See all 14 systems
            </button>
          </div>
        </div>
      </section>
      <DiveGap to={3} />

      {/* ── ACT IV · The workstation: live products on the real screens, one console docked below ── */}
      <section id="act-4" data-act-idx="3" className="shell flex min-h-[100svh] flex-col justify-end pb-10 pt-24">
        <ProductShowcase>
          <ActTag idx={3} />
          <h2 className="mt-3 text-[length:var(--step-2)] text-[var(--paper)]">Shipped under my own name, running today.</h2>
        </ProductShowcase>
      </section>
      <DiveGap to={4} />

      {/* ── ACT V · Studio: contact, estimate and call in one desk ── */}
      <Studio />
    </div>
  );
}
