/**
 * Stage spotlights, generated rather than photographed — five beams raking
 * down from above with pools of light on the floor. Drawn as SVG so it is
 * a couple of kB, recolours with the palette, and needs no attribution.
 */
export default function Spotlights({ className = '' }) {
  // apexX, floorX, floorY, width, opacity — receding right-to-left
  const BEAMS = [
    { apex: 980, floor: 900, fy: 560, w: 150, o: 0.95 },
    { apex: 830, floor: 700, fy: 590, w: 135, o: 0.80 },
    { apex: 690, floor: 520, fy: 615, w: 120, o: 0.62 },
    { apex: 560, floor: 355, fy: 640, w: 105, o: 0.46 },
    { apex: 445, floor: 210, fy: 660, w: 92,  o: 0.32 },
  ];

  return (
    <svg
      className={className}
      viewBox="0 0 1200 700"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="beamGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor="#ffdf9e" stopOpacity="0.95" />
          <stop offset="35%"  stopColor="#ffc75c" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#ff9c2b" stopOpacity="0" />
        </linearGradient>

        <radialGradient id="poolGrad">
          <stop offset="0%"   stopColor="#ffd98a" stopOpacity="0.55" />
          <stop offset="55%"  stopColor="#ffb545" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#ff9c2b" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="sourceGrad">
          <stop offset="0%"   stopColor="#fff3d4" stopOpacity="1" />
          <stop offset="45%"  stopColor="#ffc75c" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffc75c" stopOpacity="0" />
        </radialGradient>

        <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="26" />
        </filter>
        <filter id="softer" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="44" />
        </filter>
      </defs>

      <g filter="url(#soft)">
        {BEAMS.map((b, i) => (
          <g key={i} opacity={b.o}>
            {/* cone */}
            <path
              d={`M ${b.apex} 40
                  L ${b.floor + b.w} ${b.fy}
                  L ${b.floor - b.w} ${b.fy}
                  Z`}
              fill="url(#beamGrad)"
            />
            {/* lamp flare at the top of the cone */}
            <ellipse cx={b.apex} cy={46} rx={54} ry={30} fill="url(#sourceGrad)" />
          </g>
        ))}
      </g>

      {/* floor pools, softer than the beams so they read as reflected light */}
      <g filter="url(#softer)">
        {BEAMS.map((b, i) => (
          <ellipse
            key={i}
            cx={b.floor}
            cy={b.fy + 20}
            rx={b.w * 1.5}
            ry={b.w * 0.34}
            fill="url(#poolGrad)"
            opacity={b.o * 0.9}
          />
        ))}
      </g>
    </svg>
  );
}
