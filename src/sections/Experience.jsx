import Reveal from '../components/Reveal';
import Texture from '../components/Texture';
import SplitHeading from '../components/SplitHeading';
import { experience, education, certifications } from '../data/portfolioData';

const ACCENTS = ['var(--amber)', 'var(--cyan)', 'var(--magenta)'];

export default function Experience() {
  return (
    <section id="experience" className="relative overflow-hidden border-t border-[var(--line)] py-20 md:py-28">
      <Texture
        src="/img/line.webp"
        opacity={0.10}
        blend="lighten"
        position="center"
        size="cover"
        mask="linear-gradient(180deg, transparent 0%, #000 42%, transparent 100%)"
      />
      <div className="shell">
        <Reveal>
          <p className="kicker">Chapter 04 · Career Story</p>
        </Reveal>

        <Reveal delay={0.05}>
          <SplitHeading
            className="mt-6 text-[length:var(--step-3)]"
            lines={['Where I have', 'shipped.']}
          />
        </Reveal>

        <div className="mt-12">
          {experience.map((job, i) => (
            <Reveal key={job.id} delay={0.05 * i}>
              <article
                className="grid gap-x-10 gap-y-5 border-t py-9 md:grid-cols-12 md:py-11"
                style={{ borderTopColor: ACCENTS[i % ACCENTS.length] }}
              >
                <div className="md:col-span-4">
                  <p className="mono flex items-center gap-2.5 text-[var(--dim)]">
                    {job.period}
                    {job.type === 'current' && (
                      <span className="flex items-center gap-1.5 text-[var(--lime)]">
                        <span className="inline-flex h-1.5 w-1.5 rounded-full bg-[var(--lime)]" />
                        NOW
                      </span>
                    )}
                  </p>
                  <h3
                    className="mt-3 text-[length:var(--step-2)]"
                    style={{ color: ACCENTS[i % ACCENTS.length] }}
                  >
                    {job.company}
                  </h3>
                  <p className="mt-2 font-semibold text-[var(--paper)]">{job.role}</p>
                  {job.story && (
                    <p className="mt-3 text-[0.9rem] leading-relaxed text-[var(--dim)]">{job.story}</p>
                  )}
                </div>

                <ul className="md:col-span-8 md:columns-2 md:gap-x-10">
                  {job.highlights.map((h) => (
                    <li key={h} className="mb-3 flex break-inside-avoid gap-3 text-[var(--paper-2)]">
                      <span
                        aria-hidden="true"
                        className="mt-[0.62em] h-px w-3.5 shrink-0"
                        style={{ background: ACCENTS[i % ACCENTS.length] }}
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>

        {/* education + certifications */}
        <div className="mt-16 grid gap-4 md:grid-cols-2">
          <Reveal>
            <div className="card h-full p-7">
              <p className="mono uppercase tracking-[0.16em] text-[var(--amber)]">Education</p>
              <h3 className="mt-4 text-[length:var(--step-1)]">{education.degree}</h3>
              <p className="mt-2 text-[var(--paper-2)]">{education.institution}</p>
              <p className="mono mt-3 text-[var(--dim)]">{education.period}</p>
              <p className="figure mt-5 text-[length:var(--step-2)]">
                {education.cgpa}
                <span className="mono ml-2 font-normal tracking-normal text-[var(--dim)]">
                  CGPA
                </span>
              </p>
              {Array.isArray(education.coursework) && (
                <ul className="mt-5 flex flex-wrap gap-2 border-t border-[var(--line)] pt-4">
                  {education.coursework.map((course) => (
                    <li key={course} className="tag">{course}</li>
                  ))}
                </ul>
              )}
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <div className="card h-full p-7">
              <p className="mono uppercase tracking-[0.16em] text-[var(--cyan)]">
                Certifications
              </p>
              <ul className="mt-4 space-y-3">
                {certifications.map((c) => (
                  <li key={c} className="flex gap-3 text-[var(--paper-2)]">
                    <span aria-hidden="true" className="mt-[0.62em] h-px w-3 shrink-0 bg-[var(--cyan)]" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
