import { Link } from "react-router-dom";
import PageMeta from "../components/PageMeta";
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

// The limits the design had to work within, restated from the decisions below
const constraints = [
  "A Gemini Live connection lasts about 10 minutes; an interview lasts 15.",
  "The API lives on a different domain from the site, and browsers increasingly refuse cross-site cookies.",
  "It's a free side project I fund myself: no payments, so usage needs limits.",
  "Job descriptions, resumes and transcripts are user-supplied text that ends up in prompts.",
  "Microphones record at 48 or 44.1 kHz; Gemini Live wants 16 kHz.",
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

const ExternalIcon = () => (
  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">north_east</span>
);

// A document section: title in the left column, content on the right, separated by a hairline
function Section({ id, title, lede, children, wide }) {
  return (
    <section aria-labelledby={id} className="border-t border-line">
      <div className="page-container py-20 md:py-24">
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-12">
          <h2 id={id} className="heading">{title}</h2>
          <div className="flex max-w-prose flex-col gap-5">
            {lede && <p className="text-lede text-ink">{lede}</p>}
            {!wide && children}
          </div>
        </div>
        {wide && <div className="mt-12">{children}</div>}
      </div>
    </section>
  );
}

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
        <header className="page-container pb-20 pt-16 md:pb-24 md:pt-24">
          <Link to="/projects" className="text-sm text-ink-muted transition-colors hover:text-ink">
            All projects
          </Link>
          <p className="eyebrow mt-10">Case study</p>
          <h1 className="heading-lg mt-3 max-w-4xl">A mock interviewer you can actually talk to</h1>

          <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-16">
            <div className="flex flex-col items-start gap-8">
              <p className="max-w-2xl text-lede text-ink-muted">
                AI Interviewer runs a spoken, 15-minute mock interview built from the job you're applying for, then
                grades it with feedback that quotes your own answers. It's free to use. This is how it works, and the
                decisions behind it.
              </p>
              <a href={LIVE_URL} target="_blank" rel="noopener" className="btn-primary">
                Try it live
                <ExternalIcon />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>

            <dl className="border-t border-line text-[15px]">
              {facts.map(({ label, value }) => (
                <div key={label} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4 border-b border-line py-3">
                  <dt className="text-ink-muted">{label}</dt>
                  <dd className="text-ink">{value}</dd>
                </div>
              ))}
              <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4 border-b border-line py-3">
                <dt className="text-ink-muted">Stack</dt>
                <dd>
                  <ul className="flex flex-wrap gap-1.5">
                    {stack.map((s) => (
                      <li key={s} className="rounded border border-line px-2 py-0.5 text-[13px] leading-5 text-ink-soft">{s}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
          </div>
        </header>

        <Section id="problem" title="Problem" lede="Reading questions isn't the same as answering them out loud.">
          <p className="text-ink-soft">
            Most interview prep is silent: lists of common questions, or notes on how you'd answer. The hard part of an
            interview is saying it well, under a little pressure, while someone probes the vague bits. Practising that
            usually needs another person, and generic question lists don't match the role you're going for.
          </p>
          <p className="text-ink-soft">
            The goal was an interviewer you can talk to at any hour, which asks what this job would ask, pushes
            back like a real interviewer, and gives feedback you can act on.
          </p>
        </Section>

        <Section id="constraints" title="Constraints">
          <ul className="border-t border-line">
            {constraints.map((item) => (
              <li key={item} className="border-b border-line py-3 text-ink-soft">{item}</li>
            ))}
          </ul>
        </Section>

        <Section id="flow" title="How it works" lede="Three steps for the candidate.">
          <ol className="border-t border-line">
            {flow.map(({ step, detail }, i) => (
              <li key={step} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-2 border-b border-line py-5">
                <span className="font-medium tabular-nums text-ink-muted" aria-hidden="true">{i + 1}.</span>
                <div className="flex flex-col gap-1.5">
                  <h3 className="text-lg font-semibold text-ink">{step}</h3>
                  <p className="text-[16px] text-ink-muted">{detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section
          id="architecture"
          title="Architecture"
          lede="One socket for the conversation, a background job for the grade."
          wide
        >
          <InterviewerDiagram />
        </Section>

        <Section id="decisions" title="Key decisions" lede="What mattered, and why.">
          <div className="border-t border-line">
            {decisions.map(({ title, body }) => (
              <div key={title} className="flex flex-col gap-3 border-b border-line py-8">
                <h3 className="text-xl font-semibold leading-snug text-ink [font-stretch:106%]">{title}</h3>
                {body.map((p) => <p key={p.slice(0, 40)} className="text-ink-soft">{p}</p>)}
              </div>
            ))}
          </div>
        </Section>

        {results.length > 0 && (
          <Section id="results" title="Results">
            <dl className="border-t border-line">
              {results.map(({ value, label }) => (
                <div key={label} className="flex items-baseline justify-between gap-6 border-b border-line py-4">
                  <dt className="text-ink-muted">{label}</dt>
                  <dd className="heading tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </Section>
        )}

        <Section id="next" title="What I'd improve">
          <ul className="border-t border-line">
            {next.map((item) => (
              <li key={item} className="border-b border-line py-3 text-ink-soft">{item}</li>
            ))}
          </ul>
        </Section>

        <section className="border-t border-line">
          <div className="page-container flex flex-col items-start gap-6 py-20 md:flex-row md:items-end md:justify-between md:py-24">
            <div className="flex flex-col gap-3">
              <h2 className="heading">Have an interview coming up?</h2>
              <p className="text-ink-muted">Free: up to 4 interviews a month, or as many as you like on your own Gemini key.</p>
            </div>
            <a href={LIVE_URL} target="_blank" rel="noopener" className="btn-accent shrink-0">
              Start a mock interview
              <ExternalIcon />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </section>
      </article>
    </>
  );
}
