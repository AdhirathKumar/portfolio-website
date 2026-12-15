// Architecture of the AI Interviewer, for the case study page. Plain SVG in the site palette;
// on narrow screens its container scrolls sideways rather than shrinking the labels.

const Box = ({ x, y, w, h, title, lines = [], tone = "plain" }) => {
  const tones = {
    plain: "fill-white stroke-line-strong",
    group: "fill-ivory stroke-line",
    ai: "fill-clay-tint stroke-clay/60",
    data: "fill-sky-tint stroke-sky/40",
  };
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="12" className={`${tones[tone]}`} strokeWidth="1.25" />
      <text x={x + 14} y={y + 24} className="fill-ink font-sans text-[13px] font-semibold">{title}</text>
      {lines.map((line, i) => (
        <text key={line} x={x + 14} y={y + 44 + i * 17} className="fill-ink-muted font-mono text-[10.5px]">{line}</text>
      ))}
    </g>
  );
};

const Group = ({ x, y, w, h, label }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="16" className="fill-cream/60 stroke-line" strokeWidth="1" strokeDasharray="4 4" />
    <text x={x + 16} y={y + 22} className="fill-ink-muted font-mono text-[10px] uppercase tracking-[0.08em]">{label}</text>
  </g>
);

// Straight arrow with an optional label; `both` draws a head at each end
const Arrow = ({ x1, y1, x2, y2, label, lx, ly, anchor = "middle", both = false }) => (
  <g>
    <line x1={x1} y1={y1} x2={x2} y2={y2} className="stroke-ink-faint" strokeWidth="1.5"
      markerEnd="url(#arrow)" markerStart={both ? "url(#arrow-start)" : undefined} />
    {label && (
      <text x={lx ?? (x1 + x2) / 2} y={ly ?? (y1 + y2) / 2 - 7} textAnchor={anchor} className="fill-ink-soft font-sans text-[11px]">
        {label}
      </text>
    )}
  </g>
);

export default function InterviewerDiagram() {
  return (
    <figure className="flex flex-col gap-3">
      <div className="overflow-x-auto rounded-2xl border border-line bg-white p-4 sm:p-6">
        <svg
          viewBox="0 0 940 500"
          className="h-auto w-full min-w-[760px]"
          role="img"
          aria-labelledby="diagram-title diagram-desc"
        >
          <title id="diagram-title">AI Interviewer architecture</title>
          <desc id="diagram-desc">
            The browser captures the microphone in an AudioWorklet and streams 16 kHz audio over a WebSocket to a
            FastAPI service on Cloud Run, which relays it to Gemini Live and streams the interviewer's 24 kHz voice
            and live transcripts back. The service saves each completed turn to PostgreSQL. When the interview ends,
            a background task sends the transcript to Gemini 3.8 Flash (or 3.5 Flash while it's overloaded), which
            returns a JSON scorecard that is stored and then fetched by the results page, which polls every three
            seconds. A candidate can instead use their own Gemini key, which stays in the browser: it mints
            single-use Live tokens for the relay and sends the scoring request to Gemini itself.
          </desc>
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" className="fill-ink-faint" />
            </marker>
            <marker id="arrow-start" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M10,0 L0,5 L10,10 z" className="fill-ink-faint" />
            </marker>
          </defs>

          {/* Browser */}
          <Group x={10} y={10} w={250} h={480} label="Browser · React" />
          <Box x={28} y={48} w={214} h={78} title="Microphone" lines={["AudioWorklet → 16 kHz PCM", "low-pass resampling, over WS"]} />
          <Box x={28} y={140} w={214} h={78} title="Interviewer's voice" lines={["24 kHz PCM playback", "stops on interruption"]} />
          <Box x={28} y={232} w={214} h={62} title="Live visualizer" lines={["AnalyserNode taps, read-only"]} />
          <Box x={28} y={308} w={214} h={68} title="Own key (optional)" lines={["never leaves the browser", "mints 1-use Live tokens"]} />
          <Box x={28} y={390} w={214} h={82} title="Results page" lines={["polls results every 3 s", "scorecard + transcript notes"]} />

          {/* Backend */}
          <Group x={300} y={10} w={320} h={480} label="FastAPI · Cloud Run" />
          <Box x={318} y={48} w={284} h={78} title="WebSocket  /sessions/{id}/stream" lines={["auth: session cookie, or a 1-hour", "HMAC token bound to user + session"]} />
          <Box x={318} y={140} w={284} h={78} title="Gemini Live bridge" lines={["send and receive run as tasks", "hands over on GoAway at a pause"]} />
          <Box x={318} y={232} w={284} h={62} title="Turn writer" lines={["saves each turn; flushes on disconnect"]} />
          <Box x={318} y={308} w={284} h={62} title="POST /sessions/{id}/end" lines={["queues analysis as a background task"]} />

          {/* Models and data */}
          <Box x={670} y={48} w={260} h={110} tone="ai" title="Gemini Live" lines={["gemini-3.8-live", "voice in → voice out", "+ input/output transcripts", "resumes across ~10 min links"]} />
          <Box x={670} y={276} w={260} h={94} tone="ai" title="Gemini 3.8 Flash" lines={["3.5 Flash while overloaded", "response schema → JSON: scores,", "quotes, study plan, turn notes"]} />
          <Box x={318} y={400} w={284} h={72} tone="data" title="PostgreSQL · Supabase" lines={["users, jobs, sessions,", "messages, analysis_results"]} />

          {/* Live path */}
          <Arrow x1={242} y1={80} x2={318} y2={80} label="mic audio" />
          <Arrow x1={318} y1={172} x2={242} y2={172} label="voice + text" />
          <Arrow x1={602} y1={165} x2={670} y2={110} both label="PCM + transcripts" lx={610} ly={192} anchor="start" />
          <Arrow x1={460} y1={126} x2={460} y2={140} />
          <Arrow x1={460} y1={218} x2={460} y2={232} />
          <path d="M318,263 H306 V430 H318" fill="none" className="stroke-ink-faint" strokeWidth="1.5" markerEnd="url(#arrow)" />
          <text x={298} y={350} textAnchor="end" className="fill-ink-soft font-sans text-[11px]">each turn</text>

          {/* After the interview */}
          <Arrow x1={602} y1={339} x2={670} y2={325} label="transcript" lx={636} ly={320} />
          <path d="M800,370 V436 H602" fill="none" className="stroke-ink-faint" strokeWidth="1.5" markerEnd="url(#arrow)" />
          <text x={808} y={410} className="fill-ink-soft font-sans text-[11px]">scorecard stored</text>
          <Arrow x1={318} y1={452} x2={242} y2={452} both label="results API" lx={280} ly={470} />
        </svg>
      </div>
      <figcaption className="text-center text-sm text-ink-muted">
        The live interview runs over one WebSocket; scoring happens after it ends, in the background. With an own
        key, the browser supplies the Live token and runs the scoring request itself.
      </figcaption>
    </figure>
  );
}
