/**
 * Hero visual: a lattice of Ge'ez (Fidel) characters. A handful of glyphs light up
 * in electric blue and are joined like nodes in a neural network — Amharic and AI
 * in one image. Fully deterministic (server-rendered SVG, no JS).
 */
const FIDEL =
  "ሀለሐመሠረሰሸቀበተቸኀነኘአከኸወዐዘዠየደጀገጠጨጰጸፀፈፐሁሊማሬስቆቡቲናኒካዊዙዮዱጂጉጣጫፋፔሎሞሶቶኖኮዎ".split("");

const COLS = 13;
const ROWS = 10;
const GAP = 46;

// small deterministic PRNG so server and client agree
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

// Lit nodes (col,row) chosen by hand to form a readable network shape.
const LIT: [number, number][] = [
  [2, 1], [5, 2], [8, 1], [10, 3], [3, 4], [6, 5], [9, 6], [11, 8], [1, 7], [4, 8], [7, 8],
];
const EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [0, 4], [1, 5], [4, 5], [5, 6], [3, 6], [6, 7], [4, 8], [8, 9], [9, 10], [5, 10], [10, 6],
];

export function FidelLattice({ className = "" }: { className?: string }) {
  const rand = rng(1968);
  const glyphs: { x: number; y: number; ch: string; lit: number }[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const litIdx = LIT.findIndex(([lc, lr]) => lc === c && lr === r);
      glyphs.push({
        x: c * GAP + GAP / 2,
        y: r * GAP + GAP / 2,
        ch: FIDEL[Math.floor(rand() * FIDEL.length)],
        lit: litIdx,
      });
    }
  }
  const pos = (i: number) => ({ x: LIT[i][0] * GAP + GAP / 2, y: LIT[i][1] * GAP + GAP / 2 });

  return (
    <svg
      viewBox={`0 0 ${COLS * GAP} ${ROWS * GAP}`}
      className={className}
      aria-hidden="true"
      focusable="false"
      role="presentation"
    >
      <defs>
        <radialGradient id="lattice-fade" cx="50%" cy="50%" r="60%">
          <stop offset="0.55" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="lattice-mask">
          <rect width="100%" height="100%" fill="url(#lattice-fade)" />
        </mask>
        <filter id="lattice-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g mask="url(#lattice-mask)">
        <g stroke="var(--glyph-lit)" strokeWidth="1.2" strokeOpacity="0.55" fill="none">
          {EDGES.map(([a, b], i) => {
            const p = pos(a);
            const q = pos(b);
            return (
              <line
                key={i}
                x1={p.x}
                y1={p.y}
                x2={q.x}
                y2={q.y}
                className="lattice-line"
                style={{ animationDelay: `${0.15 * i}s` }}
              />
            );
          })}
        </g>
        <g
          fontFamily="'Noto Sans Ethiopic Variable', sans-serif"
          fontSize="22"
          textAnchor="middle"
          dominantBaseline="central"
        >
          {glyphs.map((g, i) =>
            g.lit >= 0 ? (
              <g key={i} filter="url(#lattice-glow)">
                <circle cx={g.x} cy={g.y} r="19" fill="var(--bg)" stroke="var(--glyph-lit)" strokeOpacity="0.7" />
                <text
                  x={g.x}
                  y={g.y + 1}
                  fill="var(--glyph-lit)"
                  fontWeight="600"
                  fontSize="25"
                  className="lattice-lit"
                  style={{ animationDelay: `${(g.lit * 0.7) % 4.8}s` }}
                >
                  {g.ch}
                </text>
              </g>
            ) : (
              <text key={i} x={g.x} y={g.y + 1} fill="var(--glyph)">
                {g.ch}
              </text>
            ),
          )}
        </g>
      </g>
    </svg>
  );
}
