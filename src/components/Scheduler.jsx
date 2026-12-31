import { useState, useSyncExternalStore } from 'react';
import { calls, person } from '../data/profile';

/*
 * Picks a time for a call without a booking service. Free hours are written in India's time and
 * every slot is a real instant, so a visitor sees it correctly in their own time zone.
 * Nothing here pretends to book: the visitor sends the invitation or the email themselves.
 */
const IST = 5.5 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

/* The next days with free hours, from tomorrow, plus the moment they were worked out. */
function plan(count = 12) {
  const now = Date.now();
  const days = [];
  for (let i = 1; days.length < count; i++) {
    const date = new Date(now + i * DAY + IST); // read with getUTC*: this is the calendar in India
    const [y, m, d] = [date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()];
    const hours = calls.hours[date.getUTCDay()] ?? [];
    if (hours.length) days.push({ id: `${y}-${m}-${d}`, date: new Date(Date.UTC(y, m, d)), slots: hours.map((h) => new Date(Date.UTC(y, m, d, h) - IST)) });
  }
  return { now: new Date(now), days };
}

const stamp = (date) => date.toISOString().replace(/[-:]|\.\d{3}/g, '');
const dayName = (date) => date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
const time = (date, timeZone) => date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone });
const longDate = (date) => date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

function links(slot, minutes, now) {
  const end = new Date(slot.getTime() + minutes * 60 * 1000);
  const title = `Call with ${person.name}`;
  const when = `${longDate(slot)}, ${time(slot)} my time (${time(slot, 'Asia/Kolkata')} in India)`;
  return {
    google:
      'https://calendar.google.com/calendar/render?action=TEMPLATE' +
      `&text=${encodeURIComponent(title)}&dates=${stamp(slot)}/${stamp(end)}` +
      `&details=${encodeURIComponent(`${minutes} minutes to talk about a project.`)}&add=${encodeURIComponent(person.email)}`,
    file:
      'data:text/calendar;charset=utf-8,' +
      encodeURIComponent(
        [
          'BEGIN:VCALENDAR',
          'VERSION:2.0',
          'PRODID:-//Parameswar Das//Portfolio//EN',
          'BEGIN:VEVENT',
          `UID:${stamp(slot)}@parameswardas.netlify.app`,
          `DTSTAMP:${stamp(now)}`,
          `DTSTART:${stamp(slot)}`,
          `DTEND:${stamp(end)}`,
          `SUMMARY:${title}`,
          `DESCRIPTION:${person.email}`,
          'END:VEVENT',
          'END:VCALENDAR',
        ].join('\r\n')
      ),
    mail:
      `mailto:${person.email}?subject=${encodeURIComponent(`A call on ${longDate(slot)}`)}` +
      `&body=${encodeURIComponent(`Hi Parameswar,\n\nCan we talk for ${minutes} minutes on ${when}?\n\nWhat I’d like to talk about:\n\n`)}`,
  };
}

function Picker() {
  const [{ now, days }] = useState(plan);
  const [minutes, setMinutes] = useState(calls.lengths[1].minutes);
  const [day, setDay] = useState(days[0]);
  const [slot, setSlot] = useState(null);
  const inIndia = time(day.slots[0]) === time(day.slots[0], 'Asia/Kolkata');
  const go = slot && links(slot, minutes, now);

  return (
    <div className="tool">
      <div className="tool-ask">
        <fieldset>
          <legend>How long?</legend>
          <div className="picks">
            {calls.lengths.map((l) => (
              <label key={l.minutes} className="pick">
                <input type="radio" name="minutes" checked={minutes === l.minutes} onChange={() => setMinutes(l.minutes)} />
                <span>
                  <b>{l.minutes} minutes</b>
                  <span>{l.note}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Which day{inIndia ? '' : ' in India'}?</legend>
          <div className="picks picks-tight">
            {days.map((d) => (
              <label key={d.id} className="pick">
                <input
                  type="radio"
                  name="day"
                  checked={day === d}
                  onChange={() => {
                    setDay(d);
                    setSlot(null);
                  }}
                />
                <b>{dayName(d.date)}</b>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>What time?</legend>
          <div className="picks picks-tight">
            {day.slots.map((s) => (
              <label key={s.getTime()} className="pick">
                <input type="radio" name="slot" checked={slot === s} onChange={() => setSlot(s)} />
                <span>
                  <b>{time(s)}</b>
                  {!inIndia && <span>{time(s, 'Asia/Kolkata')} in India</span>}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="tool-answer">
        <output aria-live="polite">
          {slot ? (
            <>
              <span className="tool-figure">
                {longDate(slot)}, {time(slot)}
              </span>
              <span>
                {minutes} minutes, {inIndia ? 'India time' : `your time. That’s ${time(slot, 'Asia/Kolkata')} for me`}.
              </span>
            </>
          ) : (
            <span>Pick a day and a time, and three ways to send it appear here.</span>
          )}
        </output>
        {go && (
          <>
            <p className="tool-next">
              <a className="pill" href={go.google} target="_blank" rel="noopener">
                Invite me in Google Calendar<span className="sr-only"> (opens in a new tab)</span>
              </a>
              <a href={go.mail}>Email me this time</a>
              <a href={go.file} download="call-with-parameswar-das.ics">
                Save a calendar file
              </a>
            </p>
            <ul className="working">
              <li>Google Calendar opens with me as a guest. When you save it, I get the invitation.</li>
              <li>The file only goes in your own calendar, so email me the time as well.</li>
              <li>I confirm by email, usually within a day.</li>
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

/* Dates depend on the visitor's clock, so the picker is drawn in the browser, never in the saved HTML. */
const never = () => () => {};
const useInBrowser = () => useSyncExternalStore(never, () => true, () => false);

export default function Scheduler() {
  return useInBrowser() ? <Picker /> : null;
}
