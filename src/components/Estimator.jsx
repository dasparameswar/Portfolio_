import { useMemo, useState } from 'react';
import { motion as Motion, useReducedMotion } from 'framer-motion';
import { pricing, personalInfo } from '../data/portfolioData';

/**
 * Ballpark project estimator. Everything derives from pricing.baseINR, so
 * the whole calculator reprices from a single number. The output is a range
 * with an explicit "estimate, not a quote" caveat: an exact figure here would
 * be dishonest before scoping.
 */

const fmtINR = (n) =>
  n >= 100000 ? `₹${(n / 100000).toFixed(n / 100000 >= 10 ? 0 : 1)}L` : `₹${Math.round(n / 1000)}k`;

const fmtUSD = (n) => `$${(Math.round(n / 100) * 100).toLocaleString('en-US')}`;

export default function Estimator({ onBookCall }) {
  const reduced = useReducedMotion();
  const [type, setType] = useState(pricing.types[0].id);
  const [scope, setScope] = useState('m');
  const [extras, setExtras] = useState([]);
  const [rush, setRush] = useState(false);

  const result = useMemo(() => {
    const t = pricing.types.find((x) => x.id === type);
    const s = pricing.scopes.find((x) => x.id === scope);
    const extraHours = pricing.extras.filter((e) => extras.includes(e.id)).reduce((n, e) => n + e.hours, 0);
    const hours = (t.hours * s.mult + extraHours) * (rush ? pricing.rush.mult : 1);
    const mid = hours * pricing.baseINR;
    return {
      hours: Math.round(hours),
      low: mid * 0.85,
      high: mid * 1.25,
      weeks: Math.max(1, Math.ceil(hours / pricing.hoursPerWeek)),
    };
  }, [type, scope, extras, rush]);

  const toggleExtra = (id) => setExtras((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const chosenType = pricing.types.find((x) => x.id === type);

  const mailHref =
    `mailto:${personalInfo.email}` +
    `?subject=${encodeURIComponent(`Project enquiry — ${chosenType.label}`)}` +
    `&body=${encodeURIComponent(
      `Hi Parameswar,\n\nI used the estimator on your site:\n\n` +
        `• Type: ${chosenType.label}\n` +
        `• Scope: ${pricing.scopes.find((x) => x.id === scope).label}\n` +
        `• Add-ons: ${
          extras.length ? pricing.extras.filter((e) => extras.includes(e.id)).map((e) => e.label).join(', ') : 'none'
        }\n` +
        `• Timeline: ${rush ? 'rush' : 'standard'}\n` +
        `• Indicative range: ${fmtINR(result.low)}–${fmtINR(result.high)}\n\n` +
        `Here's what I'm building:\n\n\n— `
    )}`;

  return (
    <div className="grid gap-7 xl:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="space-y-6">
        <fieldset>
          <legend className="step-legend">
            <span className="step-num">1</span> What are you building?
          </legend>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {pricing.types.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setType(t.id)}
                aria-pressed={type === t.id}
                className="opt"
              >
                <span className="block font-semibold text-[var(--paper)]">{t.label}</span>
                <span className="mt-0.5 block text-[0.78rem] leading-snug text-[var(--dim)]">{t.note}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="step-legend">
            <span className="step-num">2</span> How big?
          </legend>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {pricing.scopes.map((s) => (
              <button key={s.id} type="button" onClick={() => setScope(s.id)} aria-pressed={scope === s.id} className="opt">
                <span className="block font-semibold text-[var(--paper)]">{s.label}</span>
                <span className="mt-0.5 block text-[0.78rem] text-[var(--dim)]">{s.note}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="step-legend">
            <span className="step-num">3</span> Anything extra?
          </legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {pricing.extras.map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => toggleExtra(e.id)}
                aria-pressed={extras.includes(e.id)}
                className="chip"
              >
                {extras.includes(e.id) ? '✓' : '+'} {e.label}
              </button>
            ))}
            <button type="button" onClick={() => setRush((v) => !v)} aria-pressed={rush} className="chip chip-rush">
              {rush ? '✓' : '+'} {pricing.rush.label}
            </button>
          </div>
        </fieldset>
      </div>

      <div className="readout" aria-live="polite">
        <p className="text-[0.8rem] text-[var(--dim)]">Indicative range, not a quote</p>
        <Motion.p
          key={`${result.low}-${result.high}`}
          initial={reduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="figure mt-2 whitespace-nowrap text-[clamp(1.6rem,1.2rem+0.9vw,2.05rem)] text-[var(--amber)]"
        >
          {fmtINR(result.low)} – {fmtINR(result.high)}
        </Motion.p>
        <p className="mt-1 text-[0.85rem] text-[var(--paper-2)]">
          about {fmtUSD(result.low * pricing.usdPerINR)} – {fmtUSD(result.high * pricing.usdPerINR)} USD
        </p>

        <dl className="kv mt-5">
          <div>
            <dt>Effort</dt>
            <dd className="tabular-nums">{result.hours} hrs</dd>
          </div>
          <div>
            <dt>Calendar time</dt>
            <dd className="tabular-nums">~{result.weeks} weeks</dd>
          </div>
          <div>
            <dt>Pace</dt>
            <dd className="tabular-nums">{pricing.hoursPerWeek} hrs/week</dd>
          </div>
        </dl>

        <p className="mt-4 text-[0.78rem] leading-relaxed text-[var(--dim)]">
          Includes source code, a walkthrough call and deployment. Real scoping usually moves it either way.
        </p>

        <div className="mt-5 flex flex-col gap-2">
          <a href={mailHref} className="btn justify-center">Email this brief</a>
          <button type="button" onClick={onBookCall} className="btn-ghost justify-center">
            Discuss it on a call
          </button>
        </div>
      </div>
    </div>
  );
}
