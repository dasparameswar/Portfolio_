import { useEffect, useState } from 'react';
import { personalInfo } from '../data/portfolioData';

/* Scene photography, credited as the Unsplash guidelines ask. */
const PHOTO_CREDITS = [
  { act: 'Act 01', name: 'X F', url: 'https://unsplash.com/@aizerd' },
  { act: 'Act 02', name: 'Tat Linh Nguyen', url: 'https://unsplash.com/@niko_nguyen_10' },
  { act: 'Act 03', name: 'Jonas Lee', url: 'https://unsplash.com/@1eemingwell' },
  { act: 'Act 04', name: 'Jannis Brandt', url: 'https://unsplash.com/@jannisbrandt' },
  { act: 'Act 05', name: 'JC Gellidon', url: 'https://unsplash.com/@jcgellidon' },
  { act: 'Vault door', name: 'Alex Duffy', url: 'https://unsplash.com/@some_random_guy' },
];
const utm = '?utm_source=parameswar_das_portfolio&utm_medium=referral';

const LINKS = [
  { label: 'GitHub', href: personalInfo.github },
  { label: 'LinkedIn', href: personalInfo.linkedin },
  { label: 'Email', href: `mailto:${personalInfo.email}` },
  { label: 'Résumé', href: personalInfo.resumeUrl },
];
const isExternal = (href) => href.startsWith('http') || href.endsWith('.pdf');

const istNow = () =>
  new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true });

/** A slim glass capsule that mirrors the navigation capsule at the top of the page. */
export default function Footer() {
  const [time, setTime] = useState(istNow);

  useEffect(() => {
    const id = setInterval(() => setTime(istNow()), 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-capsule liquid">
          <div className="flex items-center gap-3">
            <span className="wordmark" aria-hidden="true">
              P<span className="text-[var(--amber)]">/</span>D
            </span>
            <span>© {new Date().getFullYear()} {personalInfo.name}</span>
          </div>

          <nav aria-label="Elsewhere" className="footer-links">
            {LINKS.map((l) => (
              <a key={l.label} href={l.href} target={isExternal(l.href) ? '_blank' : undefined} rel={isExternal(l.href) ? 'noopener noreferrer' : undefined}>
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <span className="hidden md:inline">
              <time className="tabular-nums text-[var(--paper-2)]">{time}</time> in Hyderabad
            </span>
            <details className="relative">
              <summary className="cursor-pointer list-none hover:text-[var(--paper)]">Credits</summary>
              <div className="footer-credits">
                <p className="text-[var(--paper-2)]">
                  Photos from{' '}
                  <a href={`https://unsplash.com/${utm}`} target="_blank" rel="noopener noreferrer" className="underline">
                    Unsplash
                  </a>
                  :
                </p>
                <ul className="mt-2 space-y-1">
                  {PHOTO_CREDITS.map((c) => (
                    <li key={c.act} className="flex justify-between gap-3">
                      <span>{c.act}</span>
                      <a href={`${c.url}${utm}`} target="_blank" rel="noopener noreferrer" className="underline hover:text-[var(--paper)]">
                        {c.name}
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[0.78rem]">Tool logos: Simple Icons (CC0). Scene depth: Depth Anything V2.</p>
              </div>
            </details>
            <a href="#act-1" className="footer-top" aria-label="Back to the start">
              ↑
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
