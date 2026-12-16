import { useEffect, useRef, useState } from 'react';

/**
 * The opening title sequence. "Hello" in many languages, in their own scripts,
 * drifting in opposite directions over the first scene of the story (the
 * window in Odisha), while the 3D world loads. The centre greeting flips
 * through languages and settles on an introduction once everything is ready;
 * then the rows fly apart and the curtain lifts into Act I.
 *
 * Progress is real (reported by the 3D world), shown only as a thin gold line.
 * Gives up waiting after a few seconds so a slow network never blocks content.
 */

const GREETINGS = [
  'Hello',
  'नमस्ते',
  'ନମସ୍କାର',
  'Hola',
  'Bonjour',
  'こんにちは',
  'Ciao',
  'வணக்கம்',
  'Olá',
  '안녕하세요',
  'Hallo',
  'Merhaba',
  'নমস্কার',
  'Hej',
  'Привет',
  'Salaam',
  '你好',
  'Γειά σου',
];

// three rows, each a different slice so the same word never lines up vertically
const ROWS = [GREETINGS.slice(0, 9), GREETINGS.slice(6).concat(GREETINGS.slice(0, 3)), GREETINGS.slice(3, 12)];

function Row({ words, dir, speed, className }) {
  // the content is doubled so the loop is seamless
  const line = [...words, ...words];
  return (
    <div className={`greet-row ${className}`} data-dir={dir} aria-hidden="true">
      <div className="greet-track" style={{ animationDuration: `${speed}s` }}>
        {line.map((w, i) => (
          <span key={i} className="greet-word">
            {w}
            <i className="greet-dot" />
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Preloader() {
  const [shown, setShown] = useState(() => !window.__worldReady);
  const [phase, setPhase] = useState('loading'); // loading → greeting → leaving
  const [word, setWord] = useState(0);
  const barRef = useRef(null);
  const sparkRef = useRef(null);
  const pctRef = useRef(null);
  const wpRefs = useRef([]);

  // centre word flips through the languages while loading
  useEffect(() => {
    if (!shown || phase !== 'loading') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setWord((w) => (w + 1) % GREETINGS.length), 190);
    return () => clearInterval(id);
  }, [shown, phase]);

  useEffect(() => {
    if (!shown) return;
    let target = window.__worldProgress || 0;
    let display = 0;
    let raf = 0;
    let done = false;
    let last = performance.now();
    const timers = [];
    const minShow = performance.now() + 2200; // long enough to read a few greetings

    const finish = () => {
      done = true;
      target = 1;
    };
    const onProgress = (e) => {
      target = Math.max(target, e.detail * 0.98);
    };
    window.addEventListener('world:progress', onProgress);
    window.addEventListener('world:ready', finish);
    if (window.__worldReady) finish();
    timers.push(setTimeout(finish, 9000));

    const step = (now) => {
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      display += (target - display) * (1 - Math.exp(-dt * (done ? 8 : 4)));
      if (barRef.current) barRef.current.style.transform = `scaleX(${display})`;
      if (sparkRef.current) sparkRef.current.style.left = `${(display * 100).toFixed(2)}%`;
      if (pctRef.current) pctRef.current.textContent = `${Math.round(display * 100)}%`;
      wpRefs.current.forEach((node, idx) => {
        if (node) node.dataset.lit = display >= idx * 0.48 - 0.04 ? '1' : '0';
      });
      if (done && display > 0.99 && now > minShow) {
        setPhase('greeting');
        timers.push(setTimeout(() => setPhase('leaving'), 1100));
        timers.push(setTimeout(() => setShown(false), 2300));
        return;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      window.removeEventListener('world:progress', onProgress);
      window.removeEventListener('world:ready', finish);
    };
  }, [shown]);

  if (!shown) return null;

  return (
    <div className="preloader" data-phase={phase} role="status" aria-live="polite">
      <span className="sr-only">{phase === 'loading' ? 'Loading' : "Hello, I'm Parameswar Das"}</span>
      <div className="preloader-photo" aria-hidden="true" />

      <Row words={ROWS[1]} dir="right" speed={52} className="greet-ghost greet-top" />
      <div className="greet-stack">
        <Row words={ROWS[0]} dir="left" speed={38} className="greet-dim" />
        <div className="greet-centre" aria-hidden="true">
          {phase === 'loading' ? (
            <span key={word} className="greet-flip">
              {GREETINGS[word]}
            </span>
          ) : (
            <span className="greet-flip greet-intro">
              Hello, I&rsquo;m <em>Parameswar.</em>
            </span>
          )}
        </div>
        <Row words={ROWS[2]} dir="right" speed={44} className="greet-dim" />
      </div>

      <div className="preloader-foot shell" aria-hidden="true">
        <div className="pre-route-track">
          <div ref={barRef} className="pre-route-fill" style={{ transform: 'scaleX(0)' }} />
          <div ref={sparkRef} className="pre-route-spark" style={{ left: '0%' }} />
          <span ref={(el) => { wpRefs.current[0] = el; }} className="pre-wp" style={{ left: '0%' }} data-lit="1" />
          <span ref={(el) => { wpRefs.current[1] = el; }} className="pre-wp" style={{ left: '50%' }} data-lit="0" />
          <span ref={(el) => { wpRefs.current[2] = el; }} className="pre-wp" style={{ left: '100%' }} data-lit="0" />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4 text-[0.78rem] text-[var(--dim)]">
          <span className="lead text-[0.95rem] text-[var(--paper-2)]">A story in five acts</span>
          <div className="flex items-center gap-3 font-[family-name:var(--mono)] text-[0.72rem]">
            <span>Odisha → Pune → Hyderabad</span>
            <span ref={pctRef} className="tabular-nums text-[var(--amber)]">0%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
