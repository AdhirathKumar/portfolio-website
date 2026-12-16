import { lazy, Suspense, useRef, useState } from "react";
import { sendMessageStream } from "../api/chat";
import { appendExchange, loadToken, openChat, parseReply } from "../lib/chatStore";
import TraceBar from "./TraceBar";

const loadMarkdown = () => import("./MarkdownAnswer");
const MarkdownAnswer = lazy(loadMarkdown);

const SUGGESTIONS = [
  "What has Adhirath shipped?",
  "How does this chat remember context without a database?",
  "Is he open to new roles?",
];

const IDLE = { status: "idle" };
const now = () => performance.now();

/** The home page's AK Bot panel: ask a question, watch the answer stream, read the trace. */
export default function AskPanel() {
  const [input, setInput] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [trace, setTrace] = useState(IDLE);
  const [error, setError] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const inputRef = useRef(null);

  const busy = trace.status === "running";
  const { text, isFallback } = parseReply(answer);

  async function ask(raw) {
    const q = raw.trim();
    if (!q || busy) return;
    loadMarkdown();
    setQuestion(q);
    setInput("");
    setAnswer("");
    setError("");
    setAnnouncement("");
    setTrace({ status: "running", startedAt: now() });

    let finalText = "";
    let newToken = null;
    try {
      await sendMessageStream(
        loadToken(),
        q,
        (chunk) => {
          // Every ~40 new characters, release a few packets into the hero's request field
          if (Math.floor(chunk.length / 40) > Math.floor(finalText.length / 40)) {
            window.dispatchEvent(new Event("signal-burst"));
          }
          finalText = chunk;
          setAnswer(chunk);
        },
        (token) => {
          newToken = token;
        },
        (event) => {
          setTrace((tr) => {
            switch (event.type) {
              case "model":
                return { ...tr, model: event.model };
              case "first":
                return { ...tr, first: event.t };
              case "verified":
                return { ...tr, verified: true };
              case "done":
                return { ...tr, status: "done", done: event.t, chars: event.chars };
              default:
                return tr;
            }
          });
        },
      );
      appendExchange(q, finalText, newToken);
      setAnnouncement(`AK Bot answered: ${parseReply(finalText).text}`);
    } catch {
      setTrace((tr) => ({ ...tr, status: "error", done: now() - tr.startedAt }));
      setError("AK Bot couldn't be reached. Check your connection and ask again.");
    }
  }

  function onSubmit(e) {
    e.preventDefault();
    ask(input);
  }

  return (
    <section aria-labelledby="ask-heading" className="card overflow-hidden">
      <form onSubmit={onSubmit} className="flex flex-col gap-3 p-4 sm:p-5">
        <label id="ask-heading" htmlFor="ask-input" className="text-sm font-medium text-ink-soft">
          Ask AK Bot about my work
        </label>
        <div className="flex gap-2">
          <input
            ref={inputRef}
            id="ask-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onFocus={loadMarkdown}
            maxLength={1000}
            autoComplete="off"
            placeholder="What would you like to know?"
            className="field min-w-0 flex-1 bg-paper py-3 text-base"
          />
          <button type="submit" disabled={!input.trim() || busy} className="btn-primary shrink-0 px-5">
            {busy ? "Answering" : "Ask"}
          </button>
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Suggested questions">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => ask(s)}
              disabled={busy}
              className="rounded-md border border-line bg-paper px-2.5 py-1.5 text-left text-[13px] leading-snug text-ink-soft transition-colors hover:border-signal/50 hover:text-signal-strong disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>
      </form>

      {/* Answer */}
      {trace.status !== "idle" && (
        <div className="border-t border-line px-4 py-4 sm:px-5" aria-busy={busy}>
          <p className="mb-2 text-sm text-ink-muted">
            <span className="sr-only">You asked: </span>
            {question}
          </p>
          {error ? (
            <p className="text-[15px] text-error">{error}</p>
          ) : text ? (
            <div className="max-w-prose text-[15px] leading-relaxed text-ink-soft">
              <Suspense fallback={<p className="whitespace-pre-wrap">{text}</p>}>
                <MarkdownAnswer>{text}</MarkdownAnswer>
              </Suspense>
              {busy && <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-blink bg-signal" aria-hidden="true" />}
              {isFallback && (
                <p className="mt-3 text-[13px] text-amber-strong">
                  The AI models were busy, so this answer came from a simple local responder.
                </p>
              )}
            </div>
          ) : (
            <p className="text-[15px] text-ink-faint">Waiting for the first word…</p>
          )}

          {trace.status === "done" && !error && (
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={openChat} className="btn-secondary py-2 text-sm">
                Continue in chat
              </button>
              <button
                type="button"
                onClick={() => inputRef.current?.focus()}
                className="btn py-2 text-sm text-ink-soft hover:text-ink"
              >
                Ask something else
              </button>
            </div>
          )}
        </div>
      )}

      {/* Trace */}
      <div className="border-t border-line bg-paper/60 px-4 py-4 sm:px-5">
        <TraceBar trace={trace} text={text} />
        {trace.status === "idle" && (
          <p className="mt-3 text-[13px] text-ink-muted">
            Each answer is measured as it streams in: time to the first word, total time, which model
            answered, and whether the signed history token came back.
          </p>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </section>
  );
}
