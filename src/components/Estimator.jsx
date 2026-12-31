import { useState } from 'react';
import { person, pricing } from '../data/profile';

/*
 * A rough price, with the sum behind it. All figures come from `pricing` in profile.js, so one
 * number there reprices everything. It gives a range and says so: an exact figure before the
 * work has been talked through would be made up.
 */
const { types, scopes, extras, rush, baseINR, usdPerINR, hoursPerWeek } = pricing;
const LOW = 0.85;
const HIGH = 1.25;

const inr = (n) => `₹${(Math.round(n / 1000) * 1000).toLocaleString('en-IN')}`;
const usd = (n) => `$${(Math.round(n / 100) * 100).toLocaleString('en-US')}`;

function Pick({ type, name, label, note, ...rest }) {
  return (
    <label className="pick">
      <input type={type} name={name} {...rest} />
      <span>
        <b>{label}</b>
        {note && <span>{note}</span>}
      </span>
    </label>
  );
}

export default function Estimator({ onTalk }) {
  const [type, setType] = useState(types[0]);
  const [scope, setScope] = useState(scopes[1]);
  const [added, setAdded] = useState([]);
  const [hurry, setHurry] = useState(false);

  const chosen = extras.filter((e) => added.includes(e.id));
  const core = type.hours * scope.mult;
  const hours = Math.round((core + chosen.reduce((sum, e) => sum + e.hours, 0)) * (hurry ? rush.mult : 1));
  const weeks = Math.max(1, Math.ceil(hours / hoursPerWeek));
  const [low, high] = [hours * baseINR * LOW, hours * baseINR * HIGH];

  const working = [
    `${type.label}, ${scope.label.toLowerCase()}: ${Math.round(core)} hours`,
    ...chosen.map((e) => `${e.label}: ${e.hours} more`),
    ...(hurry ? [`In a hurry: ${Math.round((rush.mult - 1) * 100)}% on top`] : []),
    `Together: ${hours} hours, or about ${weeks} ${weeks === 1 ? 'week' : 'weeks'} at ${hoursPerWeek} hours a week`,
  ];

  const mail =
    `mailto:${person.email}?subject=${encodeURIComponent(`A project: ${type.label.toLowerCase()}`)}` +
    `&body=${encodeURIComponent(
      `Hi Parameswar,\n\nI used the price estimate on your site.\n\n${working.join('\n')}\n` +
        `Rough price: ${inr(low)} to ${inr(high)} (${usd(low * usdPerINR)} to ${usd(high * usdPerINR)})\n\n` +
        'What I’m building:\n\n'
    )}`;

  const toggle = (id) => setAdded((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]));

  return (
    <div className="tool">
      <div className="tool-ask">
        <fieldset>
          <legend>What are you building?</legend>
          <div className="picks">
            {types.map((t) => (
              <Pick key={t.id} type="radio" name="type" label={t.label} note={t.note} checked={type === t} onChange={() => setType(t)} />
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>How big is it?</legend>
          <div className="picks">
            {scopes.map((s) => (
              <Pick key={s.id} type="radio" name="scope" label={s.label} note={s.note} checked={scope === s} onChange={() => setScope(s)} />
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Anything else?</legend>
          <div className="picks">
            {extras.map((e) => (
              <Pick key={e.id} type="checkbox" name="extra" label={e.label} checked={added.includes(e.id)} onChange={() => toggle(e.id)} />
            ))}
            <Pick type="checkbox" name="rush" label={rush.label} checked={hurry} onChange={() => setHurry(!hurry)} />
          </div>
        </fieldset>
      </div>

      <div className="tool-answer">
        <output aria-live="polite">
          <span className="tool-figure">
            {inr(low)} to {inr(high)}
          </span>
          <span>
            About {usd(low * usdPerINR)} to {usd(high * usdPerINR)}. A rough price, not a quote.
          </span>
        </output>
        <ul className="working">
          {working.map((line) => (
            <li key={line}>{line}</li>
          ))}
          <li>The range runs from 15% under to 25% over, because plans change.</li>
        </ul>
        <p>It covers the source code, putting it live and a call to walk you through it.</p>
        <p className="tool-next">
          <a className="pill" href={mail}>
            Email me this
          </a>
          <button type="button" className="plain" onClick={onTalk}>
            Talk it over first
          </button>
        </p>
      </div>
    </div>
  );
}
