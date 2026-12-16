import { useEffect, useRef, useState } from "react";
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from "motion/react";
import PageMeta from "../components/PageMeta";
import { submitContactForm } from "../api/contact";
import { profile } from "../data/site";

const EASE = [0.16, 1, 0.3, 1];

const contactLinks = [
  { label: "Email", value: profile.email, href: `mailto:${profile.email}` },
  ...profile.links.map(({ label, handle, href }) => ({ label, value: handle, href })),
];

const goodFits = [
  { label: "Recruiters", detail: "AI and backend engineering roles" },
  { label: "Hiring managers", detail: "Teams building with LLMs" },
  { label: "Engineers", detail: "Swapping notes on AI systems" },
  { label: "Users of my projects", detail: "Feedback, bugs and ideas" },
  { label: "Researchers and students", detail: "AI systems and backend engineering" },
  { label: "Event organisers", detail: "Talks and technical communities" },
];

const topics = [
  "AI application development",
  "LLM integrations",
  "AI agents and workflows",
  "RAG systems",
  "FastAPI backends",
  "Workflow automation",
  "Distributed systems",
  "AI product architecture",
  "Real-time voice AI",
];

// Must match the subjects the backend accepts (backend/schemas/contact.py)
const subjectOptions = [
  "Full-time Opportunity",
  "Speaking Engagement",
  "General Inquiry",
];

const emptyForm = { name: "", email: "", company: "", subject: "", message: "" };

function SuccessState({ onReset }) {
  const headingRef = useRef(null);

  // Move focus to the confirmation so keyboard and screen-reader users hear the result.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="flex flex-col items-start gap-5 py-6" role="status">
      <span className="flex h-10 w-10 items-center justify-center rounded-md bg-ok-tint">
        <span className="material-symbols-outlined text-[22px] text-ok" aria-hidden="true">
          check
        </span>
      </span>
      <div className="flex flex-col gap-2">
        <h2 ref={headingRef} tabIndex={-1} className="heading focus:outline-none">
          Message sent
        </h2>
        <p className="max-w-prose text-ink-muted">Thanks for writing. I usually reply within two business days.</p>
      </div>
      <button type="button" onClick={onReset} className="btn-secondary">
        Send another message
      </button>
    </div>
  );
}

function Field({ id, label, required, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="field-label">
        {label}
        {required ? (
          <span className="text-ink-muted" aria-hidden="true"> *</span>
        ) : (
          <span className="font-normal text-ink-muted"> (optional)</span>
        )}
      </label>
      {children}
    </div>
  );
}

function ContactForm() {
  const [form, setForm] = useState(emptyForm);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await submitContactForm(form);
      setLoading(false);
      setSubmitted(true);
    } catch (err) {
      setLoading(false);
      setError(err.message || "Failed to submit message. Please try again.");
    }
  };

  const swap = {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE } },
    exit: { opacity: 0, y: -8, transition: { duration: 0.15, ease: EASE } },
  };

  return (
    <MotionConfig reducedMotion="user">
    <LazyMotion features={domAnimation} strict>
      <AnimatePresence mode="wait" initial={false}>
        {submitted ? (
          <m.div key="sent" {...swap}>
            <SuccessState
              onReset={() => {
                setSubmitted(false);
                setError(null);
                setForm(emptyForm);
              }}
            />
          </m.div>
        ) : (
          <m.form key="form" {...swap} onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="contact-name" label="Name" required>
                <input id="contact-name" name="name" required maxLength={100} autoComplete="name"
                  value={form.name} onChange={handleChange} placeholder="Your name" className="field" />
              </Field>
              <Field id="contact-email" label="Email" required>
                <input id="contact-email" name="email" type="email" required maxLength={100} autoComplete="email"
                  value={form.email} onChange={handleChange} placeholder="you@company.com" className="field" />
              </Field>
            </div>

            <Field id="contact-company" label="Company">
              <input id="contact-company" name="company" maxLength={100} autoComplete="organization"
                value={form.company} onChange={handleChange} placeholder="Company or organisation" className="field" />
            </Field>

            <Field id="contact-subject" label="What's this about?" required>
              <div className="relative">
                <select id="contact-subject" name="subject" required value={form.subject} onChange={handleChange}
                  className={`field cursor-pointer appearance-none pr-10 ${form.subject ? "" : "text-ink-muted"}`}>
                  <option value="" disabled>Select a subject</option>
                  {subjectOptions.map((s) => (
                    <option key={s} value={s} className="text-ink">{s}</option>
                  ))}
                </select>
                <span
                  className="material-symbols-outlined pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[20px] text-ink-muted"
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </div>
            </Field>

            <Field id="contact-message" label="Message" required>
              <textarea id="contact-message" name="message" required maxLength={5000} rows={7}
                value={form.message} onChange={handleChange}
                placeholder="What are you working on, and how can I help?" className="field resize-y" />
            </Field>

            <AnimatePresence initial={false}>
              {error && (
                <m.div
                  key="error"
                  role="alert"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE } }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  className="flex items-start gap-3 rounded-md border border-error/25 bg-error-tint p-4 text-sm text-error"
                >
                  <span className="material-symbols-outlined shrink-0 text-[18px]" aria-hidden="true">error</span>
                  <span>{error}</span>
                </m.div>
              )}
            </AnimatePresence>

            <div className="flex flex-wrap items-center gap-4">
              <button type="submit" disabled={loading} className="btn-primary w-full py-3 sm:w-auto">
                {loading ? (
                  <>
                    <span className="material-symbols-outlined animate-spin text-[18px]" aria-hidden="true">
                      progress_activity
                    </span>
                    Sending…
                  </>
                ) : (
                  "Send message"
                )}
              </button>
              <span className="text-sm text-ink-muted">Fields marked * are required.</span>
            </div>
          </m.form>
        )}
      </AnimatePresence>
    </LazyMotion>
    </MotionConfig>
  );
}

export default function ContactPage() {
  return (
    <>
      <PageMeta
        title="Contact"
        description="Contact Adhirath Kumar Dasgupta about full-time AI engineering roles, talks, feedback on his projects, or LLMs and backend systems."
        path="/contact"
      />

      <header className="page-container flex flex-col gap-5 pb-12 pt-16 md:pb-16 md:pt-24">
        <h1 className="heading-lg max-w-3xl">Get in touch</h1>
        <p className="max-w-2xl text-lede text-ink-muted">
          Hiring an AI engineer, have feedback on one of my projects, or want to talk about LLMs and backend
          systems? Send a message and I&apos;ll reply.
        </p>
      </header>

      <section className="page-container grid items-start gap-12 border-t border-line pb-20 pt-12 md:pt-16 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16">
        <div className="card p-6 sm:p-8">
          <ContactForm />
        </div>

        <aside className="flex flex-col gap-10">
          <div className="flex flex-col gap-3">
            <h2 className="inline-flex items-center gap-2 text-base font-semibold text-ink">
              <span className="h-2 w-2 rounded-full bg-ok" aria-hidden="true" />
              Open to full-time roles
            </h2>
            <p className="text-[15px] text-ink-soft">
              I&apos;m employed full-time and open to conversations about full-time roles: remote, hybrid or in
              Hyderabad. I don&apos;t take freelance or consulting work.
            </p>
            <p className="text-sm text-ink-muted">I usually reply within two business days.</p>
          </div>

          <div className="flex flex-col gap-3">
            <h2 className="text-base font-semibold text-ink">Elsewhere</h2>
            <ul className="border-b border-line">
              {contactLinks.map(({ label, value, href }) => {
                const isMail = href.startsWith("mailto");
                return (
                  <li key={label} className="border-t border-line">
                    <a
                      href={href}
                      target={isMail ? undefined : "_blank"}
                      rel={isMail ? undefined : "noopener noreferrer"}
                      className="group grid grid-cols-[80px_minmax(0,1fr)_auto] items-center gap-3 py-3"
                    >
                      <span className="text-sm text-ink-muted">{label}</span>
                      <span className="truncate text-[15px] text-ink transition-colors group-hover:text-signal">
                        {value}
                      </span>
                      {!isMail && (
                        <span
                          className="material-symbols-outlined text-[16px] text-ink-muted transition-colors group-hover:text-signal"
                          aria-hidden="true"
                        >
                          north_east
                        </span>
                      )}
                    </a>
                  </li>
                );
              })}
              <li className="grid grid-cols-[80px_minmax(0,1fr)] gap-3 border-t border-line py-3">
                <span className="text-sm text-ink-muted">Location</span>
                <span className="text-[15px] text-ink">{profile.location}</span>
              </li>
            </ul>
          </div>
        </aside>
      </section>

      <section className="border-t border-line">
        <div className="page-container grid gap-14 py-20 md:py-24 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-6">
            <h2 className="heading">Who writes to me</h2>
            <dl className="border-b border-line">
              {goodFits.map(({ label, detail }) => (
                <div key={label} className="grid gap-1 border-t border-line py-3 sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-6">
                  <dt className="font-medium text-ink">{label}</dt>
                  <dd className="text-ink-muted">{detail}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex flex-col gap-6">
            <h2 className="heading">What we can talk about</h2>
            <ul className="grid border-b border-line sm:grid-cols-2 sm:gap-x-8">
              {topics.map((t) => (
                <li key={t} className="border-t border-line py-3 text-ink-soft">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
