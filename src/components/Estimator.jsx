import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import Reveal from './Reveal';
import { pricing, personalInfo } from '../data/portfolioData';

/**
 * Ballpark project estimator. Everything derives from pricing.baseINR, so
 * the whole calculator reprices from a single number. The output is stated
 * as a range with an explicit "estimate, not a quote" caveat — an exact
 * figure here would be dishonest before scoping.
 */

const fmtINR = (n) =>
  n >= 100000
    ? `₹${(n / 100000).toFixed(n / 100000 >= 10 ? 0 : 1)}L`
    : `₹${Math.round(n / 1000)}k`;

const fmtUSD = (n) => `$${Math.round(n / 100) * 100}`;

export default function Estimator() {
  const reduced = useReducedMotion();
  const [type, setType] = useState(pricing.types[0].id);
  const [scope, setScope] = useState('m');
  const [extras, setExtras] = useState([]);
  const [rush, setRush] = useState(false);

  const result = useMemo(() => {
    const t = pricing.types.find((x) => x.id === type);
    const s = pricing.scopes.find((x) => x.id === scope);
    const extraHours = pricing.extras
      .filter((e) => extras.includes(e.id))
      .reduce((n, e) => n + e.hours, 0);

    const hours = (t.hours * s.mult + extraHours) * (rush ? pricing.rush.mult : 1);
    const mid = hours * pricing.baseINR;

    return {
      hours: Math.round(hours),
      low: mid * 0.85,
      high: mid * 1.25,
      weeks: Math.max(1, Math.ceil(hours / pricing.hoursPerWeek)),
    };
  }, [type, scope, extras, rush]);

  const toggleExtra = (id) =>
    setExtras((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const chosenType = pricing.types.find((x) => x.id === type);

  const mailHref =
    `mailto:${personalInfo.email}` +
    `?subject=${encodeURIComponent(`Project enquiry — ${chosenType.label}`)}` +
    `&body=${encodeURIComponent(
      `Hi Parameswar,\n\nI used the estimator on your site:\n\n` +
        `• Type: ${chosenType.label}\n` +
        `• Scope: ${pricing.scopes.find((x) => x.id === scope).label}\n` +
        `• Add-ons: ${
          extras.length
            ? pricing.extras.filter((e) => extras.includes(e.id)).map((e) => e.label).join(', ')
            : 'none'
        }\n` +
        `• Timeline: ${rush ? 'rush' : 'standard'}\n` +
        `• Indicative range: ${fmtINR(result.low)}–${fmtINR(result.high)}\n\n` +
        `Here's what I'm building:\n\n\n— `
    )}`;

  return (
    <section id="estimate" className="relative border-t border-[var(--line)] py-20 md:py-28">
      <div className="shell">
        <Reveal>
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <p className="kicker">Estimate</p>
            <span className="mono text-[var(--dim)]">Indicative · not a quote</span>
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          <h2 className="mt-6 text-[length:var(--step-3)]">
            What would it
            <br />
            <span className="hollow-paper">cost to build?</span>
          </h2>
        </Reveal>

        <Reveal delay={0.1}>
          <p className="mt-6 max-w-[56ch] text-[var(--paper-2)]">
            Most developers make you email to find out. Here is the maths I would do
            anyway — pick roughly what you need and see a real range before we ever talk.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-x-10 gap-y-10 md:grid-cols-12">
          {/* ── controls ── */}
          <div className="md:col-span-7">
            <fieldset>
              <legend className="mono uppercase tracking-[0.16em] text-[var(--dim)]">
                01 · What are you building
              </legend>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {pricing.types.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setType(t.id)}
                    aria-pressed={type === t.id}
                    className={`card p-4 text-left ${
                      type === t.id ? 'border-[var(--amber)] bg-[var(--ink-3)]' : 'hover:border-[var(--line-2)]'
                    }`}
                  >
                    <span className="font-[family-name:var(--display)] text-[0.95rem] font-extrabold uppercase tracking-[-0.02em]">
                      {t.label}
                    </span>
                    <span className="mono mt-1.5 block leading-relaxed text-[var(--dim)]">
                      {t.note}
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="mt-9">
              <legend className="mono uppercase tracking-[0.16em] text-[var(--dim)]">
                02 · How big
              </legend>
              <div className="mt-4 grid grid-cols-3 gap-3">
                {pricing.scopes.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setScope(s.id)}
                    aria-pressed={scope === s.id}
                    className={`card p-4 text-left ${
                      scope === s.id ? 'border-[var(--cyan)] bg-[var(--ink-3)]' : 'hover:border-[var(--line-2)]'
                    }`}
                  >
                    <span className="font-[family-name:var(--display)] text-[1.05rem] font-extrabold uppercase">
                      {s.label}
                    </span>
                    <span className="mono mt-1 block text-[var(--dim)]">{s.note}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="mt-9">
              <legend className="mono uppercase tracking-[0.16em] text-[var(--dim)]">
                03 · Anything extra
              </legend>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {pricing.extras.map((e) => {
                  const on = extras.includes(e.id);
                  return (
                    <button
                      key={e.id}
                      onClick={() => toggleExtra(e.id)}
                      aria-pressed={on}
                      className={`tag transition-colors ${
                        on
                          ? 'border-[var(--magenta)] bg-[var(--magenta)] text-[#12000a]'
                          : 'hover:border-[var(--paper-2)]'
                      }`}
                    >
                      {on ? '✓ ' : '+ '}
                      {e.label}
                    </button>
                  );
                })}
                <button
                  onClick={() => setRush((v) => !v)}
                  aria-pressed={rush}
                  className={`tag transition-colors ${
                    rush
                      ? 'border-[var(--lime)] bg-[var(--lime)] text-[#0d1400]'
                      : 'hover:border-[var(--paper-2)]'
                  }`}
                >
                  {rush ? '✓ ' : '+ '}
                  {pricing.rush.label}
                </button>
              </div>
            </fieldset>
          </div>

          {/* ── readout ── */}
          <div className="md:col-span-5">
            <div className="card sticky top-24 overflow-hidden">
              <div className="border-b border-[var(--line)] px-6 py-4">
                <span className="mono uppercase tracking-[0.16em] text-[var(--amber)]">
                  Indicative range
                </span>
              </div>

              <div className="p-6">
                <motion.p
                  key={`${result.low}-${result.high}`}
                  initial={reduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28 }}
                  className="figure text-[length:var(--step-2)]"
                >
                  {fmtINR(result.low)} &ndash; {fmtINR(result.high)}
                </motion.p>
                <p className="mono mt-2 text-[var(--dim)]">
                  ≈ {fmtUSD(result.low * pricing.usdPerINR)} &ndash;{' '}
                  {fmtUSD(result.high * pricing.usdPerINR)} USD
                </p>

                <dl className="mono mt-6 space-y-2.5">
                  <div className="flex justify-between border-b border-[var(--line)] pb-2.5">
                    <dt className="text-[var(--dim)]">Estimated effort</dt>
                    <dd className="tabular-nums">{result.hours} hrs</dd>
                  </div>
                  <div className="flex justify-between border-b border-[var(--line)] pb-2.5">
                    <dt className="text-[var(--dim)]">Calendar time</dt>
                    <dd className="tabular-nums">~{result.weeks} weeks</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--dim)]">At</dt>
                    <dd className="tabular-nums">
                      {pricing.hoursPerWeek} hrs/week
                    </dd>
                  </div>
                </dl>

                <p className="mono mt-6 leading-relaxed text-[var(--dim)]">
                  Every project includes source code, a walkthrough call and deployment.
                  This is a starting point for a conversation, not a fixed quote — real
                  scoping usually moves it either way.
                </p>

                <div className="mt-6 flex flex-col gap-3">
                  <a href={mailHref} className="btn justify-center">Send this brief</a>
                  <a href="#schedule" className="btn-ghost justify-center">Talk it through</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
