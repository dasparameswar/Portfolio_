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
    <div className="space-y-6">
      <fieldset>
        <legend className="step-legend">
          <span className="step-num">1</span> How long?
        </legend>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {DURATIONS.map((d) => (
            <button
              key={d.min}
              type="button"
              onClick={() => setDuration(d.min)}
              aria-pressed={duration === d.min}
              className="opt"
            >
              <span className="block font-semibold text-[var(--paper)]">{d.label}</span>
              <span className="mt-0.5 block text-[0.78rem] text-[var(--dim)]">{d.note}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="step-legend">
          <span className="step-num">2</span> Which day?
        </legend>
        <div className="day-strip mt-3">
          {days.map((d) => {
            const label = new Date(Date.UTC(d.y, d.m, d.d));
            const active = d.key === dayKey;
            return (
              <button
                key={d.key}
                type="button"
                onClick={() => {
                  setDayKey(d.key);
                  setSlot(null);
                }}
                aria-pressed={active}
                className="opt day-opt"
              >
                <span className="block text-[0.75rem] text-[var(--dim)]">
                  {label.toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' })}
                </span>
                <span className="figure block text-[1.35rem] text-[var(--paper)]">{d.d}</span>
                <span className="block text-[0.75rem] text-[var(--dim)]">
                  {label.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' })}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="step-legend">
          <span className="step-num">3</span> What time? <span className="text-[var(--dim)]">Shown in your time, {localZone}</span>
        </legend>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {day?.slots.map((s) => {
            const active = slot?.getTime() === s.getTime();
            return (
              <button key={s.toISOString()} type="button" onClick={() => setSlot(s)} aria-pressed={active} className="opt">
                <span className="figure block text-[1.2rem] text-[var(--paper)]">{fmtLocal(s)}</span>
                <span className="mt-0.5 block text-[0.75rem] text-[var(--dim)]">{fmtIST(s)} IST</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className={`readout ${slot ? 'readout-on' : ''}`} aria-live="polite">
        {slot ? (
          <>
            <p className="text-[0.8rem] text-[var(--dim)]">Your call</p>
            <p className="mt-1 text-[1.3rem] font-bold text-[var(--paper)] [font-family:var(--display)]">
              {slot.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
            <p className="mt-1 text-[0.88rem] text-[var(--paper-2)]">
              {fmtLocal(slot)}–{fmtLocal(end)} your time · {fmtIST(slot)} IST · {duration} min
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={gcalUrl} target="_blank" rel="noopener noreferrer" className="btn">
                Add to Google Calendar
              </a>
              <a href={icsHref} download="call-parameswar-das.ics" className="btn-ghost">
                Download .ics
              </a>
              <a href={mailHref} className="btn-ghost">
                Email instead
              </a>
            </div>
            <p className="mt-3 text-[0.78rem] text-[var(--dim)]">
              Adding it to your calendar sends me the invite. I confirm by reply, usually within a day.
            </p>
          </>
        ) : (
          <p className="text-[0.88rem] text-[var(--dim)]">Pick a day and a time to see your booking options.</p>
        )}
      </div>
    </div>
  );
}
