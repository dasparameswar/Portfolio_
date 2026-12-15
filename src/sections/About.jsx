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
          <p className="kicker">Chapter 06 · Story &amp; Ethos</p>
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

          {/* Story milestones + quick facts */}
          <Reveal delay={0.08} className="md:col-span-5">
            <div className="card space-y-5 p-7">
              <p className="mono uppercase tracking-[0.16em] text-[var(--amber)]">At a glance</p>
              <div className="space-y-3 text-[0.94rem] text-[var(--paper-2)]">
                <div className="flex justify-between gap-4 border-b border-[var(--line)] pb-2.5">
                  <span className="text-[var(--dim)]">Base</span>
                  <span>{personalInfo.location} (UTC+5:30)</span>
                </div>
                <div className="flex justify-between gap-4 border-b border-[var(--line)] pb-2.5">
                  <span className="text-[var(--dim)]">Languages</span>
                  <span>English · Hindi · Odia</span>
                </div>
                <div className="flex justify-between gap-4 border-b border-[var(--line)] pb-2.5">
                  <span className="text-[var(--dim)]">Live Personal</span>
                  <a href="https://kairosleadss.com" target="_blank" rel="noopener noreferrer" className="text-[var(--cyan)] hover:underline">
                    kairosleadss.com ↗
                  </a>
                </div>
                <div className="flex justify-between gap-4 border-b border-[var(--line)] pb-2.5">
                  <span className="text-[var(--dim)]">Edge AI</span>
                  <a href="https://aurora.kairosleadss.com" target="_blank" rel="noopener noreferrer" className="text-[var(--cyan)] hover:underline">
                    aurora.kairosleadss.com ↗
                  </a>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[var(--dim)]">GitHub</span>
                  <a href={personalInfo.github} target="_blank" rel="noopener noreferrer" className="text-[var(--amber)] hover:underline">
                    @dasparameswar ↗
                  </a>
                </div>
              </div>
              <div className="pt-2">
                <a href={personalInfo.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn w-full justify-center">
                  Download Résumé PDF ↗
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
