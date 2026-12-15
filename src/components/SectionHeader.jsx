import Reveal from './Reveal';

/**
 * Two-column section head: title on the left, supporting copy on the right.
 * Using the full measure stops every section collapsing into one narrow
 * column with dead space beside it.
 */
export default function SectionHeader({ eyebrow, title, children, index }) {
  return (
    <header className="border-b border-[var(--rule)] pb-10 md:pb-12">
      <Reveal>
        <div className="flex items-center justify-between gap-6">
          <p className="eyebrow">{eyebrow}</p>
          {index && (
            <span className="mono tabular-nums text-[var(--faint)]">{index}</span>
          )}
        </div>
      </Reveal>

      <div className="mt-8 grid gap-x-12 gap-y-6 md:grid-cols-12">
        <Reveal delay={0.05} className="md:col-span-7">
          <h2 className="text-s3">{title}</h2>
        </Reveal>

        {children && (
          <Reveal delay={0.1} className="md:col-span-5 md:pt-2">
            <div className="max-w-[46ch] text-[var(--muted)]">{children}</div>
          </Reveal>
        )}
      </div>
    </header>
  );
}
