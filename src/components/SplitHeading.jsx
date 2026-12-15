import { motion as Motion, useReducedMotion } from 'framer-motion';

/**
 * Heading that reveals word by word as it scrolls in. Each word sits in an
 * overflow-hidden box and rises from below, which reads as type being
 * "set" rather than fading in — the kinetic-type idea applied to headings.
 *
 * Pass `hollow` to render the second line as outlined type.
 */
export default function SplitHeading({ lines = [], className = '', hollowFrom = 1 }) {
  const reduced = useReducedMotion();

  return (
    <h2 className={className}>
      {lines.map((line, li) => (
        <span key={li} className="block">
          {line.split(' ').map((word, wi) => (
            <span
              key={`${li}-${wi}`}
              className="inline-block overflow-hidden align-bottom"
              style={{ paddingBottom: '0.06em' }}
            >
              <Motion.span
                className={`inline-block ${li >= hollowFrom ? 'hollow-paper' : ''}`}
                initial={reduced ? false : { y: '105%' }}
                whileInView={reduced ? {} : { y: '0%' }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{
                  duration: 0.6,
                  delay: (li * 4 + wi) * 0.055,
                  ease: [0.22, 0.61, 0.36, 1],
                }}
              >
                {word}
                {wi < line.split(' ').length - 1 ? ' ' : ''}
              </Motion.span>
            </span>
          ))}
        </span>
      ))}
    </h2>
  );
}
