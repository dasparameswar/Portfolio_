/**
 * Hand-drawn abstract art per project. Monochrome line work plus the accent,
 * driven by currentColor so both themes work without a second asset. Each
 * one depicts what the project actually does rather than being decoration.
 */

const A = 'var(--accent)';

const ART = {
  'AI Companion Chat': (
    <>
      <rect x="14" y="20" width="86" height="30" rx="6" />
      <rect x="60" y="62" width="86" height="30" rx="6" />
      <rect x="14" y="104" width="70" height="26" rx="6" />
      <path d="M28 32h50M28 40h32" strokeOpacity=".55" />
      <path d="M74 74h58M74 82h34" strokeOpacity=".55" />
      <g stroke={A}>
        <circle cx="150" cy="26" r="3.5" fill={A} />
        <circle cx="168" cy="42" r="3.5" fill={A} />
        <circle cx="144" cy="52" r="3.5" fill={A} />
        <circle cx="172" cy="18" r="3.5" fill={A} />
        <path d="M150 26l18 16M150 26l-6 26M150 26l22-8" strokeOpacity=".5" />
      </g>
      <path d="M104 118h58" stroke={A} strokeOpacity=".5" />
      <circle cx="168" cy="118" r="4" fill={A} stroke="none" />
    </>
  ),

  '3D Avatar System': (
    <>
      <ellipse cx="92" cy="72" rx="44" ry="54" />
      <path d="M92 18v108M48 72h88" strokeOpacity=".4" />
      <path d="M60 44c20 12 44 12 64 0M60 100c20-12 44-12 64 0" strokeOpacity=".5" />
      <path d="M66 60c8-6 16-6 22 0M98 60c6-6 14-6 22 0" stroke={A} />
      <path d="M84 84h16l-8 12z" stroke={A} />
      <g stroke={A} strokeOpacity=".8">
        <path d="M150 34l22 10v26l-22 10-22-10V44z" />
        <path d="M150 34v46M128 44l22 10 22-10" strokeOpacity=".45" />
      </g>
      <path d="M22 118h140" strokeOpacity=".25" />
      <text x="22" y="136" fontSize="11" fontFamily="ui-monospace, monospace" fill={A} stroke="none">60 fps</text>
    </>
  ),

  'News Crawler': (
    <>
      <g>
        <rect x="14" y="18" width="52" height="34" rx="4" />
        <rect x="14" y="62" width="52" height="34" rx="4" />
        <rect x="14" y="106" width="52" height="26" rx="4" />
        <path d="M22 28h28M22 36h18M22 72h28M22 80h18M22 116h28" strokeOpacity=".5" />
      </g>
      <path d="M66 35C96 35 96 70 118 70M66 79C96 79 96 70 118 70M66 119C96 119 96 74 118 72"
            stroke={A} strokeOpacity=".65" fill="none" />
      <circle cx="122" cy="70" r="9" stroke={A} />
      <circle cx="122" cy="70" r="3" fill={A} stroke="none" />
      <g>
        <rect x="150" y="40" width="34" height="8" rx="4" stroke={A} strokeOpacity=".8" />
        <rect x="150" y="58" width="34" height="8" rx="4" strokeOpacity=".5" />
        <rect x="150" y="76" width="34" height="8" rx="4" strokeOpacity=".5" />
        <rect x="150" y="94" width="20" height="8" rx="4" strokeOpacity=".35" />
      </g>
    </>
  ),

  'SearXNG Search Engine': (
    <>
      <rect x="14" y="26" width="128" height="22" rx="11" />
      <circle cx="34" cy="37" r="5" strokeOpacity=".6" />
      <path d="M50 37h58" strokeOpacity=".45" />
      <g stroke={A}>
        <circle cx="150" cy="86" r="26" />
        <path d="M169 105l17 17" strokeWidth="3" />
      </g>
      <g strokeOpacity=".45">
        <rect x="14" y="64" width="96" height="10" rx="3" />
        <rect x="14" y="84" width="76" height="10" rx="3" />
        <rect x="14" y="104" width="86" height="10" rx="3" />
        <rect x="14" y="124" width="56" height="10" rx="3" />
      </g>
      <path d="M118 64h8M118 84h8M118 104h8" stroke={A} strokeOpacity=".7" />
    </>
  ),

  'E-Commerce Platform': (
    <>
      <rect x="14" y="20" width="132" height="96" rx="6" />
      <path d="M14 38h132" strokeOpacity=".5" />
      <circle cx="26" cy="29" r="2.5" fill="currentColor" stroke="none" strokeOpacity=".5" />
      <circle cx="36" cy="29" r="2.5" fill="currentColor" stroke="none" strokeOpacity=".5" />
      <rect x="28" y="52" width="44" height="34" rx="4" strokeOpacity=".55" />
      <rect x="84" y="52" width="44" height="34" rx="4" strokeOpacity=".55" />
      <path d="M28 98h44M84 98h28" strokeOpacity=".4" />
      <g stroke={A}>
        <path d="M150 44h10l10 44h34" />
        <path d="M166 60h44l-6 20h-34" />
        <circle cx="180" cy="100" r="5" />
        <circle cx="200" cy="100" r="5" />
      </g>
      <text x="14" y="134" fontSize="11" fontFamily="ui-monospace, monospace" fill={A} stroke="none">2.0 s</text>
    </>
  ),

  'Mobile Apps Suite': (
    <>
      <rect x="20" y="16" width="56" height="112" rx="9" />
      <rect x="88" y="30" width="48" height="98" rx="8" strokeOpacity=".55" />
      <path d="M38 24h20" strokeOpacity=".5" />
      <path d="M100 38h24" strokeOpacity=".4" />
      <g stroke={A}>
        <path d="M32 96c10-30 26-14 34-44" strokeDasharray="4 4" />
        <circle cx="32" cy="96" r="4" fill={A} stroke="none" />
        <path d="M66 52a5 5 0 1 1 0-10 5 5 0 0 1 0 10zM66 52l0 8" />
      </g>
      <g strokeOpacity=".45">
        <rect x="96" y="52" width="32" height="8" rx="3" />
        <rect x="96" y="68" width="24" height="8" rx="3" />
        <rect x="96" y="84" width="30" height="8" rx="3" />
      </g>
      <text x="150" y="76" fontSize="11" fontFamily="ui-monospace, monospace" fill={A} stroke="none">500K+</text>
      <text x="150" y="92" fontSize="10" fontFamily="ui-monospace, monospace" fill="currentColor" stroke="none" opacity=".5">installs</text>
    </>
  ),
};

export default function ProjectArt({ title, className = '' }) {
  const art = ART[title];
  if (!art) return null;

  return (
    <svg
      viewBox="0 0 210 148"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {art}
    </svg>
  );
}
