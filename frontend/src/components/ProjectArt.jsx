// Small decorative illustrations for project cards — one motif per project.

function WeeksGrid({ color }) {
  const cols = 26;
  const rows = 9;
  const filled = 150;
  return (
    <svg viewBox="0 0 260 90" className="h-full w-full" aria-hidden="true">
      {Array.from({ length: rows * cols }, (_, i) => {
        const x = (i % cols) * 10 + 5;
        const y = Math.floor(i / cols) * 10 + 5;
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r="2.6"
            fill={i < filled ? color : "none"}
            stroke={color}
            strokeOpacity={i < filled ? 0 : 0.35}
            fillOpacity={i === filled - 1 ? 1 : 0.55}
          />
        );
      })}
    </svg>
  );
}

function Waveform({ color }) {
  const bars = [8, 14, 22, 30, 18, 38, 52, 40, 60, 46, 28, 34, 56, 70, 48, 36, 24, 44, 58, 38, 26, 16, 30, 20, 12, 8];
  return (
    <svg viewBox="0 0 260 90" className="h-full w-full" aria-hidden="true">
      {bars.map((h, i) => (
        <rect
          key={i}
          x={i * 10 + 2}
          y={45 - h / 2}
          width="5"
          height={h}
          rx="2.5"
          fill={color}
          fillOpacity={0.35 + (h / 70) * 0.6}
        />
      ))}
    </svg>
  );
}

function MarkdownLines({ color }) {
  return (
    <svg viewBox="0 0 260 90" className="h-full w-full" aria-hidden="true">
      <text x="8" y="26" fontFamily="JetBrains Mono, monospace" fontSize="20" fill={color}>#</text>
      <rect x="30" y="12" width="120" height="14" rx="4" fill={color} fillOpacity="0.75" />
      {[40, 54, 68].map((y, i) => (
        <rect key={y} x="8" y={y} width={[210, 180, 140][i]} height="7" rx="3.5" fill={color} fillOpacity="0.3" />
      ))}
      <path d="M200 58 l14 12 l14 -12" stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M214 38 v32" stroke={color} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

const motifs = {
  "effective-weeks": WeeksGrid,
  "ai-interviewer": Waveform,
  "markdown-convert": MarkdownLines,
};

const palette = {
  olive: { bg: "bg-olive-tint", stroke: "#5d7040" },
  clay: { bg: "bg-clay-tint", stroke: "#b4532f" },
  sky: { bg: "bg-sky-tint", stroke: "#3f6e9c" },
};

export default function ProjectArt({ slug, accent = "clay", className = "" }) {
  const Motif = motifs[slug] ?? Waveform;
  const { bg, stroke } = palette[accent] ?? palette.clay;
  return (
    <div className={`flex items-center justify-center overflow-hidden ${bg} ${className}`}>
      <div className="h-[72%] w-[82%] transition-transform duration-500 ease-out group-hover:scale-[1.04]">
        <Motif color={stroke} />
      </div>
    </div>
  );
}
