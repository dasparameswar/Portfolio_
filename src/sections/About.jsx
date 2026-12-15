import Reveal from '../components/Reveal';
import Texture from '../components/Texture';
import SplitHeading from '../components/SplitHeading';
import { personalInfo } from '../data/portfolioData';

export default function About() {
  return (
    <section id="about" className="relative overflow-hidden border-t border-[var(--line)] py-20 md:py-28">
      <Texture
        src="/img/bloom.webp"
        opacity={0.13}
        blend="screen"
        position="right bottom"
        size="70% auto"
        blur={34}
        saturate={1.5}
        hue={-18}
        mask="radial-gradient(90% 80% at 100% 100%, #000 0%, transparent 72%)"
      />
      <div className="shell">
        <Reveal>
          <p className="kicker">About</p>
        </Reveal>

        <div className="mt-8 grid gap-x-12 gap-y-10 md:grid-cols-12">
          <div className="md:col-span-7">
            <Reveal delay={0.05}>
              <SplitHeading
            className="mt-6 text-[length:var(--step-3)]"
            lines={['Developer in', 'Hyderabad.']}
          />
            </Reveal>

            <Reveal delay={0.1}>
              <div className="mt-8 max-w-[58ch] space-y-5 text-[var(--paper-2)]">
                <p>
                  I&rsquo;ve spent the last three years building products end to end — React
                  and React Native on the front, Node.js and Python behind it, Docker and
                  CI/CD underneath. Across three companies I&rsquo;ve shipped healthcare web
                  apps, logistics and fuel-tracking mobile apps, and AI features that went
                  into daily use.
                </p>
                <p>
                  The work I enjoy most sits where performance meets product: cutting a
                  bundle down, holding a render loop at 60fps, or getting a language model
                  to respond fast enough that it stops feeling like a chatbot. Numbers like{' '}
                  <span className="text-[var(--amber)]">40% faster loads</span> and{' '}
                  <span className="text-[var(--amber)]">35% lower API cost</span> are the
                  part of the job I actually chase.
                </p>
                <p>
                  I&rsquo;m currently open to freelance and contract work, part-time
                  alongside my role.
                </p>
              </div>
            </Reveal>
          </div>

          {/* photo, rotated against the grid */}
          <Reveal delay={0.08} className="md:col-span-5">
            <figure className="rotate-[1.5deg]">
              <div className="border-2 border-[var(--paper)] bg-[var(--paper)] p-2"
                   style={{ boxShadow: '12px 12px 0 rgba(53,228,255,.55)' }}>
                <img
                  src="/photo.jpg"
                  alt={`${personalInfo.name}, full-stack developer`}
                  width="480"
                  height="600"
                  loading="lazy"
                  decoding="async"
                  className="w-full object-cover"
                  style={{ aspectRatio: '4 / 5' }}
                />
              </div>
              <figcaption className="mono mt-4 flex justify-between gap-3 text-[var(--dim)]">
                <span>{personalInfo.location}</span>
                <span>UTC+5:30</span>
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
