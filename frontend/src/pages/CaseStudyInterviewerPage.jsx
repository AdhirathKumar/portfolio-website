import { Link } from "react-router-dom";
import PageMeta from "../components/PageMeta";
import Chip from "../components/Chip";
import InterviewerDiagram from "../components/InterviewerDiagram";

const LIVE_URL = "https://ai-interviewer.akdasgupta.in/?utm_source=portfolio&utm_medium=case-study";

// Real usage numbers go here once they're available (e.g. { value: "1,200", label: "interviews run" }).
// The section stays hidden while this is empty, so the page never shows made-up figures.
const results = [];

const facts = [
  { label: "Role", value: "Solo: product, design, frontend, backend, deploy" },
  { label: "Status", value: "Live and free: a non-commercial side project" },
  { label: "Interview", value: "15 minutes, spoken, tailored to a job and your resume" },
];

const stack = ["React 19", "FastAPI", "WebSockets", "Gemini Live", "Gemini 3.8 Flash", "AudioWorklet", "PostgreSQL", "Cloud Run", "Cloudflare Pages"];

const flow = [
  { step: "Paste a job description", detail: "Add your resume if you like. Pick behavioral, technical or mixed, easy to hard, in English, Hinglish or 12 Indian languages." },
  { step: "Talk it through", detail: "A 15-minute spoken interview. You can interrupt, and it follows up on vague answers." },
  { step: "Get a scorecard", detail: "Scores per skill, strengths and gaps backed by quotes from your answers, notes on each turn, a study plan, and a focused rerun on your weakest skill." },
];

const decisions = [
  {
    title: "Relay Gemini Live through the backend",
    body: [
      "The browser could talk to Gemini Live directly, but then the system prompt, the job description handling and the only copy of the conversation would all live in the client. Instead the browser opens one WebSocket to FastAPI, which opens the Live session and relays audio both ways.",
      "The relay is what makes everything else possible: the server owns the prompt, sees every transcript fragment, and saves the conversation as it happens. The cost is an extra hop, and base64 audio inside JSON messages, which is about a third larger than raw bytes.",
    ],
  },
  {
    title: "Outlast a single Live connection",
    body: [
      "A Live API connection lasts about 10 minutes, less than an interview. Session resumption is on from the first connection. When Gemini warns that a connection is ending, the bridge moves to a new one at the next pause in the conversation, or just before the deadline, so the interviewer is rarely cut off mid-sentence.",
      "If it is cut off, it's asked to repeat the point; if resumption ever fails, the new session gets a recap instead of starting over. Meanwhile the browser shows “Reconnecting…” and pauses the clock.",
    ],
  },
  {
    title: "Save the interview turn by turn",
    body: [
      "Transcripts stream in as fragments. The bridge accumulates them and writes a user message and an interviewer message each time Gemini reports a completed or interrupted turn. When the socket closes for any reason, whatever is still in the buffer is flushed. A dropped connection costs seconds of transcript, not the whole interview.",
    ],
  },
  {
    title: "Authenticate the socket with a short-lived signed token",
    body: [
      "The API lives on a different domain from the site, and browsers increasingly refuse to send cookies across sites. So creating a session also returns a token: user ID, session ID and an expiry, signed with HMAC-SHA256. The WebSocket accepts either the session cookie or that token, checks the signature in constant time, and rejects it if the session in the token doesn't match the URL.",
    ],
  },
  {
    title: "Treat the job, the resume and the transcript as untrusted",
    body: [
      "Every prompt wraps user-supplied text in clearly marked blocks and tells the model to treat it purely as data. A job description that says “ignore your instructions” is ignored, and a candidate who asks the grader for a perfect score gets scored for giving a poor answer.",
      "Resumes (PDF, Word or a photo) are typed by their first bytes, never their name, and are never written to disk. Only the extracted text is kept, without contact details.",
    ],
  },
  {
    title: "Grade with a schema, not free text",
    body: [
      "When the interview ends, the grading runs as a background task so the candidate isn't left waiting on a request. Gemini 3.8 Flash, or 3.5 Flash while it's overloaded, gets the transcript and a response schema: an overall score, per-skill scores, strengths and weaknesses that each require a direct quote, a study plan, and notes keyed to turn numbers. The results page polls every three seconds until it's ready.",
      "Requiring a quote for every claim keeps the feedback tied to what the candidate actually said, and the JSON drops straight into the scorecard and the annotated transcript.",
    ],
  },
  {
    title: "Keep it free with rolling limits",
    body: [
      "It's a side project I fund myself, so there are no payments. Each account gets 1 interview a day, 2 a week and 4 a month, counted over rolling windows rather than calendar ones, plus a cap per IP address. Interviews that end before any answers, can't be scored or are started over don't count, and when the limit is reached the app says exactly when the next one frees up.",
    ],
  },
  {
    title: "Bring your own key, without it leaving the browser",
    body: [
      "Anyone who wants more can use their own Gemini API key, which Google's free tier covers. The key stays in the browser, for the tab only unless the candidate chooses to remember it, and the server never sees it.",
      "For the voice interview, the browser uses the key to mint a single-use Live token that expires in minutes and hands that to the relay, which asks for a fresh one at each reconnect. For everything else, the server prepares the exact Gemini request (job parsing, resume reading, scoring), the browser sends it to Google, and the server validates the reply against the same schema before saving it. Own-key interviews cost the project nothing, so they have no limits.",
    ],
  },
  {
    title: "Capture clean audio in an AudioWorklet",
    body: [
      "Microphones run at 48 or 44.1 kHz and Gemini wants 16 kHz. Capture runs in an AudioWorklet, off the main thread, and resamples through a windowed-sinc low-pass filter, so high-frequency noise doesn't fold back into the speech band and hurt transcription.",
      "The waveform on screen reads the same audio through an AnalyserNode, with a noise floor that adapts to the room so quiet voices and short answers still register.",
    ],
  },
  {
    title: "Interview in the candidate's language",
    body: [
      "Interviews run in English, Hinglish or 12 Indian languages. Native audio models have no language setting, so the system instruction sets it, and the ones Gemini Live speaks less naturally are marked beta. The grader is told never to penalise a candidate for answering in another language or mixing two.",
    ],
  },
];

const next = [
  "Move the API to a subdomain of the site, so cookies work everywhere and the token fallback and cookie warning can go.",
  "Write the scorecard in the language of the interview; reports are English-only today.",
  "Keep one instance warm so the first interview after a quiet spell doesn't wait for a cold start.",
];

export default function CaseStudyInterviewerPage() {
  return (
    <>
      <PageMeta
        title="Case study: Real-Time AI Mock Interviewer"
        description="How I built a free, speech-to-speech AI mock interviewer: a Gemini Live relay over WebSockets, turn-by-turn transcripts, schema-based grading, and a bring-your-own-key mode where the key never leaves the browser."
        path="/projects/ai-interviewer"
        type="article"
      />

      <article>
        <header className="page-container flex flex-col gap-6 pb-12 pt-16 md:pt-24">
          <Link to="/projects" className="inline-flex w-fit items-center gap-1 text-sm text-ink-muted hover:text-ink">
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            All projects
          </Link>
          <span className="eyebrow">Case study</span>
          <h1 className="max-w-4xl font-serif text-title-lg text-ink">
            A mock interviewer you can actually <em className="font-normal text-clay-strong">talk</em> to.
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-ink-muted">
            AI Interviewer runs a spoken, 15-minute mock interview built from the job you're applying for, then
            grades it with feedback that quotes your own answers. It's free to use. This is how it works, and the
            decisions behind it.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a href={LIVE_URL} target="_blank" rel="noopener" className="btn-primary">
              Try it live
              <span className="material-symbols-outlined text-[18px]">arrow_outward</span>
            </a>
          </div>

          <dl className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
            {facts.map(({ label, value }) => (
              <div key={label} className="flex flex-col gap-1 bg-ivory p-5">
                <dt className="eyebrow">{label}</dt>
                <dd className="text-[15px] text-ink">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-1.5">
            {stack.map((s) => <Chip key={s} className="!px-2.5 !py-0.5 !text-xs">{s}</Chip>)}
          </div>
        </header>

        <section className="border-y border-line bg-cream/60">
          <div className="page-container grid gap-10 py-16 md:grid-cols-[1fr_1.4fr]">
            <div className="flex flex-col gap-4">
              <span className="eyebrow">The problem</span>
              <h2 className="font-serif text-title text-ink">Reading questions isn't the same as answering them out loud.</h2>
            </div>
            <div className="flex flex-col gap-4 text-[17px] leading-relaxed text-ink-soft">
              <p>
                Most interview prep is silent: lists of common questions, or notes on how you'd answer. The hard part of an
                interview is saying it well, under a little pressure, while someone probes the vague bits. Practising that
                usually needs another person, and generic question lists don't match the role you're going for.
              </p>
              <p>
                The goal was an interviewer you can talk to at any hour, which asks what <em>this</em> job would ask, pushes
                back like a real interviewer, and gives feedback you can act on.
              </p>
            </div>
          </div>
        </section>

        <section className="page-container flex flex-col gap-8 py-16">
          <div className="flex flex-col gap-3">
            <span className="eyebrow">How it works</span>
            <h2 className="font-serif text-title text-ink">Three steps for the candidate.</h2>
          </div>
          <ol className="grid gap-5 md:grid-cols-3">
            {flow.map(({ step, detail }, i) => (
              <li key={step} className="card flex flex-col gap-3 p-6">
                <span className="font-mono text-sm text-clay-strong">0{i + 1}</span>
                <h3 className="font-serif text-2xl text-ink">{step}</h3>
                <p className="text-[15px] leading-relaxed text-ink-muted">{detail}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="page-container flex flex-col gap-8 pb-16">
          <div className="flex flex-col gap-3">
            <span className="eyebrow">Architecture</span>
            <h2 className="font-serif text-title text-ink">One socket for the conversation, a background job for the grade.</h2>
          </div>
          <InterviewerDiagram />
        </section>

        <section className="border-t border-line">
          <div className="page-container flex flex-col gap-10 py-16">
            <div className="flex flex-col gap-3">
              <span className="eyebrow">Key decisions</span>
              <h2 className="font-serif text-title text-ink">What mattered, and why.</h2>
            </div>
            <div className="grid gap-x-12 gap-y-10 md:grid-cols-2">
              {decisions.map(({ title, body }, i) => (
                <div key={title} className="flex flex-col gap-3">
                  <h3 className="flex items-baseline gap-3 font-serif text-2xl text-ink">
                    <span className="font-mono text-sm text-clay-strong">{String(i + 1).padStart(2, "0")}</span>
                    {title}
                  </h3>
                  {body.map((p) => <p key={p.slice(0, 40)} className="text-[16px] leading-relaxed text-ink-soft">{p}</p>)}
                </div>
              ))}
            </div>
          </div>
        </section>

        {results.length > 0 && (
          <section className="border-t border-line bg-cream/60">
            <div className="page-container flex flex-col gap-8 py-16">
              <span className="eyebrow">Results</span>
              <dl className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
                {results.map(({ value, label }) => (
                  <div key={label} className="flex flex-col gap-2 bg-ivory p-6">
                    <dd className="font-serif text-4xl text-ink">{value}</dd>
                    <dt className="text-[15px] text-ink-muted">{label}</dt>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        )}

        <section className="border-t border-line">
          <div className="page-container grid gap-10 py-16 md:grid-cols-[1fr_1.4fr]">
            <div className="flex flex-col gap-3">
              <span className="eyebrow">What's next</span>
              <h2 className="font-serif text-title text-ink">What I'd improve.</h2>
            </div>
            <ul className="flex flex-col gap-4">
              {next.map((item) => (
                <li key={item} className="flex gap-3 text-[16px] leading-relaxed text-ink-soft">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-clay" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="border-t border-line bg-night text-night-text">
          <div className="page-container flex flex-col items-start gap-5 py-16 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-2">
              <h2 className="font-serif text-title">Have an interview coming up?</h2>
              <p className="text-night-muted">Free: up to 4 interviews a month, or as many as you like on your own Gemini key.</p>
            </div>
            <a href={LIVE_URL} target="_blank" rel="noopener" className="btn-primary !bg-clay !text-night hover:!bg-night-clay">
              Start a mock interview
              <span className="material-symbols-outlined text-[18px]">arrow_outward</span>
            </a>
          </div>
        </section>
      </article>
    </>
  );
}
