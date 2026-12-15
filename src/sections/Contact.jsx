import Reveal from '../components/Reveal';
import SplitHeading from '../components/SplitHeading';
import { personalInfo } from '../data/portfolioData';

const CHANNELS = [
  { label: 'Email', value: personalInfo.email, href: `mailto:${personalInfo.email}`, accent: 'var(--amber)' },
  { label: 'Phone', value: personalInfo.phone, href: `tel:${personalInfo.phone.replace(/\s/g, '')}`, accent: 'var(--magenta)' },
  { label: 'GitHub', value: 'dasparameswar', href: personalInfo.github, accent: 'var(--cyan)' },
  { label: 'LinkedIn', value: 'dasparameswar', href: personalInfo.linkedin, accent: 'var(--lime)' },
];

export default function Contact() {
  return (
    <section
      id="contact"
      className="relative scroll-mt-20 overflow-hidden border-t border-[var(--line)] py-14 text-center md:py-20"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 44% 60% at 50% 72%, rgba(255,199,92,.16), transparent 64%)',
        }}
      />

      <div className="shell relative">
        <Reveal>
          <p className="kicker justify-center">Contact</p>
        </Reveal>

        <Reveal delay={0.05}>
          <SplitHeading
            className="mt-6 text-[length:var(--step-3)]"
            lines={['Let’s build', 'something.']}
          />
        </Reveal>

        <Reveal delay={0.1}>
          <p className="mx-auto mt-6 max-w-[48ch] text-[var(--paper-2)]">
            Available for freelance and contract work — part-time engagements welcome.
            Tell me what you&rsquo;re building and I&rsquo;ll tell you honestly whether
            I&rsquo;m the right person for it.
          </p>
        </Reveal>

        <Reveal delay={0.14}>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <a href="#schedule" className="btn">Book a call</a>
            <a href={`mailto:${personalInfo.email}`} className="btn-ghost">
              {personalInfo.email}
            </a>
          </div>
        </Reveal>

        <Reveal delay={0.18}>
          <dl className="mt-16 grid grid-cols-1 gap-4 text-left sm:grid-cols-2 lg:grid-cols-4">
            {CHANNELS.map((c) => (
              <a
                key={c.label}
                href={c.href}
                target={c.href.startsWith('http') ? '_blank' : undefined}
                rel={c.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="card group p-6 hover:-translate-y-1.5"
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = c.accent; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = ''; }}
              >
                <dt className="mono uppercase tracking-[0.16em]" style={{ color: c.accent }}>
                  {c.label}
                </dt>
                <dd className="mt-3 break-all font-medium">{c.value}</dd>
              </a>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
