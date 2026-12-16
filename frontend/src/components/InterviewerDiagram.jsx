import { useId, useRef } from "react";
import { m, LazyMotion, domAnimation, useInView, useReducedMotion } from "motion/react";

// Architecture of the AI Interviewer, for the case study page.
//
// When the figure scrolls into view it steps through the real flow once: each stage lights up
// in order and a short pulse runs along each connection as it draws. Only opacity and stroke
// dash values animate. With reduced motion the fully lit diagram renders immediately.
//
// Wide screens get the three-column layout (browser, FastAPI, models and data); narrower ones
// get a single column of the same stages in flow order, with side rails for the jumps.

const EASE = [0.16, 1, 0.3, 1];
const STEP = 0.38; // seconds between stages
const DRAW = 0.36; // time for a connection to draw
const PULSE = 0.14; // pulse length, as a fraction of the connection

// What each stage is. `short` is the title used in the narrow layout.
const NODES = {
  mic: { title: "Microphone", host: "Browser", lines: ["AudioWorklet, 16 kHz PCM", "low-pass resampling"] },
  voice: { title: "Interviewer's voice", host: "Browser", lines: ["24 kHz PCM playback", "stops on interruption"] },
  viz: { title: "Live visualizer", host: "Browser", lines: ["AnalyserNode taps, read-only"] },
  key: { title: "Own key (optional)", host: "Browser", lines: ["never leaves the browser", "mints single-use Live tokens"], dashed: true },
  results: { title: "Results page", host: "Browser", lines: ["polls results every 3 s", "scorecard and transcript notes"] },
  ws: { title: "WebSocket /sessions/{id}/stream", short: "WebSocket endpoint", host: "Cloud Run", lines: ["auth: session cookie, or a 1-hour", "HMAC token bound to user + session"] },
  bridge: { title: "Gemini Live bridge", host: "Cloud Run", lines: ["send and receive run as tasks", "hands over on GoAway at a pause"] },
  turns: { title: "Turn writer", host: "Cloud Run", lines: ["saves each turn; flushes on disconnect"] },
  end: { title: "POST /sessions/{id}/end", host: "Cloud Run", lines: ["queues analysis as a background task"] },
  live: { title: "Gemini Live", host: "Google", lines: ["gemini-3.8-live", "voice in, voice out", "with input and output transcripts", "resumes across ~10 min links"] },
  flash: { title: "Gemini 3.8 Flash", host: "Google", lines: ["3.5 Flash while overloaded", "response schema: JSON scores,", "quotes, study plan, turn notes"] },
  db: { title: "PostgreSQL (Supabase)", short: "PostgreSQL", host: "Supabase", lines: ["users, jobs, sessions,", "messages, analysis_results"] },
};

// Connections, drawn from `from` to `to`. `both` puts a head at each end.
const EDGES = {
  micWs: { from: "mic", to: "ws", label: "mic audio" },
  wsBridge: { from: "ws", to: "bridge" },
  bridgeLive: { from: "bridge", to: "live", label: "PCM + transcripts", both: true },
  bridgeVoice: { from: "bridge", to: "voice", label: "voice + text" },
  bridgeTurns: { from: "bridge", to: "turns" },
  turnsDb: { from: "turns", to: "db", label: "each turn" },
  endFlash: { from: "end", to: "flash", label: "transcript" },
  flashDb: { from: "flash", to: "db", label: "scorecard stored" },
  dbResults: { from: "db", to: "results", label: "results API", both: true },
};

// The order the flow lights up in. The own-key path is an alternative, so it stays unlit.
const STEPS = [
  { nodes: ["mic", "viz"] },
  { edges: ["micWs"], nodes: ["ws"] },
  { edges: ["wsBridge"], nodes: ["bridge"] },
  { edges: ["bridgeLive"], nodes: ["live"] },
  { edges: ["bridgeVoice"], nodes: ["voice"] },
  { edges: ["bridgeTurns"], nodes: ["turns"] },
  { edges: ["turnsDb"], nodes: ["db"] },
  { nodes: ["end"] },
  { edges: ["endFlash"], nodes: ["flash"] },
  { edges: ["flashDb"] },
  { edges: ["dbResults"], nodes: ["results"] },
];

const nodeDelay = {};
const edgeDelay = {};
STEPS.forEach(({ nodes = [], edges = [] }, i) => {
  const start = i * STEP;
  edges.forEach((id) => { edgeDelay[id] = start; });
  // A stage lights as its incoming connection arrives
  nodes.forEach((id) => { nodeDelay[id] = start + (edges.length ? DRAW * 0.8 : 0); });
});

const fade = {
  off: { opacity: 0 },
  on: (delay) => ({ opacity: 1, transition: { delay, duration: 0.25, ease: EASE } }),
};

const draw = {
  off: { pathLength: 0, opacity: 0 },
  on: (delay) => ({
    pathLength: 1,
    opacity: 1,
    transition: { pathLength: { delay, duration: DRAW, ease: EASE }, opacity: { delay, duration: 0.01 } },
  }),
};

const pulse = {
  off: { pathLength: PULSE, pathOffset: 0, opacity: 0 },
  on: (delay) => ({
    pathOffset: 1 - PULSE,
    opacity: [0, 1, 1, 0],
    transition: {
      pathOffset: { delay, duration: DRAW, ease: EASE },
      opacity: { delay, duration: DRAW + 0.12, times: [0, 0.1, 0.7, 1] },
    },
  }),
};

// ---- Wide layout (viewBox 940 × 500) ----

const WIDE_NODES = {
  mic: { x: 28, y: 48, w: 214, h: 78 },
  voice: { x: 28, y: 140, w: 214, h: 78 },
  viz: { x: 28, y: 232, w: 214, h: 62 },
  key: { x: 28, y: 308, w: 214, h: 68 },
  results: { x: 28, y: 390, w: 214, h: 82 },
  ws: { x: 318, y: 48, w: 284, h: 78 },
  bridge: { x: 318, y: 140, w: 284, h: 78 },
  turns: { x: 318, y: 232, w: 284, h: 62 },
  end: { x: 318, y: 308, w: 284, h: 62 },
  db: { x: 318, y: 400, w: 284, h: 72 },
  live: { x: 670, y: 48, w: 260, h: 110 },
  flash: { x: 670, y: 276, w: 260, h: 94 },
};

const WIDE_EDGES = {
  micWs: { d: "M242,80 H318", lx: 280, ly: 73 },
  wsBridge: { d: "M460,126 V140" },
  bridgeLive: { d: "M602,165 L670,110", lx: 610, ly: 192, anchor: "start" },
  bridgeVoice: { d: "M318,172 H242", lx: 280, ly: 165 },
  bridgeTurns: { d: "M460,218 V232" },
  turnsDb: { d: "M318,263 H306 V430 H318", lx: 298, ly: 350, anchor: "end" },
  endFlash: { d: "M602,339 L670,325", lx: 636, ly: 320 },
  flashDb: { d: "M800,370 V436 H602", lx: 808, ly: 410, anchor: "start" },
  dbResults: { d: "M318,452 H242", lx: 280, ly: 470 },
};

const WIDE = {
  viewBox: "0 0 940 500",
  nodes: WIDE_NODES,
  edges: WIDE_EDGES,
  groups: [
    { x: 10, y: 10, w: 250, h: 480, label: "Browser (React)" },
    { x: 300, y: 10, w: 320, h: 480, label: "FastAPI on Cloud Run" },
  ],
  phases: [],
  showHost: false,
};

// ---- Narrow layout: one column in flow order, computed from the node list ----

const NARROW_ORDER = ["mic", "ws", "bridge", "live", "voice", "turns", "db", null, "end", "flash", "results"];
const N = { width: 340, x: 28, w: 284, gap: 40, break: 64, top: 32, railL: 12, railR: 328 };

function buildNarrow() {
  const nodes = {};
  const phases = [{ x: N.x, y: 18, label: "During the interview" }];
  let y = N.top;
  let gap = 0;
  NARROW_ORDER.forEach((id) => {
    if (id === null) {
      phases.push({ x: N.x, y: y + 38, label: "After the interview" });
      gap = N.break;
      return;
    }
    y += gap;
    const h = NODES[id].lines.length * 16 + 38;
    nodes[id] = { x: N.x, y, w: N.w, h };
    y += h;
    gap = N.gap;
  });

  const cx = N.x + N.w / 2;
  const mid = (n) => n.y + n.h / 2;
  // Straight connection down to the next stage, or a rail down the left or right side
  const straight = (a, b, side = "right") => ({
    d: `M${cx},${a.y + a.h} V${b.y}`,
    lx: side === "right" ? cx + 10 : cx - 10,
    ly: (a.y + a.h + b.y) / 2 + 4,
    anchor: side === "right" ? "start" : "end",
  });
  const rail = (a, b, side) => {
    const edgeX = side === "left" ? N.x : N.x + N.w;
    const railX = side === "left" ? N.railL : N.railR;
    return {
      d: `M${edgeX},${mid(a)} H${railX} V${mid(b)} H${edgeX}`,
      lx: side === "left" ? N.x + 10 : N.x + N.w - 10,
      ly: b.y - 14,
      anchor: side === "left" ? "start" : "end",
    };
  };

  const n = nodes;
  const edges = {
    micWs: straight(n.mic, n.ws),
    wsBridge: straight(n.ws, n.bridge),
    bridgeLive: straight(n.bridge, n.live),
    bridgeVoice: rail(n.bridge, n.voice, "left"),
    bridgeTurns: rail(n.bridge, n.turns, "right"),
    turnsDb: straight(n.turns, n.db, "left"),
    endFlash: straight(n.end, n.flash),
    flashDb: rail(n.flash, n.db, "right"),
    dbResults: rail(n.db, n.results, "left"),
  };

  return { viewBox: `0 0 ${N.width} ${y + 12}`, nodes, edges, groups: [], phases, showHost: true };
}

const NARROW = buildNarrow();

function Node({ id, box, showHost }) {
  const { title, short, host, lines, dashed } = NODES[id];
  const { x, y, w, h } = box;
  const lit = id in nodeDelay;
  return (
    <g>
      <rect
        x={x} y={y} width={w} height={h} rx="6"
        className="fill-panel stroke-line-strong"
        strokeWidth="1"
        strokeDasharray={dashed ? "4 4" : undefined}
      />
      {lit && (
        <m.rect
          x={x + 0.5} y={y + 0.5} width={w - 1} height={h - 1} rx="5.5"
          className="fill-signal-tint/40 stroke-signal"
          strokeWidth="1.5"
          variants={fade}
          custom={nodeDelay[id]}
        />
      )}
      <text x={x + 14} y={y + 24} className="fill-ink font-sans text-[13px] font-semibold">
        {showHost ? short ?? title : title}
      </text>
      {showHost && (
        <text x={x + w - 14} y={y + 24} textAnchor="end" className="fill-ink-muted font-sans text-[11px]">{host}</text>
      )}
      {lines.map((line, i) => (
        <text key={line} x={x + 14} y={y + 44 + i * 16} className="fill-ink-muted font-sans text-[12px]">{line}</text>
      ))}
    </g>
  );
}

function Edge({ id, path, markers, animate }) {
  const { label, both } = EDGES[id];
  const delay = edgeDelay[id];
  return (
    <g>
      <path d={path.d} fill="none" className="stroke-ink-faint" strokeWidth="1.25"
        markerEnd={markers.base} markerStart={both ? markers.baseStart : undefined} />
      <m.path d={path.d} fill="none" className="stroke-signal" strokeWidth="1.75" variants={draw} custom={delay} />
      <m.path d={path.d} fill="none" className="stroke-signal" strokeWidth="1.75"
        markerEnd={markers.lit} markerStart={both ? markers.litStart : undefined}
        variants={fade} custom={delay + DRAW * 0.8} />
      {animate && (
        <m.path d={path.d} fill="none" className="stroke-signal-strong" strokeWidth="3.5" strokeLinecap="round"
          variants={pulse} custom={delay} />
      )}
      {label && (
        <text x={path.lx} y={path.ly} textAnchor={path.anchor ?? "middle"} className="fill-ink-soft font-sans text-[11px]">
          {label}
        </text>
      )}
    </g>
  );
}

function Diagram({ layout, state, reduce, className }) {
  const uid = useId().replace(/:/g, "");
  const ids = {
    title: `${uid}-title`,
    desc: `${uid}-desc`,
  };
  const markers = {
    base: `url(#${uid}-base)`,
    baseStart: `url(#${uid}-base-start)`,
    lit: `url(#${uid}-lit)`,
    litStart: `url(#${uid}-lit-start)`,
  };
  const marker = (id, d, cls, refX) => (
    <marker id={`${uid}-${id}`} viewBox="0 0 10 10" refX={refX} refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d={d} className={cls} />
    </marker>
  );

  return (
    <m.svg
      viewBox={layout.viewBox}
      className={className}
      role="img"
      aria-labelledby={`${ids.title} ${ids.desc}`}
      initial={reduce ? false : "off"}
      animate={state}
    >
      <title id={ids.title}>AI Interviewer architecture</title>
      <desc id={ids.desc}>
        The browser captures the microphone in an AudioWorklet and streams 16 kHz audio over a WebSocket to a
        FastAPI service on Cloud Run, which relays it to Gemini Live and streams the interviewer's 24 kHz voice
        and live transcripts back. The service saves each completed turn to PostgreSQL. When the interview ends,
        a background task sends the transcript to Gemini 3.8 Flash (or 3.5 Flash while it's overloaded), which
        returns a JSON scorecard that is stored and then fetched by the results page, which polls every three
        seconds. A candidate can instead use their own Gemini key, which stays in the browser: it mints
        single-use Live tokens for the relay and sends the scoring request to Gemini itself.
      </desc>
      <defs>
        {marker("base", "M0,0 L10,5 L0,10 z", "fill-ink-faint", 9)}
        {marker("base-start", "M10,0 L0,5 L10,10 z", "fill-ink-faint", 1)}
        {marker("lit", "M0,0 L10,5 L0,10 z", "fill-signal", 9)}
        {marker("lit-start", "M10,0 L0,5 L10,10 z", "fill-signal", 1)}
      </defs>

      {layout.groups.map((g) => (
        <g key={g.label}>
          <rect x={g.x} y={g.y} width={g.w} height={g.h} rx="6" className="fill-well/50 stroke-line" strokeWidth="1" />
          <text x={g.x + 16} y={g.y + 24} className="fill-ink-muted font-sans text-[12px] font-medium">{g.label}</text>
        </g>
      ))}
      {layout.phases.map((p) => (
        <text key={p.label} x={p.x} y={p.y} className="fill-ink-muted font-sans text-[12px] font-medium">{p.label}</text>
      ))}

      {Object.entries(layout.nodes).map(([id, box]) => (
        <Node key={id} id={id} box={box} showHost={layout.showHost} />
      ))}
      {Object.entries(layout.edges).map(([id, path]) => (
        <Edge key={id} id={id} path={path} markers={markers} animate={!reduce} />
      ))}
    </m.svg>
  );
}

export default function InterviewerDiagram() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const reduce = useReducedMotion();
  const state = reduce || inView ? "on" : "off";

  return (
    <LazyMotion features={domAnimation} strict>
      <figure className="flex flex-col gap-4">
        <div ref={ref} className="rounded-md border border-line p-3 sm:p-6">
          <Diagram layout={WIDE} state={state} reduce={reduce} className="hidden h-auto w-full lg:block" />
          <Diagram layout={NARROW} state={state} reduce={reduce} className="mx-auto h-auto w-full max-w-md lg:hidden" />
        </div>
        <figcaption className="max-w-prose text-sm text-ink-muted">
          The live interview runs over one WebSocket; scoring happens after it ends, in the background. With your
          own key, the browser supplies the Live token and runs the scoring request itself.
        </figcaption>
      </figure>
    </LazyMotion>
  );
}
