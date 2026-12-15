import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { personalInfo } from '../data/portfolioData';
import { CHAPTERS } from '../data/chapters';
import Estimator from '../components/Estimator';
import ScheduleMeeting from '../components/ScheduleMeeting';
import { handleTabKeys } from '../components/tabKeys';
import Footer from './Footer';

const TABS = [
  { key: 'estimate', label: 'Estimate a project' },
  { key: 'schedule', label: 'Book a call' },
];
const KEYS = TABS.map((t) => t.key);

const CHANNELS = [
  { label: 'Phone', value: personalInfo.phone, href: `tel:${personalInfo.phone.replace(/\s/g, '')}` },
  { label: 'GitHub', value: 'github.com/dasparameswar', href: personalInfo.github },
  { label: 'LinkedIn', value: 'linkedin.com/in/dasparameswar', href: personalInfo.linkedin },
  { label: 'Résumé', value: 'resume.pdf', href: personalInfo.resumeUrl },
];

export default function Studio() {
  const [tab, setTab] = useState('estimate');
  const panelRefs = useRef({});
  const consoleRef = useRef(null);
  const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'your local time';

  // Inactive panel stays findable with Ctrl+F (hidden="until-found"); plain hidden where unsupported.
  useLayoutEffect(() => {
    KEYS.forEach((k) => {
      const el = panelRefs.current[k];
      if (el) el.hidden = k === tab ? false : 'until-found';
    });
  }, [tab]);

  useEffect(() => {
    const els = KEYS.map((k) => [k, panelRefs.current[k]]);
    const handlers = els.map(([k, el]) => {
      const h = () => setTab(k);
      el?.addEventListener('beforematch', h);
      return [el, h];
    });
    return () => handlers.forEach(([el, h]) => el?.removeEventListener('beforematch', h));
  }, []);

  // #estimate and #schedule links (navbar, other sections) pick the matching tab.
  const syncFromHash = useCallback((hash) => {
    const key = hash.replace('#', '');
    if (KEYS.includes(key)) setTab(key);
  }, []);

  useEffect(() => {
    syncFromHash(window.location.hash);
    const onClick = (e) => {
      const a = e.target.closest?.('a[href="#estimate"], a[href="#schedule"]');
      if (a) syncFromHash(a.getAttribute('href'));
    };
    const onHash = () => syncFromHash(window.location.hash);
    document.addEventListener('click', onClick, true);
    window.addEventListener('hashchange', onHash);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('hashchange', onHash);
    };
  }, [syncFromHash]);

  const openCall = () => {
    setTab('schedule');
    consoleRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="act-5" data-act-idx="4" className="pt-16">
      <div className="shell">
        <header data-occluder className="scrim-left max-w-[620px]">
          <p className="act-tag" style={{ '--act': CHAPTERS[4].tint }}>
            Act {CHAPTERS[4].num} <span className="text-[var(--dim)]">/ {CHAPTERS[4].label}</span>
          </p>
          <h2 className="mt-5 text-[length:var(--step-3)] text-[var(--paper)]">Scope a build, or book a call.</h2>
          <p className="lead mt-4 max-w-[46ch] text-[var(--paper-2)]">
            Get a real range before we ever talk, then pick an evening slot in India time. Freelance and contract work,
            part-time engagements welcome.
          </p>
        </header>

        <div className="mt-10 grid gap-5 lg:grid-cols-12">
          {/* Contact: always visible beside the console */}
          <aside id="contact" data-occluder className="panel scroll-mt-24 p-6 md:p-7 lg:col-span-4">
            <div className="photo-pair" aria-label={`Two photos of ${personalInfo.name}`} role="group">
              <figure className="photo-card photo-card-left">
                <img src="/portrait/courtyard.jpg" alt={`${personalInfo.name} leaning on a concrete pillar in a courtyard, hand at his collar`} loading="lazy" />
              </figure>
              <figure className="photo-card photo-card-right">
                <img src="/portrait/studio.jpg" alt={`${personalInfo.name} in a suit, smiling, hands on a desk`} loading="lazy" />
              </figure>
            </div>

            <h3 className="mt-6 text-[1.15rem] text-[var(--paper)]">Talk to me directly</h3>
            <p className="mt-1.5 text-[0.88rem] text-[var(--paper-2)]">
              Tell me what you are building and I will say honestly whether I am the right person for it.
            </p>

            <a href={`mailto:${personalInfo.email}`} className="email-link mt-5">
              {personalInfo.email}
            </a>

            <dl className="kv mt-5">
              {CHANNELS.map((c) => (
                <div key={c.label}>
                  <dt>{c.label}</dt>
                  <dd>
                    <a
                      href={c.href}
                      target={c.href.startsWith('http') || c.href.endsWith('.pdf') ? '_blank' : undefined}
                      rel={c.href.startsWith('http') || c.href.endsWith('.pdf') ? 'noopener noreferrer' : undefined}
                      className="hover:text-[var(--amber)]"
                    >
                      {c.value}
                    </a>
                  </dd>
                </div>
              ))}
            </dl>

            <h4 className="sub-h mt-7">Available</h4>
            <dl className="kv mt-2">
              <div>
                <dt>Mon – Fri</dt>
                <dd>19:00 – 22:00 IST</dd>
              </div>
              <div>
                <dt>Saturday</dt>
                <dd>10:00 – 14:00 IST</dd>
              </div>
              <div>
                <dt>Your timezone</dt>
                <dd className="text-[var(--amber)]">{localZone}</dd>
              </div>
              <div>
                <dt>Based in</dt>
                <dd>
                  {personalInfo.location} ({personalInfo.timezone})
                </dd>
              </div>
            </dl>
          </aside>

          {/* Console: estimator and scheduler share one surface */}
          <div ref={consoleRef} data-occluder className="panel relative scroll-mt-24 lg:col-span-8">
            <span id="estimate" className="anchor" aria-hidden="true" />
            <span id="schedule" className="anchor" aria-hidden="true" />

            <div role="tablist" aria-label="Work with me" className="console-tabs">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  id={`studio-tab-${t.key}`}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.key}
                  tabIndex={tab === t.key ? 0 : -1}
                  onClick={() => setTab(t.key)}
                  onKeyDown={(e) => handleTabKeys(e, KEYS, tab, setTab, { prefix: 'studio-tab' })}
                  className="console-tab"
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-[minmax(0,1fr)]">
              <div
                ref={(el) => {
                  panelRefs.current.estimate = el;
                }}
                role="tabpanel"
                aria-labelledby="studio-tab-estimate"
                className="[grid-area:1/1]"
              >
                <div className="p-5 md:p-7">
                  <Estimator onBookCall={openCall} />
                </div>
              </div>
              <div
                ref={(el) => {
                  panelRefs.current.schedule = el;
                }}
                role="tabpanel"
                aria-labelledby="studio-tab-schedule"
                hidden
                className="[grid-area:1/1]"
              >
                <div className="p-5 md:p-7">
                  <ScheduleMeeting />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-14">
        <Footer />
      </div>
    </section>
  );
}
