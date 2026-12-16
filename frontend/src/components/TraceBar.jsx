import { useEffect, useState } from "react";

// Live trace of one AK Bot request, drawn from timings measured in the browser.
// trace: { status: "idle" | "running" | "done" | "error", startedAt, first, done, model, chars, verified }
// (first/done are milliseconds since the request started; startedAt is a performance.now() stamp.)

const STEP = 500; // ms between ticks

function useElapsed(trace) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (trace.status !== "running") return;
    let raf;
    const tick = () => {
      setNow(performance.now() - trace.startedAt);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [trace.status, trace.startedAt]);
  if (trace.status === "done") return trace.done ?? 0;
  if (trace.status === "running") return now;
  return 0;
}

const seconds = (ms) => (ms == null ? "—" : ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(2)} s`);

function wordsIn(chars, text) {
  if (text) return text.trim().split(/\s+/).filter(Boolean).length;
  return chars ? Math.round(chars / 5.7) : 0;
}

export default function TraceBar({ trace, text }) {
  const elapsed = useElapsed(trace);
  const scale = Math.max(2000, Math.ceil((elapsed + 250) / STEP) * STEP);
  const pct = (ms) => `${Math.min(100, (ms / scale) * 100)}%`;

  const first = trace.first ?? null;
  const waitingEnd = first ?? elapsed;
  const words = trace.status === "idle" ? null : wordsIn(trace.chars, text);
  const streamMs = trace.done != null && first != null ? trace.done - first : null;
  const rate = words && streamMs > 0 ? `${Math.round(words / (streamMs / 1000))} words/s` : "—";

  const ticks = [];
  for (let t = 0; t <= scale; t += STEP) ticks.push(t);

  const isFallback = trace.model === "local-fallback";

  return (
    <div role="group" aria-label="Request trace" className="flex flex-col gap-3">
      {/* Timeline */}
      <div className="relative h-9" aria-hidden="true">
        {/* Ticks */}
        {ticks.map((t) => (
          <span
            key={t}
            className="absolute bottom-0 flex -translate-x-1/2 flex-col items-center gap-1 transition-[left] duration-200 ease-out"
            style={{ left: pct(t) }}
          >
            {t % 1000 === 0 && <span className="data text-[10px] text-ink-faint">{t / 1000}s</span>}
            <span className={`w-px ${t % 1000 === 0 ? "h-2 bg-line-strong" : "h-1 bg-line"}`} />
          </span>
        ))}
        {/* Baseline */}
        <span className="absolute inset-x-0 bottom-0 h-px bg-line-strong" />

        {trace.status !== "idle" && (
          <>
            {/* Waiting for the first word */}
            <span
              className="absolute bottom-0 left-0 h-[3px] bg-amber transition-[width] duration-75"
              style={{ width: pct(waitingEnd) }}
            />
            {/* Streaming */}
            {first != null && (
              <span
                className="absolute bottom-0 h-[3px] bg-signal"
                style={{ left: pct(first), width: `calc(${pct(elapsed)} - ${pct(first)})` }}
              />
            )}
            {first != null && (
              <span
                className="absolute bottom-[-3px] h-[9px] w-[9px] -translate-x-1/2 rounded-full border-2 border-paper bg-amber"
                style={{ left: pct(first) }}
              />
            )}
            {trace.status === "done" && (
              <span
                className="absolute bottom-[-3px] h-[9px] w-[9px] -translate-x-1/2 bg-ink"
                style={{ left: pct(trace.done) }}
              />
            )}
          </>
        )}
      </div>

      {/* Readouts */}
      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
        <Readout label="Model" value={trace.model ?? "—"} warn={isFallback} />
        <Readout label="First word" value={seconds(first)} accent="amber" />
        <Readout label="Total" value={seconds(trace.status === "idle" ? null : trace.done ?? elapsed)} />
        <Readout label="Words" value={words ?? "—"} />
        <Readout label="Rate" value={rate} />
        <Readout
          label="History token"
          value={trace.verified ? "Signed" : trace.status === "running" ? "Waiting" : "—"}
          ok={trace.verified}
        />
      </dl>
    </div>
  );
}

function Readout({ label, value, accent, ok, warn }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="flex items-center gap-1.5 text-xs text-ink-muted">
        {accent === "amber" && <span className="h-[3px] w-3 bg-amber" aria-hidden="true" />}
        {label}
      </dt>
      <dd
        className={`data truncate text-[13px] ${ok ? "text-ok" : warn ? "text-amber-strong" : "text-ink"}`}
        title={typeof value === "string" ? value : undefined}
      >
        {value}
      </dd>
    </div>
  );
}
