// Project illustrations. Each one plays once when it scrolls into view and shows what the
// project does: a spoken exchange, a life filling up week by week, Markdown becoming a document.
// The motion is plain CSS transitions keyed off data-shown, so reduced motion shows the end state.
import { useEffect, useRef, useState } from "react";

function useShown() {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  const [live, setLive] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setLive(entry.isIntersecting);
        if (entry.isIntersecting) setShown(true);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, shown, live];
}

const rise = "transition-[transform,opacity] duration-500 ease-out";

// Turn-taking: the candidate speaks (ink), a short pause while the model responds (amber),
// then the interviewer answers (accent).
function Conversation({ color, shown }) {
  const you = [10, 18, 30, 22, 40, 34, 26, 44, 30, 18, 12];
  const model = [14, 26, 38, 52, 44, 60, 48, 36, 50, 40, 28, 20, 12];
  // After the intro, the two speakers take turns on a loop (art-voice-a / -b in index.css)
  const bar = (h, i, offset, fill, delay, turn) => (
    <g key={`${offset}-${i}`} className={`art-voice art-voice-${turn}`} style={{ animationDelay: `${1.6 - (i % 5) * 0.13}s` }}>
    <rect
      x={offset + i * 8}
      y={50 - h / 2}
      width="4.5"
      height={h}
      rx="2.25"
      fill={fill}
      className={rise}
      style={{
        transformBox: "fill-box",
        transformOrigin: "center",
        transform: shown ? "scaleY(1)" : "scaleY(0.08)",
        opacity: shown ? 1 : 0.3,
        transitionDelay: `${delay + i * 45}ms`,
      }}
    />
    </g>
  );
  return (
    <svg viewBox="0 0 260 100" className="h-full w-full" aria-hidden="true">
      <line x1="0" y1="50" x2="260" y2="50" stroke="rgb(var(--c-line-strong))" strokeWidth="0.5" />
      {you.map((h, i) => bar(h, i, 6, "rgb(var(--c-ink))", 0, "a"))}
      {/* Pause while the model starts answering */}
      <rect
        x="96"
        y="48.5"
        data-art="gap"
        width="44"
        height="3"
        fill="rgb(var(--c-amber))"
        className="transition-[transform] duration-300 ease-out"
        style={{
          transformBox: "fill-box",
          transformOrigin: "left",
          transform: shown ? "scaleX(1)" : "scaleX(0)",
          transitionDelay: "520ms",
        }}
      />
      {model.map((h, i) => bar(h, i, 146, color, 820, "b"))}
    </svg>
  );
}

// A life in weeks: dots fill in order, like weeks being lived.
function WeeksGrid({ color, shown }) {
  const cols = 26;
  const rows = 9;
  const filled = 150;
  return (
    <svg viewBox="0 0 260 90" className="h-full w-full" aria-hidden="true">
      {Array.from({ length: rows * cols }, (_, i) => {
        const lived = i < filled;
        return (
          <circle
            key={i}
            cx={(i % cols) * 10 + 5}
            cy={Math.floor(i / cols) * 10 + 5}
            r="2.6"
            fill={lived ? color : "none"}
            stroke={color}
            strokeOpacity={lived ? 0 : 0.35}
            className="transition-[fill-opacity] duration-200"
            style={{
              fillOpacity: lived ? (shown ? (i === filled - 1 ? 1 : 0.6) : 0) : 0,
              transitionDelay: lived ? `${i * 7}ms` : "0ms",
            }}
          />
        );
      })}
      {/* This week */}
      <circle
        cx={((filled - 1) % cols) * 10 + 5}
        cy={Math.floor((filled - 1) / cols) * 10 + 5}
        r="2.6"
        fill="none"
        stroke={color}
        strokeWidth="1.25"
        className="art-ring"
      />
    </svg>
  );
}

// Markdown source on the left becomes a formatted page on the right.
function MarkdownToDoc({ color, shown }) {
  const src = [
    { w: 70, y: 22, head: true },
    { w: 96, y: 38 },
    { w: 84, y: 50 },
    { w: 60, y: 62 },
    { w: 90, y: 74 },
  ];
  return (
    <svg viewBox="0 0 260 100" className="h-full w-full" aria-hidden="true">
      {/* Source */}
      <text x="8" y="27" fontFamily="'Martian Mono Variable', monospace" fontSize="11" fill={color}>
        #
      </text>
      {src.map(({ w, y, head }, i) => (
        <rect
          key={y}
          x={head ? 20 : 8}
          y={y - 3}
          width={head ? w - 12 : w}
          height={head ? 7 : 4}
          rx="2"
          fill={color}
          fillOpacity={head ? 0.7 : 0.3}
          className={rise}
          style={{
            transformBox: "fill-box",
            transformOrigin: "left",
            transform: shown ? "scaleX(1)" : "scaleX(0)",
            transitionDelay: `${i * 90}ms`,
          }}
        />
      ))}
      {/* Arrow */}
      <path
        d="M118 50 h22 m-6 -6 l6 6 l-6 6"
        stroke="rgb(var(--c-ink-muted))"
        strokeWidth="1.5"
        fill="none"
        className="transition-opacity duration-300"
        style={{ opacity: shown ? 1 : 0, transitionDelay: "520ms" }}
      />
      {/* Document page */}
      <g
        className={rise}
        style={{ opacity: shown ? 1 : 0, transform: shown ? "none" : "translateY(6px)", transitionDelay: "700ms" }}
      >
        <rect x="156" y="8" width="96" height="84" rx="3" fill="rgb(var(--c-panel))" stroke="rgb(var(--c-line-strong))" strokeWidth="0.75" />
        <rect x="166" y="18" width="54" height="7" rx="1.5" fill="rgb(var(--c-ink))" />
        {[32, 40, 48].map((y, i) => (
          <rect key={y} x="166" y={y} width={[74, 70, 62][i]} height="3" rx="1.5" fill="rgb(var(--c-ink-muted))" fillOpacity="0.55" />
        ))}
        <rect x="166" y="58" width="76" height="22" rx="1.5" fill={color} fillOpacity="0.14" />
        <path d="M172 75 l10 -8 l8 5 l12 -10 l10 7 l10 -4" stroke={color} strokeWidth="1.25" fill="none" pathLength="100" className="art-draw" />
      </g>
    </svg>
  );
}

const motifs = {
  "ai-interviewer": Conversation,
  "effective-weeks": WeeksGrid,
  "markdown-convert": MarkdownToDoc,
};

const accents = {
  signal: "rgb(var(--c-signal))", // AI Interviewer
  ok: "rgb(var(--c-ok))", // Effective Weeks
  slate: "rgb(var(--c-slate))", // MarkdownConvert
};

export default function ProjectArt({ slug, accent = "signal", className = "" }) {
  const [ref, shown, live] = useShown();
  const Motif = motifs[slug] ?? Conversation;
  return (
    <div
      ref={ref}
      className={`project-art flex items-center justify-center overflow-hidden bg-well ${shown ? "is-shown" : ""} ${live ? "is-live" : ""} ${className}`}
    >
      <div className="h-[70%] w-[84%]">
        <Motif color={accents[accent] ?? accents.signal} shown={shown} />
      </div>
    </div>
  );
}
