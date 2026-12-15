import { personalInfo } from '../data/portfolioData';

export default function Footer() {
  return (
    <footer className="border-t border-[var(--line)] py-9">
      <div className="shell mono flex flex-col gap-4 text-[var(--dim)] sm:flex-row sm:items-center sm:justify-between">
        <span>© {new Date().getFullYear()} {personalInfo.name}</span>

        <div className="flex flex-wrap items-center gap-5">
          <a href={personalInfo.github} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-[var(--paper)]">
            GitHub
          </a>
          <a href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-[var(--paper)]">
            LinkedIn
          </a>
          <a href={`mailto:${personalInfo.email}`} className="transition-colors hover:text-[var(--paper)]">
            Email
          </a>

          {/* Attribution the stock licences require, kept out of the way */}
          <details className="relative">
            <summary className="cursor-pointer list-none opacity-45 transition-opacity hover:opacity-100">
              Credits
            </summary>
            <p className="absolute bottom-full right-0 mb-2 w-[20rem] border border-[var(--line)] bg-[var(--ink-2)] p-3 leading-relaxed">
              Background artwork from{' '}
              <a
                href="http://www.freepik.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-[var(--paper)]"
              >
                Freepik
              </a>
              , spotlight artwork designed by starline.
            </p>
          </details>
        </div>
      </div>
    </footer>
  );
}
