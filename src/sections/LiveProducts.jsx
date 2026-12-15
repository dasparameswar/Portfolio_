import Reveal from '../components/Reveal';
import SplitHeading from '../components/SplitHeading';
import { liveProducts } from '../data/portfolioData';

export default function LiveProducts() {
  return (
    <section id="live" className="relative overflow-hidden border-t border-[var(--line)] py-20 md:py-24">
      <div className="shell">
        <Reveal>
          <p className="kicker">Chapter 02 · Live Personal Builds</p>
        </Reveal>

        <Reveal delay={0.05}>
          <SplitHeading
            className="mt-5 text-[length:var(--step-3)]"
            lines={['Shipped under', 'my own name.']}
          />
        </Reveal>

        <Reveal delay={0.1}>
          <p className="mt-5 max-w-[58ch] text-[var(--paper-2)]">
            Beyond private enterprise codebases, these are my personal production platforms and tools running live on edge infrastructure today.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {liveProducts.map((item, i) => (
            <Reveal key={item.id} delay={0.05 * i} className="flex">
              <article className="card flex flex-1 flex-col justify-between p-6 hover:-translate-y-1 hover:border-[var(--line-2)]">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="mono uppercase tracking-[0.12em]" style={{ color: item.accent }}>
                      {item.role}
                    </span>
                    <span className="h-2 w-2 rounded-full" style={{ background: item.accent }} />
                  </div>
                  <h3 className="mt-3 text-[length:var(--step-1)] text-[var(--paper)]">{item.name}</h3>
                  <p className="mt-3 text-[0.95rem] text-[var(--paper-2)]">{item.summary}</p>
                </div>

                <div className="mt-5">
                  <div className="flex flex-wrap gap-2">
                    {item.tech.map((t) => (
                      <span key={t} className="tag">{t}</span>
                    ))}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2.5 border-t border-[var(--line)] pt-4">
                    {item.links.map((lnk) => (
                      <a
                        key={lnk.url + lnk.label}
                        href={lnk.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mono inline-flex items-center gap-1.5 rounded-lg border border-[var(--line-2)] bg-white/[0.04] px-3 py-1.5 text-[var(--paper)] transition-colors hover:border-[var(--cyan)] hover:text-[var(--cyan)]"
                      >
                        <span>{lnk.label}</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    ))}
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
