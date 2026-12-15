import { useMemo, useState } from 'react';
import { personalInfo } from '../data/portfolioData';

/**
 * Slot picker that needs no backend and no third-party booking account.
 *
 * Availability is declared in IST (he works these around a full-time role).
 * Every slot is built as an absolute UTC instant, so the times stay correct
 * no matter what timezone the visitor is in — and the visitor is shown both
 * their local time and IST, which is the bit most booking widgets get wrong.
 */

const IST_OFFSET_MIN = 5 * 60 + 30;

// weekday index → available start hours (IST, 24h)
const AVAILABILITY = {
  1: [19, 20, 21], // Mon
  2: [19, 20, 21],
  3: [19, 20, 21],
  4: [19, 20, 21],
  5: [19, 20, 21], // Fri
  6: [10, 11, 12, 13], // Sat
};

const DURATIONS = [
  { min: 15, label: '15 min', note: 'Quick intro' },
  { min: 30, label: '30 min', note: 'Project discussion' },
  { min: 45, label: '45 min', note: 'Deep dive / technical' },
];

/** UTC instant for a given IST wall-clock date and hour */
function istToDate(y, m, d, hour) {
  return new Date(Date.UTC(y, m, d, hour, 0) - IST_OFFSET_MIN * 60 * 1000);
}

/** the next N days that have any availability, as IST calendar days */
function buildDays(count = 12) {
  const out = [];
  const now = new Date();

  for (let i = 1; out.length < count && i < 40; i++) {
    const probe = new Date(now.getTime() + i * 86400000);
    // read the IST calendar day for this instant
    const ist = new Date(probe.getTime() + IST_OFFSET_MIN * 60 * 1000);
    const y = ist.getUTCFullYear();
    const m = ist.getUTCMonth();
    const d = ist.getUTCDate();
    const weekday = ist.getUTCDay();

    const hours = AVAILABILITY[weekday];
    if (!hours) continue;

    out.push({
      key: `${y}-${m}-${d}`,
      y, m, d, weekday,
      slots: hours.map((h) => istToDate(y, m, d, h)),
    });
  }
  return out;
}

const pad = (n) => String(n).padStart(2, '0');
const toICS = (date) =>
  `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(
    date.getUTCHours()
  )}${pad(date.getUTCMinutes())}00Z`;

export default function ScheduleMeeting() {
  const days = useMemo(() => buildDays(12), []);
  const [dayKey, setDayKey] = useState(days[0]?.key ?? null);
  const [slot, setSlot] = useState(null);
  const [duration, setDuration] = useState(30);

  const day = days.find((d) => d.key === dayKey);
  const localZone = useMemo(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'your local time',
    []
  );

  const end = slot ? new Date(slot.getTime() + duration * 60000) : null;

  const fmtLocal = (d) =>
    d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const fmtIST = (d) =>
    d.toLocaleTimeString('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
    });

  const title = `Intro call — ${personalInfo.name}`;
  const details =
    `${duration} minute call to discuss a project.\n\n` +
    `Booked from ${personalInfo.name}'s portfolio.`;

  const gcalUrl =
    slot &&
    'https://calendar.google.com/calendar/render?action=TEMPLATE' +
      `&text=${encodeURIComponent(title)}` +
      `&dates=${toICS(slot)}/${toICS(end)}` +
      `&details=${encodeURIComponent(details)}` +
      `&add=${encodeURIComponent(personalInfo.email)}`;

  const icsHref =
    slot &&
    'data:text/calendar;charset=utf-8,' +
      encodeURIComponent(
        [
          'BEGIN:VCALENDAR',
          'VERSION:2.0',
          'PRODID:-//parameswardas//portfolio//EN',
          'BEGIN:VEVENT',
          `UID:${toICS(slot)}-parameswardas`,
          `DTSTAMP:${toICS(new Date())}`,
          `DTSTART:${toICS(slot)}`,
          `DTEND:${toICS(end)}`,
          `SUMMARY:${title}`,
          `DESCRIPTION:${details.replace(/\n/g, '\\n')}`,
          `ORGANIZER;CN=${personalInfo.name}:mailto:${personalInfo.email}`,
          'END:VEVENT',
          'END:VCALENDAR',
        ].join('\r\n')
      );

  const mailHref =
    slot &&
    `mailto:${personalInfo.email}` +
      `?subject=${encodeURIComponent(`Call request — ${slot.toDateString()}`)}` +
      `&body=${encodeURIComponent(
        `Hi Parameswar,\n\nI'd like to book a ${duration} minute call.\n\n` +
          `Proposed: ${slot.toDateString()} at ${fmtIST(slot)} IST ` +
          `(${fmtLocal(slot)} my time — ${localZone}).\n\n` +
          `What I'd like to discuss:\n\n\n— `
      )}`;

  return (
    <section id="schedule" className="relative border-t border-[var(--line)] py-20 md:py-28">
      <div className="shell">
        <p className="kicker">Book a call</p>

        <div className="mt-8 grid gap-x-12 gap-y-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <h2 className="text-[length:var(--step-3)]">
              Pick a slot.
              <br />
              <span className="hollow-paper">No forms.</span>
            </h2>

            <p className="mt-7 max-w-[42ch] text-[var(--paper-2)]">
              I work these hours around a full-time role, so evenings India time and
              Saturday mornings are genuinely free. Pick one and it goes straight into
              your calendar.
            </p>

            <dl className="mono mt-8 space-y-2 text-[var(--dim)]">
              <div className="flex justify-between border-b border-[var(--line)] pb-2">
                <dt>Mon &ndash; Fri</dt>
                <dd className="text-[var(--paper)]">19:00 &ndash; 22:00 IST</dd>
              </div>
              <div className="flex justify-between border-b border-[var(--line)] pb-2">
                <dt>Saturday</dt>
                <dd className="text-[var(--paper)]">10:00 &ndash; 14:00 IST</dd>
              </div>
              <div className="flex justify-between">
                <dt>Your timezone</dt>
                <dd className="text-[var(--amber)]">{localZone}</dd>
              </div>
            </dl>
          </div>

          <div className="md:col-span-7">
            {/* duration */}
            <fieldset>
              <legend className="mono uppercase tracking-[0.16em] text-[var(--dim)]">
                01 · Length
              </legend>
              <div className="mt-4 grid grid-cols-3 gap-3">
                {DURATIONS.map((d) => (
                  <button
                    key={d.min}
                    onClick={() => setDuration(d.min)}
                    aria-pressed={duration === d.min}
                    className={`card p-4 text-left ${
                      duration === d.min
                        ? 'border-[var(--amber)] bg-[var(--ink-3)]'
                        : 'hover:border-[var(--line-2)]'
                    }`}
                  >
                    <span className="font-[family-name:var(--display)] text-[length:var(--step-1)] font-extrabold">
                      {d.label}
                    </span>
                    <span className="mono mt-1 block text-[var(--dim)]">{d.note}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            {/* day */}
            <fieldset className="mt-9">
              <legend className="mono uppercase tracking-[0.16em] text-[var(--dim)]">
                02 · Day
              </legend>
              <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
                {days.map((d) => {
                  const label = new Date(Date.UTC(d.y, d.m, d.d));
                  const active = d.key === dayKey;
                  return (
                    <button
                      key={d.key}
                      onClick={() => { setDayKey(d.key); setSlot(null); }}
                      aria-pressed={active}
                      className={`card shrink-0 px-4 py-3 text-center ${
                        active ? 'border-[var(--cyan)] bg-[var(--ink-3)]' : 'hover:border-[var(--line-2)]'
                      }`}
                    >
                      <span className="mono block text-[var(--dim)]">
                        {label.toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' })}
                      </span>
                      <span className="figure mt-1 block text-[length:var(--step-1)]">
                        {d.d}
                      </span>
                      <span className="mono block text-[var(--dim)]">
                        {label.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' })}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* time */}
            <fieldset className="mt-9">
              <legend className="mono uppercase tracking-[0.16em] text-[var(--dim)]">
                03 · Time
              </legend>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {day?.slots.map((s) => {
                  const active = slot?.getTime() === s.getTime();
                  return (
                    <button
                      key={s.toISOString()}
                      onClick={() => setSlot(s)}
                      aria-pressed={active}
                      className={`card px-3 py-3 ${
                        active ? 'border-[var(--magenta)] bg-[var(--ink-3)]' : 'hover:border-[var(--line-2)]'
                      }`}
                    >
                      <span className="figure block text-[length:var(--step-1)]">
                        {fmtLocal(s)}
                      </span>
                      <span className="mono mt-1 block text-[var(--dim)]">
                        {fmtIST(s)} IST
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* confirm */}
            <div
              className={`card mt-9 p-6 transition-opacity ${
                slot ? 'border-[var(--amber)] opacity-100' : 'opacity-60'
              }`}
            >
              {slot ? (
                <>
                  <p className="mono uppercase tracking-[0.16em] text-[var(--amber)]">
                    Selected
                  </p>
                  <p className="mt-3 font-[family-name:var(--display)] text-[length:var(--step-2)] font-extrabold uppercase leading-tight">
                    {slot.toLocaleDateString([], {
                      weekday: 'long', day: 'numeric', month: 'long',
                    })}
                  </p>
                  <p className="mono mt-2 text-[var(--paper-2)]">
                    {fmtLocal(slot)}&ndash;{fmtLocal(end)} your time ({localZone}) ·{' '}
                    {fmtIST(slot)} IST · {duration} min
                  </p>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <a href={gcalUrl} target="_blank" rel="noopener noreferrer" className="btn">
                      Add to Google Calendar
                    </a>
                    <a href={icsHref} download="call-parameswar-das.ics" className="btn-ghost">
                      Download .ics
                    </a>
                    <a href={mailHref} className="btn-ghost">Email instead</a>
                  </div>

                  <p className="mono mt-5 text-[var(--dim)]">
                    Adding it to your calendar sends me the invite — I confirm by reply,
                    usually within a day.
                  </p>
                </>
              ) : (
                <p className="mono text-[var(--dim)]">
                  Pick a day and a time above to continue.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
