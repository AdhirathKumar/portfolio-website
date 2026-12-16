import { useEffect, useRef, useState } from "react";

// Small moving schematics for the three focus areas on the home page. Dashed lines carry data
// (the .flow class in index.css) and only move while the schematic is on screen.
//
//   pipeline: documents -> chunk -> embed -> model, answers coming out the end
//   api:      one client -> an API -> three services, fanned out
//   delivery: a commit moving through build, test and deploy, on a loop

function useLive() {
  const ref = useRef(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, live];
}

const box = "fill-panel stroke-line-strong";

function Pipeline() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <rect key={i} x={6 + i * 4} y={22 - i * 4} width="34" height="42" rx="3" className={box} strokeWidth="1" />
      ))}
      <path d="M52 40 H86" className="flow stroke-signal" strokeWidth="1.5" fill="none" />
      <rect x="86" y="26" width="40" height="28" rx="4" className={box} strokeWidth="1" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={94 + i * 9} y="36" width="6" height="8" rx="1" className="fill-ink-faint" />
      ))}
      <path d="M126 40 H158" className="flow stroke-signal" strokeWidth="1.5" fill="none" />
      <rect x="158" y="26" width="40" height="28" rx="4" className={box} strokeWidth="1" />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={167 + i * 7.5} cy="40" r="2" className="fill-signal" opacity={0.35 + i * 0.2} />
      ))}
      <path d="M198 40 H232" className="flow stroke-signal" strokeWidth="1.5" fill="none" />
      <rect x="232" y="20" width="46" height="40" rx="6" className="fill-ink" />
      <circle cx="255" cy="40" r="7" className="glyph-pulse fill-none stroke-signal-tint" strokeWidth="1.5" />
      <path d="M278 40 H306" className="flow flow-slow stroke-ok" strokeWidth="1.5" fill="none" />
    </>
  );
}

function Api() {
  const ys = [14, 40, 66];
  return (
    <>
      <circle cx="22" cy="40" r="12" className={box} strokeWidth="1" />
      <path d="M34 40 H96" className="flow stroke-signal" strokeWidth="1.5" fill="none" />
      <rect x="96" y="18" width="76" height="44" rx="6" className="fill-ink" />
      <text x="134" y="45" textAnchor="middle" className="fill-paper font-mono text-[11px]">/api</text>
      {ys.map((y, i) => (
        <g key={y}>
          <path
            d={`M172 40 C 200 40, 204 ${y}, 232 ${y}`}
            className={`flow stroke-signal ${i === 1 ? "" : "flow-slow"}`}
            strokeWidth="1.5"
            fill="none"
          />
          <rect x="232" y={y - 9} width="64" height="18" rx="3" className={box} strokeWidth="1" />
          <rect x="240" y={y - 2} width={[30, 42, 22][i]} height="4" rx="2" className="fill-ink-faint" />
        </g>
      ))}
    </>
  );
}

function Delivery() {
  const stages = [0, 1, 2];
  return (
    <>
      <path d="M8 40 H300" className="stroke-line-strong" strokeWidth="1" />
      {stages.map((i) => (
        <g key={i}>
          <rect x={40 + i * 88} y="22" width="72" height="36" rx="4" className={box} strokeWidth="1" />
          <rect x={40 + i * 88} y="22" width="72" height="36" rx="4" className="glyph-stage fill-ok-tint stroke-ok" strokeWidth="1"
            style={{ animationDelay: `${[0.84, 1.92, 3][i]}s` }} />
          <rect x={52 + i * 88} y="37" width={[34, 26, 44][i]} height="6" rx="3" className="fill-ink-faint" />
        </g>
      ))}
      <circle cx="8" cy="40" r="5" className="glyph-commit fill-signal" />
    </>
  );
}

const GLYPHS = { pipeline: Pipeline, api: Api, delivery: Delivery };

export default function FocusGlyph({ kind }) {
  const [ref, live] = useLive();
  const Glyph = GLYPHS[kind];
  if (!Glyph) return null;
  return (
    <div ref={ref} className={`focus-glyph rounded-md bg-well/60 px-3 py-5 ${live ? "is-live" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 310 80" className="h-auto w-full overflow-visible">
        <Glyph />
      </svg>
    </div>
  );
}
